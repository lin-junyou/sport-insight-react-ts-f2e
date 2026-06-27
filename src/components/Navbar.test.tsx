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

  it("shows a search trigger and a sign-in button when logged out", () => {
    renderNavbar()
    expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument()
  })

  it("hamburger button opens sheet with nav links", async () => {
    const user = userEvent.setup()
    renderNavbar()

    const hamburger = screen.getByRole("button", { name: /open menu/i })
    expect(hamburger).toBeInTheDocument()

    await user.click(hamburger)

    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByText("Home")).toBeInTheDocument()
    expect(within(dialog).getByText("Articles")).toBeInTheDocument()
  })

  it("includes a sign-in link inside the mobile menu when logged out", async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole("button", { name: /open menu/i }))

    const dialog = await screen.findByRole("dialog")
    const signIn = within(dialog).getByRole("link", { name: /sign in/i })
    expect(signIn).toBeInTheDocument()
    expect(signIn).toHaveAttribute("href", "/login")
  })
})
