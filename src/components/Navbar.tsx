import { useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Activity, LayoutDashboard, LogOut, Menu, Search, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ThemeToggle } from "@/components/ThemeToggle"
import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { useCommandPalette } from "@/components/CommandPalette"
import { useAuth } from "@/store/auth"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
  SheetTrigger,
} from "@/components/ui/sheet"

const navLinks = [
  { key: "home", to: "/" },
  { key: "articles", to: "/search" },
]

export function Navbar() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { open } = useCommandPalette()
  const user = useAuth((s) => s.user)
  const accessToken = useAuth((s) => s.accessToken)
  const clear = useAuth((s) => s.clear)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isStaff = (user?.roles ?? []).some((r) => r === "Admin" || r === "Editor")

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("nav.openMenu")}
              className="sm:hidden"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col">
            <SheetHeader>
              <SheetTitle>{t("brand")}</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 p-4">
              {navLinks.map((l) => (
                <SheetClose key={l.to} asChild>
                  <NavLink
                    to={l.to}
                    end={l.to === "/"}
                    className={({ isActive }) =>
                      `rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-foreground ${
                        isActive ? "text-foreground" : "text-muted-foreground"
                      }`
                    }
                  >
                    {t(`nav.${l.key}`)}
                  </NavLink>
                </SheetClose>
              ))}
            </nav>

            <div className="mt-auto border-t p-4">
              {accessToken && user ? (
                <div className="space-y-1">
                  <div className="px-3 py-1.5">
                    <p className="text-sm font-medium">{user.displayName}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  {isStaff && (
                    <SheetClose asChild>
                      <NavLink
                        to="/admin"
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <LayoutDashboard className="size-4" /> {t("nav.dashboard")}
                      </NavLink>
                    </SheetClose>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      clear()
                      navigate("/")
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <LogOut className="size-4" /> {t("nav.signOut")}
                  </button>
                </div>
              ) : (
                <SheetClose asChild>
                  <NavLink
                    to="/login"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <User className="size-4" /> {t("nav.signIn")}
                  </NavLink>
                </SheetClose>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Activity className="size-5" />
          </span>
          <span>{t("brand")}</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-foreground ${
                  isActive ? "text-foreground" : "text-muted-foreground"
                }`
              }
            >
              {t(`nav.${l.key}`)}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={open}
          aria-label={t("nav.search")}
          className="ml-auto flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted"
        >
          <Search className="size-4" />
          <span className="hidden md:inline">{t("nav.search")}</span>
          <kbd className="ml-2 hidden rounded border bg-background px-1.5 font-mono text-xs md:inline">
            ⌘K
          </kbd>
        </button>

        <LanguageSwitcher />
        <ThemeToggle />

        <div className="hidden items-center gap-2 sm:flex">
          {accessToken && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="size-8">
                    <AvatarFallback>{user.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5 text-sm">
                  <p className="font-medium">{user.displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                {isStaff && (
                  <DropdownMenuItem onClick={() => navigate("/admin")}>
                    <LayoutDashboard className="mr-2 size-4" /> {t("nav.dashboard")}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => {
                    clear()
                    navigate("/")
                  }}
                >
                  <LogOut className="mr-2 size-4" /> {t("nav.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => navigate("/login")} size="sm">
              <User className="mr-1 size-4" /> {t("nav.signIn")}
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
