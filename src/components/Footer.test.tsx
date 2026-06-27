import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { Footer } from "@/components/Footer"

describe("Footer", () => {
  it("renders brand and column headings", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    )
    expect(screen.getByRole("img", { name: "Sport Insight" })).toBeInTheDocument()
    expect(screen.getByText("Explore")).toBeInTheDocument()
    expect(screen.getByText("Resources")).toBeInTheDocument()
  })

  it("links to home and search", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    )
    const links = screen.getAllByRole("link")
    expect(links.some((a) => a.getAttribute("href") === "/")).toBe(true)
    expect(links.some((a) => a.getAttribute("href") === "/search")).toBe(true)
  })
})
