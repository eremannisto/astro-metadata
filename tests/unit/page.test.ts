import { afterEach, describe, expect, it } from "vitest"

import type { ImageMetadata } from "astro"

import { Page } from "../../src/lib/page.ts"
import { clearConfig, setConfig } from "./lib/config.ts"

const PAGE = { url: new URL("https://example.com/about/"), routePattern: "/about" }
const ERROR_PAGE = { url: new URL("https://example.com/404/"), routePattern: "/404" }

afterEach(() => {
  clearConfig()
})

describe("Page.title", () => {
  it("puts the title into the template of the locale", () => {
    setConfig({ titleTemplate: { en: "%s | My Site", fi: "%s | Sivustoni" } })
    expect(Page.title("About")).toBe("About | My Site")
    expect(Page.title("Tietoa", "fi")).toBe("Tietoa | Sivustoni")
  })

  it("returns the site name for a page without a title", () => {
    setConfig({ siteName: "My Site", titleTemplate: "%s | My Site" })
    expect(Page.title()).toBe("My Site")
  })

  it("keeps the title for a template without %s, and without a template", () => {
    setConfig({ titleTemplate: "My Site" })
    expect(Page.title("About")).toBe("About")
    clearConfig()
    expect(Page.title("About")).toBe("About")
  })

  it("keeps $ patterns in the title as text", () => {
    setConfig({ titleTemplate: "%s | My Site" })
    expect(Page.title("Save $& now")).toBe("Save $& now | My Site")
  })

  it("leaves out the template for titleTemplate false", () => {
    setConfig({ siteName: "My Site", titleTemplate: "%s | My Site" })
    expect(Page.title("My Site: the home page", undefined, false)).toBe("My Site: the home page")
    expect(Page.title(undefined, undefined, false)).toBe("My Site")
  })
})

describe("Page.canonical and Page.address", () => {
  it("give the canonical URL of the prop or of the current path", () => {
    expect(Page.canonical(PAGE, {})).toBe("/about/")
    expect(Page.canonical(PAGE, { canonical: "https://example.com/other/" })).toBe(
      "https://example.com/other/"
    )
    expect(Page.address(PAGE, { canonical: "https://example.com/other/" })).toBe(
      "https://example.com/other/"
    )
  })

  it("give no canonical URL for canonical false and for an error page, but the page URL", () => {
    expect(Page.canonical(PAGE, { canonical: false })).toBeUndefined()
    expect(Page.address(PAGE, { canonical: false })).toBe("/about/")
    expect(Page.canonical(ERROR_PAGE, {})).toBeUndefined()
    expect(Page.address(ERROR_PAGE, {})).toBe("/404/")
  })

  it("keep the hreflang links for canonical false", () => {
    const hreflang = [{ hreflang: "en", href: "/about" }]
    expect(Page.hreflang(PAGE, { canonical: false, hreflang })).toEqual(hreflang)
  })
})

describe("Page.socialImage", () => {
  const cover: ImageMetadata = {
    src: "/_astro/cover.Bx3k9a.jpg",
    width: 1200,
    height: 630,
    format: "jpg",
  }

  it("reads the path, the size and the type of an imported image", () => {
    expect(Page.socialImage(cover)).toEqual({
      url: "/_astro/cover.Bx3k9a.jpg",
      width: 1200,
      height: 630,
      type: "image/jpeg",
    })
  })

  it("keeps the alt text and the values that you give with an imported image", () => {
    expect(Page.socialImage({ url: cover, alt: "A cover", width: 600, type: "image/png" })).toEqual(
      {
        url: "/_astro/cover.Bx3k9a.jpg",
        alt: "A cover",
        width: 600,
        height: 630,
        type: "image/png",
      }
    )
  })

  it.each([
    ["png", "image/png"],
    ["webp", "image/webp"],
    ["avif", "image/avif"],
    ["svg", "image/svg+xml"],
  ] as const)("gives the format %s the type %s", (format, type) => {
    expect(Page.socialImage({ ...cover, format }).type).toBe(type)
  })

  it("keeps a path without a size or a type", () => {
    expect(Page.socialImage({ url: "/og.jpg", alt: "Og" })).toEqual({ url: "/og.jpg", alt: "Og" })
  })

  it("is the image of the page, before the image of the config", () => {
    setConfig({ image: { url: "/og.jpg", width: 1200, height: 630, type: "image/jpeg" } })
    expect(Page.image({ image: cover })?.url).toBe("/_astro/cover.Bx3k9a.jpg")
    expect(Page.image({})).toEqual({
      url: "/og.jpg",
      width: 1200,
      height: 630,
      type: "image/jpeg",
      alt: undefined,
    })
  })
})

describe("Page.robots", () => {
  it("is empty for the default values", () => {
    expect(Page.robots(PAGE, {})).toBe("")
  })

  it("combines the props, the config and the extra directives", () => {
    setConfig({ robots: { index: false, extra: "max-image-preview:large" } })
    expect(Page.robots(PAGE, { follow: false })).toBe("noindex, nofollow, max-image-preview:large")
    expect(Page.robots(PAGE, { index: true })).toBe("max-image-preview:large")
  })
})

describe("error pages", () => {
  it.each([
    ["/404", true],
    ["/500", true],
    ["/404-tips", false],
    ["/blog/[slug]", false],
  ])("finds the error page of the route %s: %s", (routePattern, expected) => {
    expect(Page.isError({ ...PAGE, routePattern })).toBe(expected)
  })

  it("gives an error page noindex unless the page sets index", () => {
    expect(Page.robots(ERROR_PAGE, {})).toBe("noindex")
    expect(Page.robots(ERROR_PAGE, { index: true })).toBe("")
  })

  it("gives an error page no hreflang links, also with the prop", () => {
    const hreflang = [{ hreflang: "en", href: "/404" }]
    expect(Page.hreflang(ERROR_PAGE, { hreflang })).toEqual([])
    expect(Page.hreflang(PAGE, { hreflang })).toEqual(hreflang)
  })
})

describe("Page.openGraphLocales", () => {
  const links = [
    { hreflang: "en-GB", href: "https://example.com/about/" },
    { hreflang: "fi-FI", href: "https://example.com/fi/about/" },
    { hreflang: "x-default", href: "https://example.com/about/" },
  ] as const

  it("leaves out the link of the page itself, also with a more specific tag", () => {
    expect(Page.openGraphLocales("en", links, "https://example.com/about/")).toEqual({
      locale: "en_US",
      alternates: ["fi_FI"],
    })
  })

  it("does not count the slash at the end of the canonical URL", () => {
    expect(Page.openGraphLocales("fi", links, "https://example.com/fi/about")).toEqual({
      locale: "fi_FI",
      alternates: ["en_GB"],
    })
  })

  it("keeps all other locales when no link has the canonical URL", () => {
    expect(Page.openGraphLocales(undefined, links, "https://example.com/other/")).toEqual({
      locale: undefined,
      alternates: ["en_GB", "fi_FI"],
    })
  })
})
