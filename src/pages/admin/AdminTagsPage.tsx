import { useState } from "react"
import { Hash, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { supportedLanguages } from "@/i18n"
import { apiErrorMessage } from "@/lib/api"
import { useAllTags, useCreateTag, useDeleteTag } from "@/lib/queries"

export function AdminTagsPage() {
  const { t } = useTranslation()
  const { data: tags, isLoading } = useAllTags()
  const createTag = useCreateTag()
  const deleteTag = useDeleteTag()
  const [name, setName] = useState("")
  const [language, setLanguage] = useState("en")

  const add = async () => {
    if (!name.trim()) return
    try {
      await createTag.mutateAsync({ name: name.trim(), language })
      setName("")
      toast.success(t("admin.tags.created"))
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  const remove = async (id: string, tagName: string) => {
    if (!confirm(t("admin.tags.deleteConfirm", { name: tagName }))) return
    try {
      await deleteTag.mutateAsync(id)
      toast.success(t("admin.tags.deleted"))
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("admin.tags.title")}</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("admin.tags.addTag")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("admin.tags.namePlaceholder")}
              onKeyDown={(e) => e.key === "Enter" && add()}
              className="max-w-xs"
            />
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-36">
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
            <Button onClick={add} disabled={createTag.isPending}>
              <Plus className="mr-1 size-4" /> {t("admin.common.add")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("admin.tags.allTags")}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">{t("admin.common.loading")}</p>
          ) : tags?.length ? (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag.id}
                  className="flex items-center gap-1 rounded-full border bg-background py-1 pr-1 pl-3 text-sm"
                >
                  <Hash className="size-3 text-muted-foreground" />
                  {tag.name}
                  <span className="text-xs text-muted-foreground">
                    {tag.language} · {tag.articleCount}
                  </span>
                  <button
                    onClick={() => remove(tag.id, tag.name)}
                    className="ml-1 flex size-5 items-center justify-center rounded-full hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3 text-destructive" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("admin.tags.empty")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
