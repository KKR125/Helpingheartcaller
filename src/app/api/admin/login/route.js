import { NextResponse } from "next/server";
import { sql, ensureAdminSchema } from "@/lib/db";
import { createAdminSession, verifyPassword } from "@/lib/admin";
export const runtime = "nodejs";
export async function POST(req) {
  try {
    await ensureAdminSchema();
    const body=await req.json();
    const email=String(body.email||"").trim().toLowerCase();
    const password=String(body.password||"");
    const rows=await sql`SELECT id,email,password_hash FROM hhcaller_admin_users WHERE email=${email} LIMIT 1`;
    if (!rows.length || !(await verifyPassword(password,rows[0].password_hash))) return NextResponse.json({error:"Email or password is incorrect."},{status:401});
    await createAdminSession(rows[0].id);
    return NextResponse.json({ok:true,message:"Signed in."});
  } catch { return NextResponse.json({error:"Sign-in is temporarily unavailable."},{status:503}); }
}
