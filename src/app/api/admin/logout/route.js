import { NextResponse } from "next/server";
import { clearAdminSession } from "@/lib/admin";
export const runtime = "nodejs";
export async function POST() {
  try { await clearAdminSession(); return NextResponse.json({ok:true}); }
  catch { return NextResponse.json({error:"Could not sign out."},{status:503}); }
}
