-- Admin CMS, external aggregated news, and RLS

-- ---------------------------------------------------------------------------
-- external_news_sources
-- ---------------------------------------------------------------------------
CREATE TABLE public.external_news_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name text NOT NULL,
  source_url text UNIQUE NOT NULL,
  category text NOT NULL DEFAULT 'market',
  is_active boolean DEFAULT true,
  last_fetched timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_external_news_sources_active ON public.external_news_sources (is_active);

ALTER TABLE public.external_news_sources ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- external_news_items
-- ---------------------------------------------------------------------------
CREATE TABLE public.external_news_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  excerpt text,
  original_url text UNIQUE NOT NULL,
  source_name text NOT NULL,
  category text NOT NULL DEFAULT 'market',
  published_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_external_news_items_published_at ON public.external_news_items (published_at DESC);
CREATE INDEX idx_external_news_items_source ON public.external_news_items (source_name);

ALTER TABLE public.external_news_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "external_news_items_public_select"
  ON public.external_news_items
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- admin_profiles
-- ---------------------------------------------------------------------------
CREATE TABLE public.admin_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'editor')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_profiles_select_own"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- sponsors
-- ---------------------------------------------------------------------------
CREATE TABLE public.sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  logo_url text,
  website_url text,
  display_order int NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_sponsors_display_order ON public.sponsors (display_order);

ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- homepage_announcements
-- ---------------------------------------------------------------------------
CREATE TABLE public.homepage_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  message text,
  button_text text,
  button_url text,
  is_active boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.homepage_announcements ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- homepage_settings (singleton)
-- ---------------------------------------------------------------------------
CREATE TABLE public.homepage_settings (
  id text PRIMARY KEY DEFAULT 'default',
  primary_button_text text,
  primary_button_url text,
  secondary_button_text text,
  secondary_button_url text,
  editors_note_title text,
  editors_note_body text,
  editors_note_active boolean DEFAULT false,
  updated_at timestamptz DEFAULT now()
);

INSERT INTO public.homepage_settings (id) VALUES ('default');

ALTER TABLE public.homepage_settings ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- is_admin() helper for RLS
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Public read: active sponsors
CREATE POLICY "sponsors_public_select"
  ON public.sponsors
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "sponsors_admin_manage"
  ON public.sponsors
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Public read: active announcement
CREATE POLICY "homepage_announcements_public_select"
  ON public.homepage_announcements
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "homepage_announcements_admin_manage"
  ON public.homepage_announcements
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Public read: homepage settings (CTA + editor note visibility in app)
CREATE POLICY "homepage_settings_public_select"
  ON public.homepage_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "homepage_settings_admin_manage"
  ON public.homepage_settings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "homepage_settings_admin_insert"
  ON public.homepage_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());
