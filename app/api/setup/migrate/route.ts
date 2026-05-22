import { NextResponse } from "next/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function isAuthorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;
  const incoming = request.headers.get("authorization");
  if (!expected || !incoming) return false;
  return incoming === `Bearer ${expected}` || incoming === expected;
}

function getConnectionString(): string | null {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const password = process.env.SUPABASE_DB_PASSWORD;
  const ref = process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/https:\/\/([^.]+)/)?.[1];
  if (!password || !ref) return null;

  const host = process.env.SUPABASE_DB_HOST ?? `db.${ref}.supabase.co`;
  return `postgresql://postgres:${encodeURIComponent(password)}@${host}:5432/postgres`;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const connectionString = getConnectionString();
  if (!connectionString) {
    return NextResponse.json(
      {
        success: false,
        error: "Set DATABASE_URL or SUPABASE_DB_PASSWORD in environment.",
      },
      { status: 500 }
    );
  }

  try {
    const pg = await import("pg");
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations/002_admin_and_external_news.sql"),
      "utf8"
    );
    const client = new pg.default.Client({
      connectionString,
      ssl: { rejectUnauthorized: false },
    });

    await client.connect();
    try {
      await client.query(sql);
    } finally {
      await client.end();
    }

    return NextResponse.json({ success: true, message: "Migration 002 applied." });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Migration failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
