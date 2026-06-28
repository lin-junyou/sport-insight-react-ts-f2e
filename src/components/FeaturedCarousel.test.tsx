import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { FeaturedCarousel } from "@/components/FeaturedCarousel"
import type { ArticleListItem } from "@/lib/types"

function make(id: string, title: string, slug: string): ArticleListItem {
  return {
    id,
    title,
    slug,
    summary: `${title} summary`,
    coverImageUrl: null,
    status: "Published",
    language: "en",
    categoryName: "Tech",
    categorySlug: "tech",
    authorName: "Author",
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    isFeatured: true,
    tags: [],
    publishedAt: "2026-01-01T00:00:00Z",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  }
}

const renderC = (items: ArticleListItem[]) =>
  render(
    <MemoryRouter>
      <FeaturedCarousel articles={items} />
    </MemoryRouter>
  )

describe("FeaturedCarousel", () => {
  it("renders a slide per article linking to the article", () => {
    renderC([make("1", "Alpha", "alpha"), make("2", "Beta", "beta")])
    expect(screen.getByText("Alpha")).toBeInTheDocument()
    expect(screen.getByText("Beta")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Alpha/ })).toHaveAttribute("href", "/articles/alpha")
  })

  it("shows prev/next controls when multiple slides", () => {
    renderC([make("1", "Alpha", "alpha"), make("2", "Beta", "beta")])
    expect(screen.getByRole("button", { name: /next slide/i })).toBeInTheDocument()
  })

  it("hides controls for a single slide", () => {
    renderC([make("1", "Alpha", "alpha")])
    expect(screen.queryByRole("button", { name: /next slide/i })).not.toBeInTheDocument()
  })
})
