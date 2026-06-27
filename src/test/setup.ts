import "@testing-library/jest-dom"

// cmdk uses ResizeObserver internally; polyfill it for jsdom
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// cmdk uses scrollIntoView on list items; polyfill it for jsdom
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}
