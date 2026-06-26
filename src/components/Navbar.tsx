import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Activity, LayoutDashboard, LogOut, Search, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ThemeToggle } from "@/components/ThemeToggle"
import { useAuth } from "@/store/auth"

export function Navbar() {
  const navigate = useNavigate()
  const user = useAuth((s) => s.user)
  const accessToken = useAuth((s) => s.accessToken)
  const clear = useAuth((s) => s.clear)
  const [search, setSearch] = useState("")

  const isStaff = (user?.roles ?? []).some((r) => r === "Admin" || r === "Editor")

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) navigate(`/search?q=${encodeURIComponent(search.trim())}`)
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Activity className="size-5" />
          </span>
          <span className="hidden sm:inline">Sport Insight</span>
        </Link>

        <form onSubmit={onSearch} className="relative ml-auto w-full max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="pl-9"
          />
        </form>

        <ThemeToggle />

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
                  <LayoutDashboard className="mr-2 size-4" /> Dashboard
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => {
                  clear()
                  navigate("/")
                }}
              >
                <LogOut className="mr-2 size-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button onClick={() => navigate("/login")} size="sm">
            <User className="mr-1 size-4" /> Sign in
          </Button>
        )}
      </div>
    </header>
  )
}
