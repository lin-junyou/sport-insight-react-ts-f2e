import { Link } from "react-router-dom"
import { Eye, FileText, FolderTree, MessageSquare, Tags, Users } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useDashboardStats } from "@/lib/queries"

export function DashboardPage() {
  const { data, isLoading } = useDashboardStats()

  const stats = [
    {
      label: "Articles",
      value: data?.totalArticles,
      icon: FileText,
      hint: `${data?.publishedArticles ?? 0} published`,
    },
    { label: "Total views", value: data?.totalViews, icon: Eye },
    {
      label: "Comments",
      value: data?.totalComments,
      icon: MessageSquare,
      hint: `${data?.pendingComments ?? 0} pending`,
    },
    { label: "Categories", value: data?.totalCategories, icon: FolderTree },
    { label: "Tags", value: data?.totalTags, icon: Tags },
    { label: "Users", value: data?.totalUsers, icon: Users },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{s.value ?? 0}</div>
              )}
              {s.hint && <p className="text-xs text-muted-foreground">{s.hint}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent articles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recentArticles.length ? (
              data.recentArticles.map((a) => (
                <Link
                  key={a.id}
                  to={`/admin/articles/${a.id}/edit`}
                  className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                >
                  <span className="truncate">{a.title}</span>
                  <span className="ml-2 shrink-0 text-xs text-muted-foreground">
                    {a.viewCount} views
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No articles yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent comments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recentComments.length ? (
              data.recentComments.map((c) => (
                <div key={c.id} className="rounded-md px-2 py-1.5 text-sm">
                  <p className="truncate">{c.content}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.userName} on {c.articleTitle} ·{" "}
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No comments yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
