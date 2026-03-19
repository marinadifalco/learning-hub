import { NextRequest, NextResponse } from 'next/server'
import { getSupabase } from '@/lib/supabase'
import { format } from 'date-fns'

export async function GET(req: NextRequest) {
  const db = getSupabase()
  const { searchParams } = new URL(req.url)
  const topic = searchParams.get('topic')
  const date = searchParams.get('date') || format(new Date(), 'yyyy-MM-dd')

  let query = db
    .from('articles')
    .select(`
      *,
      topics (id, slug, name, icon, color)
    `)
    .eq('selected_for_daily', true)
    .eq('daily_date', date)
    .order('published_at', { ascending: false })

  if (topic) {
    const { data: topicData } = await db
      .from('topics')
      .select('id')
      .eq('slug', topic)
      .single()

    if (topicData) {
      query = query.eq('topic_id', topicData.id)
    }
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ articles: data, date })
}
