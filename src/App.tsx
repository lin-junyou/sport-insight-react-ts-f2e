import { lazy, Suspense, type ComponentType } from "react"
import { Routes, Route } from "react-router-dom"
import { PublicLayout } from "@/layouts/PublicLayout"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { GlobalProgressBar } from "@/components/GlobalProgressBar"
import { HomePage } from "@/pages/HomePage"

// Code-split everything except the landing page + shell. The admin area (TipTap
// editor, tables) and the article reader (markdown + syntax highlighting) load
// on demand instead of bloating the initial bundle.
const named = (loader: () => Promise<Record<string, unknown>>, key: string) =>
  lazy(() => loader().then((m) => ({ default: m[key] as ComponentType })))

const ArticleDetailPage = named(() => import("@/pages/ArticleDetailPage"), "ArticleDetailPage")
const SearchPage = named(() => import("@/pages/SearchPage"), "SearchPage")
const TagPage = named(() => import("@/pages/TagPage"), "TagPage")
const LoginPage = named(() => import("@/pages/LoginPage"), "LoginPage")
const RegisterPage = named(() => import("@/pages/RegisterPage"), "RegisterPage")
const NotFoundPage = named(() => import("@/pages/NotFoundPage"), "NotFoundPage")
const AdminLayout = named(() => import("@/layouts/AdminLayout"), "AdminLayout")
const DashboardPage = named(() => import("@/pages/admin/DashboardPage"), "DashboardPage")
const AdminArticlesPage = named(
  () => import("@/pages/admin/AdminArticlesPage"),
  "AdminArticlesPage"
)
const ArticleEditorPage = named(
  () => import("@/pages/admin/ArticleEditorPage"),
  "ArticleEditorPage"
)
const AdminCategoriesPage = named(
  () => import("@/pages/admin/AdminCategoriesPage"),
  "AdminCategoriesPage"
)
const AdminTagsPage = named(() => import("@/pages/admin/AdminTagsPage"), "AdminTagsPage")
const AdminCommentsPage = named(
  () => import("@/pages/admin/AdminCommentsPage"),
  "AdminCommentsPage"
)
const AdminMediaPage = named(() => import("@/pages/admin/AdminMediaPage"), "AdminMediaPage")

function PageLoader() {
  return <div className="px-4 py-20 text-center text-sm text-muted-foreground">…</div>
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <GlobalProgressBar />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="articles/:slug" element={<ArticleDetailPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="tags/:slug" element={<TagPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute requireStaff />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="articles" element={<AdminArticlesPage />} />
            <Route path="articles/new" element={<ArticleEditorPage />} />
            <Route path="articles/:id/edit" element={<ArticleEditorPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="tags" element={<AdminTagsPage />} />
            <Route path="comments" element={<AdminCommentsPage />} />
            <Route path="media" element={<AdminMediaPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
