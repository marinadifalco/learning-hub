-- Schema per Digital Learning Hub
-- Eseguire questo script nella Supabase SQL Editor

-- Tabella topics
CREATE TABLE IF NOT EXISTS topics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella sources (feed RSS, canali YouTube, etc.)
CREATE TABLE IF NOT EXISTS sources (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('rss', 'youtube', 'newsletter')),
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella articles (articoli/video/post raccolti)
CREATE TABLE IF NOT EXISTS articles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  source_id UUID REFERENCES sources(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  summary TEXT,
  url TEXT UNIQUE NOT NULL,
  image_url TEXT,
  published_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ DEFAULT NOW(),
  type TEXT DEFAULT 'article' CHECK (type IN ('article', 'video', 'newsletter', 'social')),
  selected_for_daily BOOLEAN DEFAULT FALSE,
  daily_date DATE
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_articles_topic_id ON articles(topic_id);
CREATE INDEX IF NOT EXISTS idx_articles_daily_date ON articles(daily_date);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_selected ON articles(selected_for_daily, daily_date);

-- Insert topics iniziali
INSERT INTO topics (slug, name, description, icon, color) VALUES
  ('digital-marketing', 'Digital Marketing', 'Strategie, SEO, content marketing e trends', '📊', '#6366f1'),
  ('ecommerce', 'E-commerce', 'Piattaforme, conversioni, UX e strategie di vendita', '🛍️', '#ec4899'),
  ('social-media', 'Social Media', 'Instagram, TikTok, LinkedIn, Meta e trend organici', '📱', '#f59e0b'),
  ('google-ads', 'Google Ads', 'PPC, campagne search, display, shopping e Performance Max', '🎯', '#10b981'),
  ('ga4', 'GA4 & Analytics', 'Google Analytics 4, data studio, misurazione e insight', '📈', '#3b82f6'),
  ('crm-email', 'CRM & Email Marketing', 'HubSpot, Klaviyo, Mailchimp, automazioni e deliverability', '📧', '#8b5cf6')
ON CONFLICT (slug) DO NOTHING;

-- Insert sources RSS iniziali
INSERT INTO sources (topic_id, name, url, type) VALUES
  -- Digital Marketing
  ((SELECT id FROM topics WHERE slug = 'digital-marketing'), 'Moz Blog', 'https://moz.com/blog/feed', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'digital-marketing'), 'HubSpot Marketing', 'https://blog.hubspot.com/marketing/rss.xml', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'digital-marketing'), 'Search Engine Journal', 'https://www.searchenginejournal.com/feed/', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'digital-marketing'), 'Neil Patel Blog', 'https://neilpatel.com/blog/feed/', 'rss'),
  -- E-commerce
  ((SELECT id FROM topics WHERE slug = 'ecommerce'), 'Shopify Blog', 'https://www.shopify.com/blog.atom', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'ecommerce'), 'Practical Ecommerce', 'https://www.practicalecommerce.com/feed', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'ecommerce'), 'eCommerce Fuel', 'https://www.ecommercefuel.com/feed/', 'rss'),
  -- Social Media
  ((SELECT id FROM topics WHERE slug = 'social-media'), 'Social Media Examiner', 'https://www.socialmediaexaminer.com/feed/', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'social-media'), 'Buffer Blog', 'https://buffer.com/resources/feed/', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'social-media'), 'Hootsuite Blog', 'https://blog.hootsuite.com/feed/', 'rss'),
  -- Google Ads
  ((SELECT id FROM topics WHERE slug = 'google-ads'), 'Google Ads Blog', 'https://blog.google/products/ads/rss/', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'google-ads'), 'Search Engine Land - PPC', 'https://searchengineland.com/category/paid-search/feed', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'google-ads'), 'WordStream Blog', 'https://www.wordstream.com/blog/feed', 'rss'),
  -- GA4
  ((SELECT id FROM topics WHERE slug = 'ga4'), 'Analytics Mania', 'https://www.analyticsmania.com/feed/', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'ga4'), 'Measure School', 'https://measureschool.com/feed/', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'ga4'), 'Search Engine Land - Analytics', 'https://searchengineland.com/category/analytics/feed', 'rss'),
  -- CRM & Email Marketing
  ((SELECT id FROM topics WHERE slug = 'crm-email'), 'Mailchimp Blog', 'https://mailchimp.com/resources/feed/', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'crm-email'), 'HubSpot Sales', 'https://blog.hubspot.com/sales/rss.xml', 'rss'),
  ((SELECT id FROM topics WHERE slug = 'crm-email'), 'Email on Acid Blog', 'https://www.emailonacid.com/blog/feed/', 'rss')
ON CONFLICT DO NOTHING;

-- Row Level Security (opzionale ma consigliato)
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;

-- Policy: lettura pubblica
CREATE POLICY "Public read access" ON topics FOR SELECT USING (true);
CREATE POLICY "Public read access" ON sources FOR SELECT USING (true);
CREATE POLICY "Public read access" ON articles FOR SELECT USING (true);
