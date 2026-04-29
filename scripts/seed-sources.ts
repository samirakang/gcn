import { createClient } from "@supabase/supabase-js";

type SeedSource = {
  name: string;
  url: string;
  country: string;
};

const sources: SeedSource[] = [
  {
    name: "Arab News Business",
    url: "https://www.arabnews.com/rss.xml",
    country: "all"
  },
  {
    name: "Google News Saudi Construction",
    url: "https://news.google.com/rss/search?q=Saudi+Arabia+construction+contract&hl=en-US&gl=US&ceid=US:en",
    country: "saudi_arabia"
  },
  {
    name: "Google News UAE Construction",
    url: "https://news.google.com/rss/search?q=UAE+construction+project+award&hl=en-US&gl=US&ceid=US:en",
    country: "uae"
  },
  {
    name: "Google News Qatar Construction",
    url: "https://news.google.com/rss/search?q=Qatar+construction+tender&hl=en-US&gl=US&ceid=US:en",
    country: "qatar"
  },
  {
    name: "Google News Kuwait Construction",
    url: "https://news.google.com/rss/search?q=Kuwait+infrastructure+contract&hl=en-US&gl=US&ceid=US:en",
    country: "kuwait"
  },
  {
    name: "Google News Oman Construction",
    url: "https://news.google.com/rss/search?q=Oman+construction+project&hl=en-US&gl=US&ceid=US:en",
    country: "oman"
  },
  {
    name: "Google News Bahrain Construction",
    url: "https://news.google.com/rss/search?q=Bahrain+construction+project&hl=en-US&gl=US&ceid=US:en",
    country: "bahrain"
  }
];

async function run() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Set them before running."
    );
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase
    .from("rss_sources")
    .upsert(sources.map((s) => ({ ...s, is_active: true })), { onConflict: "url" })
    .select("id,name,url,country");

  if (error) {
    console.error("Failed to seed rss_sources:", error.message);
    process.exit(1);
  }

  const sourceUrls = sources.map((s) => s.url);
  const { error: deactivateError } = await supabase
    .from("rss_sources")
    .update({ is_active: false })
    .not("url", "in", `(${sourceUrls.map((u) => `"${u}"`).join(",")})`);
  if (deactivateError) {
    console.error("Failed to deactivate old rss sources:", deactivateError.message);
    process.exit(1);
  }

  console.log(`Seed complete. Upserted ${data?.length ?? 0} rss sources.`);
}

run().catch((error) => {
  console.error("Seed script crashed:", error);
  process.exit(1);
});
