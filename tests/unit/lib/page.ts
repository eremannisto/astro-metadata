import { parseHead } from "../../../src/lib/head.js"
import type { SitePage } from "../../../src/lib/rules.js"

export const GOOD = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hello &amp; welcome</title>
    <meta name="description" content="A page about &quot;things&quot; > stuff, with enough words to describe it.">
    <link rel="canonical" href="https://example.com/hello">
    <meta property="og:title" content="Hello">
    <meta property="og:description" content="A page about things.">
    <meta property="og:url" content="https://example.com/hello">
    <meta property="og:image" content="https://example.com/og.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="A welcome sign">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/favicon.ico">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="alternate" hreflang="en" href="https://example.com/hello">
    <link rel="alternate" hreflang="fi" href="https://example.com/fi/hello">
    <link rel="alternate" hreflang="x-default" href="https://example.com/hello">
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite"}</script>
  </head>
  <body></body>
</html>`

/**
 * Returns the page with a part of the head replaced.
 */
export function change(from: string, to: string): string {
  if (!GOOD.includes(from)) throw new Error(`Not in the page: ${from}`)
  return GOOD.replace(from, to)
}

/**
 * Returns a built page with a title, a description, a canonical URL and hreflang links.
 */
export function sitePage(
  path: string,
  title: string,
  hreflang: Record<string, string> = {}
): SitePage {
  const links = Object.entries(hreflang).map(([locale, href]) => {
    return `<link rel="alternate" hreflang="${locale}" href="${href}">`
  })
  return {
    path,
    head: parseHead(
      `<head><title>${title}</title><meta name="description" content="Same"><link rel="canonical" href="https://example.com${path}">${links.join("")}</head>`
    ),
  }
}
