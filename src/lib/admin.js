import { cookies } from "next/headers";
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { sql, ensureAdminSchema } from "./db";

const scrypt = promisify(scryptCallback);
const COOKIE = "hhcaller_admin_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64);
  return `scrypt:${salt}:${Buffer.from(derived).toString("hex")}`;
}
export async function verifyPassword(password, stored) {
  const [scheme, salt, expectedHex] = String(stored || "").split(":");
  if (scheme !== "scrypt" || !salt || !expectedHex) return false;
  const actual = Buffer.from(await scrypt(password, salt, 64));
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function createAdminSession(adminId) {
  await ensureAdminSchema();
  const token = randomBytes(32).toString("base64url");
  await sql`INSERT INTO hhcaller_admin_sessions(admin_id,token_hash,expires_at) VALUES(${adminId},${hashToken(token)},NOW()+INTERVAL '7 days')`;
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: SESSION_SECONDS });
}
export async function clearAdminSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await ensureAdminSchema();
    await sql`DELETE FROM hhcaller_admin_sessions WHERE token_hash=${hashToken(token)}`;
  }
  jar.delete(COOKIE);
}
export async function requireAdmin() {
  await ensureAdminSchema();
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const rows = await sql`SELECT u.id,u.email FROM hhcaller_admin_sessions s JOIN hhcaller_admin_users u ON u.id=s.admin_id WHERE s.token_hash=${hashToken(token)} AND s.expires_at>NOW() LIMIT 1`;
  return rows[0] || null;
}
export const adminCookieName = COOKIE;
