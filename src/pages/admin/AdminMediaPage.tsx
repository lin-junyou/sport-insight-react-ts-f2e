import { useState } from "react"
import { Copy, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { SimplePagination } from "@/components/SimplePagination"
import { apiErrorMessage } from "@/lib/api"
import { useDeleteMedia, useMedia, useUploadMedia } from "@/lib/queries"

export function AdminMediaPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useMedia({ page, pageSize: 24 })
  const uploadMedia = useUploadMedia()
  const deleteMedia = useDeleteMedia()

  const onUpload = async (file: File) => {
    try {
      await uploadMedia.mutateAsync(file)
      toast.success("Uploaded")
    } catch (err) {
      toast.error(apiErrorMessage(err, "Upload failed"))
    }
  }

  const copyUrl = (url: string) => {
    const absolute = url.startsWith("http") ? url : `${window.location.origin}${url}`
    navigator.clipboard.writeText(absolute)
    toast.success("URL copied")
  }

  const remove = async (id: string) => {
    if (!confirm("Delete this file?")) return
    try {
      await deleteMedia.mutateAsync(id)
      toast.success("Deleted")
    } catch (err) {
      toast.error(apiErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Media library</h1>
        <Button asChild disabled={uploadMedia.isPending}>
          <label className="cursor-pointer">
            <Upload className="mr-1 size-4" /> Upload
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
            />
          </label>
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : data?.items.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {data.items.map((m) => (
            <Card key={m.id} className="group overflow-hidden p-0">
              <div className="aspect-square bg-muted">
                <img src={m.url} alt={m.fileName} className="size-full object-cover" />
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="truncate text-xs text-muted-foreground">{m.fileName}</span>
                <div className="flex shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => copyUrl(m.url)}
                  >
                    <Copy className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => remove(m.id)}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">
          No media yet. Upload your first image.
        </div>
      )}

      {data && (
        <SimplePagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
      )}
    </div>
  )
}
