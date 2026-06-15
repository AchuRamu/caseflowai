// db.js — PostgreSQL connection + schema setup
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

// ─── Initialize Tables ────────────────────────────────────────────
async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email       TEXT UNIQUE NOT NULL,
        password    TEXT NOT NULL,
        firm_name   TEXT,
        role        TEXT DEFAULT 'attorney',   -- attorney | paralegal | admin
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS cases (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
        title        TEXT NOT NULL,
        summary      TEXT,
        key_findings TEXT,
        parties      JSONB DEFAULT '[]',
        timeline     JSONB DEFAULT '[]',
        flags        JSONB DEFAULT '[]',
        raw_text     TEXT,
        status       TEXT DEFAULT 'active',    -- active | archived
        created_at   TIMESTAMPTZ DEFAULT NOW(),
        updated_at   TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_cases_user_id ON cases(user_id);
      CREATE INDEX IF NOT EXISTS idx_cases_created_at ON cases(created_at DESC);
    `);
    console.log("✅ Database tables ready");
  } finally {
    client.release();
  }
}

initDB().catch(console.error);

module.exports = pool;
