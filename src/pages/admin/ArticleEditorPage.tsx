import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Upload } from "lucide-react"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { MarkdownEditor } from "@/components/admin/MarkdownEditor"
import { supportedLanguages } from "@/i18n"
import { cn } from "@/lib/utils"
import { apiErrorMessage } from "@/lib/api"
import {
  useAdminArticle,
  useAdminArticles,
  useCategories,
  useCreateArticle,
  useUpdateArticle,
  useUploadMedia,
} from "@/lib/queries"
import type { ArticleStatus } from "@/lib/types"

export function ArticleEditorPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [language, setLanguage] = useState("en")
  // Category options are scoped to the article's language (you can't tag an English
  // article with a Chinese category).
  const { data: categories } = useCategories(language)
  const { data: article, isLoading } = useAdminArticle(id)
  const createArticle = useCreateArticle()
  const updateArticle = useUpdateArticle(id ?? "")
  const uploadMedia = useUploadMedia()

  const [title, setTitle] = useState("")
  const [summary, setSummary] = useState("")
  const [coverImageUrl, setCoverImageUrl] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [tagsInput, setTagsInput] = useState("")
  const [statusValue, setStatusValue] = useState<ArticleStatus>("Draft")
  const [content, setContent] = useState("")
  const [ready, setReady] = useState(!isEdit)
  // hreflang: link this article as a translation of another (other-language) article.
  const [translationOf, setTranslationOf] = useState("")
  const [isFeatured, setIsFeatured] = useState(false)
  const { data: adminArticles } = useAdminArticles({ pageSize: 100 })
  const translationOptions = (adminArticles?.items ?? []).filter(
    (a) => a.language !== language && a.id !== id
  )

  useEffect(() => {
    if (isEdit && article && !ready) {
      setTitle(article.title)
      setSummary(article.summary)
      setCoverImageUrl(article.coverImageUrl ?? "")
      setLanguage(article.language)
      setCategoryId(article.categoryId)
      setTagsInput(article.tags.map((tag) => tag.name).join(", "))
      setStatusValue(article.status)
      setContent(article.contentMarkdown)
      setIsFeatured(article.isFeatured)
      setReady(true)
    }
  }, [isEdit, article, ready])

  useEffect(() => {
    if (!categoryId && categories?.length) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  // Pre-select the translation link from the loaded article's sibling translations.
  useEffect(() => {
    if (isEdit && article?.translations?.length && adminArticles && !translationOf) {
      const slugs = new Set(article.translations.map((tr) => tr.slug))
      const match = adminArticles.items.find((a) => slugs.has(a.slug))
      if (match) setTranslationOf(match.id)
    }
  }, [isEdit, article, adminArticles, translationOf])

  const onUploadCover = async (file: File) => {
    try {
      const media = await uploadMedia.mutateAsync(file)
      setCoverImageUrl(media.url)
      toast.success(t("admin.editor.coverUploaded"))
    } catch (err) {
      toast.error(apiErrorMessage(err, t("admin.common.uploadFailed")))
    }
  }

  const save = async (publish?: boolean) => {
    if (!title.trim()) return toast.error(t("admin.editor.titleRequired"))
    if (!categoryId) return toast.error(t("admin.editor.categoryRequired"))
    if (!content.trim()) return toast.error(t("admin.editor.contentRequired"))

    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      contentMarkdown: content,
      coverImageUrl: coverImageUrl || null,
      categoryId,
      tags: tagsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      status: (publish ? "Published" : statusValue) as ArticleStatus,
      language,
      translationOfArticleId: translationOf || null,
      isFeatured,
    }

    try {
      if (isEdit) {
        await updateArticle.mutateAsync(payload)
        toast.success(t("admin.editor.updated"))
      } else {
        await createArticle.mutateAsync(payload)
        toast.success(t("admin.editor.created"))
      }
      navigate("/admin/articles")
    } catch (err) {
      toast.error(apiErrorMessage(err, t("admin.editor.saveFailed")))
    }
  }

  if (isEdit && isLoading) {
    return <p className="text-muted-foreground">{t("admin.editor.loading")}</p>
  }

  const saving = createArticle.isPending || updateArticle.isPending

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate("/admin/articles")}>
          <ArrowLeft className="mr-1 size-4" /> {t("admin.common.back")}
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => save(false)} disabled={saving}>
            {statusValue === "Published" ? t("admin.common.save") : t("admin.editor.saveDraft")}
          </Button>
          <Button onClick={() => save(true)} disabled={saving}>
            {t("admin.editor.publish")}
          </Button>
        </div>
      </div>

      <h1 className="text-2xl font-bold">
        {isEdit ? t("admin.editor.editTitle") : t("admin.editor.newTitle")}
      </h1>

      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="space-y-2">
            <Label htmlFor="title">{t("admin.common.title")}</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="summary">{t("admin.editor.summary")}</Label>
            <Textarea
              id="summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("language.label")}</Label>
            <Select
              value={language}
              onValueChange={(v) => {
                setLanguage(v)
                setCategoryId("")
              }}
            >
              <SelectTrigger className="sm:max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(supportedLanguages).map(([code, label]) => (
                  <SelectItem key={code} value={code}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{t("admin.editor.translationOf")}</Label>
            <Select
              value={translationOf || "none"}
              onValueChange={(v) => setTranslationOf(v === "none" ? "" : v)}
            >
              <SelectTrigger className="sm:max-w-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("admin.editor.translationNone")}</SelectItem>
                {translationOptions.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    [{a.language}] {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{t("admin.editor.translationHint")}</p>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <Label>{t("admin.editor.featured")}</Label>
              <p className="text-xs text-muted-foreground">{t("admin.editor.featuredHint")}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isFeatured}
              aria-label={t("admin.editor.featured")}
              onClick={() => setIsFeatured((v) => !v)}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                isFeatured ? "bg-primary" : "bg-input"
              )}
            >
              <span
                className={cn(
                  "inline-block size-5 transform rounded-full bg-white transition-transform",
                  isFeatured ? "translate-x-5" : "translate-x-0.5"
                )}
              />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("admin.common.category")}</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder={t("admin.editor.selectCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t("admin.common.status")}</Label>
              <Select value={statusValue} onValueChange={(v) => setStatusValue(v as ArticleStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">{t("admin.editor.statusDraft")}</SelectItem>
                  <SelectItem value="Published">{t("admin.common.published")}</SelectItem>
                  <SelectItem value="Archived">{t("admin.editor.statusArchived")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">{t("admin.editor.tagsLabel")}</Label>
            <Input
              id="tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder={t("admin.editor.tagsPlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("admin.editor.coverImage")}</Label>
            <div className="flex gap-2">
              <Input
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder={t("admin.editor.coverPlaceholder")}
              />
              <Button variant="outline" asChild disabled={uploadMedia.isPending}>
                <label className="cursor-pointer">
                  <Upload className="mr-1 size-4" />
                  {t("admin.common.upload")}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && onUploadCover(e.target.files[0])}
                  />
                </label>
              </Button>
            </div>
            {coverImageUrl && (
              <img
                src={coverImageUrl}
                alt="cover preview"
                className="mt-2 aspect-[16/9] w-full max-w-sm rounded-lg object-cover"
              />
            )}
          </div>

          <div className="space-y-2">
            <Label>{t("admin.editor.content")}</Label>
            {ready && <MarkdownEditor initialValue={content} onChange={setContent} />}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
