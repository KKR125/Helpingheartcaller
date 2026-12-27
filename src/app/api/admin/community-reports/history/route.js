import { NextResponse } from "next/server";
import { sql, ensureCommunitySchema } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
export const runtime = "nodejs";
export async function GET() {
  const admin=await requireAdmin();
  if(!admin) return NextResponse.json({error:"Admin access required."},{status:403});
  try {
    await ensureCommunitySchema();
    const history=await sql`SELECT a.id,a.report_id,a.action,a.note,a.created_at,u.email AS moderator FROM community_report_audit a LEFT JOIN hhcaller_admin_users u ON u.id=a.admin_id ORDER BY a.created_at DESC LIMIT 300`;
    return NextResponse.json({history});
  } catch { return NextResponse.json({error:"Could not load moderation history."},{status:503}); }
}
