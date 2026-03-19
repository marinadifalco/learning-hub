import Parser from 'rss-parser'
import { createServerClient, type Source } from '@/lib/supabase'

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; DigitalLearningHub/1.0)',
  },
})

export async function scrapeRssSources(sources: Source[]) {
  const db = createServerClient()
  const results = { inserted: 0, skipped: 0, errors: 0 }

  for (const source of sources) {
    if (source.type !== 'rss') continue

    try {
      const feed = await parser.parseURL(source.url)

      for (const item of feed.items.slice(0, 10)) {
        if (!item.link || !item.title) continue

        // Estrai un summary pulito
        const rawSummary =
          item.contentSnippet ||
          item.summary ||
          item.content ||
          ''
        const summary = rawSummary.replace(/<[^>]*>/g, '').slice(0, 400)

        // Trova immagine se presente
        const imageUrl =
          item.enclosure?.url ||
          extractImageFromContent(item.content || '') ||
          null

        const { error } = await db.from('articles').upsert(
          {
            topic_id: source.topic_id,
            source_id: source.id,
            title: item.title.trim(),
            summary: summary.trim(),
            url: item.link,
            image_url: imageUrl,
            published_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
            type: 'article',
          },
          { onConflict: 'url', ignoreDuplicates: true }
        )

        if (error) {
          results.skipped++
        } else {
          results.inserted++
        }
      }
    } catch (err) {
      console.error(`Errore scraping ${source.name}: ${err}`)
      results.errors++
    }
  }

  return results
}

function extractImageFromContent(content: string): string | null {
  const match = content.match(/<img[^>]+src="([^">]+)"/)
  return match ? match[1] : null
}
