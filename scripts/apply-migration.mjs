/**
 * Apply migration 002 via direct Postgres connection.
 * Set DATABASE_URL or SUPABASE_DB_PASSWORD in environment (.env.local).
 *
 * DATABASE_URL example (Supabase → Settings → Database → URI):
 * postgresql://postgres.[ref]:[PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres
 */
import { readFileSync } from "node:fs";
import { config } from "dotenv";

config({ path: ".env.local" });

const PROJECT_REF = "zukalxdjrdliutrspcnl";

function getConnectionCandidates() {
  if (process.env.DATABASE_URL) return [process.env.DATABASE_URL];

  const password = process.env.SUPABASE_DB_PASSWORD;
  if (!password) return [];

  const enc = encodeURIComponent(password);
  const regions = [
    process.env.SUPABASE_DB_REGION,
    "us-east-1",
    "eu-west-1",
    "ap-southeast-1",
    "ap-northeast-1",
  ].filter(Boolean);

  const candidates = [];
  if (process.env.SUPABASE_DB_HOST) {
    candidates.push(
      `postgresql://postgres:${enc}@${process.env.SUPABASE_DB_HOST}:5432/postgres`,
      `postgresql://postgres.${PROJECT_REF}:${enc}@${process.env.SUPABASE_DB_HOST}:5432/postgres`
    );
  }

  for (const region of regions) {
    const pooler = `aws-0-${region}.pooler.supabase.com`;
    candidates.push(
      `postgresql://postgres.${PROJECT_REF}:${enc}@${pooler}:5432/postgres`,
      `postgresql://postgres.${PROJECT_REF}:${enc}@${pooler}:6543/postgres`
    );
  }

  candidates.push(`postgresql://postgres:${enc}@db.${PROJECT_REF}.supabase.co:5432/postgres`);
  return [...new Set(candidates)];
}

async function connectClient(pg, connectionString) {
  const client = new pg.default.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  return client;
}

async function main() {
  const candidates = getConnectionCandidates();
  if (!candidates.length) {
    console.error(
      "Set DATABASE_URL or SUPABASE_DB_PASSWORD in .env.local (from Supabase Dashboard → Connect)."
    );
    process.exit(1);
  }

  const pg = await import("pg");
  const sql = readFileSync("supabase/migrations/002_admin_and_external_news.sql", "utf8");

  let lastError = null;
  for (const connectionString of candidates) {
    let client;
    try {
      client = await connectClient(pg, connectionString);
      await client.query(sql);
      console.log("Migration 002 applied successfully.");
      await client.end();
      return;
    } catch (err) {
      lastError = err;
      if (client) await client.end().catch(() => {});
      const host = connectionString.split("@")[1]?.split(":")[0] ?? "";
      console.log(`Connection failed (${host}): ${err.message ?? err}`);
    }
  }

  throw lastError ?? new Error("All connection attempts failed.");
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
