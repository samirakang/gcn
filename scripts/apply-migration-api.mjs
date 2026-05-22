/**
 * Apply migration 002 via Supabase Management API.
 * Requires SUPABASE_ACCESS_TOKEN in .env.local (NOT dashboard email/password).
 * Create token: https://supabase.com/dashboard/account/tokens
 */
import { readFileSync } from "node:fs";
import { config } from "dotenv";

config({ path: ".env.local" });

const PROJECT_REF =
  process.env.SUPABASE_PROJECT_REF ??
  process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/https:\/\/([^.]+)/)?.[1] ??
  "zukalxdjrdliutrspcnl";

const token = process.env.SUPABASE_ACCESS_TOKEN;

if (!token) {
  console.error(
    "Add SUPABASE_ACCESS_TOKEN to .env.local (Supabase Dashboard → Account → Access Tokens)."
  );
  process.exit(1);
}

const sql = readFileSync("supabase/migrations/002_admin_and_external_news.sql", "utf8");

const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query: sql }),
});

const body = await res.text();
if (!res.ok) {
  console.error("Migration failed:", res.status, body);
  process.exit(1);
}

console.log("Migration 002 applied via Management API.");
if (body) console.log(body.slice(0, 500));
