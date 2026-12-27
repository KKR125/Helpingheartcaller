import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { sql, ensureCommunitySchema } from "@/lib/db";
export const runtime = "nodejs";
const categories = new Set(["spam","suspected_fraud","telemarketing","unwanted_calls","suspicious_messages"]);
function cleanNumber(value) {
  const raw = String(value || "").trim();
  const plus = raw.startsWith("+") ? "+" : "";
  const digits = raw.replace(/\\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return plus + digits;
}
export async function GET(req) {
  try {
    await ensureCommunitySchema();
    const number = cleanNumber(new URL(req.url).searchParams.get("number"));
    if (!number) return NextResponse.json({error:"Enter a valid phone number."},{status:400});
    const rows = await sql`SELECT category,COUNT(*)::int AS count,MAX(created_at) AS latest FROM community_reports WHERE normalized_number=${number} AND status='approved' GROUP BY category ORDER BY count DESC`;
    const total = rows.reduce((sum,row)=>sum+row.count,0);
    return NextResponse.json({number,total,communityReportsOnly:true,categories:rows.map(r=>({category:r.category,count:r.count,latest:r.latest}))});
  } catch { return NextResponse.json({error:"Community report lookup is temporarily unavailable."},{status:503}); }
}
export async function POST(req) {
  try {
    await ensureCommunitySchema();
    const body = await req.json();
    const number = cleanNumber(body.number);
    const category = String(body.category || "");
    const details = String(body.details || "").trim();
    if (!number || !categories.has(category) || details.length > 500) return NextResponse.json({error:"Check the number, category and optional note (maximum 500 characters)."}, {status:400});
    const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim().slice(0,100);
    const bucket = createHash("sha256").update(ip + (process.env.REPORT_HASH_SALT || "hhcaller-community-v1")).digest("hex");
    const limitRows = await sql`INSERT INTO community_report_limits(bucket,window_start,hits) VALUES(${bucket},NOW(),1) ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN community_report_limits.window_start < NOW()-INTERVAL '1 hour' THEN 1 ELSE community_report_limits.hits+1 END, window_start=CASE WHEN community_report_limits.window_start < NOW()-INTERVAL '1 hour' THEN NOW() ELSE community_report_limits.window_start END RETURNING hits`;
    if (Number(limitRows[0].hits) > 5) return NextResponse.json({error:"Report limit reached. Please try again later."},{status:429});
    const dup = await sql`SELECT id FROM community_reports WHERE normalized_number=${number} AND category=${category} AND reporter_hash=${bucket} AND created_at>NOW()-INTERVAL '24 hours' LIMIT 1`;
    if (dup.length) return NextResponse.json({error:"You have already submitted this category for this number recently."},{status:409});
    const rows = await sql`INSERT INTO community_reports(normalized_number,category,details,status,reporter_hash) VALUES(${number},${category},${details || null},'pending',${bucket}) RETURNING id`;
    return NextResponse.json({ok:true,id:rows[0].id,message:"Submitted for moderation. It will not appear in public results unless approved."},{status:201});
  } catch { return NextResponse.json({error:"Could not submit the report right now."},{status:503}); }
}
