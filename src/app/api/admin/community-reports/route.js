import { NextResponse } from "next/server";
import { sql, ensureCommunitySchema } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
export const runtime = "nodejs";
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({error:"Admin access required."},{status:403});
  try {
    await ensureCommunitySchema();
    const reports = await sql`SELECT id,normalized_number,category,details,business_name,status,created_at,appeal_text,appealed_at FROM community_reports WHERE status IN ('pending','approved') OR appeal_text IS NOT NULL ORDER BY CASE WHEN status='pending' THEN 0 WHEN appeal_text IS NOT NULL THEN 1 ELSE 2 END,created_at ASC LIMIT 300`;
    return NextResponse.json({reports});
  } catch { return NextResponse.json({error:"Could not load moderation queue."},{status:503}); }
}
