import { neon } from "@neondatabase/serverless";
export const sql = neon(process.env.POSTGRES_URL || process.env.DATABASE_URL);
let schemaReady;
export async function ensureCommunitySchema() {
  if (!schemaReady) schemaReady = (async () => {
    await sql`CREATE TABLE IF NOT EXISTS community_reports (
      id BIGSERIAL PRIMARY KEY,
      normalized_number VARCHAR(20) NOT NULL,
      category VARCHAR(40) NOT NULL,
      details VARCHAR(500),
      status VARCHAR(16) NOT NULL DEFAULT 'pending',
      reporter_hash VARCHAR(64),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      reviewed_at TIMESTAMPTZ,
      reviewed_by BIGINT,
      reviewer_note VARCHAR(500),
      appeal_text VARCHAR(1000),
      appealed_at TIMESTAMPTZ
    )`;
    await sql`ALTER TABLE community_reports ADD COLUMN IF NOT EXISTS business_name VARCHAR(160)`;
    await sql`CREATE INDEX IF NOT EXISTS community_reports_public_idx ON community_reports(normalized_number,status,created_at DESC)`;
    await sql`CREATE INDEX IF NOT EXISTS community_reports_queue_idx ON community_reports(status,created_at ASC)`;
    await sql`CREATE TABLE IF NOT EXISTS community_report_limits (
      bucket VARCHAR(64) PRIMARY KEY,
      window_start TIMESTAMPTZ NOT NULL,
      hits INTEGER NOT NULL DEFAULT 0
    )`;
    await sql`CREATE TABLE IF NOT EXISTS community_report_audit (
      id BIGSERIAL PRIMARY KEY,
      report_id BIGINT NOT NULL,
      admin_id BIGINT,
      action VARCHAR(20) NOT NULL,
      note VARCHAR(500),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
  })();
  return schemaReady;
}


export async function ensureAdminSchema() {
  await sql`CREATE TABLE IF NOT EXISTS hhcaller_admin_users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(320) NOT NULL UNIQUE,
    password_hash VARCHAR(256) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT TRUE UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS hhcaller_admin_sessions (
    id BIGSERIAL PRIMARY KEY,
    admin_id BIGINT NOT NULL REFERENCES hhcaller_admin_users(id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS hhcaller_admin_sessions_token_idx ON hhcaller_admin_sessions(token_hash,expires_at)`;
}
