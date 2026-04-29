import Parser from "rss-parser";
import { createServerClient } from "@/lib/supabase";
import { enrichArticle } from "@/lib/ai-enrichment";
import { upsertContractorProfile, upsertProjectProfile } from "@/lib/profile-generator";

type IngestionSummary = {
  fetched: number;
  new: number;
  skipped: number;
  errors: number;
};

type RssSource = {
  id: string;
  name: string;
  url: string;
};

function parsePublishedAt(value: string | undefined): string | null {
  if (!value) return null;
  const ts = Date.parse(value);
  return Number.isNaN(ts) ? null : new Date(ts).toISOString();
}

export async function fetchAndIngestFeeds(): Promise<IngestionSummary> {
  const supabase = createServerClient();
  const parser = new Parser();
  const summary: IngestionSummary = { fetched: 0, new: 0, skipped: 0, errors: 0 };

  const { data: sources, error: sourceError } = await supabase
    .from("rss_sources")
    .select("id, name, url")
    .eq("is_active", true);

  if (sourceError) {
    console.error("RSS source query failed:", sourceError);
    throw sourceError;
  }

  const activeSources = (sources ?? []) as RssSource[];
  const nowMs = Date.now();
  const lookbackWindowMs = 7 * 24 * 60 * 60 * 1000;

  for (const source of activeSources) {
    try {
      const feed = await parser.parseURL(source.url);
      summary.fetched += 1;

      const items = (feed.items ?? []).filter((item) => {
        const parsed = Date.parse(item.pubDate ?? item.isoDate ?? "");
        if (Number.isNaN(parsed)) return false;
        return nowMs - parsed <= lookbackWindowMs;
      });

      for (const item of items) {
        try {
          const originalUrl = item.link?.trim();
          if (!originalUrl) {
            summary.skipped += 1;
            continue;
          }

          const { data: existing } = await supabase
            .from("articles")
            .select("id")
            .eq("original_url", originalUrl)
            .maybeSingle();

          if (existing) {
            summary.skipped += 1;
            continue;
          }

          const enriched = await enrichArticle({
            title: item.title?.trim() || "Untitled Article",
            description: item.contentSnippet?.trim() || item.content?.trim() || "",
            sourceName: source.name,
            originalUrl,
            publishedAt:
              parsePublishedAt(item.pubDate ?? item.isoDate) ?? new Date().toISOString(),
          });

          if (!enriched) {
            summary.skipped += 1;
            continue;
          }

          const { data: inserted, error: insertError } = await supabase
            .from("articles")
            .insert(enriched)
            .select("id")
            .single();

          if (insertError) {
            summary.errors += 1;
            console.error("Article insert failed:", insertError);
            continue;
          }

          summary.new += 1;

          await upsertContractorProfile(
            enriched.contractor_name,
            inserted.id,
            enriched.contract_value_usd,
            enriched.country
          );
          await upsertProjectProfile(
            enriched.project_name,
            inserted.id,
            enriched.contract_value_usd,
            enriched.country,
            enriched.client_name
          );
        } catch (itemErr) {
          summary.errors += 1;
          console.error("RSS item processing failed:", itemErr);
        }
      }

      const { error: fetchedUpdateError } = await supabase
        .from("rss_sources")
        .update({ last_fetched: new Date().toISOString() })
        .eq("id", source.id);

      if (fetchedUpdateError) {
        summary.errors += 1;
        console.error("Failed to update last_fetched:", fetchedUpdateError);
      }
    } catch (feedErr) {
      summary.errors += 1;
      console.error(`RSS fetch failed for source ${source.name}:`, feedErr);
    }
  }

  return summary;
}
