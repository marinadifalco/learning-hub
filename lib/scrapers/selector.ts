import { createServerClient } from '@/lib/supabase'
import { format } from 'date-fns'

const ARTICLES_PER_TOPIC = 3

/**
 * Seleziona 3 articoli per ogni topic per la data odierna.
 * Priorità: più recenti, non già selezionati in precedenza.
 */
export async function selectDailyArticles(date?: Date) {
  const db = createServerClient()
  const targetDate = format(date || new Date(), 'yyyy-MM-dd')

  // Prendi tutti i topic attivi
  const { data: topics } = await db.from('topics').select('id, slug, name')
  if (!topics) return { selected: 0 }

  let totalSelected = 0

  for (const topic of topics) {
    // Controlla se già selezionati per oggi
    const { count } = await db
      .from('articles')
      .select('id', { count: 'exact' })
      .eq('topic_id', topic.id)
      .eq('daily_date', targetDate)

    if ((count || 0) >= ARTICLES_PER_TOPIC) continue

    const needed = ARTICLES_PER_TOPIC - (count || 0)

    // Prendi gli articoli più recenti non ancora selezionati
    const { data: candidates } = await db
      .from('articles')
      .select('id')
      .eq('topic_id', topic.id)
      .is('daily_date', null)
      .order('published_at', { ascending: false })
      .limit(needed)

    if (!candidates || candidates.length === 0) continue

    const ids = candidates.map((a) => a.id)

    await db
      .from('articles')
      .update({ selected_for_daily: true, daily_date: targetDate })
      .in('id', ids)

    totalSelected += ids.length
  }

  return { selected: totalSelected, date: targetDate }
}
