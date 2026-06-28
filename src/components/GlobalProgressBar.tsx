import { useEffect, useState } from "react"
import { useIsFetching, useIsMutating } from "@tanstack/react-query"

/**
 * Thin YouTube-style loading bar pinned to the top of the viewport. It ramps
 * toward 90% while any query or mutation is in flight, then fills and fades
 * out when activity settles — giving a lightweight "something is loading" cue.
 */
export function GlobalProgressBar() {
  const busy = useIsFetching() + useIsMutating() > 0
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (busy) {
      setProgress((p) => (p === 0 ? 12 : p))
      const id = window.setInterval(() => {
        setProgress((p) => (p < 90 ? p + (90 - p) * 0.15 : p))
      }, 200)
      return () => window.clearInterval(id)
    }
    // Idle: snap to 100% (if it was running), then reset after the fade.
    setProgress((p) => (p > 0 ? 100 : 0))
    const id = window.setTimeout(() => setProgress(0), 350)
    return () => window.clearTimeout(id)
  }, [busy])

  if (progress === 0) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5">
      <div
        className="h-full bg-primary shadow-[0_0_8px] shadow-primary/50 transition-[width,opacity] duration-300 ease-out"
        style={{ width: `${progress}%`, opacity: progress >= 100 ? 0 : 1 }}
      />
    </div>
  )
}
