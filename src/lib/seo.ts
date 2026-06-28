import { useEffect } from "react"

const BRAND = "Sport Insight"

function setMeta(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute("name", name)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
}

/**
 * Client-side document title + meta description for SPA navigation.
 * (Crawlers/social/LLMs get the per-route tags from the SSG prerender; this keeps
 * the tab title and meta in sync as the user navigates within the app.)
 */
export function useSeo({ title, description }: { title?: string; description?: string }) {
  useEffect(() => {
    document.title = !title || title === BRAND ? BRAND : `${title} | ${BRAND}`
    if (description) setMeta("description", description)
  }, [title, description])
}
