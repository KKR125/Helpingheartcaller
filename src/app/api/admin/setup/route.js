import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { sql, ensureAdminSchema } from "@/lib/db";
import { hashPassword, createAdminSession, requireAdmin } from "@/lib/admin";
export const runtime = "nodejs";
function sameSecret(a,b) {
  const x=Buffer.from(String(a||"")), y=Buffer.from(String(b||""));
  return x.length===y.length && x.length>0 && timingSafeEqual(x,y);
}
export async function GET() {
  try {
    await ensureAdminSchema();
    const rows=await sql`SELECT id FROM hhcaller_admin_users WHERE is_primary=TRUE LIMIT 1`;
    return NextResponse.json({configured:Boolean(process.env.ADMIN_EMAIL),setupAvailable:Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_SETUP_SECRET && !rows.length),adminExists:Boolean(rows.length)});
  } catch { return NextResponse.json({error:"Admin setup status is temporarily unavailable."},{status:503}); }
}
export async function POST(req) {
  try {
    await ensureAdminSchema();
    const body=await req.json();
    const configuredEmail=String(process.env.ADMIN_EMAIL||"").trim().toLowerCase();
    const setupSecret=String(process.env.ADMIN_SETUP_SECRET||"");
    if (!configuredEmail || !setupSecret || setupSecret.length<24) return NextResponse.json({error:"Admin setup is not configured. Set ADMIN_EMAIL and a strong ADMIN_SETUP_SECRET in Preview environment variables."},{status:503});
    if (!sameSecret(body.setupSecret,setupSecret)) return NextResponse.json({error:"Setup code is incorrect."},{status:403});
    const email=String(body.email||"").trim().toLowerCase();
    const password=String(body.password||"");
    if (email!==configuredEmail) return NextResponse.json({error:"Use the email configured for ADMIN_EMAIL."},{status:403});
    if (password.length<12 || password.length>128) return NextResponse.json({error:"Choose a password between 12 and 128 characters."},{status:400});
    const passwordHash=await hashPassword(password);
    const rows=await sql`INSERT INTO hhcaller_admin_users(email,password_hash,is_primary) VALUES(${email},${passwordHash},TRUE) ON CONFLICT DO NOTHING RETURNING id,email`;
    if (!rows.length) return NextResponse.json({error:"The first admin account has already been created. Use administrator sign-in."},{status:409});
    await createAdminSession(rows[0].id);
    return NextResponse.json({ok:true,message:"First administrator created. You are now signed in."},{status:201});
  } catch { return NextResponse.json({error:"Could not complete first-admin setup."},{status:503}); }
}
