// Rough reading-time estimate that handles both CJK (characters) and
// space-delimited languages (words).
export function readingMinutes(markdown: string): number {
  const text = markdown || ""
  const cjk = (text.match(/[一-鿿぀-ヿ가-힯]/g) || []).length
  const words = (text.replace(/[一-鿿぀-ヿ가-힯]/g, " ").match(/\b[\w'-]+\b/g) || []).length
  return Math.max(1, Math.round(cjk / 350 + words / 200))
}
