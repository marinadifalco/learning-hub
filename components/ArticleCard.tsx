import { type Article } from '@/lib/supabase'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'

type Props = {
  article: Article & { topics?: { icon: string; color: string; name: string } }
  index: number
}

export default function ArticleCard({ article, index }: Props) {
  const publishedDate = article.published_at
    ? format(new Date(article.published_at), 'd MMM yyyy', { locale: it })
    : ''

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 hover:bg-gray-800/60 transition-all duration-200"
    >
      <div className="flex items-start gap-4">
        {/* Numero */}
        <span className="text-3xl font-black text-gray-700 group-hover:text-gray-500 transition-colors min-w-[2rem] leading-none pt-1">
          {index + 1}
        </span>

        <div className="flex-1 min-w-0">
          {/* Tipo badge */}
          {article.type === 'video' && (
            <span className="inline-flex items-center gap-1 text-xs font-medium bg-red-900/50 text-red-400 px-2 py-0.5 rounded mb-2">
              ▶ Video
            </span>
          )}

          {/* Titolo */}
          <h3 className="font-semibold text-gray-100 group-hover:text-white leading-snug line-clamp-2 mb-2">
            {article.title}
          </h3>

          {/* Summary */}
          {article.summary && (
            <p className="text-sm text-gray-400 line-clamp-2 mb-3">
              {article.summary}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">{publishedDate}</span>
            <span className="text-xs text-gray-600 group-hover:text-gray-400 transition-colors">
              Leggi →
            </span>
          </div>
        </div>
      </div>
    </a>
  )
}
