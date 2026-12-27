import { NextResponse } from "next/server";
import { sql, ensureCommunitySchema } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(req) {
  try {
    await ensureCommunitySchema();
    const body = await req.json();
    const id = Number(body.id), appeal = String(body.appeal || "").trim();
    if (!Number.isSafeInteger(id) || id < 1 || appeal.length < 10 || appeal.length > 1000) return NextResponse.json({error:"Provide a report ID and a 10–1000 character correction request."},{status:400});
    const rows = await sql`UPDATE community_reports SET appeal_text=${appeal},appealed_at=NOW() WHERE id=${id} AND status='approved' RETURNING id`;
    if (!rows.length) return NextResponse.json({error:"Approved report not found."},{status:404});
    return NextResponse.json({ok:true,message:"Correction request sent to moderators."},{status:201});
  } catch { return NextResponse.json({error:"Could not send the correction request."},{status:503}); }
}
