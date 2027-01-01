import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Schema } from "../../src/lib/schema.ts"
import type { SchemaPage } from "../../src/lib/schema.ts"
import { clearConfig, setConfig } from "./lib/config.ts"

const PAGE: SchemaPage = { url: "https://example.com/blog/hello/" }

/**
 * Returns the items of the graph of a page.
 */
function items(page: Partial<SchemaPage> = {}): Record<string, unknown>[] {
  const json = Schema.stringify(Schema.graph({ ...PAGE, ...page }))
  return JSON.parse(json)["@graph"]
}

beforeEach(() => {
  vi.stubEnv("SITE", "https://example.com")
  setConfig({
    siteName: { en: "Acme Studio", fi: "Acme Studio Suomi" },
    description: "Tools for small teams.",
  })
})

afterEach(() => {
  vi.unstubAllEnvs()
  clearConfig()
})

describe("Schema.graph", () => {
  it("gives each page the website, an organization with the site name and the web page", () => {
    const graph = Schema.graph(PAGE)
    expect(JSON.parse(JSON.stringify(graph))).toEqual({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": "https://example.com/#website",
          name: "Acme Studio",
          description: "Tools for small teams.",
          url: "https://example.com/",
          publisher: { "@id": "https://example.com/#publisher" },
        },
        {
          "@type": "Organization",
          "@id": "https://example.com/#publisher",
          name: "Acme Studio",
          url: "https://example.com/",
        },
        {
          "@type": "WebPage",
          "@id": "https://example.com/blog/hello/",
          url: "https://example.com/blog/hello/",
          isPartOf: { "@id": "https://example.com/#website" },
        },
      ],
    })
  })

  it("uses the values of the locale, and gives the language to the web page", () => {
    const [website, publisher, webPage] = items({ locale: "fi", title: "Tietoa" })
    expect(website).toMatchObject({ name: "Acme Studio Suomi" })
    expect(website.inLanguage).toBeUndefined()
    expect(publisher).toMatchObject({ name: "Acme Studio Suomi" })
    expect(webPage).toMatchObject({ "@type": "WebPage", name: "Tietoa", inLanguage: "fi" })
  })

  it("writes the locale as a BCP 47 tag in inLanguage", () => {
    const [website, , webPage] = items({ locale: "fi_FI" })
    expect(website).toMatchObject({ name: "Acme Studio Suomi" })
    expect(webPage).toMatchObject({ inLanguage: "fi-FI" })
  })

  it("gives the web page the title and the description of the page", () => {
    expect(items({ title: "Hello", description: "The first post." })[2]).toEqual({
      "@type": "WebPage",
      "@id": "https://example.com/blog/hello/",
      url: "https://example.com/blog/hello/",
      name: "Hello",
      description: "The first post.",
      isPartOf: { "@id": "https://example.com/#website" },
    })
  })

  it("gives an error page no web page", () => {
    const types = items({ errorPage: true }).map((item) => {
      return item["@type"]
    })
    expect(types).toEqual(["WebSite", "Organization"])
  })

  it("gives the WebSite the site name, also with a Person as the publisher", () => {
    setConfig({
      siteName: { en: "Acme Studio", fi: "Acme Studio Suomi" },
      publisher: { type: "Person", name: "Jane Doe" },
    })
    const [website, publisher] = items({ locale: "fi" })
    expect(website).toMatchObject({ "@type": "WebSite", name: "Acme Studio Suomi" })
    expect(publisher).toMatchObject({ "@type": "Person", name: "Jane Doe" })
  })

  it("gives the WebSite the publisher name without a site name", () => {
    setConfig({ publisher: { name: "Acme Oy" } })
    expect(items()[0]).toMatchObject({ "@type": "WebSite", name: "Acme Oy" })
  })

  it("uses the publisher of the config", () => {
    setConfig({
      siteName: "Acme Studio",
      publisher: { logo: "/logo.png", sameAs: ["https://github.com/acme"] },
    })
    expect(items()[1]).toMatchObject({
      "@type": "Organization",
      logo: "https://example.com/logo.png",
      sameAs: ["https://github.com/acme"],
    })

    setConfig({
      siteName: "Acme Studio",
      publisher: { type: "Person", logo: "/a.png" },
    })
    expect(items()[1]).toEqual({
      "@type": "Person",
      "@id": "https://example.com/#publisher",
      name: "Acme Studio",
      url: "https://example.com/",
    })
  })

  it("builds the article of a page with the type article", () => {
    const article = items({
      type: "article",
      title: "Hello",
      description: "The first post.",
      image: "https://example.com/hello.jpg",
      published: new Date("2026-01-02T03:04:05Z"),
      modified: "2026-02-01",
      author: ["Acme Writer", { name: "Acme Editor", url: "/editor" }],
    })[3]
    expect(article).toEqual({
      "@type": "Article",
      "@id": "https://example.com/blog/hello/#article",
      headline: "Hello",
      description: "The first post.",
      image: ["https://example.com/hello.jpg"],
      datePublished: "2026-01-02T03:04:05.000Z",
      dateModified: "2026-02-01",
      author: [
        { "@type": "Person", name: "Acme Writer" },
        { "@type": "Person", name: "Acme Editor", url: "https://example.com/editor" },
      ],
      publisher: { "@id": "https://example.com/#publisher" },
      mainEntityOfPage: { "@id": "https://example.com/blog/hello/" },
    })
  })

  it("numbers the breadcrumbs, makes the URLs absolute and links them to the web page", () => {
    const [, , webPage, breadcrumbs] = items({
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Blog", url: "/blog" },
      ],
    })
    expect(webPage.breadcrumb).toEqual({ "@id": "https://example.com/blog/hello/#breadcrumbs" })
    expect(breadcrumbs).toEqual({
      "@type": "BreadcrumbList",
      "@id": "https://example.com/blog/hello/#breadcrumbs",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://example.com/blog" },
      ],
    })
  })

  it("adds your own items without their context", () => {
    const product = items({
      items: [{ "@context": "https://schema.org", "@type": "Product", name: "Desk" }],
    })[3]
    expect(product).toEqual({ "@type": "Product", name: "Desk" })
  })

  it("turns off the site data and the web page with publisher: false", () => {
    setConfig({ siteName: "Acme Studio", publisher: false })
    expect(Schema.graph(PAGE)).toBeUndefined()
    expect(items({ breadcrumbs: [{ name: "Home", url: "/" }] })).toHaveLength(1)
  })

  it("has no site data without a site name", () => {
    clearConfig()
    expect(Schema.graph(PAGE)).toBeUndefined()
  })
})

describe("Schema.stringify", () => {
  it("escapes the characters that can end the script tag", () => {
    const json = Schema.stringify({ name: "</script><b>&" })
    expect(json).not.toContain("</script>")
    expect(JSON.parse(json)).toEqual({ name: "</script><b>&" })
  })
})
