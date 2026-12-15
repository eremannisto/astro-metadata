import { describe, expect, it } from "vitest"

import { findLink } from "../../src/lib/head.js"
import { readBuiltPage } from "../lib/fixtures.ts"
import { hreflang, openGraphLocales, schemaGraph } from "../lib/head.ts"

describe.each([
  { fixture: "i18n", setup: "@mannisto/astro-i18n", siteName: "I18n-sivusto" },
  { fixture: "native", setup: "the i18n option of Astro", siteName: "Natiivi sivusto" },
] as const)("locale values with $setup", ({ fixture, siteName }) => {
  it("gives the default locale its URL without a prefix", () => {
    const { head } = readBuiltPage(fixture, "/about")
    expect(findLink(head, "canonical")).toBe("https://example.com/about/")
    expect(hreflang(head)).toEqual({
      en: "https://example.com/about/",
      fi: "https://example.com/fi/about/",
      "x-default": "https://example.com/about/",
    })
  })

  it("uses the locale of the page for the site values", () => {
    const { head } = readBuiltPage(fixture, "/fi/about")
    expect(findLink(head, "canonical")).toBe("https://example.com/fi/about/")
    expect(head.meta["og:site_name"]).toBe(siteName)
    expect(schemaGraph(head)[0]).toMatchObject({ inLanguage: "fi" })
  })

  it.each([
    ["/fi/about", { locale: "fi_FI", alternates: ["en_US"] }],
    ["/about", { locale: "en_US", alternates: ["fi_FI"] }],
  ])("renders the Open Graph locales of %s", (page, locales) => {
    expect(openGraphLocales(readBuiltPage(fixture, page).html)).toEqual(locales)
  })

  it("links the home page in each locale", () => {
    expect(hreflang(readBuiltPage(fixture, "/").head)).toEqual({
      en: "https://example.com/",
      fi: "https://example.com/fi/",
      "x-default": "https://example.com/",
    })
  })
})

describe("locale values with @mannisto/astro-i18n", () => {
  it("does not change a page outside the [locale] folder", () => {
    const { head } = readBuiltPage("i18n", "/privacy")
    expect(findLink(head, "canonical")).toBe("https://example.com/privacy/")
    expect(hreflang(head)).toEqual({})
  })
})
