import { describe, expect, it } from "vitest"

import { findLink } from "../../src/lib/head.js"
import { readBuiltPage } from "../lib/fixtures.ts"
import { hreflang, schemaGraph } from "../lib/head.ts"

describe("Metadata without the integration", () => {
  it("renders the charset first, inside the first 1024 bytes", () => {
    const { html, head } = readBuiltPage("basic", "/minimal")
    const bytes = Buffer.from(html)
    const charset = bytes.indexOf('<meta charset="UTF-8">')
    expect(charset).toBeGreaterThanOrEqual(0)
    expect(charset).toBeLessThan(bytes.indexOf("<title>"))
    expect(charset).toBeLessThan(1024)
    expect(head.meta.viewport).toBe("width=device-width, initial-scale=1")
    expect(head.titles).toEqual(["Minimal"])
  })

  it("renders only the necessary tags for a page with only a title", () => {
    const { head } = readBuiltPage("basic", "/minimal")
    expect(Object.keys(head.meta).sort()).toEqual([
      "og:title",
      "og:type",
      "og:url",
      "twitter:card",
      "viewport",
    ])
    expect(head.meta["twitter:card"]).toBe("summary")
    expect(
      head.links.map((link) => {
        return link.rel
      })
    ).toEqual(["canonical"])
    expect(head.schemas).toEqual([])
  })

  it("renders the description, the page values and the social tags", () => {
    const { head } = readBuiltPage("basic", "/")
    expect(head.titles).toEqual(["Spring Exhibition"])
    expect(head.meta).toMatchObject({
      description: "Tools by Acme Studio.",
      "og:title": "Spring Exhibition",
      "og:description": "Tools by Acme Studio.",
      "og:type": "article",
      "og:url": "https://example.com/",
      "og:image": "https://example.com/spring.jpg",
      "og:image:alt": "A painting",
      "og:image:width": "1600",
      "og:image:height": "900",
      "twitter:card": "summary_large_image",
      "twitter:creator": "@acmewriter",
      "article:published_time": "2026-03-01",
    })
  })

  it("renders only the Twitter (X) tags that Open Graph does not give", () => {
    const { head } = readBuiltPage("basic", "/")
    const twitter = Object.keys(head.meta).filter((key) => {
      return key.startsWith("twitter:")
    })
    expect(twitter.sort()).toEqual(["twitter:card", "twitter:creator"])
  })

  it.each([
    ["/", "https://example.com/"],
    ["/canonical", "https://example.com/other-page"],
  ])("renders the canonical URL of %s", (page, canonical) => {
    expect(findLink(readBuiltPage("basic", page).head, "canonical")).toBe(canonical)
  })

  it("renders absolute hreflang links", () => {
    expect(hreflang(readBuiltPage("basic", "/").head)).toEqual({
      en: "https://example.com/",
      fi: "https://example.com/fi",
      "x-default": "https://example.com/",
    })
  })

  it.each([
    ["/robots/noindex", "noindex"],
    ["/robots/nofollow", "noindex, nofollow"],
    ["/minimal", undefined],
  ])("renders the robots tag of %s", (page, robots) => {
    expect(readBuiltPage("basic", page).head.meta.robots).toBe(robots)
  })

  it("renders the article and the own schema as one graph", () => {
    const { head } = readBuiltPage("basic", "/")
    expect(head.schemas).toHaveLength(1)
    expect(JSON.parse(head.schemas[0])).toEqual({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Article",
          "@id": "https://example.com/#article",
          headline: "Spring Exhibition",
          description: "Tools by Acme Studio.",
          image: ["https://example.com/spring.jpg"],
          datePublished: "2026-03-01",
          author: [{ "@type": "Person", name: "Acme Writer" }],
          mainEntityOfPage: { "@id": "https://example.com/" },
        },
        { "@type": "WebSite", name: "My Site" },
      ],
    })
  })

  it("escapes the schema and keeps $ patterns in the title", () => {
    const { html, head } = readBuiltPage("basic", "/escaped")
    expect(head.titles).toEqual(["Save $& now"])
    expect(schemaGraph(head)[0].name).toBe("</script><b>&")
    expect(html).not.toContain("<b>")
    expect(html).not.toContain("</script><b>")
  })
})
