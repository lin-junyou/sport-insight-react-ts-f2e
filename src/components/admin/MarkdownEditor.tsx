import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Markdown } from "tiptap-markdown"
import { Bold, Code, Heading2, Heading3, Italic, List, ListOrdered, Quote } from "lucide-react"
import { Toggle } from "@/components/admin/Toggle"

interface Props {
  initialValue: string
  onChange: (markdown: string) => void
}

export function MarkdownEditor({ initialValue, onChange }: Props) {
  const editor = useEditor({
    extensions: [StarterKit, Markdown.configure({ html: false })],
    content: initialValue,
    onUpdate: ({ editor }) => {
      const storage = editor.storage as unknown as {
        markdown: { getMarkdown: () => string }
      }
      onChange(storage.markdown.getMarkdown())
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-neutral dark:prose-invert max-w-none min-h-[360px] rounded-b-md border border-t-0 bg-background px-4 py-3 focus:outline-none",
      },
    },
  })

  if (!editor) return null

  return (
    <div>
      <div className="flex flex-wrap gap-1 rounded-t-md border bg-muted/40 p-1">
        <Toggle
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="size-4" />
        </Toggle>
        <Toggle
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-4" />
        </Toggle>
        <Toggle
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="size-4" />
        </Toggle>
        <Toggle
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="size-4" />
        </Toggle>
        <Toggle
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="size-4" />
        </Toggle>
        <Toggle
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="size-4" />
        </Toggle>
        <Toggle
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="size-4" />
        </Toggle>
        <Toggle
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code className="size-4" />
        </Toggle>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
