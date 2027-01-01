import fs from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { findLink, findLinks } from "../../src/lib/head.js"
import { builtFile, FIXTURES, readBuiltPage } from "../lib/fixtures.ts"
import { hreflang, verificationTags, openGraphLocales, schemaGraph } from "../lib/head.ts"
import { readIco, readPng } from "../lib/image.ts"

/**
 * Returns the parsed JSON of a built file of the config fixture.
 */
function readJson(file: string) {
  return JSON.parse(readText(file))
}

/**
 * Returns the text of a built file of the config fixture.
 */
function readText(file: string): string {
  return fs.readFileSync(builtFile("config", file), "utf-8")
}

describe("site values of the integration", () => {
  it("applies the title template", () => {
    expect(readBuiltPage("config", "/").head.titles).toEqual(["Home | Config Site"])
  })

  it("uses the site name as the title of a page without a title", () => {
    const { head } = readBuiltPage("config", "/without-title")
    expect(head.titles).toEqual(["Config Site"])
    expect(head.meta["og:title"]).toBe("Config Site")
  })

  it("renders the default values, the Twitter (X) tags, the robots tag and the theme color", () => {
    expect(readBuiltPage("config", "/").head.meta).toMatchObject({
      description: "The default description",
      "og:image": "https://example.com/og.jpg",
      "og:image:alt": "Config Site",
      "og:image:width": "1200",
      "og:site_name": "Config Site",
      "og:title": "Home",
      "twitter:site": "@configsite",
      "twitter:card": "summary_large_image",
      robots: "max-image-preview:large",
      "theme-color": "#123456",
    })
  })

  it("renders the feed and no color scheme", () => {
    const { head } = readBuiltPage("config", "/")
    expect(head.meta["color-scheme"]).toBeUndefined()
    expect(findLinks(head, "alternate")).toEqual([
      { rel: "alternate", type: "application/rss+xml", title: "Blog", href: "/rss.xml" },
    ])
  })

  it("follows the trailing slash of Astro in the canonical URL", () => {
    const { head } = readBuiltPage("config", "/finnish")
    expect(findLink(head, "canonical")).toBe("https://example.com/finnish/")
  })
})

describe("locales", () => {
  it("uses the values of the locale prop", () => {
    const { head } = readBuiltPage("config", "/finnish")
    expect(head.titles).toEqual(["Koti | Config-sivusto"])
    expect(head.meta).toMatchObject({
      description: "Oletuskuvaus",
      "og:image": "https://example.com/og-fi.jpg",
      "og:site_name": "Config-sivusto",
      "og:image:alt": "Config-sivusto",
    })
    expect(findLinks(head, "alternate")[0].title).toBe("Blogi")
  })

  it("uses the first value for an unknown locale", () => {
    expect(readBuiltPage("config", "/unknown-locale").head.titles).toEqual(["Home | Config Site"])
  })
})

describe("page props override the site values", () => {
  it("uses the props of the page", () => {
    const { head } = readBuiltPage("config", "/overrides")
    expect(head.titles).toEqual(["Own | Config Site"])
    expect(head.meta).toMatchObject({
      description: "Own description",
      "og:image": "https://cdn.example.org/own.jpg",
      robots: "nofollow, max-image-preview:large",
    })
    expect(head.meta["og:image:width"]).toBeUndefined()
  })
})

describe("single components", () => {
  it("render only their own tags, with the site values", () => {
    const { head } = readBuiltPage("config", "/parts")
    expect(head.titles).toEqual(["Parts | Config Site"])
    expect(findLink(head, "canonical")).toBe("https://example.com/parts/")
    expect(head.meta["og:title"]).toBe("Parts")
    expect(head.meta["og:image"]).toBe("https://example.com/og.jpg")
    expect(hreflang(head)).toEqual({ fi: "https://example.com/fi/parts/" })

    expect(head.meta.description).toBeUndefined()
    expect(head.meta["twitter:card"]).toBeUndefined()
    expect(findLink(head, "icon")).toBeUndefined()
    expect(head.schemas).toEqual([])
  })
})

describe("structured data", () => {
  it("gives the page the site of the locale, the web page and the breadcrumbs", () => {
    const [website, publisher, webPage, breadcrumbs] = schemaGraph(
      readBuiltPage("config", "/fi/schema").head
    )
    expect(website).toEqual({
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      name: "Config-sivusto",
      description: "Oletuskuvaus",
      url: "https://example.com/",
      publisher: { "@id": "https://example.com/#publisher" },
    })
    expect(publisher).toMatchObject({ "@type": "Organization", name: "Config-sivusto" })
    expect(webPage).toEqual({
      "@type": "WebPage",
      "@id": "https://example.com/fi/schema/",
      url: "https://example.com/fi/schema/",
      name: "Rakenne",
      description: "Oletuskuvaus",
      inLanguage: "fi",
      isPartOf: { "@id": "https://example.com/#website" },
      breadcrumb: { "@id": "https://example.com/fi/schema/#breadcrumbs" },
    })
    expect(breadcrumbs).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        expect.anything(),
        {
          "@type": "ListItem",
          position: 2,
          name: "Rakenne",
          item: "https://example.com/fi/schema",
        },
      ],
    })
  })
})

describe("generated favicon tags", () => {
  it("renders the tags with a hash in the URLs", () => {
    const { head } = readBuiltPage("config", "/")
    const icons = [...findLinks(head, "icon"), ...findLinks(head, "apple-touch-icon")]
    expect(icons).toEqual([
      {
        rel: "icon",
        type: "image/x-icon",
        href: expect.stringMatching(/^\/favicon\.ico\?v=[0-9a-f]{8}$/),
        sizes: "32x32",
      },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: expect.stringMatching(/^\/favicon\.svg\?v=[0-9a-f]{8}$/),
      },
      {
        rel: "apple-touch-icon",
        href: expect.stringMatching(/^\/apple-touch-icon\.png\?v=[0-9a-f]{8}$/),
        sizes: "180x180",
      },
    ])
  })
})

describe("generated favicon files", () => {
  it("renders an ICO file with a 16 px and a 32 px image", async () => {
    expect(await readIco(fs.readFileSync(builtFile("config", "/favicon.ico")))).toEqual([
      { size: 16, width: 16 },
      { size: 32, width: 32 },
    ])
  })

  it("renders the SVG source", () => {
    const source = fs.readFileSync(path.join(FIXTURES, "config/src/assets/logo.svg"), "utf-8")
    expect(fs.readFileSync(builtFile("config", "/favicon.svg"), "utf-8")).toBe(source)
  })

  it("renders the Apple icon with the background color", async () => {
    const png = await readPng(fs.readFileSync(builtFile("config", "/apple-touch-icon.png")))
    expect(png).toMatchObject({ width: 180, height: 180, format: "png" })
    expect(png.corner).toEqual({ red: 0x1e, green: 0x40, blue: 0xaf, alpha: 255 })
  })

  it.each([192, 512])("renders the %i px PNG icon", async (size) => {
    const png = await readPng(fs.readFileSync(builtFile("config", `/favicon-${size}.png`)))
    expect(png).toMatchObject({ width: size, height: size, format: "png" })
  })

  it.each(["/favicon-mask.png", "/favicon-16.png", "/favicon-32.png"])(
    "does not render the old file %s",
    (file) => {
      expect(fs.existsSync(builtFile("config", file))).toBe(false)
    }
  )
})

describe("manifest from the config", () => {
  it("writes the manifest of the first locale at the root, with the large icons", () => {
    expect(readJson("/manifest.webmanifest")).toEqual({
      id: "/",
      name: "Config Site",
      short_name: "Config",
      lang: "en",
      start_url: "/",
      scope: "/",
      display: "standalone",
      theme_color: "#123456",
      icons: [
        {
          src: expect.stringMatching(/^\/favicon-192\.png\?v=[0-9a-f]{8}$/),
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: expect.stringMatching(/^\/favicon-512\.png\?v=[0-9a-f]{8}$/),
          sizes: "512x512",
          type: "image/png",
        },
      ],
      categories: ["art"],
    })
  })

  it("writes one manifest for each other locale", () => {
    expect(readJson("/fi/manifest.webmanifest")).toMatchObject({
      id: "/",
      name: "Config-sivusto",
      short_name: "Config",
      lang: "fi",
    })
  })

  it.each([
    ["/", "/manifest.webmanifest"],
    ["/finnish", "/fi/manifest.webmanifest"],
  ])("links the manifest of the locale of %s", (page, manifest) => {
    expect(findLink(readBuiltPage("config", page).head, "manifest")).toBe(manifest)
  })
})

describe("robots.txt", () => {
  it("blocks the AI training crawlers and agents, then adds your own rules and the sitemap", () => {
    const text = readText("/robots.txt")
    expect(text).toContain("User-agent: GPTBot\n")
    expect(text).toContain("User-agent: ChatGPT-User\n")
    expect(text).not.toContain("User-agent: OAI-SearchBot\n")
    expect(text).not.toContain("User-agent: Applebot\n")
    expect(text).toMatch(
      /Disallow: \/\n\nUser-agent: Googlebot\nDisallow: \/drafts\/\n\nUser-agent: \*\nAllow: \/\n\nSitemap: https:\/\/example\.com\/sitemap\.xml\n$/
    )
  })

  it("keeps the extra directives in the robots meta tag only", () => {
    expect(readBuiltPage("config", "/").head.meta.robots).toBe("max-image-preview:large")
    expect(readText("/robots.txt")).not.toContain("max-image-preview")
  })
})

/**
 * Returns the path of the built file of an image URL of the config fixture.
 */
function builtImage(url: string): string {
  return builtFile("config", new URL(url).pathname)
}

describe("imported images", () => {
  it("gives the absolute URL of the built file, the size, the type and the alt text", () => {
    const { head } = readBuiltPage("config", "/imported-image")
    const image = head.meta["og:image"] ?? ""
    expect(image).toMatch(/^https:\/\/example\.com\/_astro\/cover\.[\w-]+\.jpg$/)
    expect(fs.existsSync(builtImage(image))).toBe(true)
    expect(head.meta).toMatchObject({
      "og:image:type": "image/jpeg",
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:alt": "A blue cover",
      "twitter:card": "summary_large_image",
    })
    expect(schemaGraph(head).find((item) => item["@type"] === "WebPage")).toBeDefined()
  })

  it("accepts the imported image without the url and alt object", () => {
    const { head } = readBuiltPage("config", "/imported-image-only")
    expect(head.meta["og:image"]).toBe(
      readBuiltPage("config", "/imported-image").head.meta["og:image"]
    )
    expect(head.meta).toMatchObject({ "og:image:type": "image/jpeg", "og:image:width": "1200" })
    expect(head.meta["og:image:alt"]).toBeUndefined()
  })
})

describe("page opt-outs", () => {
  it("shows the title without the template for titleTemplate false", () => {
    const { head } = readBuiltPage("config", "/without-template")
    expect(head.titles).toEqual(["Config Site: the full title"])
    expect(head.meta["og:title"]).toBe("Config Site: the full title")
  })

  it("removes the canonical link and og:url for canonical false, and keeps hreflang", () => {
    const { head, html } = readBuiltPage("config", "/without-canonical")
    expect(findLink(head, "canonical")).toBeUndefined()
    expect(head.meta["og:url"]).toBeUndefined()
    expect(hreflang(head)).toEqual({
      en: "https://example.com/without-canonical/",
      fi: "https://example.com/fi/without-canonical/",
      "x-default": "https://example.com/without-canonical/",
    })
    expect(openGraphLocales(html)).toEqual({ locale: undefined, alternates: ["fi_FI"] })
    const webPage = schemaGraph(head).find((item) => item["@type"] === "WebPage")
    expect(webPage).toMatchObject({ url: "https://example.com/without-canonical/" })
  })
})

describe("verification", () => {
  it("renders a meta tag for each code on each page", () => {
    for (const page of ["/", "/finnish"]) {
      const { html } = readBuiltPage("config", page)
      expect(verificationTags(html)).toEqual([
        ["google-site-verification", "google-one"],
        ["google-site-verification", "google-two"],
        ["msvalidate.01", "bing-code"],
        ["p:domain_verify", "pinterest-code"],
      ])
    }
  })
})
