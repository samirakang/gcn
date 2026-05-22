import Parser from "rss-parser";
import { createServerClient } from "@/lib/supabase";

type IngestionSummary = {
  fetched: number;
  new: number;
  skipped: number;
  errors: number;
};

type ExternalSource = {
  id: string;
  source_name: string;
  source_url: string;
  category: string;
};

const MAX_EXCERPT_LENGTH = 280;

function parsePublishedAt(value: string | undefined): string | null {
  if (!value) return null;
  const ts = Date.parse(value);
  return Number.isNaN(ts) ? null : new Date(ts).toISOString();
}

function buildExcerpt(raw: string | undefined): string | null {
  if (!raw) return null;
  const plain = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!plain) return null;
  if (plain.length <= MAX_EXCERPT_LENGTH) return plain;
  return `${plain.slice(0, MAX_EXCERPT_LENGTH).trim()}…`;
}

export async function fetchAndIngestExternalNews(): Promise<IngestionSummary> {
  const supabase = createServerClient();
  const parser = new Parser();
  const summary: IngestionSummary = { fetched: 0, new: 0, skipped: 0, errors: 0 };

  const { data: sources, error: sourceError } = await supabase
    .from("external_news_sources")
    .select("id, source_name, source_url, category")
    .eq("is_active", true);

  if (sourceError) {
    console.error("External news source query failed:", sourceError);
    throw sourceError;
  }

  const activeSources = (sources ?? []) as ExternalSource[];
  const nowMs = Date.now();
  const lookbackWindowMs = 14 * 24 * 60 * 60 * 1000;

  for (const source of activeSources) {
    try {
      const feed = await parser.parseURL(source.source_url);
      summary.fetched += 1;

      const items = (feed.items ?? []).filter((item) => {
        const parsed = Date.parse(item.pubDate ?? item.isoDate ?? "");
        if (Number.isNaN(parsed)) return true;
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
            .from("external_news_items")
            .select("id")
            .eq("original_url", originalUrl)
            .maybeSingle();

          if (existing) {
            summary.skipped += 1;
            continue;
          }

          const publishedAt =
            parsePublishedAt(item.pubDate ?? item.isoDate) ?? new Date().toISOString();

          const { error: insertError } = await supabase.from("external_news_items").insert({
            title: item.title?.trim() || "Untitled",
            excerpt: buildExcerpt(item.contentSnippet ?? item.summary ?? item.content),
            original_url: originalUrl,
            source_name: source.source_name,
            category: source.category,
            published_at: publishedAt,
          });

          if (insertError) {
            summary.errors += 1;
            console.error("External news insert failed:", insertError);
            continue;
          }

          summary.new += 1;
        } catch (itemErr) {
          summary.errors += 1;
          console.error("External news item processing failed:", itemErr);
        }
      }

      await supabase
        .from("external_news_sources")
        .update({ last_fetched: new Date().toISOString() })
        .eq("id", source.id);
    } catch (feedErr) {
      summary.errors += 1;
      console.error(`External feed fetch failed for ${source.source_name}:`, feedErr);
    }
  }

  return summary;
}
