import { findLinks } from "../../src/lib/head.js"
import type { HeadData } from "../../src/lib/head.js"

/**
 * Returns the hreflang links of a page as `{ locale: URL }`.
 */
export function hreflang(head: HeadData): Record<string, string | undefined> {
  return Object.fromEntries(
    findLinks(head, "alternate")
      .filter((link) => {
        return link.hreflang !== undefined
      })
      .map((link) => {
        return [link.hreflang, link.href]
      })
  )
}

/**
 * Returns the content of each meta tag with a property, in the order of the page.
 * `parseHead` keeps only the first value of a property.
 */
export function metaValues(html: string, property: string): string[] {
  const pattern = new RegExp(`<meta property="${property}" content="([^"]*)"`, "g")
  return [...html.matchAll(pattern)].map((match) => {
    return match[1]
  })
}

/**
 * Returns the name and the content of each verification meta tag, in the order of the page.
 */
export function verificationTags(html: string): [string, string][] {
  const pattern =
    /<meta name="(google-site-verification|msvalidate\.01|yandex-verification|p:domain_verify)" content="([^"]*)"/g
  return [...html.matchAll(pattern)].map((match) => {
    return [match[1], match[2]]
  })
}

/**
 * Returns the Open Graph locale of a page and its other locales.
 */
export function openGraphLocales(html: string): { locale?: string; alternates: string[] } {
  return {
    locale: metaValues(html, "og:locale")[0],
    alternates: metaValues(html, "og:locale:alternate"),
  }
}

/**
 * Returns the parsed JSON-LD graph of a page.
 */
export function schemaGraph(head: HeadData): Record<string, unknown>[] {
  return JSON.parse(head.schemas[0])["@graph"]
}
