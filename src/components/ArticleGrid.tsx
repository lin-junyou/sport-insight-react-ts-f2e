import { useTranslation } from "react-i18next"
import { ArticleCard } from "@/components/ArticleCard"
import { Skeleton } from "@/components/ui/skeleton"
import type { ArticleListItem } from "@/lib/types"

interface Props {
  articles?: ArticleListItem[]
  isLoading?: boolean
  emptyMessage?: string
}

export function ArticleGrid({ articles, isLoading, emptyMessage }: Props) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[16/9] w-full rounded-xl" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    )
  }

  if (!articles?.length) {
    return (
      <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">
        {emptyMessage ?? t("common.noArticles")}
      </div>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} />
      ))}
    </div>
  )
}
