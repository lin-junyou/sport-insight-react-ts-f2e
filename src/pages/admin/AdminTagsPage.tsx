import { useState } from "react"
import { Hash, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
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
      toast.success("Tag created")
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  const remove = async (id: string, tagName: string) => {
    if (!confirm(`Delete tag "${tagName}"?`)) return
    try {
      await deleteTag.mutateAsync(id)
      toast.success("Tag deleted")
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tags</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add a tag</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tag name"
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
              <Plus className="mr-1 size-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All tags</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : tags?.length ? (
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span
                  key={t.id}
                  className="flex items-center gap-1 rounded-full border bg-background py-1 pr-1 pl-3 text-sm"
                >
                  <Hash className="size-3 text-muted-foreground" />
                  {t.name}
                  <span className="text-xs text-muted-foreground">
                    {t.language} · {t.articleCount}
                  </span>
                  <button
                    onClick={() => remove(t.id, t.name)}
                    className="ml-1 flex size-5 items-center justify-center rounded-full hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3 text-destructive" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No tags yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
