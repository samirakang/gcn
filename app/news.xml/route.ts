import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  let articles: {
    slug: string;
    title: string;
    country: string | null;
    published_at: string;
  }[] = [];

  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase
        .from("articles")
        .select("slug,title,country,published_at")
        .eq("is_published", true)
        .gte("published_at", since)
        .order("published_at", { ascending: false });
      articles = data ?? [];
    } catch {
      articles = [];
    }
  }

  const urls = articles
    .map(
      (a) => `
  <url>
    <loc>https://gulfcontractnews.com/news/${a.slug}</loc>
    <news:news>
      <news:publication>
        <news:name>Gulf Contract News</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(a.published_at).toISOString()}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
      <news:keywords>${a.country ?? "other"}, GCC, construction, contract award</news:keywords>
    </news:news>
  </url>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=1800",
    },
  });
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
