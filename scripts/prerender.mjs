// Build-time SSG / prerender.
//
// Runs after `vite build`. Fetches content from the API and writes static HTML
// per route with real <head> meta (SEO/SMO: title, description, Open Graph,
// Twitter cards), JSON-LD (SEO/AEO), and the article body text inside #root so
// non-JS crawlers and LLM/answer engines (AEO/GEO) see the content. The SPA still
// hydrates over it for real users.
//
// Also emits sitemap.xml and llms.txt. robots.txt ships statically in public/.
//
// Env:
//   VITE_SITE_URL        Public site origin used for canonical/OG URLs (no trailing slash).
//   PRERENDER_API_URL    API base used at build time (default http://localhost:5080/api).

import { readFile, writeFile, mkdir } from "node:fs/promises"
import { join, resolve, sep } from "node:path"
import { marked } from "marked"
import sanitizeHtml from "sanitize-html"

const DIST = "dist"
const SITE_URL = (process.env.VITE_SITE_URL || "https://sportinsight.example").replace(/\/$/, "")
const API_URL = (process.env.PRERENDER_API_URL || "http://localhost:5080/api").replace(/\/$/, "")
const API_ORIGIN = new URL(API_URL).origin
const BRAND = "Sport Insight"
const OG_DEFAULT = `${SITE_URL}/og-default.png`
const ogLocale = (lang) => (lang === "zh-TW" ? "zh_TW" : "en_US")

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

const absUrl = (u) => (!u ? null : /^https?:\/\//.test(u) ? u : API_ORIGIN + u)

async function apiGet(path) {
  const res = await fetch(API_URL + path)
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`)
  const json = await res.json()
  return json && typeof json === "object" && "data" in json ? json.data : json
}

/** Build a full HTML document from the dist template + per-page SEO data. */
function buildPage(template, page) {
  const {
    lang = "en",
    title,
    description,
    canonical,
    image,
    type = "website",
    jsonLd,
    bodyHtml = "",
    publishedTime,
    modifiedTime,
    alternates = [],
  } = page

  const fullTitle = title === BRAND ? title : `${title} | ${BRAND}`
  const head = [
    `<title>${esc(fullTitle)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<meta property="og:type" content="${esc(type)}" />`,
    `<meta property="og:site_name" content="${esc(BRAND)}" />`,
    `<meta property="og:title" content="${esc(fullTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:locale" content="${esc(ogLocale(lang))}" />`,
    `<meta property="og:image" content="${esc(image || OG_DEFAULT)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image || OG_DEFAULT)}" />`,
    publishedTime ? `<meta property="article:published_time" content="${esc(publishedTime)}" />` : "",
    modifiedTime ? `<meta property="article:modified_time" content="${esc(modifiedTime)}" />` : "",
    jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(jsonLd)
          .replace(/</g, "\\u003c")
          .replace(/>/g, "\\u003e")
          .replace(/&/g, "\\u0026")}</script>`
      : "",
    ...alternates.map(
      (a) => `<link rel="alternate" hreflang="${esc(a.hreflang)}" href="${esc(a.href)}" />`
    ),
  ]
    .filter(Boolean)
    .join("\n    ")

  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${esc(lang)}">`)
    .replace(/<title>.*?<\/title>\s*/s, "")
    .replace(/<meta\s+name="description"[^>]*>\s*/s, "")
    .replace("</head>", `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`)
}

// Sanitize author markdown → HTML (marked passes raw HTML through by default).
function renderContent(md) {
  return sanitizeHtml(marked.parse(md || ""), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "figure",
      "figcaption",
      "h1",
      "h2",
    ]),
    allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ["src", "alt"] },
  })
}

async function emit(routePath, html) {
  const dir = routePath === "/" ? DIST : join(DIST, routePath)
  // Guard against a malicious/odd slug escaping the output dir (path traversal).
  const root = resolve(DIST)
  const target = resolve(dir)
  if (target !== root && !target.startsWith(root + sep)) {
    throw new Error(`Refusing to write outside dist: ${routePath}`)
  }
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, "index.html"), html)
}

async function run() {
  const template = await readFile(join(DIST, "index.html"), "utf8")

  // ---- Articles ----
  const list = await apiGet("/articles?pageSize=1000")
  const items = list.items ?? []
  const articles = []
  for (const a of items) {
    const detail = await apiGet(`/articles/${a.slug}?trackView=false`)
    articles.push(detail)
  }

  const orgLogo = `${SITE_URL}/favicon.svg`
  const publisher = {
    "@type": "Organization",
    name: BRAND,
    logo: { "@type": "ImageObject", url: orgLogo },
  }

  for (const a of articles) {
    const canonical = `${SITE_URL}/articles/${a.slug}`
    // hreflang: link this article to its other-language versions (translation group).
    const trans = a.translations || []
    let alternates = []
    if (trans.length) {
      const all = [{ language: a.language, slug: a.slug }, ...trans]
      const enVersion = all.find((u) => u.language === "en")
      alternates = [
        ...all.map((u) => ({ hreflang: u.language, href: `${SITE_URL}/articles/${u.slug}` })),
        {
          hreflang: "x-default",
          href: enVersion ? `${SITE_URL}/articles/${enVersion.slug}` : canonical,
        },
      ]
    }
    const image = absUrl(a.coverImageUrl) || undefined
    const contentHtml = renderContent(a.contentMarkdown)
    const bodyHtml = `<article><h1>${esc(a.title)}</h1><p>${esc(a.summary)}</p>${contentHtml}</article>`
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      description: a.summary,
      ...(image ? { image: [image] } : {}),
      datePublished: a.publishedAt || a.createdAt,
      dateModified: a.updatedAt,
      author: { "@type": "Person", name: a.authorName },
      publisher,
      mainEntityOfPage: canonical,
      articleSection: a.categoryName,
      inLanguage: a.language,
      keywords: (a.tags || []).map((t) => t.name).join(", "),
    }
    await emit(`articles/${a.slug}`, buildPage(template, {
      lang: a.language || "en",
      title: a.title,
      description: a.summary,
      canonical,
      image,
      type: "article",
      jsonLd,
      bodyHtml,
      publishedTime: a.publishedAt || a.createdAt,
      modifiedTime: a.updatedAt,
      alternates,
    }))
  }

  // ---- Tags ----
  let tags = []
  try {
    tags = (await apiGet("/tags")) || []
  } catch {
    tags = []
  }
  for (const tag of tags) {
    const canonical = `${SITE_URL}/tags/${tag.slug}`
    await emit(`tags/${tag.slug}`, buildPage(template, {
      lang: tag.language || "en",
      title: `#${tag.name}`,
      description: `Articles tagged ${tag.name} on ${BRAND}.`,
      canonical,
      type: "website",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `#${tag.name}`,
        url: canonical,
      },
      bodyHtml: `<h1>#${esc(tag.name)}</h1>`,
    }))
  }

  // ---- Home ----
  const homeDesc =
    "Evidence-based articles on training science, nutrition, wearable tech, and athlete performance."
  const recent = articles
    .slice(0, 20)
    .map((a) => `<li><a href="${SITE_URL}/articles/${esc(a.slug)}">${esc(a.title)}</a> — ${esc(a.summary)}</li>`)
    .join("")
  await emit("/", buildPage(template, {
    lang: "en",
    title: BRAND,
    description: homeDesc,
    canonical: `${SITE_URL}/`,
    type: "website",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: BRAND,
      url: `${SITE_URL}/`,
      description: homeDesc,
      publisher,
    },
    bodyHtml: `<h1>${esc(BRAND)}</h1><p>${esc(homeDesc)}</p><ul>${recent}</ul>`,
  }))

  // ---- sitemap.xml ----
  const urls = [
    { loc: `${SITE_URL}/`, priority: "1.0" },
    ...articles.map((a) => ({
      loc: `${SITE_URL}/articles/${a.slug}`,
      lastmod: (a.updatedAt || a.createdAt || "").slice(0, 10),
      priority: "0.8",
    })),
    ...tags.map((t) => ({ loc: `${SITE_URL}/tags/${t.slug}`, priority: "0.4" })),
  ]
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}<priority>${u.priority}</priority></url>`
      )
      .join("\n") +
    `\n</urlset>\n`
  await writeFile(join(DIST, "sitemap.xml"), sitemap)

  // ---- rss.xml ----
  const rssItems = articles
    .slice(0, 50)
    .map((a) => {
      const link = `${SITE_URL}/articles/${a.slug}`
      const date = new Date(a.publishedAt || a.createdAt).toUTCString()
      return (
        `    <item>\n` +
        `      <title>${esc(a.title)}</title>\n` +
        `      <link>${esc(link)}</link>\n` +
        `      <guid isPermaLink="true">${esc(link)}</guid>\n` +
        `      <description>${esc(a.summary)}</description>\n` +
        `      <pubDate>${date}</pubDate>\n` +
        `    </item>`
      )
    })
    .join("\n")
  const rss =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
    `  <channel>\n` +
    `    <title>${esc(BRAND)}</title>\n` +
    `    <link>${SITE_URL}/</link>\n` +
    `    <description>${esc(homeDesc)}</description>\n` +
    `    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />\n` +
    rssItems +
    `\n  </channel>\n</rss>\n`
  await writeFile(join(DIST, "rss.xml"), rss)

  // ---- llms.txt (GEO/AEO) ----
  const llms =
    `# ${BRAND}\n\n> ${homeDesc}\n\n` +
    `Site: ${SITE_URL}/\nSitemap: ${SITE_URL}/sitemap.xml\n\n## Articles\n\n` +
    articles
      .map((a) => `- [${a.title}](${SITE_URL}/articles/${a.slug}): ${a.summary}`)
      .join("\n") +
    "\n"
  await writeFile(join(DIST, "llms.txt"), llms)

  // ---- robots.txt ----
  await writeFile(
    join(DIST, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  )

  console.log(
    `Prerendered ${articles.length} articles, ${tags.length} tags + home, sitemap.xml, llms.txt (site: ${SITE_URL})`
  )
}

run().catch((err) => {
  console.error("[prerender] failed:", err.message)
  process.exit(1)
})
