import { Link } from "react-router-dom"
import { Eye, Heart, MessageSquare } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { Badge } from "@/components/ui/badge"
import type { ArticleListItem } from "@/lib/types"

export function ArticleCard({ article }: { article: ArticleListItem }) {
  const date = article.publishedAt ?? article.createdAt
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md">
      <Link to={`/articles/${article.slug}`} className="block">
        <div className="aspect-[16/9] overflow-hidden bg-muted">
          {article.coverImageUrl ? (
            <img
              src={article.coverImageUrl}
              alt={article.title}
              className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/15 to-primary/5 text-primary/40">
              <span className="text-4xl font-bold">{article.title.charAt(0)}</span>
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link to={`/?category=${article.categorySlug}`}>
          <Badge variant="secondary" className="mb-2 w-fit">
            {article.categoryName}
          </Badge>
        </Link>
        <Link to={`/articles/${article.slug}`}>
          <h3 className="line-clamp-2 leading-snug font-semibold group-hover:text-primary">
            {article.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">{article.summary}</p>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {article.authorName} · {formatDistanceToNow(new Date(date), { addSuffix: true })}
          </span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Eye className="size-3.5" /> {article.viewCount}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="size-3.5" /> {article.likeCount}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="size-3.5" /> {article.commentCount}
            </span>
          </span>
        </div>
      </div>
    </article>
  )
}
