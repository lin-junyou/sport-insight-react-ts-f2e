import { useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArticleGrid } from "@/components/ArticleGrid"
import { SiteSidebar } from "@/components/SiteSidebar"
import { SimplePagination } from "@/components/SimplePagination"
import { useArticles, useFeaturedArticles, useCategories } from "@/lib/queries"
import { FeaturedCarousel } from "@/components/FeaturedCarousel"
import defaultImg from "@/assets/default.png"
import { useSeo } from "@/lib/seo"
import type { ArticleSort } from "@/lib/types"

export function HomePage() {
  const [params, setParams] = useSearchParams()
  const category = params.get("category") ?? undefined
  const sort = (params.get("sort") as ArticleSort) ?? "Latest"
  const page = Number(params.get("page") ?? "1")

  const { t, i18n } = useTranslation()
  const { data: categories } = useCategories(i18n.language)
  const activeCategory = categories?.find((c) => c.slug === category)
  useSeo({
    title: activeCategory?.name,
    description: activeCategory?.description ?? t("home.heroDescription"),
  })

  const sortOptions: { value: ArticleSort; label: string }[] = [
    { value: "Latest", label: t("home.sort.latest") },
    { value: "Updated", label: t("home.sort.updated") },
    { value: "MostCommented", label: t("home.sort.mostCommented") },
    { value: "MostViewed", label: t("home.sort.mostViewed") },
  ]

  const { data: featured } = useFeaturedArticles(5, !category)

  const { data, isLoading } = useArticles({
    page,
    pageSize: 8,
    categorySlug: category,
    sort,
  })

  const update = (next: Record<string, string | undefined>) => {
    const merged = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value)
      else merged.delete(key)
    }
    setParams(merged)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {activeCategory ? (
        <section className="mb-8 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-8">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{activeCategory.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            {activeCategory.description ?? t("home.heroDescription")}
          </p>
        </section>
      ) : (
        <section className="mb-8">
          {featured && featured.length > 0 ? (
            <FeaturedCarousel articles={featured} />
          ) : (
            <img
              src={defaultImg}
              alt={t("home.heroTitle")}
              className="h-64 w-full rounded-2xl object-cover sm:h-80 lg:h-[420px]"
            />
          )}
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <Tabs value={sort} onValueChange={(v) => update({ sort: v, page: undefined })}>
            <TabsList className="max-w-full justify-start overflow-x-auto">
              {sortOptions.map((o) => (
                <TabsTrigger key={o.value} value={o.value}>
                  {o.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="mt-6">
            <ArticleGrid articles={data?.items} isLoading={isLoading} />
            {data && (
              <SimplePagination
                page={data.page}
                totalPages={data.totalPages}
                onPageChange={(p) => update({ page: String(p) })}
              />
            )}
          </div>
        </div>

        <SiteSidebar activeCategory={category} />
      </div>
    </div>
  )
}
