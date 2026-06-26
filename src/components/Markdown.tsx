import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import rehypeRaw from "rehype-raw"
import "highlight.js/styles/github-dark.css"

export function Markdown({ content }: { content: string }) {
  return (
    <div className="prose max-w-none prose-neutral dark:prose-invert prose-headings:scroll-mt-24 prose-a:text-primary prose-pre:bg-zinc-900 prose-pre:text-zinc-100 prose-img:rounded-lg">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeHighlight]}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
