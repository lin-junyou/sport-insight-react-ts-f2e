import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Upload } from "lucide-react"
import { toast } from "sonner"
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
import { apiErrorMessage } from "@/lib/api"
import {
  useAdminArticle,
  useCategories,
  useCreateArticle,
  useUpdateArticle,
  useUploadMedia,
} from "@/lib/queries"
import type { ArticleStatus } from "@/lib/types"

export function ArticleEditorPage() {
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

  useEffect(() => {
    if (isEdit && article && !ready) {
      setTitle(article.title)
      setSummary(article.summary)
      setCoverImageUrl(article.coverImageUrl ?? "")
      setLanguage(article.language)
      setCategoryId(article.categoryId)
      setTagsInput(article.tags.map((t) => t.name).join(", "))
      setStatusValue(article.status)
      setContent(article.contentMarkdown)
      setReady(true)
    }
  }, [isEdit, article, ready])

  useEffect(() => {
    if (!categoryId && categories?.length) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  const onUploadCover = async (file: File) => {
    try {
      const media = await uploadMedia.mutateAsync(file)
      setCoverImageUrl(media.url)
      toast.success("Cover uploaded")
    } catch (err) {
      toast.error(apiErrorMessage(err, "Upload failed"))
    }
  }

  const save = async (publish?: boolean) => {
    if (!title.trim()) return toast.error("Title is required")
    if (!categoryId) return toast.error("Select a category")
    if (!content.trim()) return toast.error("Content is required")

    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      contentMarkdown: content,
      coverImageUrl: coverImageUrl || null,
      categoryId,
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: (publish ? "Published" : statusValue) as ArticleStatus,
      language,
    }

    try {
      if (isEdit) {
        await updateArticle.mutateAsync(payload)
        toast.success("Article updated")
      } else {
        await createArticle.mutateAsync(payload)
        toast.success("Article created")
      }
      navigate("/admin/articles")
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not save article"))
    }
  }

  if (isEdit && isLoading) {
    return <p className="text-muted-foreground">Loading article...</p>
  }

  const saving = createArticle.isPending || updateArticle.isPending

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate("/admin/articles")}>
          <ArrowLeft className="mr-1 size-4" /> Back
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => save(false)} disabled={saving}>
            Save {statusValue === "Published" ? "" : "draft"}
          </Button>
          <Button onClick={() => save(true)} disabled={saving}>
            Publish
          </Button>
        </div>
      </div>

      <h1 className="text-2xl font-bold">{isEdit ? "Edit article" : "New article"}</h1>

      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="summary">Summary</Label>
            <Textarea
              id="summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>Language</Label>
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

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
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
              <Label>Status</Label>
              <Select value={statusValue} onValueChange={(v) => setStatusValue(v as ArticleStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Published">Published</SelectItem>
                  <SelectItem value="Archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input
              id="tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="VO2 Max, Recovery, Strength"
            />
          </div>

          <div className="space-y-2">
            <Label>Cover image</Label>
            <div className="flex gap-2">
              <Input
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://... or upload"
              />
              <Button variant="outline" asChild disabled={uploadMedia.isPending}>
                <label className="cursor-pointer">
                  <Upload className="mr-1 size-4" />
                  Upload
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
            <Label>Content</Label>
            {ready && <MarkdownEditor initialValue={content} onChange={setContent} />}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
