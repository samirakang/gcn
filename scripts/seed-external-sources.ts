import { createClient } from "@supabase/supabase-js";

const sources = [
  {
    source_name: "Arab News Giga Projects",
    source_url:
      "https://news.google.com/rss/search?q=site:arabnews.com+giga+projects&hl=en-US&gl=US&ceid=US:en",
    category: "giga_projects",
  },
  {
    source_name: "Arab News Energy",
    source_url:
      "https://news.google.com/rss/search?q=site:arabnews.com+energy&hl=en-US&gl=US&ceid=US:en",
    category: "energy",
  },
  {
    source_name: "Gulf News Business",
    source_url: "https://gulfnews.com/rss-feed/rss.xml",
    category: "business",
  },
];

async function run() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await supabase
    .from("external_news_sources")
    .upsert(
      sources.map((s) => ({ ...s, is_active: true })),
      { onConflict: "source_url" }
    )
    .select("id, source_name, source_url");

  if (error) {
    console.error("Failed to seed external_news_sources:", error.message);
    process.exit(1);
  }

  console.log(`Seeded ${data?.length ?? 0} external news sources.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
