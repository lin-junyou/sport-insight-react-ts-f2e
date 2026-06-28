import { useState } from "react"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getLikedIds, setLiked as persistLiked } from "@/lib/likes"
import { useGuestLike } from "@/lib/queries"

export function LikeButton({
  articleId,
  initialCount,
}: {
  articleId: string
  initialCount: number
}) {
  const { t } = useTranslation()
  const [count, setCount] = useState(initialCount)
  const [liked, setLiked] = useState(() => getLikedIds().has(articleId))
  const guestLike = useGuestLike(articleId)

  const onLike = async () => {
    const next = !liked
    // Optimistic toggle.
    setLiked(next)
    persistLiked(articleId, next)
    setCount((c) => Math.max(0, c + (next ? 1 : -1)))
    try {
      const res = await guestLike.mutateAsync(next)
      setCount(res.likeCount)
    } catch {
      // Revert on failure.
      setLiked(!next)
      persistLiked(articleId, !next)
      setCount((c) => Math.max(0, c + (next ? -1 : 1)))
      toast.error(t("article.likeError"))
    }
  }

  return (
    <Button variant={liked ? "default" : "outline"} onClick={onLike} disabled={guestLike.isPending}>
      <Heart className={cn("mr-2 size-4", liked && "fill-current")} />
      {t("article.likes", { count })}
    </Button>
  )
}
