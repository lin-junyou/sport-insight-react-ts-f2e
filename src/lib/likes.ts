// Anonymous likes are tracked per-browser in localStorage so the heart can toggle
// and we avoid trivial double-likes from the same device. The server keeps the count.
const KEY = "sport-insight-likes"

export function getLikedIds(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || "[]") as string[])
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
