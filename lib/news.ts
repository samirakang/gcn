import { supabase } from "@/lib/supabase";
import type { CategoryCode, CountryCode, Database } from "@/lib/database.types";

export type Article = Database["public"]["Tables"]["articles"]["Row"];

export const countrySlugMap: Record<string, CountryCode> = {
  uae: "uae",
  "saudi-arabia": "saudi_arabia",
  qatar: "qatar",
  kuwait: "kuwait",
  oman: "oman",
  bahrain: "bahrain",
};

export const countryLabelMap: Record<string, string> = {
  uae: "UAE",
  saudi_arabia: "Saudi Arabia",
  qatar: "Qatar",
  kuwait: "Kuwait",
  oman: "Oman",
  bahrain: "Bahrain",
  other: "Other",
};

export const countryFlagMap: Record<string, string> = {
  uae: "🇦🇪",
  saudi_arabia: "🇸🇦",
  qatar: "🇶🇦",
  kuwait: "🇰🇼",
  oman: "🇴🇲",
  bahrain: "🇧🇭",
  other: "🌍",
};

export const categorySlugMap: Record<string, CategoryCode> = {
  "contract-award": "contract_award",
  tender: "tender",
  "project-update": "project_update",
  epc: "epc",
  dredging: "dredging",
  infrastructure: "infrastructure",
  "real-estate": "real_estate",
  "company-news": "company_news",
};

export function formatUsd(value: number | null): string {
  if (!value || value <= 0) return "N/A";
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M`;
  return `$${value.toLocaleString()}`;
}

export async function getLatestArticles(limit = 8): Promise<Article[]> {
  try {
    const { data } = await supabase
      .from("articles")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(limit);
    return data ?? [];
  } catch {
    return [];
  }
}
