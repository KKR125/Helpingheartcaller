import { NextResponse } from "next/server";
import { sql, ensureCommunitySchema } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
export const runtime = "nodejs";
export async function POST(req) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({error:"Admin access required."},{status:403});
  try {
    await ensureCommunitySchema();
    const body = await req.json(), id=Number(body.id), action=String(body.action||""), note=String(body.note||"").trim().slice(0,500);
    if (!Number.isSafeInteger(id) || id<1 || !["approve","reject","remove"].includes(action)) return NextResponse.json({error:"Invalid review action."},{status:400});
    const status = action==="approve" ? "approved" : action==="reject" ? "rejected" : "removed";
    const rows = await sql`UPDATE community_reports SET status=${status},reviewed_at=NOW(),reviewed_by=${admin.id},reviewer_note=${note||null} WHERE id=${id} AND status IN ('pending','approved') RETURNING id`;
    if (!rows.length) return NextResponse.json({error:"Report not found or already reviewed."},{status:404});
    await sql`INSERT INTO community_report_audit(report_id,admin_id,action,note) VALUES(${id},${admin.id},${action},${note||null})`;
    return NextResponse.json({ok:true,message:"Moderation decision saved."});
  } catch { return NextResponse.json({error:"Could not save moderation decision."},{status:503}); }
}
