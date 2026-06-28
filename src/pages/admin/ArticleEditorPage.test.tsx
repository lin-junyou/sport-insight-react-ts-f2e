import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Routes, Route } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ArticleEditorPage } from "@/pages/admin/ArticleEditorPage"

function renderEditor() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={["/admin/articles/new"]}>
        <Routes>
          <Route path="/admin/articles/new" element={<ArticleEditorPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("ArticleEditorPage", () => {
  it("renders a feature-on-home switch", () => {
    renderEditor()
    expect(screen.getByRole("switch", { name: /feature on home/i })).toBeInTheDocument()
  })
})
