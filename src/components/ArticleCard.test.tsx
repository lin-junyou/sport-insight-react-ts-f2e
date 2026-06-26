import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { ArticleCard } from "@/components/ArticleCard"
import type { ArticleListItem } from "@/lib/types"

const article: ArticleListItem = {
  id: "1",
  title: "Wearable Sensors and VO2 Max",
  slug: "wearable-sensors",
  summary: "How wearables estimate aerobic capacity.",
  coverImageUrl: null,
  status: "Published",
  categoryName: "Wearable Tech",
  categorySlug: "wearable-tech",
  authorName: "Alice",
  viewCount: 42,
  likeCount: 3,
  commentCount: 1,
  tags: [{ id: "t1", name: "VO2 Max", slug: "vo2-max" }],
  publishedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

function renderCard() {
  return render(
    <MemoryRouter>
      <ArticleCard article={article} />
    </MemoryRouter>
  )
}

describe("ArticleCard", () => {
  it("renders title, category and author", () => {
    renderCard()
    expect(screen.getByText("Wearable Sensors and VO2 Max")).toBeInTheDocument()
    expect(screen.getByText("Wearable Tech")).toBeInTheDocument()
    expect(screen.getByText(/Alice/)).toBeInTheDocument()
  })

  it("links to the article detail page", () => {
    renderCard()
    const links = screen.getAllByRole("link")
    expect(links.some((a) => a.getAttribute("href") === "/articles/wearable-sensors")).toBe(true)
  })

  it("shows engagement counts", () => {
    renderCard()
    expect(screen.getByText("42")).toBeInTheDocument()
    expect(screen.getByText("3")).toBeInTheDocument()
  })
})
