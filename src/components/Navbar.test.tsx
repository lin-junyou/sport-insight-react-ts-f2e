import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Navbar } from "@/components/Navbar"
import { CommandPaletteProvider } from "@/components/CommandPalette"
import { ThemeProvider } from "@/theme/ThemeProvider"

function renderNavbar() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ThemeProvider>
        <MemoryRouter>
          <CommandPaletteProvider>
            <Navbar />
          </CommandPaletteProvider>
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

describe("Navbar", () => {
  it("renders brand and nav links", () => {
    renderNavbar()
    expect(screen.getByText("Sport Insight")).toBeInTheDocument()
    expect(screen.getByText("首頁")).toBeInTheDocument()
    expect(screen.getByText("文章")).toBeInTheDocument()
  })

  it("shows a search trigger and a sign-in button when logged out", () => {
    renderNavbar()
    expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument()
  })
})
