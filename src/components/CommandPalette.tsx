import { createContext, useCallback, useContext, useEffect, useState } from "react"
import type { ReactNode } from "react"
import { Command } from "cmdk"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Search } from "lucide-react"
import { useCategories } from "@/lib/queries"

interface CommandPaletteContextValue {
  open: () => void
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null)

export function useCommandPalette() {
  const ctx = useContext(CommandPaletteContext)
  if (!ctx) throw new Error("useCommandPalette must be used within CommandPaletteProvider")
  return ctx
}

function Item({ children, onSelect }: { children: ReactNode; onSelect: () => void }) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center rounded-md px-2 py-2 text-sm aria-selected:bg-accent aria-selected:text-accent-foreground"
    >
      {children}
    </Command.Item>
  )
}

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)
  const [query, setQuery] = useState("")
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  // Only fetch categories once the palette has been opened (it's the sole
  // consumer on pages without a sidebar); the shared query key keeps it cached.
  const { data: categories } = useCategories(i18n.language, hasOpened)

  useEffect(() => {
    if (open) setHasOpened(true)
  }, [open])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const go = useCallback(
    (to: string) => {
      setOpen(false)
      setQuery("")
      navigate(to)
    },
    [navigate]
  )

  return (
    <CommandPaletteContext.Provider value={{ open: () => setOpen(true) }}>
      {children}
      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label="Command Menu"
        overlayClassName="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        contentClassName="fixed top-[20%] left-1/2 z-50 w-[90vw] max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 text-muted-foreground" />
          <Command.Input
            value={query}
            onValueChange={setQuery}
            placeholder={t("command.placeholder")}
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Command.List className="max-h-80 overflow-y-auto p-2">
          <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
            {t("command.noResults")}
          </Command.Empty>
          <Command.Group
            heading={t("command.navigation")}
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground"
          >
            <Item onSelect={() => go("/")}>{t("nav.home")}</Item>
            <Item onSelect={() => go("/search")}>{t("command.allArticles")}</Item>
          </Command.Group>
          {categories?.length ? (
            <Command.Group
              heading={t("command.categories")}
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground"
            >
              {categories.map((c) => (
                <Item key={c.id} onSelect={() => go(`/?category=${c.slug}`)}>
                  {c.name}
                </Item>
              ))}
            </Command.Group>
          ) : null}
          {query.trim() ? (
            <Command.Group
              heading={t("nav.search")}
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground"
            >
              <Item onSelect={() => go(`/search?q=${encodeURIComponent(query.trim())}`)}>
                {t("command.searchFor", { query: query.trim() })}
              </Item>
            </Command.Group>
          ) : null}
        </Command.List>
      </Command.Dialog>
    </CommandPaletteContext.Provider>
  )
}
