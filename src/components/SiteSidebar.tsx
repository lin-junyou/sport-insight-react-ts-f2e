import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Hash } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useCategories, usePopularTags } from "@/lib/queries"

export function SiteSidebar({ activeCategory }: { activeCategory?: string }) {
  const { t, i18n } = useTranslation()
  const { data: categories } = useCategories(i18n.language)
  const { data: tags } = usePopularTags(20)

  return (
    <aside className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("sidebar.categories")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <Link
            to="/"
            className={`block rounded-md px-3 py-1.5 text-sm hover:bg-accent ${
              !activeCategory ? "bg-accent font-medium" : "text-muted-foreground"
            }`}
          >
            {t("sidebar.allArticles")}
          </Link>
          {categories?.map((c) => (
            <Link
              key={c.id}
              to={`/?category=${c.slug}`}
              className={`flex items-center justify-between rounded-md px-3 py-1.5 text-sm hover:bg-accent ${
                activeCategory === c.slug ? "bg-accent font-medium" : "text-muted-foreground"
              }`}
            >
              <span>{c.name}</span>
              <span className="text-xs">{c.articleCount}</span>
            </Link>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("sidebar.popularTags")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {tags?.length ? (
            tags.map((tag) => (
              <Link key={tag.id} to={`/tags/${tag.slug}`}>
                <Badge variant="outline" className="gap-1 hover:bg-accent">
                  <Hash className="size-3" />
                  {tag.name}
                </Badge>
              </Link>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">{t("sidebar.noTags")}</p>
          )}
        </CardContent>
      </Card>
    </aside>
  )
}
