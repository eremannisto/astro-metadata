import { describe, expect, it } from "vitest"

import { checkAssets, checkHead, checkSite, parseHead } from "../../src/lib/checks.js"
import type { Check, PageAssets, SitePage } from "../../src/lib/checks.js"
import { ASSET_RULES, RULES, SITE_RULES } from "../../src/lib/rules.js"
import { change, GOOD, sitePage } from "./lib/page.ts"

const DESCRIPTION =
  '<meta name="description" content="A page about &quot;things&quot; > stuff, with enough words to describe it.">'
const SCHEMA = '{"@context":"https://schema.org","@type":"WebSite"}'

/**
 * Returns the page with one more tag at the end of the head.
 */
function add(tag: string): string {
  return change("</head>", `${tag}</head>`)
}

/**
 * Returns the page with a JSON-LD item in place of the WebSite item.
 */
function schema(item: Record<string, unknown>): string {
  return change(SCHEMA, JSON.stringify({ "@context": "https://schema.org", ...item }))
}

/**
 * Returns the page with the og:image size replaced.
 */
function imageSize(width: number, height: number): string {
  return change('content="1200"', `content="${width}"`).replace(
    'content="630"',
    `content="${height}"`
  )
}

/** For each rule of `RULES`: a page with the problem of the rule. */
const HEAD_CASES: Record<string, string> = {
  "title-missing": change("<title>Hello &amp; welcome</title>", ""),
  "title-duplicate": change("</title>", "</title><title>Two</title>"),
  "title-long": change("Hello &amp; welcome", "x".repeat(61)),
  "charset-missing": change('<meta charset="UTF-8">', ""),
  "viewport-missing": change(
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    ""
  ),
  "lang-missing": change('<html lang="en">', "<html>"),
  "lang-invalid": change('<html lang="en">', '<html lang="en_US">'),
  "placeholder-title": change("Hello &amp; welcome", "undefined | My Site"),
  "placeholder-description": change(
    'content="A page about things."',
    'content="{{ description }}"'
  ),
  "favicon-missing": change('<link rel="icon" href="/favicon.ico">', ""),
  "apple-touch-icon-missing": change(
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    ""
  ),
  "json-ld-invalid": change(SCHEMA, "{broken"),
  "json-ld-context": change(SCHEMA, '{"@type":"WebSite"}'),
  "json-ld-required": schema({ "@type": "Event", name: "Opening" }),
  "json-ld-breadcrumb": schema({
    "@type": "BreadcrumbList",
    itemListElement: [{ "@type": "ListItem", name: "Home" }],
  }),
  "json-ld-article": schema({ "@type": "BlogPosting", headline: "Hello" }),
  noindex: add('<meta name="robots" content="noindex">'),
  "description-missing": change(DESCRIPTION, ""),
  "description-long": change(DESCRIPTION, `<meta name="description" content="${"y".repeat(161)}">`),
  "description-short": change(DESCRIPTION, '<meta name="description" content="Too short.">'),
  "description-duplicate": add(DESCRIPTION),
  "canonical-missing": change('<link rel="canonical" href="https://example.com/hello">', ""),
  "canonical-duplicate": add('<link rel="canonical" href="https://example.com/other">'),
  "canonical-relative": change(
    'rel="canonical" href="https://example.com/hello"',
    'rel="canonical" href="/hello"'
  ),
  "og-title-missing": change('<meta property="og:title" content="Hello">', ""),
  "og-description-missing": change(
    '<meta property="og:description" content="A page about things.">',
    ""
  ),
  "og-url-mismatch": change(
    'content="https://example.com/hello"',
    'content="https://example.com/other"'
  ),
  "og-locale-mismatch": add('<meta property="og:locale" content="fi_FI">'),
  "og-image-missing": change('<meta property="og:image" content="https://example.com/og.jpg">', ""),
  "og-image-relative": change('content="https://example.com/og.jpg"', 'content="/og.jpg"'),
  "og-image-http": change(
    'content="https://example.com/og.jpg"',
    'content="http://example.com/og.jpg"'
  ),
  "og-image-size-missing": change('<meta property="og:image:height" content="630">', ""),
  "og-image-too-small": imageSize(100, 100),
  "og-image-small": imageSize(400, 210),
  "og-image-ratio": imageSize(800, 800),
  "og-image-alt-missing": change('<meta property="og:image:alt" content="A welcome sign">', ""),
  "twitter-card-missing": change('<meta name="twitter:card" content="summary_large_image">', ""),
  "twitter-card-invalid": change('content="summary_large_image"', 'content="large"'),
  "hreflang-x-default": change(
    '<link rel="alternate" hreflang="x-default" href="https://example.com/hello">',
    ""
  ),
  "hreflang-self": change(
    'hreflang="en" href="https://example.com/hello"',
    'hreflang="en" href="https://example.com/en"'
  ).replace(
    'hreflang="x-default" href="https://example.com/hello"',
    'hreflang="x-default" href="https://example.com/en"'
  ),
  "hreflang-relative": change('href="https://example.com/fi/hello"', 'href="/fi/hello"'),
  "hreflang-duplicate": add(
    '<link rel="alternate" hreflang="fi" href="https://example.com/fi/other">'
  ),
}

const IMAGE = {
  url: "https://example.com/og.jpg",
  ok: true,
  type: "image/jpeg",
  bytes: 1000,
  width: 1200,
  height: 630,
}

/** For each rule of `ASSET_RULES`: the loaded files with the problem of the rule. */
const ASSET_CASES: Record<string, PageAssets> = {
  "og-image-not-found": { image: { url: IMAGE.url, ok: false, status: 404 }, icons: [] },
  "og-image-svg": { image: { ...IMAGE, type: "image/svg+xml" }, icons: [] },
  "og-image-format": { image: { ...IMAGE, type: "image/gif" }, icons: [] },
  "og-image-file-large": { image: { ...IMAGE, bytes: 900 * 1024 }, icons: [] },
  "og-image-size-mismatch": { image: { ...IMAGE, height: 600 }, icons: [] },
  "favicon-not-found": { image: IMAGE, icons: [{ url: "/favicon.ico", ok: false }] },
}

const LINKS = { en: "https://example.com/en", fi: "https://example.com/fi" }

/** For each rule of `SITE_RULES`: the pages with the problem of the rule. */
const SITE_CASES: Record<string, SitePage[]> = {
  "title-not-unique": [sitePage("/a", "Same"), sitePage("/b", "Same")],
  "description-not-unique": [sitePage("/a", "First"), sitePage("/b", "Second")],
  "canonical-not-page": [{ ...sitePage("/a", "First"), url: "https://example.com/b" }],
  "hreflang-no-return": [sitePage("/en", "English", LINKS), sitePage("/fi", "Suomi")],
}

/**
 * Returns the ids of the checks.
 */
function ids(checks: Check[]): string[] {
  return checks.map((check) => {
    return check.id
  })
}

describe("rules", () => {
  it("has a test case for each rule", () => {
    const tested = [
      ...Object.keys(HEAD_CASES),
      ...Object.keys(ASSET_CASES),
      ...Object.keys(SITE_CASES),
    ]
    const rules = [...RULES, ...ASSET_RULES, ...SITE_RULES].map((rule) => {
      return rule.id
    })
    expect(tested.sort()).toEqual(rules.sort())
  })

  it("finds no problem in the complete page", () => {
    const head = parseHead(GOOD)
    expect(checkHead(head)).toEqual([])
    expect(checkAssets(head, { image: IMAGE, icons: [{ url: "/favicon.ico", ok: true }] })).toEqual(
      []
    )
  })

  it.each(Object.entries(HEAD_CASES))("finds the problem of %s", (id, html) => {
    expect(ids(checkHead(parseHead(html)))).toContain(id)
  })

  it.each(Object.entries(ASSET_CASES))("finds the problem of %s", (id, assets) => {
    expect(ids(checkAssets(parseHead(GOOD), assets))).toContain(id)
  })

  it.each(Object.entries(SITE_CASES))("finds the problem of %s", (id, pages) => {
    const problems = [...checkSite(pages).values()].flat()
    expect(ids(problems)).toContain(id)
  })

  it.each([
    ["1 invalid script", 1, "A JSON-LD script does not contain valid JSON."],
    ["2 invalid scripts", 2, "2 JSON-LD scripts do not contain valid JSON."],
  ])("gives the message of json-ld-invalid for %s", (_, amount, message) => {
    const scripts = '<script type="application/ld+json">{broken</script>'.repeat(amount)
    const check = checkHead(
      parseHead(change(SCHEMA, "{}").replace("</head>", `${scripts}</head>`))
    ).find((item) => {
      return item.id === "json-ld-invalid"
    })
    expect(check?.message).toBe(message)
  })
})
