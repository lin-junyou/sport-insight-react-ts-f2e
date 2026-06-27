import { useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import {
  FileText,
  FolderTree,
  Image,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Tags,
  ArrowLeft,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ThemeToggle } from "@/components/ThemeToggle"
import { useAuth } from "@/store/auth"

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-accent hover:text-foreground"
  )

export function AdminLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuth((s) => s.user)
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    { to: "/admin", label: t("nav.dashboard"), icon: LayoutDashboard, end: true },
    { to: "/admin/articles", label: t("nav.articles"), icon: FileText },
    { to: "/admin/categories", label: t("admin.nav.categories"), icon: FolderTree },
    { to: "/admin/tags", label: t("admin.nav.tags"), icon: Tags },
    { to: "/admin/comments", label: t("admin.nav.comments"), icon: MessageSquare },
    { to: "/admin/media", label: t("admin.nav.media"), icon: Image },
  ]

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-60 flex-col border-r bg-background md:flex">
        <div className="flex h-16 items-center border-b px-6 font-semibold">
          {t("admin.nav.cms")}
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t p-3">
          <Button variant="ghost" className="w-full justify-start" onClick={() => navigate("/")}>
            <ArrowLeft className="mr-2 size-4" /> {t("admin.nav.backToSite")}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("nav.openMenu")}
                  className="md:hidden"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col">
                <SheetHeader>
                  <SheetTitle>{t("admin.nav.cms")}</SheetTitle>
                </SheetHeader>
                <nav className="flex-1 space-y-1 p-3">
                  {navItems.map((item) => (
                    <SheetClose asChild key={item.to}>
                      <NavLink to={item.to} end={item.end} className={navLinkClass}>
                        <item.icon className="size-4" />
                        {item.label}
                      </NavLink>
                    </SheetClose>
                  ))}
                </nav>
                <div className="border-t p-3">
                  <SheetClose asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={() => navigate("/")}
                    >
                      <ArrowLeft className="mr-2 size-4" /> {t("admin.nav.backToSite")}
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <span className="text-sm text-muted-foreground">
              {t("admin.nav.welcome", { name: user?.displayName })}
            </span>
          </div>
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
