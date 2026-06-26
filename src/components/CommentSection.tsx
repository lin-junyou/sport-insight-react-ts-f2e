import { useState } from "react"
import { Link } from "react-router-dom"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { apiErrorMessage } from "@/lib/api"
import { useAddComment, useComments } from "@/lib/queries"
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

export function CommentSection({ articleId }: { articleId: string }) {
  const { data: comments, isLoading } = useComments(articleId)
  const addComment = useAddComment(articleId)
  const accessToken = useAuth((s) => s.accessToken)
  const [content, setContent] = useState("")

  const submit = async () => {
    if (!content.trim()) return
    try {
      await addComment.mutateAsync({ content })
      setContent("")
      toast.success("Comment posted")
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not post comment"))
    }
  }

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-semibold">
        Comments {comments ? `(${comments.length})` : ""}
      </h2>

      {accessToken ? (
        <div className="mb-8 space-y-3">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            rows={3}
          />
          <Button onClick={submit} disabled={addComment.isPending || !content.trim()}>
            {addComment.isPending ? "Posting..." : "Post comment"}
          </Button>
        </div>
      ) : (
        <p className="mb-8 rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
          <Link to="/login" className="text-primary hover:underline">
            Sign in
          </Link>{" "}
          to join the conversation.
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading comments...</p>
      ) : comments?.length ? (
        <div className="space-y-6">
          {comments.map((c) => (
            <CommentItem key={c.id} comment={c} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Be the first to comment.</p>
      )}
    </section>
  )
}
