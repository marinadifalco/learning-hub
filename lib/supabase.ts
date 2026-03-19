import { createClient } from '@supabase/supabase-js'

// Funzione factory: istanzia il client solo al momento della chiamata (runtime)
export function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// Server-side client con service role (per scraping/cron)
export function createServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export type Topic = {
  id: string
  slug: string
  name: string
  description: string
  icon: string
  color: string
  created_at: string
}

export type Article = {
  id: string
  topic_id: string
  source_id: string
  title: string
  summary: string
  url: string
  image_url: string | null
  published_at: string
  fetched_at: string
  type: 'article' | 'video' | 'newsletter' | 'social'
  selected_for_daily: boolean
  daily_date: string | null
  topics?: Topic
}

export type Source = {
  id: string
  topic_id: string
  name: string
  url: string
  type: 'rss' | 'youtube' | 'newsletter'
  active: boolean
}
