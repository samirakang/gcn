import { supabase } from "@/lib/supabase";

export type SponsorRow = {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  display_order: number;
  is_active: boolean;
};

export type HomepageAnnouncement = {
  id: string;
  title: string | null;
  message: string | null;
  button_text: string | null;
  button_url: string | null;
  is_active: boolean;
};

export type HomepageSettings = {
  id: string;
  primary_button_text: string | null;
  primary_button_url: string | null;
  secondary_button_text: string | null;
  secondary_button_url: string | null;
  editors_note_title: string | null;
  editors_note_body: string | null;
  editors_note_active: boolean;
};

export type ExternalNewsItem = {
  id: string;
  title: string;
  excerpt: string | null;
  original_url: string;
  source_name: string;
  category: string;
  published_at: string;
};

const emptyCms = {
  sponsors: [] as SponsorRow[],
  announcement: null as HomepageAnnouncement | null,
  settings: null as HomepageSettings | null,
  externalNews: [] as ExternalNewsItem[],
};

export async function getHomepageCmsData() {
  try {
    const [sponsorsRes, announcementRes, settingsRes, externalRes] = await Promise.all([
      supabase
        .from("sponsors")
        .select("id, name, description, logo_url, website_url, display_order, is_active")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("homepage_announcements")
        .select("id, title, message, button_text, button_url, is_active")
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from("homepage_settings").select("*").eq("id", "default").maybeSingle(),
      supabase
        .from("external_news_items")
        .select("id, title, excerpt, original_url, source_name, category, published_at")
        .order("published_at", { ascending: false })
        .limit(12),
    ]);

    if (sponsorsRes.error || announcementRes.error || settingsRes.error || externalRes.error) {
      return emptyCms;
    }

    return {
      sponsors: (sponsorsRes.data ?? []) as SponsorRow[],
      announcement: (announcementRes.data ?? null) as HomepageAnnouncement | null,
      settings: (settingsRes.data ?? null) as HomepageSettings | null,
      externalNews: (externalRes.data ?? []) as ExternalNewsItem[],
    };
  } catch {
    return emptyCms;
  }
}
