/**
 * Supabase database types for Gulf Contract News.
 * Keep in sync with supabase/migrations/001_initial.sql
 */
export type CountryCode =
  | "uae"
  | "saudi_arabia"
  | "qatar"
  | "kuwait"
  | "oman"
  | "bahrain"
  | "other";

export type CategoryCode =
  | "contract_award"
  | "tender"
  | "project_update"
  | "epc"
  | "dredging"
  | "infrastructure"
  | "real_estate"
  | "company_news";

export type Database = {
  public: {
    Tables: {
      articles: {
        Row: {
          id: string;
          title: string;
          slug: string;
          summary: string | null;
          original_url: string;
          source_name: string | null;
          author_name: string | null;
          published_at: string;
          country: CountryCode | null;
          category: CategoryCode | null;
          contract_value_usd: number | null;
          client_name: string | null;
          contractor_name: string | null;
          project_name: string | null;
          meta_description: string | null;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          summary?: string | null;
          original_url: string;
          source_name?: string | null;
          author_name?: string | null;
          published_at?: string;
          country?: CountryCode | null;
          category?: CategoryCode | null;
          contract_value_usd?: number | null;
          client_name?: string | null;
          contractor_name?: string | null;
          project_name?: string | null;
          meta_description?: string | null;
          is_published?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["articles"]["Insert"]>;
      };
      rss_sources: {
        Row: {
          id: string;
          name: string;
          url: string;
          country: string;
          category: string;
          is_active: boolean;
          last_fetched: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          url: string;
          country?: string;
          category?: string;
          is_active?: boolean;
          last_fetched?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["rss_sources"]["Insert"]>;
      };
      contractors: {
        Row: {
          id: string;
          name: string;
          slug: string;
          total_contract_value: number;
          contract_count: number;
          active_countries: string[] | null;
          last_contract_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          total_contract_value?: number;
          contract_count?: number;
          active_countries?: string[] | null;
          last_contract_date?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contractors"]["Insert"]>;
      };
      projects: {
        Row: {
          id: string;
          name: string;
          slug: string;
          developer: string | null;
          location: string | null;
          country: string | null;
          total_value: number;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          developer?: string | null;
          location?: string | null;
          country?: string | null;
          total_value?: number;
          status?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
      };
      alert_subscriptions: {
        Row: {
          id: string;
          email: string;
          countries: string[] | null;
          categories: string[] | null;
          min_value: number;
          is_confirmed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          countries?: string[] | null;
          categories?: string[] | null;
          min_value?: number;
          is_confirmed?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["alert_subscriptions"]["Insert"]>;
      };
      external_news_sources: {
        Row: {
          id: string;
          source_name: string;
          source_url: string;
          category: string;
          is_active: boolean;
          last_fetched: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          source_name: string;
          source_url: string;
          category?: string;
          is_active?: boolean;
          last_fetched?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["external_news_sources"]["Insert"]>;
      };
      external_news_items: {
        Row: {
          id: string;
          title: string;
          excerpt: string | null;
          original_url: string;
          source_name: string;
          category: string;
          published_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          excerpt?: string | null;
          original_url: string;
          source_name: string;
          category?: string;
          published_at: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["external_news_items"]["Insert"]>;
      };
      admin_profiles: {
        Row: {
          id: string;
          user_id: string;
          role: "admin" | "editor";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          role?: "admin" | "editor";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_profiles"]["Insert"]>;
      };
      sponsors: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          logo_url: string | null;
          website_url: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          logo_url?: string | null;
          website_url?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["sponsors"]["Insert"]>;
      };
      homepage_announcements: {
        Row: {
          id: string;
          title: string | null;
          message: string | null;
          button_text: string | null;
          button_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title?: string | null;
          message?: string | null;
          button_text?: string | null;
          button_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["homepage_announcements"]["Insert"]>;
      };
      homepage_settings: {
        Row: {
          id: string;
          primary_button_text: string | null;
          primary_button_url: string | null;
          secondary_button_text: string | null;
          secondary_button_url: string | null;
          editors_note_title: string | null;
          editors_note_body: string | null;
          editors_note_active: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          primary_button_text?: string | null;
          primary_button_url?: string | null;
          secondary_button_text?: string | null;
          secondary_button_url?: string | null;
          editors_note_title?: string | null;
          editors_note_body?: string | null;
          editors_note_active?: boolean;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["homepage_settings"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};
