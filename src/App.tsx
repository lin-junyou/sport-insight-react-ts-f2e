import { Routes, Route } from "react-router-dom"
import { PublicLayout } from "@/layouts/PublicLayout"
import { AdminLayout } from "@/layouts/AdminLayout"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { HomePage } from "@/pages/HomePage"
import { ArticleDetailPage } from "@/pages/ArticleDetailPage"
import { SearchPage } from "@/pages/SearchPage"
import { TagPage } from "@/pages/TagPage"
import { LoginPage } from "@/pages/LoginPage"
import { RegisterPage } from "@/pages/RegisterPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { DashboardPage } from "@/pages/admin/DashboardPage"
import { AdminArticlesPage } from "@/pages/admin/AdminArticlesPage"
import { ArticleEditorPage } from "@/pages/admin/ArticleEditorPage"
import { AdminCategoriesPage } from "@/pages/admin/AdminCategoriesPage"
import { AdminTagsPage } from "@/pages/admin/AdminTagsPage"
import { AdminCommentsPage } from "@/pages/admin/AdminCommentsPage"
import { AdminMediaPage } from "@/pages/admin/AdminMediaPage"

export default function App() {
  return (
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
  )
}
