import { afterEach, beforeEach, describe, expect, it } from "vitest"

import type { MetadataConfig } from "../../src/integration.js"
import { GOOD } from "./lib/page.ts"
import { buildDone, makeProject, messages, png, setUp } from "./lib/project.ts"
import type { Project } from "./lib/project.ts"

const SUMMARY =
  "metadata problems. Turn off a rule with `rules.ignore`, or all build checks with `debug: { build: false }`."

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
    ["debug: false", false],
    ["debug.build: false", { build: false }],
  ])("does not check the pages with %s", async (_, debug) => {
    project.write("dist/index.html", "<html><head></head></html>")
    const { integration } = await setUp(project, { debug })
    expect((await buildDone(integration, project)).warn).not.toHaveBeenCalled()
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

  it("skips the pages of the pages.ignore option", async () => {
    await writeGoodSite()
    project.write("dist/drafts/one/index.html", "<html><head></head></html>")
    project.write("dist/404.html", "<html><head></head></html>")
    const { integration } = await setUp(project, { pages: { ignore: ["/drafts/**", "/404"] } })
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
      "/favicon-16.png",
      "/favicon-32.png",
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
    const { logger, routes } = await setUp(project, { robots: { ai: { training: false } } })
    expect(messages(logger.warn)).toEqual([
      `${file} replaces the generated robots.txt. Remove it to use the \`robots.ai\` option.`,
    ])
    expect(routes).toEqual([])
  })

  it("warns that crawlers do not read robots.txt under a base", async () => {
    const { logger, routes } = await setUp(project, { robots: { ai: {} } }, { base: "/docs/" })
    expect(messages(logger.warn)).toEqual([
      "The generated robots.txt is at /docs/robots.txt. Crawlers read robots.txt only at the root of the domain.",
    ])
    expect(routes).toMatchObject([{ pattern: "/robots.txt" }])
  })

  it("warns when the runtime of @mannisto/astro-i18n is not found", async () => {
    const bare = makeProject(false)
    bare.write(
      "node_modules/@mannisto/astro-i18n/package.json",
      JSON.stringify({ name: "@mannisto/astro-i18n", exports: { ".": "./index.js" } })
    )
    try {
      const { logger, updates } = await setUp(
        bare,
        {},
        {
          integrations: [{ name: "@mannisto/astro-i18n", hooks: {} }],
        }
      )
      expect(messages(logger.warn)).toEqual([
        "@mannisto/astro-i18n is in the config, but its runtime was not found.",
      ])
      expect(updates[0].vite.plugins).toEqual([])
    } finally {
      bare.remove()
    }
  })

  it("throws for a custom rule with a mistake", async () => {
    await expect(
      setUp(project, {
        rules: { custom: [{ id: "", level: "warning", message: "", check: () => true }] },
      })
    ).rejects.toThrow("@mannisto/astro-metadata A custom rule has no `id`.")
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
      manifest: "/manifest.webmanifest",
      schema: false,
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

  it("adds the manifest route only for a manifest object", async () => {
    const generated = await setUp(project, { manifest: { name: "My Site" } })
    expect(generated.routes).toMatchObject([{ pattern: "/[...lang]/manifest.webmanifest" }])
    const own = await setUp(project, { manifest: "/manifest.webmanifest" })
    expect(own.routes).toEqual([])
  })

  it.each([
    ["dev", undefined, 1],
    ["dev", { client: false }, 0],
    ["build", undefined, 0],
  ] as const)("adds the dev toolbar app in %s with debug %o: %i", async (command, debug, count) => {
    const { apps } = await setUp(project, { debug }, { command })
    expect(apps).toHaveLength(count)
  })
})
