import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export const revalidate = 3600;

const countryUrls = [
  "/country/uae",
  "/country/saudi-arabia",
  "/country/qatar",
  "/country/kuwait",
  "/country/oman",
  "/country/bahrain",
];

const categoryUrls = [
  "/category/contract-award",
  "/category/tender",
  "/category/project-update",
  "/category/epc",
  "/category/dredging",
  "/category/infrastructure",
  "/category/real-estate",
  "/category/company-news",
];

const staticUrls = ["/", "/about", "/editorial-policy", "/contact", "/alerts"];

export async function GET() {
  let articles: { slug: string; published_at: string }[] = [];
  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase
        .from("articles")
        .select("slug,published_at")
        .eq("is_published", true)
        .order("published_at", { ascending: false });
      articles = data ?? [];
    } catch {
      articles = [];
    }
  }

  const articleXml = articles
    .map(
      (a) => `
  <url>
    <loc>https://gulfcontractnews.com/news/${a.slug}</loc>
    <lastmod>${new Date(a.published_at).toISOString()}</lastmod>
  </url>`
    )
    .join("");

  const staticXml = [...staticUrls, ...countryUrls, ...categoryUrls]
    .map(
      (path) => `
  <url>
    <loc>https://gulfcontractnews.com${path}</loc>
  </url>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${staticXml}${articleXml}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
