import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Rss } from "lucide-react"
import logo from "@/assets/sport-insight-logo.png"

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
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="inline-flex shrink-0">
            <img src={logo} alt={t("brand")} className="size-40 object-contain" />
          </Link>
          <div className="max-w-xs">
            <p className="font-semibold text-foreground">{t("brand")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("footer.tagline")}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-10 sm:gap-16 lg:pl-8">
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
      </div>
      <div className="border-t py-6 text-center text-xs text-muted-foreground">
        {t("footer.builtWith", { year: new Date().getFullYear() })}
      </div>
    </footer>
  )
}
