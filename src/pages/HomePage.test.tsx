import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { HomePage } from "@/pages/HomePage"

function renderHome() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("HomePage", () => {
  it("falls back to the default hero image when there are no featured articles", () => {
    renderHome()
    const hero = screen.getByRole("img", { name: /sport insight/i })
    expect(hero).toBeInTheDocument()
    expect(hero.getAttribute("src")).toMatch(/default/)
  })
})
