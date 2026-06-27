import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { CommandPaletteProvider, useCommandPalette } from "@/components/CommandPalette"

function OpenButton() {
  const { open } = useCommandPalette()
  return <button onClick={open}>open-palette</button>
}

function renderPalette() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <CommandPaletteProvider>
          <OpenButton />
        </CommandPaletteProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("CommandPalette", () => {
  it("opens on Cmd+K and shows the search input", () => {
    renderPalette()
    expect(screen.queryByPlaceholderText(/Search articles/i)).not.toBeInTheDocument()
    fireEvent.keyDown(document, { key: "k", metaKey: true })
    expect(screen.getByPlaceholderText(/Search articles/i)).toBeInTheDocument()
  })

  it("opens via the useCommandPalette().open() hook", () => {
    renderPalette()
    fireEvent.click(screen.getByText("open-palette"))
    expect(screen.getByPlaceholderText(/Search articles/i)).toBeInTheDocument()
  })
})
