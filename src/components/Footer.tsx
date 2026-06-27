import { Link } from "react-router-dom"
import { Activity, Rss } from "lucide-react"

const columns = [
  {
    heading: "探索",
    links: [
      { label: "首頁", to: "/" },
      { label: "全部文章", to: "/search" },
    ],
  },
  {
    heading: "資源",
    links: [
      { label: "登入", to: "/login" },
      { label: "註冊", to: "/register" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="size-5" />
            </span>
            Sport Insight
          </Link>
          <p className="text-sm text-muted-foreground">
            運動科學、訓練、穿戴科技與選手表現的實證內容。
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.heading}>
            <h3 className="mb-3 text-sm font-semibold">{col.heading}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.to + l.label}>
                  <Link to={l.to} className="transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-3 text-sm font-semibold">訂閱</h3>
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Rss className="size-4" /> RSS
          </a>
        </div>
      </div>
      <div className="border-t py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Sport Insight. Built with .NET &amp; React.
      </div>
    </footer>
  )
}
