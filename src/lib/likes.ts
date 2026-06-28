// Anonymous likes are tracked per-browser in localStorage so the heart can toggle
// and we avoid trivial double-likes from the same device. The server keeps the count.
const KEY = "sport-insight-likes"

export function getLikedIds(): Set<string> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) || "[]")
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [])
  } catch {
    return new Set()
  }
}

export function setLiked(id: string, liked: boolean) {
  const ids = getLikedIds()
  if (liked) ids.add(id)
  else ids.delete(id)
  localStorage.setItem(KEY, JSON.stringify([...ids]))
}
