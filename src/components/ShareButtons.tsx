import { Link2 } from "lucide-react"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"

export function ShareButtons({ title }: { title: string }) {
  const { t } = useTranslation()
  const url = typeof window !== "undefined" ? window.location.href : ""
  const enc = encodeURIComponent

  const targets = [
    { label: "X", href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: "LINE", href: `https://social-plugins.line.me/lineit/share?url=${enc(url)}` },
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success(t("article.linkCopied"))
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">{t("article.share")}</span>
      {targets.map((s) => (
        <Button key={s.label} variant="outline" size="sm" asChild>
          <a href={s.href} target="_blank" rel="noopener noreferrer">
            {s.label}
          </a>
        </Button>
      ))}
      <Button variant="outline" size="sm" onClick={copy}>
        <Link2 className="mr-1 size-4" /> {t("article.copyLink")}
      </Button>
    </div>
  )
}
