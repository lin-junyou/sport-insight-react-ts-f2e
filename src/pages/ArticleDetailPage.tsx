import { Link, useParams } from "react-router-dom"
import { Calendar, Clock, Eye, Hash } from "lucide-react"
import { format } from "date-fns"
import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Markdown } from "@/components/Markdown"
import { CommentSection } from "@/components/CommentSection"
import { LikeButton } from "@/components/LikeButton"
import { ShareButtons } from "@/components/ShareButtons"
import { ArticleCard } from "@/components/ArticleCard"
import { useSeo } from "@/lib/seo"
import { readingMinutes } from "@/lib/article"
import { useArticle, useArticles } from "@/lib/queries"

function RelatedArticles({ categorySlug, currentId }: { categorySlug: string; currentId: string }) {
  const { t } = useTranslation()
  const { data } = useArticles({ categorySlug, pageSize: 4 })
  const related = (data?.items ?? []).filter((a) => a.id !== currentId).slice(0, 3)
  if (related.length === 0) return null
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-semibold">{t("article.related")}</h2>
      <div className="grid gap-6 sm:grid-cols-3">
        {related.map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </div>
    </section>
  )
}

export function ArticleDetailPage() {
  const { slug = "" } = useParams()
  const { t } = useTranslation()
  const { data: article, isLoading, isError } = useArticle(slug)
  useSeo({ title: article?.title, description: article?.summary })

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="mt-4 h-64 w-full rounded-xl" />
        <Skeleton className="mt-6 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-5/6" />
      </div>
    )
  }

  if (isError || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">{t("article.notFound")}</h1>
        <Button asChild className="mt-4">
          <Link to="/">{t("article.backHome")}</Link>
        </Button>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link to={`/?category=${article.categorySlug}`}>
        <Badge variant="secondary">{article.categoryName}</Badge>
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{article.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{article.summary}</p>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{article.authorName}</span>
        {article.publishedAt && (
          <span className="flex items-center gap-1">
            <Calendar className="size-4" />
            {format(new Date(article.publishedAt), "PP")}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Eye className="size-4" /> {t("article.views", { count: article.viewCount })}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="size-4" />{" "}
          {t("article.readingTime", { count: readingMinutes(article.contentMarkdown) })}
        </span>
      </div>

      {article.coverImageUrl && (
        <img
          src={article.coverImageUrl}
          alt={article.title}
          className="mt-6 aspect-[16/9] w-full rounded-xl object-cover"
        />
      )}

      <div className="mt-8">
        <Markdown content={article.contentMarkdown} />
      </div>

      {article.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <Link key={tag.id} to={`/tags/${tag.slug}`}>
              <Badge variant="outline" className="gap-1 hover:bg-accent">
                <Hash className="size-3" />
                {tag.name}
              </Badge>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y py-4">
        <LikeButton articleId={article.id} initialCount={article.likeCount} />
        <ShareButtons title={article.title} />
      </div>

      <RelatedArticles categorySlug={article.categorySlug} currentId={article.id} />

      <CommentSection articleId={article.id} />
    </article>
  )
}
