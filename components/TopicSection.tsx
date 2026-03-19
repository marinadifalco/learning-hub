import { type Topic, type Article } from '@/lib/supabase'
import ArticleCard from './ArticleCard'

type Props = {
  topic: Topic
  articles: Article[]
}

export default function TopicSection({ topic, articles }: Props) {
  return (
    <section className="mb-12">
      {/* Header topic */}
      <div className="flex items-center gap-3 mb-5">
        <span className="text-3xl">{topic.icon}</span>
        <div>
          <h2
            className="text-xl font-bold"
            style={{ color: topic.color }}
          >
            {topic.name}
          </h2>
          {topic.description && (
            <p className="text-sm text-gray-500">{topic.description}</p>
          )}
        </div>
        <div
          className="ml-auto px-3 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: topic.color + '20', color: topic.color }}
        >
          {articles.length} di 3
        </div>
      </div>

      {/* Articoli */}
      {articles.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center text-gray-500 text-sm">
          Nessun articolo disponibile per oggi. Lo scraping potrebbe non essere ancora avvenuto.
        </div>
      ) : (
        <div className="grid gap-3">
          {articles.map((article, i) => (
            <ArticleCard key={article.id} article={article} index={i} />
          ))}
        </div>
      )}
    </section>
  )
}
