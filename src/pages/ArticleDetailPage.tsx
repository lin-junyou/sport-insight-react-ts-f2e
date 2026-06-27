import { Link, useNavigate, useParams } from "react-router-dom"
import { Calendar, Eye, Hash, Heart } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Markdown } from "@/components/Markdown"
import { CommentSection } from "@/components/CommentSection"
import { cn } from "@/lib/utils"
import { useArticle, useToggleLike } from "@/lib/queries"
import { useAuth } from "@/store/auth"

export function ArticleDetailPage() {
  const { slug = "" } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const accessToken = useAuth((s) => s.accessToken)
  const { data: article, isLoading, isError } = useArticle(slug)
  const toggleLike = useToggleLike(article?.id ?? "", slug)

  const onLike = async () => {
    if (!accessToken) {
      navigate("/login")
      return
    }
    try {
      await toggleLike.mutateAsync()
    } catch {
      toast.error(t("article.likeError"))
    }
  }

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

      <div className="mt-8 flex items-center gap-4 border-y py-4">
        <Button
          variant={article.likedByCurrentUser ? "default" : "outline"}
          onClick={onLike}
          disabled={toggleLike.isPending}
        >
          <Heart className={cn("mr-2 size-4", article.likedByCurrentUser && "fill-current")} />
          {t("article.likes", { count: article.likeCount })}
        </Button>
      </div>

      <CommentSection articleId={article.id} />
    </article>
  )
}
