import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { scrapeRssSources } from '@/lib/scrapers/rss'
import { selectDailyArticles } from '@/lib/scrapers/selector'

// Questo endpoint viene chiamato dal cron job di Vercel
export async function GET(req: NextRequest) {
  // Protezione con secret token
  const authHeader = req.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const db = createServerClient()

    // 1. Fetch tutte le sorgenti attive
    const { data: sources, error: sourcesError } = await db
      .from('sources')
      .select('*')
      .eq('active', true)

    if (sourcesError || !sources) {
      return NextResponse.json({ error: 'Failed to fetch sources' }, { status: 500 })
    }

    // 2. Scraping RSS
    const rssSources = sources.filter((s) => s.type === 'rss')
    const scrapeResults = await scrapeRssSources(rssSources)

    // 3. Selezione 3 articoli per topic
    const selectionResults = await selectDailyArticles()

    return NextResponse.json({
      success: true,
      scraping: scrapeResults,
      selection: selectionResults,
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    console.error('Scrape error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
