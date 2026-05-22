import { createServerClient } from "@/lib/supabase";
import { fetchAndIngestExternalNews } from "@/lib/external-news-ingestion";
import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";

function isAuthorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;
  const incoming = request.headers.get("authorization");
  if (!expected || !incoming) return false;
  return incoming === `Bearer ${expected}` || incoming === expected;
}

async function tableReady(supabase: ReturnType<typeof createServerClient>, table: string) {
  const { error } = await supabase.from(table).select("id").limit(1);
  return !error;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServerClient();
  const required = ["sponsors", "external_news_sources", "admin_profiles", "homepage_settings"];
  const missing: string[] = [];

  for (const table of required) {
    if (!(await tableReady(supabase, table))) missing.push(table);
  }

  if (missing.length) {
    return NextResponse.json(
      {
        success: false,
        error: `Missing tables: ${missing.join(", ")}. Run migration 002 in Supabase SQL Editor first.`,
      },
      { status: 400 }
    );
  }

  const email = process.env.ADMIN_EMAIL ?? "admin@gulfcontractnews.com";
  const password = process.env.ADMIN_PASSWORD ?? randomBytes(12).toString("base64url");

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

  await supabase.from("external_news_sources").upsert(sources, { onConflict: "source_url" });

  const { data: userList } = await supabase.auth.admin.listUsers({ perPage: 200 });
  let user = userList?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());

  let generatedPassword: string | undefined;
  if (!user) {
    generatedPassword = process.env.ADMIN_PASSWORD ? undefined : password;
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    user = data.user;
  }

  await supabase.from("admin_profiles").upsert({ user_id: user!.id, role: "admin" }, { onConflict: "user_id" });

  const { count: sponsorCount } = await supabase
    .from("sponsors")
    .select("id", { count: "exact", head: true });

  if (!sponsorCount) {
    await supabase.from("sponsors").insert({
      name: "Gulf Infrastructure Partners",
      description: "Strategic advisory for mega-project procurement across the GCC.",
      website_url: "https://gulfcontractnews.com",
      display_order: 1,
      is_active: true,
    });
  }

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
        "Award activity remains concentrated in Saudi giga-projects and UAE infrastructure packages.",
      editors_note_active: true,
    })
    .eq("id", "default");

  let ingestion = null;
  try {
    ingestion = await fetchAndIngestExternalNews();
  } catch (err) {
    ingestion = { error: err instanceof Error ? err.message : "Ingestion failed" };
  }

  return NextResponse.json({
    success: true,
    adminEmail: email,
    adminPassword: generatedPassword,
    ingestion,
  });
}
