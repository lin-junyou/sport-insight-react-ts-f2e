import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Activity, Rss } from "lucide-react"

const columns = [
  {
    heading: "footer.explore",
    links: [
      { labelKey: "nav.home", to: "/" },
      { labelKey: "command.allArticles", to: "/search" },
    ],
  },
  {
    heading: "footer.resources",
    links: [
      { labelKey: "nav.signIn", to: "/login" },
      { labelKey: "footer.register", to: "/register" },
    ],
  },
]

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="mt-16 border-t bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="size-5" />
            </span>
            {t("brand")}
          </Link>
          <p className="text-sm text-muted-foreground">{t("footer.tagline")}</p>
        </div>

        {columns.map((col) => (
          <div key={col.heading}>
            <h3 className="mb-3 text-sm font-semibold">{t(col.heading)}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="transition-colors hover:text-foreground">
                    {t(l.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-3 text-sm font-semibold">{t("footer.subscribe")}</h3>
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Rss className="size-4" /> {t("footer.rss")}
          </a>
        </div>
      </div>
      <div className="border-t py-6 text-center text-xs text-muted-foreground">
        {t("footer.builtWith", { year: new Date().getFullYear() })}
      </div>
    </footer>
  )
}
