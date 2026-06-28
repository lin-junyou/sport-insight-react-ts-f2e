import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Routes, Route } from "react-router-dom"
import { AdminLayout } from "@/layouts/AdminLayout"
import { ThemeProvider } from "@/theme/ThemeProvider"

function renderAdminLayout() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  )
}

describe("AdminLayout", () => {
  it("exposes a mobile hamburger that opens a nav menu", async () => {
    const user = userEvent.setup()
    renderAdminLayout()

    const hamburger = screen.getByRole("button", { name: /open menu/i })
    expect(hamburger).toBeInTheDocument()

    await user.click(hamburger)

    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByRole("link", { name: /dashboard/i })).toBeInTheDocument()
    expect(within(dialog).getByRole("link", { name: /articles/i })).toBeInTheDocument()
    expect(within(dialog).getByRole("link", { name: /media/i })).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: /sign out/i })).toBeInTheDocument()
  })
})
