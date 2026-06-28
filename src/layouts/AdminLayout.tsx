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
  LogOut,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/ThemeToggle"
import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { useAuth } from "@/store/auth"
import type { UserDto } from "@/lib/types"

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-accent hover:text-foreground"
  )

function initials(user: UserDto | null) {
  return (user?.displayName || user?.email || "?").charAt(0).toUpperCase()
}

export function AdminLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuth((s) => s.user)
  const clear = useAuth((s) => s.clear)
  const [mobileOpen, setMobileOpen] = useState(false)

  const logout = () => {
    clear()
    navigate("/")
  }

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
        <header className="flex h-16 items-center justify-between gap-2 border-b bg-background px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-2">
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
              <SheetContent side="left" className="flex w-72 flex-col p-0">
                <SheetHeader className="border-b">
                  <SheetTitle>{t("admin.nav.cms")}</SheetTitle>
                </SheetHeader>
                <nav className="flex-1 space-y-1 overflow-y-auto p-3">
                  {navItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={navLinkClass}
                      onClick={() => setMobileOpen(false)}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
                <div className="space-y-3 border-t p-3">
                  <div className="flex items-center gap-3 px-1">
                    <Avatar className="size-9">
                      {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                      <AvatarFallback>{initials(user)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{user?.displayName}</p>
                      <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>
                  <SheetClose asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={() => navigate("/")}
                    >
                      <ArrowLeft className="mr-2 size-4" /> {t("admin.nav.backToSite")}
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button variant="outline" className="w-full justify-start" onClick={logout}>
                      <LogOut className="mr-2 size-4" /> {t("nav.signOut")}
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <span className="hidden truncate text-sm text-muted-foreground sm:inline">
              {t("admin.nav.welcome", { name: user?.displayName })}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  aria-label={t("admin.nav.account")}
                >
                  <Avatar className="size-8">
                    {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                    <AvatarFallback>{initials(user)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="truncate font-medium">{user?.displayName}</span>
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    {user?.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate("/")}>
                  <ArrowLeft className="mr-2 size-4" /> {t("admin.nav.backToSite")}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={logout}>
                  <LogOut className="mr-2 size-4" /> {t("nav.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
