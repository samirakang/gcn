/**
 * One-shot setup: verify schema, seed external sources, create admin user + profile.
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in env.
 *
 * Optional env:
 *   ADMIN_EMAIL (default: admin@gulfcontractnews.com)
 *   ADMIN_PASSWORD (default: generated and printed once)
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { config } from "dotenv";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function tableExists(table) {
  const { error } = await supabase.from(table).select("id").limit(1);
  if (!error) return true;
  if (error.code === "42P01" || error.message?.includes("does not exist")) return false;
  if (error.message?.includes("schema cache")) return false;
  return false;
}

async function runMigrationViaPg() {
  const { config } = await import("dotenv");
  config({ path: ".env.local" });

  const ref = process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/https:\/\/([^.]+)/)?.[1] ?? "zukalxdjrdliutrspcnl";
  const pass = process.env.SUPABASE_DB_PASSWORD;
  const enc = pass ? encodeURIComponent(pass) : "";
  const dbUrl =
    process.env.DATABASE_URL ||
    (pass
      ? process.env.SUPABASE_DB_HOST
        ? `postgresql://postgres.${ref}:${enc}@${process.env.SUPABASE_DB_HOST}:5432/postgres`
        : `postgresql://postgres.${ref}:${enc}@aws-0-us-east-1.pooler.supabase.com:5432/postgres`
      : null);

  if (!dbUrl) return false;

  const pg = await import("pg");
  const sql = readFileSync("supabase/migrations/002_admin_and_external_news.sql", "utf8");
  const client = new pg.default.Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    await client.query(sql);
    console.log("Migration 002 applied via Postgres.");
    return true;
  } finally {
    await client.end();
  }
}

async function seedExternalSources() {
  const sources = [
    {
      source_name: "Arab News Giga Projects",
      source_url:
        "https://news.google.com/rss/search?q=site:arabnews.com+giga+projects&hl=en-US&gl=US&ceid=US:en",
      category: "giga_projects",
      is_active: true,
    },
    {
      source_name: "Arab News Energy",
      source_url:
        "https://news.google.com/rss/search?q=site:arabnews.com+energy&hl=en-US&gl=US&ceid=US:en",
      category: "energy",
      is_active: true,
    },
    {
      source_name: "Gulf News Business",
      source_url: "https://gulfnews.com/rss-feed/rss.xml",
      category: "business",
      is_active: true,
    },
  ];

  const { data, error } = await supabase
    .from("external_news_sources")
    .upsert(sources, { onConflict: "source_url" })
    .select("source_name");

  if (error) throw new Error(`Seed external sources failed: ${error.message}`);
  console.log(`Seeded ${data?.length ?? 0} external news sources.`);
}

async function ensureAdminUser() {
  const email = process.env.ADMIN_EMAIL ?? "admin@gulfcontractnews.com";
  const password = process.env.ADMIN_PASSWORD ?? randomBytes(12).toString("base64url");

  const { data: list } = await supabase.auth.admin.listUsers({ perPage: 200 });
  let user = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw new Error(`Create admin user failed: ${error.message}`);
    user = data.user;
    console.log("Created admin user:", email);
    if (!process.env.ADMIN_PASSWORD) console.log("Temporary password:", password);
  } else {
    console.log("Admin user already exists:", email);
    if (process.env.ADMIN_PASSWORD) {
      await supabase.auth.admin.updateUserById(user.id, { password: process.env.ADMIN_PASSWORD });
      console.log("Updated admin password from ADMIN_PASSWORD.");
    }
  }

  const { error: profileError } = await supabase
    .from("admin_profiles")
    .upsert({ user_id: user.id, role: "admin" }, { onConflict: "user_id" });

  if (profileError) throw new Error(`Link admin profile failed: ${profileError.message}`);
  console.log("Admin profile linked for user_id:", user.id);
}

async function seedDemoCms() {
  const { count } = await supabase.from("sponsors").select("id", { count: "exact", head: true });
  if (count && count > 0) {
    console.log("CMS sponsors already present, skipping demo seed.");
    return;
  }

  await supabase.from("sponsors").insert([
    {
      name: "Gulf Infrastructure Partners",
      description: "Strategic advisory for mega-project procurement across the GCC.",
      logo_url: "",
      website_url: "https://gulfcontractnews.com",
      display_order: 1,
      is_active: true,
    },
  ]);

  const { count: annCount } = await supabase
    .from("homepage_announcements")
    .select("id", { count: "exact", head: true });
  if (!annCount) {
    await supabase.from("homepage_announcements").insert({
      title: "GCC Contract Intelligence",
      message: "Daily awards, tenders, and market signals — curated for decision-makers.",
      button_text: "Set Up Alerts",
      button_url: "/alerts",
      is_active: true,
    });
  }

  await supabase
    .from("homepage_settings")
    .update({
      primary_button_text: "Browse Latest Awards",
      primary_button_url: "/",
      secondary_button_text: "Contract Alerts",
      secondary_button_url: "/alerts",
      editors_note_title: "Market Note",
      editors_note_body:
        "Award activity remains concentrated in Saudi giga-projects and UAE infrastructure packages. Monitor EPC and dredging categories for the next wave of awards.",
      editors_note_active: true,
    })
    .eq("id", "default");

  console.log("Seeded demo CMS content.");
}

async function runExternalIngestion() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.warn("CRON_SECRET missing; skip external ingestion.");
    return;
  }
  const res = await fetch(`${base.replace(/\/$/, "")}/api/cron/fetch-external-news`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const body = await res.json();
  console.log("External news ingestion:", body);
}

async function main() {
  const hasSponsors = await tableExists("sponsors");
  const hasExternal = await tableExists("external_news_sources");

  if (!hasSponsors || !hasExternal) {
    console.log("New tables not found. Attempting migration...");
    const applied = await runMigrationViaPg();
    if (!applied) {
      console.error(
        "\nApply migration manually in Supabase SQL Editor:\n  supabase/migrations/002_admin_and_external_news.sql\n\nOr set DATABASE_URL (direct Postgres) and re-run this script."
      );
      process.exit(1);
    }
  } else {
    console.log("Schema tables detected.");
  }

  await seedExternalSources();
  await ensureAdminUser();
  await seedDemoCms();

  try {
    await runExternalIngestion();
  } catch (err) {
    console.warn("External ingestion skipped or failed:", err?.message ?? err);
  }

  console.log("\nSetup complete.");
  console.log("Admin login: /adminlogin");
  console.log("Dashboard:   /admindashboard");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
