/**
 * Bootstrap data only (migration must already be applied in SQL Editor).
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { randomBytes } from "node:crypto";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing Supabase URL or service role key.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function tableReady(table) {
  const { error } = await supabase.from(table).select("id").limit(1);
  return !error;
}

async function main() {
  const required = ["sponsors", "external_news_sources", "admin_profiles", "homepage_settings"];
  const missing = [];
  for (const table of required) {
    if (!(await tableReady(table))) missing.push(table);
  }

  if (missing.length) {
    console.error("Tables not visible yet:", missing.join(", "));
    console.error("If you just ran SQL, wait 1–2 minutes and retry. Or confirm .env.local points to the same project.");
    process.exit(1);
  }

  const email = process.env.ADMIN_EMAIL ?? "admin@gulfcontractnews.com";
  const password = process.env.ADMIN_PASSWORD ?? randomBytes(12).toString("base64url");

  await supabase.from("external_news_sources").upsert(
    [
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
    ],
    { onConflict: "source_url" }
  );

  const { data: userList } = await supabase.auth.admin.listUsers({ perPage: 200 });
  let user = userList?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  let generatedPassword;

  if (!user) {
    generatedPassword = process.env.ADMIN_PASSWORD ? undefined : password;
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw new Error(error.message);
    user = data.user;
  }

  await supabase.from("admin_profiles").upsert({ user_id: user.id, role: "admin" }, { onConflict: "user_id" });

  const { count: sponsorCount } = await supabase.from("sponsors").select("id", { count: "exact", head: true });
  if (!sponsorCount) {
    await supabase.from("sponsors").insert({
      name: "Gulf Infrastructure Partners",
      description: "Strategic advisory for mega-project procurement across the GCC.",
      website_url: "https://gulfcontractnews.com",
      display_order: 1,
      is_active: true,
    });
  }

  const { count: annCount } = await supabase.from("homepage_announcements").select("id", { count: "exact", head: true });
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
        "Award activity remains concentrated in Saudi giga-projects and UAE infrastructure packages.",
      editors_note_active: true,
    })
    .eq("id", "default");

  console.log("Bootstrap complete.");
  console.log("Admin email:", email);
  if (generatedPassword) console.log("Temporary admin password:", generatedPassword);
  console.log("Login: /adminlogin");
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
