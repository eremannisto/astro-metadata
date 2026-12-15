import fs from "node:fs"

import { describe, expect, it } from "vitest"

import { findLink, findLinks } from "../../src/lib/head.js"
import { builtFile, readBuiltPage } from "../lib/fixtures.ts"
import { readIco, readPng } from "../lib/image.ts"

describe("custom files with a PNG source and a base", () => {
  it("renders the link tags with the base", () => {
    const { head } = readBuiltPage("favicon", "/")
    expect([...findLinks(head, "icon"), ...findLinks(head, "apple-touch-icon")]).toEqual([
      {
        rel: "icon",
        type: "image/x-icon",
        href: expect.stringMatching(/^\/docs\/favicon\.ico\?v=[0-9a-f]{8}$/),
        sizes: "48x48",
      },
      {
        rel: "icon",
        type: "image/png",
        href: expect.stringMatching(/^\/docs\/favicon-96\.png\?v=[0-9a-f]{8}$/),
        sizes: "96x96",
      },
      {
        rel: "apple-touch-icon",
        href: expect.stringMatching(/^\/docs\/apple-touch-icon\.png\?v=[0-9a-f]{8}$/),
        sizes: "180x180",
      },
    ])
  })

  it("renders an ICO file with the sizes of the list", async () => {
    expect(await readIco(fs.readFileSync(builtFile("favicon", "/favicon.ico")))).toEqual([
      { size: 16, width: 16 },
      { size: 32, width: 32 },
      { size: 48, width: 48 },
    ])
  })

  it.each([
    ["/favicon-96.png", 96],
    ["/favicon-256.png", 256],
    ["/apple-touch-icon.png", 180],
  ])("renders %s in its size", async (file, size) => {
    const png = await readPng(fs.readFileSync(builtFile("favicon", file)))
    expect(png).toMatchObject({ width: size, height: size, format: "png" })
  })

  it.each(["/favicon.svg", "/favicon-16.png", "/favicon-192.png", "/favicon-512.png"])(
    "does not render %s, which the list replaces",
    (file) => {
      expect(fs.existsSync(builtFile("favicon", file))).toBe(false)
    }
  )

  it("gives only the large PNG files to your own manifest endpoint", () => {
    const manifest = JSON.parse(
      fs.readFileSync(builtFile("favicon", "/manifest.webmanifest"), "utf-8")
    )
    expect(manifest.icons).toEqual([
      {
        src: expect.stringMatching(/^\/docs\/favicon-256\.png\?v=[0-9a-f]{8}$/),
        sizes: "256x256",
        type: "image/png",
      },
    ])
  })

  it("links your own manifest with the base", () => {
    expect(findLink(readBuiltPage("favicon", "/").head, "manifest")).toBe(
      "/docs/manifest.webmanifest"
    )
  })
})

describe("trailingSlash never with a base", () => {
  it.each([
    ["/", "https://example.com/docs"],
    ["/about", "https://example.com/docs/about"],
  ])("renders the canonical URL of %s without the slash", (page, canonical) => {
    expect(findLink(readBuiltPage("favicon", page).head, "canonical")).toBe(canonical)
  })
})
