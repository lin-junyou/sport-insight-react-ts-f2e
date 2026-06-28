import { useState } from "react"
import { useParams } from "react-router-dom"
import { Hash } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ArticleGrid } from "@/components/ArticleGrid"
import { SimplePagination } from "@/components/SimplePagination"
import { useArticles } from "@/lib/queries"
import { useSeo } from "@/lib/seo"

export function TagPage() {
  const { slug = "" } = useParams()
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  useSeo({ title: `#${slug}` })
  const { data, isLoading } = useArticles({ tagSlug: slug, page, pageSize: 8 })

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 flex items-center gap-2 text-2xl font-bold">
        <Hash className="size-6 text-primary" />
        {slug}
      </h1>

      <ArticleGrid
        articles={data?.items}
        isLoading={isLoading}
        emptyMessage={t("tag.noArticles")}
      />
      {data && (
        <SimplePagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
      )}
    </div>
  )
}
