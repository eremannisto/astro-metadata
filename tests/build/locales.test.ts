import { describe, expect, it } from "vitest"

import { findLink } from "../../src/lib/head.js"
import { readBuiltPage } from "../lib/fixtures.ts"
import { hreflang, openGraphLocales, schemaGraph } from "../lib/head.ts"

describe("locale values with the i18n option of Astro", () => {
  it("gives the default locale its URL without a prefix", () => {
    const { head } = readBuiltPage("native", "/about")
    expect(findLink(head, "canonical")).toBe("https://example.com/about/")
    expect(hreflang(head)).toEqual({
      en: "https://example.com/about/",
      fi: "https://example.com/fi/about/",
      "x-default": "https://example.com/about/",
    })
  })

  it("uses the locale of the page for the site values", () => {
    const { head } = readBuiltPage("native", "/fi/about")
    expect(findLink(head, "canonical")).toBe("https://example.com/fi/about/")
    expect(head.meta["og:site_name"]).toBe("Natiivi sivusto")
    expect(schemaGraph(head)[2]).toMatchObject({ "@type": "WebPage", inLanguage: "fi" })
  })

  it.each([
    ["/fi/about", { locale: "fi_FI", alternates: ["en_US"] }],
    ["/about", { locale: "en_US", alternates: ["fi_FI"] }],
  ])("renders the Open Graph locales of %s", (page, locales) => {
    expect(openGraphLocales(readBuiltPage("native", page).html)).toEqual(locales)
  })

  it("links the home page in each locale", () => {
    expect(hreflang(readBuiltPage("native", "/").head)).toEqual({
      en: "https://example.com/",
      fi: "https://example.com/fi/",
      "x-default": "https://example.com/",
    })
  })

  it("links a page in one locale to each locale, the same as before version 3", () => {
    expect(hreflang(readBuiltPage("native", "/blog").head)).toEqual({
      en: "https://example.com/blog/",
      fi: "https://example.com/fi/blog/",
      "x-default": "https://example.com/blog/",
    })
  })
})

describe("locale props with the data of an i18n library", () => {
  it("uses the public path for a default locale page that renders with a prefix", () => {
    const { head, html } = readBuiltPage("props", "/en/about")
    expect(findLink(head, "canonical")).toBe("https://example.com/about/")
    expect(head.meta["og:url"]).toBe("https://example.com/about/")
    expect(hreflang(head)).toEqual({
      "en-GB": "https://example.com/about/",
      "fi-FI": "https://example.com/fi/about/",
      "x-default": "https://example.com/about/",
    })
    expect(openGraphLocales(html)).toEqual({ locale: "en_US", alternates: ["fi_FI"] })
    const [website, , webPage] = schemaGraph(head)
    expect(website).toMatchObject({ name: "Props Site" })
    expect(webPage).toMatchObject({
      "@type": "WebPage",
      "@id": "https://example.com/about/",
      inLanguage: "en",
    })
  })

  it("uses the values of a locale code", () => {
    const { head, html } = readBuiltPage("props", "/fi/about")
    expect(findLink(head, "canonical")).toBe("https://example.com/fi/about/")
    expect(head.meta["og:site_name"]).toBe("Props-sivusto")
    expect(findLink(head, "manifest")).toBe("/fi/manifest.webmanifest")
    expect(openGraphLocales(html)).toEqual({ locale: "fi_FI", alternates: ["en_GB"] })
  })

  it.each([
    ["/en/contact", "Props Site", "/manifest.webmanifest", "en_GB", "en-GB"],
    ["/fi/contact", "Props-sivusto", "/fi/manifest.webmanifest", "fi_FI", "fi-FI"],
    ["/underscore", "Props-sivusto", "/fi/manifest.webmanifest", "fi_FI", "fi-FI"],
  ])("uses the values of the language of the tag on %s", (page, name, manifest, ogLocale, tag) => {
    const { head, html } = readBuiltPage("props", page)
    expect(head.meta["og:site_name"]).toBe(name)
    expect(findLink(head, "manifest")).toBe(manifest)
    expect(openGraphLocales(html).locale).toBe(ogLocale)
    expect(schemaGraph(head)[2]).toMatchObject({ "@type": "WebPage", inLanguage: tag })
  })

  it("makes relative hreflang links absolute, and keeps an absolute canonical URL", () => {
    const { head, html } = readBuiltPage("props", "/")
    expect(findLink(head, "canonical")).toBe("https://example.com/")
    expect(hreflang(head)).toEqual({
      en: "https://example.com/",
      fi: "https://example.com/fi/",
      "x-default": "https://example.com/",
    })
    expect(openGraphLocales(html)).toEqual({ locale: undefined, alternates: ["fi_FI"] })
  })

  it("gives a page without props the current path and no hreflang links", () => {
    const { head, html } = readBuiltPage("props", "/privacy")
    expect(findLink(head, "canonical")).toBe("https://example.com/privacy/")
    expect(hreflang(head)).toEqual({})
    expect(openGraphLocales(html)).toEqual({ locale: undefined, alternates: [] })
  })
})
