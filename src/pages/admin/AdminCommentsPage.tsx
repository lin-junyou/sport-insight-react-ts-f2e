import { useState } from "react"
import { Check, Trash2, X } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SimplePagination } from "@/components/SimplePagination"
import { apiErrorMessage } from "@/lib/api"
import { useAdminComments, useDeleteComment, useSetCommentStatus } from "@/lib/queries"
import type { CommentStatus } from "@/lib/types"

const statusVariant: Record<CommentStatus, "default" | "secondary" | "destructive"> = {
  Approved: "default",
  Pending: "secondary",
  Rejected: "destructive",
}

export function AdminCommentsPage() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<string>("all")
  const [page, setPage] = useState(1)
  const status = filter === "all" ? undefined : filter
  const { data, isLoading } = useAdminComments({ page, pageSize: 15, status })
  const setStatus = useSetCommentStatus()
  const deleteComment = useDeleteComment()

  const moderate = async (id: string, newStatus: CommentStatus) => {
    try {
      await setStatus.mutateAsync({ id, status: newStatus })
      toast.success(
        newStatus === "Approved"
          ? t("admin.comments.toastApproved")
          : t("admin.comments.toastRejected")
      )
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  const remove = async (id: string) => {
    if (!confirm(t("admin.comments.deleteConfirm"))) return
    try {
      await deleteComment.mutateAsync(id)
      toast.success(t("admin.comments.deleted"))
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("admin.nav.comments")}</h1>

      <Tabs
        value={filter}
        onValueChange={(v) => {
          setFilter(v)
          setPage(1)
        }}
      >
        <TabsList>
          <TabsTrigger value="all">{t("admin.common.all")}</TabsTrigger>
          <TabsTrigger value="Pending">{t("admin.comments.pending")}</TabsTrigger>
          <TabsTrigger value="Approved">{t("admin.comments.approved")}</TabsTrigger>
          <TabsTrigger value="Rejected">{t("admin.comments.rejected")}</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("admin.comments.comment")}</TableHead>
              <TableHead>{t("admin.comments.author")}</TableHead>
              <TableHead>{t("admin.comments.article")}</TableHead>
              <TableHead>{t("admin.common.status")}</TableHead>
              <TableHead className="w-32" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  {t("admin.common.loading")}
                </TableCell>
              </TableRow>
            ) : data?.items.length ? (
              data.items.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="max-w-xs">
                    <p className="truncate">{c.content}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                    </p>
                  </TableCell>
                  <TableCell>{c.userName}</TableCell>
                  <TableCell className="max-w-[160px] truncate text-muted-foreground">
                    {c.articleTitle}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[c.status]}>{c.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {c.status !== "Approved" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => moderate(c.id, "Approved")}
                        >
                          <Check className="size-4 text-green-600" />
                        </Button>
                      )}
                      {c.status !== "Rejected" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => moderate(c.id, "Rejected")}
                        >
                          <X className="size-4 text-amber-600" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => remove(c.id)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  {t("admin.comments.empty")}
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
