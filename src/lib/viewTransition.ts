import { flushSync } from "react-dom"

function canAnimate(): Document | null {
  const doc = typeof document !== "undefined" ? document : undefined
  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (!doc || reduced || !("startViewTransition" in doc)) return null
  return doc
}

/**
 * Runs a SYNCHRONOUS state update inside a View Transition so the change
 * cross-fades instead of snapping. `flushSync` forces React to apply the DOM
 * update within the transition callback. Falls back to a plain update where
 * the API is unavailable or motion is reduced.
 */
export function withViewTransition(update: () => void) {
  const doc = canAnimate()
  if (!doc) {
    update()
    return
  }
  doc.startViewTransition(() => flushSync(update))
}

/**
 * Variant for ASYNC updates (e.g. `i18n.changeLanguage`, which resolves once
 * the new language is applied). The transition waits for the returned promise
 * before snapshotting the new state.
 */
export function startViewTransitionAsync(update: () => Promise<unknown> | void) {
  const doc = canAnimate()
  if (!doc) {
    void update()
    return
  }
  doc.startViewTransition(() => update())
}
