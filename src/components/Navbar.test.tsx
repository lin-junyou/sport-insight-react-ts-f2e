import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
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
    expect(screen.getByText("Home")).toBeInTheDocument()
    expect(screen.getByText("Articles")).toBeInTheDocument()
  })

  it("shows a search trigger and no auth UI on the public navbar", () => {
    renderNavbar()
    expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /sign in/i })).not.toBeInTheDocument()
    expect(screen.queryByText("Sign in")).not.toBeInTheDocument()
  })

  it("hamburger button opens sheet with nav links only", async () => {
    const user = userEvent.setup()
    renderNavbar()

    const hamburger = screen.getByRole("button", { name: /open menu/i })
    expect(hamburger).toBeInTheDocument()

    await user.click(hamburger)

    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByText("Home")).toBeInTheDocument()
    expect(within(dialog).getByText("Articles")).toBeInTheDocument()
    expect(within(dialog).queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument()
  })
})
