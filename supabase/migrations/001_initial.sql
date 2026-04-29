-- Gulf Contract News — initial schema

-- ---------------------------------------------------------------------------
-- articles
-- ---------------------------------------------------------------------------
CREATE TABLE public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  summary text,
  original_url text UNIQUE NOT NULL,
  source_name text,
  author_name text DEFAULT 'Gulf Contract News Staff',
  published_at timestamptz DEFAULT now(),
  country text CHECK (country IN (
    'uae', 'saudi_arabia', 'qatar', 'kuwait', 'oman', 'bahrain', 'other'
  )),
  category text CHECK (category IN (
    'contract_award', 'tender', 'project_update', 'epc', 'dredging',
    'infrastructure', 'real_estate', 'company_news'
  )),
  contract_value_usd bigint,
  client_name text,
  contractor_name text,
  project_name text,
  meta_description text,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_articles_country ON public.articles (country);
CREATE INDEX idx_articles_category ON public.articles (category);
CREATE INDEX idx_articles_published_at_desc ON public.articles (published_at DESC);
CREATE INDEX idx_articles_contractor_name ON public.articles (contractor_name);
CREATE INDEX idx_articles_slug ON public.articles (slug);

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "articles_select_published"
  ON public.articles
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

-- ---------------------------------------------------------------------------
-- rss_sources
-- ---------------------------------------------------------------------------
CREATE TABLE public.rss_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  url text UNIQUE NOT NULL,
  country text DEFAULT 'all',
  category text DEFAULT 'all',
  is_active boolean DEFAULT true,
  last_fetched timestamptz
);

ALTER TABLE public.rss_sources ENABLE ROW LEVEL SECURITY;

-- No public policies: ingestion uses service role only.

-- ---------------------------------------------------------------------------
-- contractors
-- ---------------------------------------------------------------------------
CREATE TABLE public.contractors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  total_contract_value bigint DEFAULT 0,
  contract_count int DEFAULT 0,
  active_countries text[],
  last_contract_date timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.contractors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "contractors_select_all"
  ON public.contractors
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  developer text,
  location text,
  country text,
  total_value bigint DEFAULT 0,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "projects_select_all"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- alert_subscriptions
-- ---------------------------------------------------------------------------
CREATE TABLE public.alert_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  countries text[],
  categories text[],
  min_value bigint DEFAULT 0,
  is_confirmed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.alert_subscriptions ENABLE ROW LEVEL SECURITY;

-- Inserts/updates via service role (API routes) only.
