import { useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArticleGrid } from "@/components/ArticleGrid"
import { SimplePagination } from "@/components/SimplePagination"
import { useArticles } from "@/lib/queries"
import { useSeo } from "@/lib/seo"

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const { t } = useTranslation()
  const q = params.get("q") ?? ""
  const page = Number(params.get("page") ?? "1")
  useSeo({ title: t("search.title") })

  const { data, isLoading } = useArticles({ search: q, page, pageSize: 8 })

  const setPage = (p: number) => {
    const merged = new URLSearchParams(params)
    merged.set("page", String(p))
    setParams(merged)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold">{t("search.title")}</h1>
      <p className="mb-8 text-muted-foreground">
        {q ? (
          <>
            {t("search.showingFor")} <span className="font-medium text-foreground">"{q}"</span>
            {data ? ` ${t("search.countFound", { count: data.totalCount })}` : ""}
          </>
        ) : (
          t("search.enterTerm")
        )}
      </p>

      <ArticleGrid
        articles={data?.items}
        isLoading={isLoading}
        emptyMessage={t("search.noMatch")}
      />
      {data && (
        <SimplePagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
      )}
    </div>
  )
}
