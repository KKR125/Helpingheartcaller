import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { sql } from "./db";
export async function requireAdmin() {
  const jar = await cookies();
  const token = jar.get("hhcaller_session")?.value;
  if (!token) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const rows = await sql`SELECT u.id,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=${tokenHash} AND s.expires_at>NOW() LIMIT 1`;
  const user = rows[0];
  return user?.role === "admin" ? user : null;
}
