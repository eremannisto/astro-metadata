import type { AstroConfig } from "astro"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import type { MetadataConfig, MetadataOptions } from "../../src/integration.js"
import { GOOD } from "./lib/page.ts"
import { buildDone, makeProject, messages, png, setUp } from "./lib/project.ts"
import type { Project } from "./lib/project.ts"

const SUMMARY =
  "metadata problems. Turn off a rule with `checks.ignoreRules`, or the build checks with `checks: { build: false }`."

let project: Project

beforeEach(() => {
  project = makeProject()
})

afterEach(() => {
  project.remove()
})

/**
 * Writes a complete page and its files into `dist`, so the build checks find no problem.
 */
async function writeGoodSite(): Promise<void> {
  project.write("dist/hello/index.html", GOOD)
  project.write("dist/og.jpg", await png(1200, 630))
  project.write("dist/favicon.ico", "icon")
  project.write("dist/apple-touch-icon.png", await png(180, 180))
}

describe("the build checks", () => {
  it("logs nothing for a site without problems", async () => {
    await writeGoodSite()
    const { integration } = await setUp(project)
    const logger = await buildDone(integration, project)
    expect(logger.warn).not.toHaveBeenCalled()
  })

  it("logs the problems of each page and a summary line", async () => {
    await writeGoodSite()
    project.write("dist/index.html", "<html><head><title>Home</title></head></html>")
    project.write("dist/about/index.html", GOOD.replace("<title>Hello &amp; welcome</title>", ""))
    const { integration } = await setUp(project)
    const warnings = messages((await buildDone(integration, project)).warn)

    expect(warnings).toHaveLength(3)
    expect(warnings[0]).toMatch(/^\/about\/index\.html\n {2}- The page has no title\.\n/)
    expect(warnings[1]).toMatch(/^\/index\.html\n {2}- The page has no `<meta charset>`/)
    expect(warnings[2]).toBe(`2 pages have ${SUMMARY}`)
  })

  it("writes the summary for one page", async () => {
    await writeGoodSite()
    project.write("dist/hello/index.html", GOOD.replace("Hello &amp; welcome", "x".repeat(61)))
    const { integration } = await setUp(project)
    const warnings = messages((await buildDone(integration, project)).warn)
    expect(warnings).toEqual([
      "/hello/index.html\n  - The title has 61 characters. Search results show about 60.",
      `1 page has ${SUMMARY}`,
    ])
  })

  it("logs no information, only errors and warnings", async () => {
    await writeGoodSite()
    project.write(
      "dist/hello/index.html",
      GOOD.replace('<meta property="og:image:alt" content="A welcome sign">', "")
    )
    const { integration } = await setUp(project)
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
  })

  it.each([
    ["checks: false", false],
    ["checks.build: false", { build: false }],
  ] as const)("does not check the pages with %s", async (_, checks) => {
    project.write("dist/index.html", "<html><head></head></html>")
    const { integration } = await setUp(project, { checks })
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
  })

  it('stops the build for a page with an error with build: "error"', async () => {
    await writeGoodSite()
    project.write("dist/about/index.html", GOOD.replace("<title>Hello &amp; welcome</title>", ""))
    const { integration } = await setUp(project, { checks: { build: "error" } })
    await expect(buildDone(integration, project)).rejects.toThrow(
      '@mannisto/astro-metadata 1 page has metadata errors. The build stops because of `checks: { build: "error" }`.'
    )
  })

  it('does not stop the build for warnings with build: "error"', async () => {
    await writeGoodSite()
    project.write("dist/hello/index.html", GOOD.replace("Hello &amp; welcome", "x".repeat(61)))
    const { integration } = await setUp(project, { checks: { build: "error" } })
    const warnings = messages((await buildDone(integration, project)).warn)
    expect(warnings).toHaveLength(2)
  })

  it("skips the redirect pages of Astro", async () => {
    await writeGoodSite()
    project.write(
      "dist/old/index.html",
      '<!doctype html><title>Redirecting to: /hello</title><meta http-equiv="refresh" content="0;url=/hello">'
    )
    const { integration } = await setUp(project)
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
  })

  it("skips the pages of the checks.ignorePages option", async () => {
    await writeGoodSite()
    project.write("dist/drafts/one/index.html", "<html><head></head></html>")
    project.write("dist/404.html", "<html><head></head></html>")
    const { integration } = await setUp(project, {
      checks: { ignorePages: ["/drafts/**", "/404"] },
    })
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
  })

  it("reads the og:image and the favicons from the output folder", async () => {
    await writeGoodSite()
    project.write("dist/og.jpg", await png(1200, 600))
    project.write(
      "dist/hello/index.html",
      GOOD.replace('href="/favicon.ico"', 'href="/missing.ico?v=1234abcd"')
    )
    const { integration } = await setUp(project)
    const warnings = messages((await buildDone(integration, project)).warn)
    expect(warnings[0]).toBe(
      [
        "/hello/index.html",
        "  - The favicon `/missing.ico` does not load.",
        "  - The `og:image` is 1200 × 600 px, but `og:image:width` and `og:image:height` give 1200 × 630.",
      ].join("\n")
    )
  })

  it("finds the files of a site with a base in the output folder", async () => {
    await writeGoodSite()
    project.write(
      "dist/hello/index.html",
      GOOD.replace('href="/favicon.ico"', 'href="/docs/favicon.ico"')
        .replace('href="/apple-touch-icon.png"', 'href="/docs/apple-touch-icon.png"')
        .replace("https://example.com/og.jpg", "https://example.com/docs/og.jpg")
        .replaceAll("https://example.com/hello", "https://example.com/docs/hello")
        .replace("https://example.com/fi/hello", "https://example.com/docs/fi/hello")
    )
    const { integration } = await setUp(project, {}, { base: "/docs" })
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
  })

  it("does not read an og:image of another site", async () => {
    await writeGoodSite()
    project.write(
      "dist/hello/index.html",
      GOOD.replace("https://example.com/og.jpg", "https://cdn.example.org/og.jpg")
    )
    const { integration } = await setUp(project)
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
  })

  it("reads a file with a % in its name", async () => {
    await writeGoodSite()
    project.write("dist/100%.jpg", await png(1200, 630))
    project.write("dist/hello/index.html", GOOD.replace("og.jpg", "100%.jpg"))
    const { integration } = await setUp(project)
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
  })

  it("finds an og:image that is not in the output folder", async () => {
    await writeGoodSite()
    project.write("dist/hello/index.html", GOOD.replace("og.jpg", "gone.jpg"))
    const { integration } = await setUp(project)
    const warnings = messages((await buildDone(integration, project)).warn)
    expect(warnings[0]).toBe("/hello/index.html\n  - The `og:image` does not load.")
  })
})

describe("the start-up checks", () => {
  it("throws for a favicon source that is not found", async () => {
    await expect(setUp(project, { favicon: { source: "./logo.svg" } })).rejects.toThrow(
      "@mannisto/astro-metadata Favicon source not found: ./logo.svg"
    )
  })

  it("throws for a favicon source without sharp", async () => {
    const bare = makeProject(false)
    bare.write("logo.png", await png(512, 512))
    try {
      await expect(setUp(bare, { favicon: { source: "./logo.png" } })).rejects.toThrow(
        "The favicon option needs sharp. Install it in your project: npm install sharp"
      )
    } finally {
      bare.remove()
    }
  })

  it.each([
    [
      "a source that is not square",
      { width: 600, height: 512 },
      "The favicon source is not square (600x512). The icons get empty space.",
    ],
    [
      "a source smaller than 512 px",
      { width: 256, height: 256 },
      "The favicon source is smaller than 512 px. The large icons become blurred.",
    ],
  ])("warns about %s", async (_, size, warning) => {
    project.write("logo.png", await png(size.width, size.height))
    const { logger } = await setUp(project, { favicon: { source: "./logo.png" } })
    expect(messages(logger.warn)).toEqual([warning])
  })

  it("warns about an SVG source without a viewBox", async () => {
    project.write("logo.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"/>')
    const { logger } = await setUp(project, { favicon: { source: "./logo.svg" } })
    expect(messages(logger.warn)).toEqual([
      "The favicon SVG has no viewBox. It can not scale correctly.",
    ])
  })

  it("adds a route for each favicon file, and warns about a file in public/ with the same path", async () => {
    project.write("logo.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"/>')
    project.write("public/favicon.ico", "icon")
    const { logger, routes } = await setUp(project, { favicon: { source: "./logo.svg" } })
    expect(messages(logger.warn)).toEqual([
      "public/favicon.ico replaces the generated /favicon.ico. Remove it from public/ to use the generated file.",
    ])
    expect(
      routes.map((route) => {
        return route.pattern
      })
    ).toEqual([
      "/favicon.ico",
      "/favicon.svg",
      "/apple-touch-icon.png",
      "/favicon-192.png",
      "/favicon-512.png",
    ])
  })

  it("throws for a favicon file list with a mistake", async () => {
    project.write("logo.png", await png(512, 512))
    await expect(
      setUp(project, { favicon: { source: "./logo.png", files: [{ path: "favicon.ico" }] } })
    ).rejects.toThrow(
      '@mannisto/astro-metadata The favicon path "favicon.ico" must start with "/".'
    )
  })

  it.each([
    ["public/robots.txt", "User-agent: *"],
    ["src/pages/robots.txt.ts", "export const GET = () => new Response('')"],
  ])("does not generate robots.txt with your own %s", async (file, content) => {
    project.write(file, content)
    const { logger, routes } = await setUp(project, { robotsTxt: { training: false } })
    expect(messages(logger.warn)).toEqual([
      `${file} replaces the generated robots.txt. Remove it to use the \`robotsTxt\` option.`,
    ])
    expect(routes).toEqual([])
  })

  it("warns that crawlers do not read robots.txt under a base", async () => {
    const { logger, routes } = await setUp(project, { robotsTxt: true }, { base: "/docs/" })
    expect(messages(logger.warn)).toEqual([
      "The generated robots.txt is at /docs/robots.txt. Crawlers read robots.txt only at the root of the domain.",
    ])
    expect(routes).toMatchObject([{ pattern: "/robots.txt" }])
  })

  it("adds the hreflang plugin only for the i18n option of Astro", async () => {
    const i18n: AstroConfig["i18n"] = {
      locales: ["en", "fi"],
      defaultLocale: "en",
      routing: {
        prefixDefaultLocale: false,
        redirectToDefaultLocale: true,
        fallbackType: "redirect",
      },
    }
    const native = await setUp(project, {}, { i18n })
    expect(native.updates[0].vite.plugins).toMatchObject([{ name: "astro-metadata:i18n" }])

    const other = await setUp(project, {}, { integrations: [{ name: "other-i18n", hooks: {} }] })
    expect(other.updates[0].vite.plugins).toEqual([])
    expect(messages(other.logger.warn)).toEqual([])
  })

  it("warns without site in the Astro config", async () => {
    const { logger } = await setUp(project, {}, { site: undefined })
    expect(messages(logger.warn)).toEqual([
      "Set `site` in the Astro config. Without `site`, the canonical URL, `og:url`, `og:image` and the hreflang links are not absolute, and social sites can not load the image.",
    ])
  })

  it("warns about a title template without %s", async () => {
    const one = await setUp(project, { titleTemplate: "%S | My Site" })
    expect(messages(one.logger.warn)).toEqual([
      "The `titleTemplate` has no %s. The pages show their title without the template.",
    ])
    const localized = await setUp(project, { titleTemplate: { en: "%s | Site", fi: "Sivusto" } })
    expect(messages(localized.logger.warn)).toEqual([
      'The `titleTemplate` of "fi" has no %s. The pages show their title without the template.',
    ])
  })

  it("throws for a custom rule with a mistake", async () => {
    await expect(
      setUp(project, {
        checks: { rules: [{ id: "", level: "warning", message: "", check: () => true }] },
      })
    ).rejects.toThrow("@mannisto/astro-metadata A custom rule has no `id`.")
  })

  it("throws for the options of version 2, with the new option for each", async () => {
    const robots = { index: true, ai: { search: false } }
    const old: MetadataOptions & Record<string, unknown> = {
      debug: false,
      pages: { ignore: ["/drafts/**"] },
      rules: { ignore: ["description-short"] },
      schema: false,
      robots,
    }
    await expect(setUp(project, old)).rejects.toThrow(
      [
        "@mannisto/astro-metadata Change the options of version 2:",
        "- The `debug` option is now `checks`. Use `checks: false` for `debug: false`, `checks: { toolbar: false }` for `debug: { client: false }` and `checks: { build: false }` for `debug: { build: false }`.",
        "- The `pages.ignore` option is now `checks.ignorePages`.",
        "- The `rules` option is now in `checks`. Use `checks.ignoreRules` for `rules.ignore` and `checks.rules` for `rules.custom`.",
        "- The `schema` option is now `publisher`. Use `publisher: { name, logo }` for `schema: { publisher: { name, logo } }` and `publisher: false` for `schema: false`.",
        "- The `robots.ai` option is now `robotsTxt`. Use `robotsTxt: { training: false }` for `robots: { ai: { training: false } }`. The AI search crawlers are not blocked now: to block one, add it to `robotsTxt.rules`.",
      ].join("\n")
    )
  })

  it("throws for an unknown search engine in the verification option", async () => {
    const verification = { google: "abc", yahoo: "def" } as MetadataOptions["verification"]
    await expect(setUp(project, { verification })).rejects.toThrow(
      '@mannisto/astro-metadata The `verification` option has no `yahoo`. Use `google`, `bing`, `yandex` or `other: { "meta-name": "code" }`.'
    )
  })

  it.each([
    '{ "google": "" }',
    '{ "bing": ["abc", " "] }',
    '{ "other": { "p:domain_verify": 42 } }',
  ])("throws for an empty code or a code that is not a text: %s", async (json) => {
    const verification = JSON.parse(json)
    await expect(setUp(project, { verification })).rejects.toThrow(
      "@mannisto/astro-metadata Each code of the `verification` option must be a text that is not empty."
    )
  })

  it("accepts the robots meta tag options without an error", async () => {
    const { logger } = await setUp(project, { robots: { index: false, follow: false } })
    expect(messages(logger.warn)).toEqual([])
  })
})

describe("the config of the integration", () => {
  it("gives each site value of integration.d.ts to the components", async () => {
    const options: Required<MetadataConfig> = {
      siteName: "My Site",
      titleTemplate: "%s | My Site",
      description: "A site",
      image: { url: "/og.jpg" },
      twitter: { site: "@mysite" },
      themeColor: "#123456",
      feeds: [{ href: "/rss.xml" }],
      robots: { index: false },
      robotsTxt: { training: false },
      manifest: "/manifest.webmanifest",
      publisher: false,
      verification: { google: "abc", other: { "p:domain_verify": "def" } },
    }
    const { updates } = await setUp(project, options)
    expect(JSON.parse(updates[0].vite.define.__ASTRO_METADATA__)).toMatchObject(options)
  })

  it("gives the site values to the components", async () => {
    const { updates } = await setUp(project, { siteName: "My Site", feeds: [{ href: "/rss.xml" }] })
    expect(JSON.parse(updates[0].vite.define.__ASTRO_METADATA__)).toEqual({
      siteName: "My Site",
      feeds: [{ href: "/rss.xml" }],
      site: "https://example.com",
      base: "/",
      trailingSlash: "ignore",
      buildFormat: "directory",
      sitemap: false,
    })
  })

  it("adds the robots.txt route for robotsTxt: true and for an object", async () => {
    expect((await setUp(project, { robotsTxt: true })).routes).toMatchObject([
      { pattern: "/robots.txt" },
    ])
    expect((await setUp(project, { robotsTxt: { agents: false } })).routes).toMatchObject([
      { pattern: "/robots.txt" },
    ])
    expect((await setUp(project, { robotsTxt: false })).routes).toEqual([])
  })

  it("adds the manifest route only for a manifest object", async () => {
    const generated = await setUp(project, { manifest: { name: "My Site" } })
    expect(generated.routes).toMatchObject([{ pattern: "/[...lang]/manifest.webmanifest" }])
    const own = await setUp(project, { manifest: "/manifest.webmanifest" })
    expect(own.routes).toEqual([])
  })

  it.each([
    ["dev", undefined, 1],
    ["dev", { toolbar: false }, 0],
    ["dev", false, 0],
    ["build", undefined, 0],
  ] as const)(
    "adds the dev toolbar app in %s with checks %o: %i",
    async (command, checks, count) => {
      const { apps } = await setUp(project, { checks }, { command })
      expect(apps).toHaveLength(count)
    }
  )
})
