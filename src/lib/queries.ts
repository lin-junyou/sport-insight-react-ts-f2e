import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { api } from "@/lib/api"
import type {
  AdminComment,
  ArticleDetail,
  ArticleListItem,
  ArticleSort,
  ArticleStatus,
  Category,
  Comment,
  DashboardStats,
  LikeResult,
  MediaFile,
  PagedResult,
  SiteSettings,
  TagListItem,
} from "@/lib/types"

export interface ArticleQueryParams {
  page?: number
  pageSize?: number
  categorySlug?: string
  tagSlug?: string
  search?: string
  sort?: ArticleSort
  status?: ArticleStatus
}

export interface ArticleInput {
  title: string
  summary: string
  contentMarkdown: string
  coverImageUrl?: string | null
  categoryId: string
  tags: string[]
  status: ArticleStatus
  language: string
  translationOfArticleId?: string | null
  isFeatured: boolean
}

// ---------- Site settings ----------
export function useSiteSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await api.get<SiteSettings>("/settings")).data,
  })
}

export function useUpdateSiteSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { registrationOpen: boolean }) =>
      (await api.put<SiteSettings>("/admin/settings", input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  })
}

// ---------- Public ----------
// Public reads are scoped to the current UI language; switching language refetches.
export function useArticles(params: ArticleQueryParams) {
  const { i18n } = useTranslation()
  const lang = i18n.language
  return useQuery({
    queryKey: ["articles", { ...params, lang }],
    queryFn: async () => {
      const res = await api.get<PagedResult<ArticleListItem>>("/articles", {
        params: { ...params, lang },
      })
      return res.data
    },
  })
}

export function useArticle(slug: string) {
  return useQuery({
    queryKey: ["article", slug],
    queryFn: async () => {
      const res = await api.get<ArticleDetail>(`/articles/${slug}`)
      return res.data
    },
    enabled: !!slug,
  })
}

// Featured articles for the home carousel — scoped to the current UI language.
// `enabled` lets the caller skip the request when the carousel won't render
// (e.g. on a category-filtered home view).
export function useFeaturedArticles(take = 5, enabled = true) {
  const { i18n } = useTranslation()
  const lang = i18n.language
  return useQuery({
    queryKey: ["articles", "featured", take, lang],
    queryFn: async () =>
      (await api.get<ArticleListItem[]>("/articles/featured", { params: { lang, take } })).data,
    enabled,
  })
}

// Pass a language to scope categories (public/editor); omit for all (admin management).
export function useCategories(lang?: string, enabled = true) {
  return useQuery({
    queryKey: ["categories", lang ?? "all"],
    queryFn: async () =>
      (await api.get<Category[]>("/categories", { params: lang ? { lang } : undefined })).data,
    enabled,
  })
}

export function usePopularTags(take = 16) {
  const { i18n } = useTranslation()
  const lang = i18n.language
  return useQuery({
    queryKey: ["tags", "popular", take, lang],
    queryFn: async () =>
      (await api.get<TagListItem[]>("/tags/popular", { params: { take, lang } })).data,
  })
}

export function useComments(articleId: string | undefined) {
  return useQuery({
    queryKey: ["comments", articleId],
    queryFn: async () => (await api.get<Comment[]>(`/articles/${articleId}/comments`)).data,
    enabled: !!articleId,
  })
}

export function useAddComment(articleId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { content: string; parentCommentId?: string | null }) =>
      (await api.post<Comment>(`/articles/${articleId}/comments`, input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", articleId] }),
  })
}

// Anonymous comment — requires a guest name + a Cloudflare Turnstile token.
// Created as Pending (awaits moderation), so it won't appear until approved.
export function useAddGuestComment(articleId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      content: string
      guestName: string
      turnstileToken: string
      parentCommentId?: string | null
    }) => (await api.post<Comment>(`/articles/${articleId}/comments/guest`, input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", articleId] }),
  })
}

export function useToggleLike(articleId: string, slug: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => (await api.post<LikeResult>(`/articles/${articleId}/like`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["article", slug] }),
  })
}

// Anonymous like — increments/decrements a public counter (no login). Caller tracks
// its own liked state in localStorage; we don't invalidate the article query (that
// endpoint tracks a view), so read the returned likeCount instead.
export function useGuestLike(articleId: string) {
  return useMutation({
    mutationFn: async (liked: boolean) =>
      (await api.post<LikeResult>(`/articles/${articleId}/like/guest`, { liked })).data,
  })
}

// ---------- Admin: articles ----------
export function useAdminArticles(params: ArticleQueryParams) {
  return useQuery({
    queryKey: ["admin", "articles", params],
    queryFn: async () =>
      (await api.get<PagedResult<ArticleListItem>>("/admin/articles", { params })).data,
  })
}

export function useAdminArticle(id: string | undefined) {
  return useQuery({
    queryKey: ["admin", "article", id],
    queryFn: async () => (await api.get<ArticleDetail>(`/admin/articles/${id}`)).data,
    enabled: !!id,
  })
}

export function useCreateArticle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: ArticleInput) =>
      (await api.post<ArticleDetail>("/admin/articles", input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "articles"] }),
  })
}

export function useUpdateArticle(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: ArticleInput) =>
      (await api.put<ArticleDetail>(`/admin/articles/${id}`, input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "articles"] })
      qc.invalidateQueries({ queryKey: ["admin", "article", id] })
    },
  })
}

export function useDeleteArticle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/articles/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "articles"] }),
  })
}

// Lightweight featured toggle for the admin list — flips only the IsFeatured flag.
export function useSetArticleFeatured() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      api.patch(`/admin/articles/${id}/featured`, { isFeatured }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "articles"] })
      qc.invalidateQueries({ queryKey: ["articles", "featured"] })
    },
  })
}

// ---------- Admin: categories ----------
export function useCreateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { name: string; description?: string; language: string }) =>
      (await api.post<Category>("/admin/categories", input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  })
}

export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: {
      id: string
      name: string
      description?: string
      language: string
    }) => (await api.put<Category>(`/admin/categories/${id}`, input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  })
}

export function useDeleteCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/categories/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  })
}

// ---------- Admin: tags ----------
export function useAllTags() {
  return useQuery({
    queryKey: ["tags", "all"],
    queryFn: async () => (await api.get<TagListItem[]>("/tags")).data,
  })
}

export function useCreateTag() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { name: string; language: string }) =>
      (await api.post<TagListItem>("/admin/tags", input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tags"] }),
  })
}

export function useDeleteTag() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/tags/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tags"] }),
  })
}

// ---------- Admin: comments ----------
export function useAdminComments(params: { page?: number; pageSize?: number; status?: string }) {
  return useQuery({
    queryKey: ["admin", "comments", params],
    queryFn: async () =>
      (await api.get<PagedResult<AdminComment>>("/admin/comments", { params })).data,
  })
}

export function useSetCommentStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      api.put(`/admin/comments/${id}/status`, JSON.stringify(status), {
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "comments"] }),
  })
}

export function useDeleteComment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/comments/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "comments"] }),
  })
}

// ---------- Admin: media ----------
export function useMedia(params: { page?: number; pageSize?: number }) {
  return useQuery({
    queryKey: ["admin", "media", params],
    queryFn: async () => (await api.get<PagedResult<MediaFile>>("/admin/media", { params })).data,
  })
}

export function useUploadMedia() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData()
      form.append("file", file)
      return (await api.post<MediaFile>("/admin/media", form)).data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "media"] }),
  })
}

export function useDeleteMedia() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/media/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "media"] }),
  })
}

// ---------- Admin: dashboard ----------
export function useDashboardStats() {
  return useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => (await api.get<DashboardStats>("/admin/dashboard/stats")).data,
  })
}
