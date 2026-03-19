import { getSupabase, type Topic, type Article } from '@/lib/supabase'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import TopicSection from '@/components/TopicSection'

export const dynamic = 'force-dynamic'

async function getDailyFeed() {
  const db = getSupabase()
  const today = format(new Date(), 'yyyy-MM-dd')

  const { data: topics } = await db
    .from('topics')
    .select('*')
    .order('name')

  const { data: articles } = await db
    .from('articles')
    .select('*')
    .eq('selected_for_daily', true)
    .eq('daily_date', today)
    .order('published_at', { ascending: false })

  return { topics: topics || [], articles: articles || [], today }
}

export default async function Home() {
  const { topics, articles, today } = await getDailyFeed()

  const todayLabel = format(new Date(today + 'T12:00:00'), "EEEE d MMMM yyyy", { locale: it })

  const articlesByTopic = topics.reduce<Record<string, Article[]>>((acc, topic) => {
    acc[topic.id] = articles.filter((a) => a.topic_id === topic.id)
    return acc
  }, {})

  const hasContent = articles.length > 0

  return (
    <div>
      {/* Hero date */}
      <div className="mb-10">
        <p className="text-sm text-gray-500 uppercase tracking-widest mb-1">Daily digest</p>
        <h1 className="text-3xl font-bold text-white capitalize">{todayLabel}</h1>
        {hasContent && (
          <p className="text-gray-400 mt-2">{articles.length} articoli selezionati su {topics.length} topic</p>
        )}
      </div>

      {/* Empty state */}
      {!hasContent && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
          <p className="text-4xl mb-4">📡</p>
          <h2 className="text-xl font-semibold mb-2">Nessun contenuto per oggi</h2>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            Il sistema di scraping non ha ancora girato. Assicurati di aver configurato il cron job su Vercel e le variabili d&apos;ambiente Supabase.
          </p>
          <a
            href="/api/scrape"
            className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
          >
            Avvia scraping manuale →
          </a>
        </div>
      )}

      {/* Feed per topic */}
      {hasContent && topics.map((topic: Topic) => (
        <TopicSection
          key={topic.id}
          topic={topic}
          articles={articlesByTopic[topic.id] || []}
        />
      ))}
    </div>
  )
}
