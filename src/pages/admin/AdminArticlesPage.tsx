import { useState } from "react"
import { Link } from "react-router-dom"
import { Pencil, Plus, Star, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SimplePagination } from "@/components/SimplePagination"
import { apiErrorMessage } from "@/lib/api"
import { useAdminArticles, useDeleteArticle, useSetArticleFeatured } from "@/lib/queries"
import type { ArticleListItem, ArticleStatus } from "@/lib/types"

export function AdminArticlesPage() {
  const { t } = useTranslation()
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [page, setPage] = useState(1)
  const status = statusFilter === "all" ? undefined : (statusFilter as ArticleStatus)
  const { data, isLoading } = useAdminArticles({ page, pageSize: 10, status })
  const deleteArticle = useDeleteArticle()
  const setFeatured = useSetArticleFeatured()

  const onToggleFeatured = async (a: ArticleListItem) => {
    try {
      await setFeatured.mutateAsync({ id: a.id, isFeatured: !a.isFeatured })
      toast.success(a.isFeatured ? t("admin.articles.featuredOff") : t("admin.articles.featuredOn"))
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  const onDelete = async (id: string, title: string) => {
    if (!confirm(t("admin.articles.deleteConfirm", { title }))) return
    try {
      await deleteArticle.mutateAsync(id)
      toast.success(t("admin.articles.deleted"))
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("nav.articles")}</h1>
        <Button asChild>
          <Link to="/admin/articles/new">
            <Plus className="mr-1 size-4" /> {t("admin.articles.newArticle")}
          </Link>
        </Button>
      </div>

      <Tabs
        value={statusFilter}
        onValueChange={(v) => {
          setStatusFilter(v)
          setPage(1)
        }}
      >
        <TabsList>
          <TabsTrigger value="all">{t("admin.common.all")}</TabsTrigger>
          <TabsTrigger value="Published">{t("admin.common.published")}</TabsTrigger>
          <TabsTrigger value="Draft">{t("admin.articles.drafts")}</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">{t("admin.articles.featured")}</TableHead>
              <TableHead>{t("admin.common.title")}</TableHead>
              <TableHead>{t("admin.common.category")}</TableHead>
              <TableHead>{t("admin.common.status")}</TableHead>
              <TableHead className="text-right">{t("admin.common.views")}</TableHead>
              <TableHead>{t("admin.common.updated")}</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  {t("admin.common.loading")}
                </TableCell>
              </TableRow>
            ) : data?.items.length ? (
              data.items.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("admin.articles.featured")}
                      aria-pressed={a.isFeatured}
                      disabled={setFeatured.isPending}
                      onClick={() => onToggleFeatured(a)}
                    >
                      <Star
                        className={cn(
                          "size-4",
                          a.isFeatured ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                        )}
                      />
                    </Button>
                  </TableCell>
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell className="text-muted-foreground">{a.categoryName}</TableCell>
                  <TableCell>
                    <Badge variant={a.status === "Published" ? "default" : "secondary"}>
                      {a.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{a.viewCount}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(a.updatedAt), "PP")}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon">
                        <Link to={`/admin/articles/${a.id}/edit`}>
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDelete(a.id, a.title)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  {t("admin.articles.empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {data && (
        <SimplePagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
      )}
    </div>
  )
}
