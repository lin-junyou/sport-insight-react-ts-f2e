import { useRef, useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { apiErrorMessage } from "@/lib/api"
import { useAddComment, useAddGuestComment, useComments } from "@/lib/queries"
import { useAuth } from "@/store/auth"
import type { Comment } from "@/lib/types"

function CommentItem({ comment }: { comment: Comment }) {
  return (
    <div className="flex gap-3">
      <Avatar className="size-9">
        <AvatarFallback>{comment.userName.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{comment.userName}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
        </div>
        <p className="mt-1 text-sm whitespace-pre-wrap">{comment.content}</p>
        {comment.replies.length > 0 && (
          <div className="mt-4 space-y-4 border-l pl-4">
            {comment.replies.map((r) => (
              <CommentItem key={r.id} comment={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function LoggedInCommentForm({ articleId }: { articleId: string }) {
  const { t } = useTranslation()
  const addComment = useAddComment(articleId)
  const [content, setContent] = useState("")

  const submit = async () => {
    if (!content.trim()) return
    try {
      await addComment.mutateAsync({ content })
      setContent("")
      toast.success(t("comments.success"))
    } catch (err) {
      toast.error(apiErrorMessage(err, t("comments.error")))
    }
  }

  return (
    <div className="mb-8 space-y-3">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t("comments.placeholder")}
        rows={3}
      />
      <Button onClick={submit} disabled={addComment.isPending || !content.trim()}>
        {addComment.isPending ? t("comments.posting") : t("comments.postButton")}
      </Button>
    </div>
  )
}

function GuestCommentForm({ articleId }: { articleId: string }) {
  const { t } = useTranslation()
  const addGuest = useAddGuestComment(articleId)
  const [name, setName] = useState("")
  const [content, setContent] = useState("")
  const [token, setToken] = useState("")
  const turnstileRef = useRef<TurnstileInstance>(null)
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined

  const resetWidget = () => {
    setToken("")
    turnstileRef.current?.reset()
  }

  const submit = async () => {
    if (!name.trim() || !content.trim()) return
    if (siteKey && !token) {
      toast.error(t("comments.verifyRequired"))
      return
    }
    try {
      await addGuest.mutateAsync({
        guestName: name.trim(),
        content: content.trim(),
        turnstileToken: token,
      })
      setName("")
      setContent("")
      resetWidget()
      toast.success(t("comments.pendingSuccess"))
    } catch (err) {
      resetWidget()
      toast.error(apiErrorMessage(err, t("comments.error")))
    }
  }

  return (
    <div className="mb-8 space-y-3">
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("comments.namePlaceholder")}
        className="max-w-xs"
      />
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t("comments.placeholder")}
        rows={3}
      />
      {siteKey && (
        <Turnstile
          ref={turnstileRef}
          siteKey={siteKey}
          onSuccess={setToken}
          onExpire={() => setToken("")}
          onError={() => setToken("")}
          options={{ theme: "auto" }}
        />
      )}
      <Button onClick={submit} disabled={addGuest.isPending || !name.trim() || !content.trim()}>
        {addGuest.isPending ? t("comments.posting") : t("comments.postButton")}
      </Button>
      <p className="text-xs text-muted-foreground">{t("comments.pendingNote")}</p>
    </div>
  )
}

export function CommentSection({ articleId }: { articleId: string }) {
  const { t } = useTranslation()
  const { data: comments, isLoading } = useComments(articleId)
  const accessToken = useAuth((s) => s.accessToken)

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-semibold">
        {comments ? t("comments.titleWithCount", { count: comments.length }) : t("comments.title")}
      </h2>

      {accessToken ? (
        <LoggedInCommentForm articleId={articleId} />
      ) : (
        <GuestCommentForm articleId={articleId} />
      )}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t("comments.loading")}</p>
      ) : comments?.length ? (
        <div className="space-y-6">
          {comments.map((c) => (
            <CommentItem key={c.id} comment={c} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t("comments.empty")}</p>
      )}
    </section>
  )
}
