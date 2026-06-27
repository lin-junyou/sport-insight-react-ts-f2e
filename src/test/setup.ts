import "@testing-library/jest-dom"
import i18n from "@/i18n"

// Force a deterministic UI language for tests (default detection would vary).
i18n.changeLanguage("en")

// cmdk uses ResizeObserver internally; polyfill it for jsdom
if (!global.ResizeObserver) {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

// cmdk uses scrollIntoView on list items; polyfill it for jsdom
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}

// mock window.matchMedia for theme provider tests
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
})
