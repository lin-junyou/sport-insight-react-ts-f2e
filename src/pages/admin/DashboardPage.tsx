import { Link } from "react-router-dom"
import { Eye, FileText, FolderTree, MessageSquare, Tags, Users } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { apiErrorMessage } from "@/lib/api"
import { useDashboardStats, useSiteSettings, useUpdateSiteSettings } from "@/lib/queries"

function RegistrationSetting() {
  const { t } = useTranslation()
  const { data: settings } = useSiteSettings()
  const update = useUpdateSiteSettings()
  const open = settings?.registrationOpen ?? false

  const toggle = async () => {
    try {
      await update.mutateAsync({ registrationOpen: !open })
      toast.success(t("admin.settings.saved"))
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("admin.settings.title")}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium">{t("admin.settings.registrationOpen")}</p>
          <p className="text-xs text-muted-foreground">{t("admin.settings.registrationHint")}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={open}
          aria-label={t("admin.settings.registrationOpen")}
          onClick={toggle}
          disabled={update.isPending || !settings}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
            open ? "bg-primary" : "bg-muted-foreground/30"
          )}
        >
          <span
            className={cn(
              "inline-block size-5 transform rounded-full bg-white shadow transition-transform",
              open ? "translate-x-5" : "translate-x-0.5"
            )}
          />
        </button>
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  const { t } = useTranslation()
  const { data, isLoading } = useDashboardStats()

  const stats = [
    {
      label: t("admin.dashboard.statArticles"),
      value: data?.totalArticles,
      icon: FileText,
      hint: t("admin.dashboard.published", { count: data?.publishedArticles ?? 0 }),
    },
    { label: t("admin.dashboard.statViews"), value: data?.totalViews, icon: Eye },
    {
      label: t("admin.dashboard.statComments"),
      value: data?.totalComments,
      icon: MessageSquare,
      hint: t("admin.dashboard.pending", { count: data?.pendingComments ?? 0 }),
    },
    { label: t("admin.dashboard.statCategories"), value: data?.totalCategories, icon: FolderTree },
    { label: t("admin.dashboard.statTags"), value: data?.totalTags, icon: Tags },
    { label: t("admin.dashboard.statUsers"), value: data?.totalUsers, icon: Users },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("nav.dashboard")}</h1>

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
            <CardTitle className="text-base">{t("admin.dashboard.recentArticles")}</CardTitle>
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
                    {t("admin.dashboard.views", { count: a.viewCount })}
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">{t("admin.dashboard.noArticles")}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("admin.dashboard.recentComments")}</CardTitle>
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
              <p className="text-sm text-muted-foreground">{t("admin.dashboard.noComments")}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <RegistrationSetting />
    </div>
  )
}
