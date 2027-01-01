import { describe, expect, it } from "vitest"

import { fetchDev } from "../lib/dev.ts"
import { readIco, readPng } from "../lib/image.ts"

/**
 * Returns the body of a response as a buffer.
 */
async function bodyOf(response: Response): Promise<Buffer> {
  return Buffer.from(await response.arrayBuffer())
}

describe("generated files in dev", () => {
  it.each([
    ["/favicon.ico", "image/x-icon"],
    ["/favicon-192.png", "image/png"],
    ["/apple-touch-icon.png", "image/png"],
    ["/favicon.svg", "image/svg+xml"],
    ["/manifest.webmanifest", "application/manifest+json"],
    ["/fi/manifest.webmanifest", "application/manifest+json"],
    ["/robots.txt", "text/plain; charset=utf-8"],
  ])("serves %s as %s", async (file, type) => {
    const response = await fetchDev("config", file)
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe(type)
  })

  it("serves an ICO file with a 16 px and a 32 px image", async () => {
    expect(await readIco(await bodyOf(await fetchDev("config", "/favicon.ico")))).toEqual([
      { size: 16, width: 16 },
      { size: 32, width: 32 },
    ])
  })

  it("serves the Apple icon in its size", async () => {
    const png = await readPng(await bodyOf(await fetchDev("config", "/apple-touch-icon.png")))
    expect(png).toMatchObject({ width: 180, height: 180, format: "png" })
  })

  it("answers 404 for a file that is not in the favicon list", async () => {
    expect((await fetchDev("config", "/favicon-mask.png")).status).toBe(404)
  })
})

describe("custom favicon files under the base in dev", () => {
  it("serves the ICO file with the sizes of the list", async () => {
    const response = await fetchDev("favicon", "/docs/favicon.ico")
    expect(response.headers.get("content-type")).toBe("image/x-icon")
    expect(await readIco(await bodyOf(response))).toEqual([
      { size: 16, width: 16 },
      { size: 32, width: 32 },
      { size: 48, width: 48 },
    ])
  })

  it("serves the PNG files of the list", async () => {
    const response = await fetchDev("favicon", "/docs/favicon-96.png")
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("image/png")
  })

  it.each(["/docs/favicon.svg", "/docs/favicon-192.png", "/docs/favicon-512.png"])(
    "does not serve %s, which the list replaces",
    async (file) => {
      expect((await fetchDev("favicon", file)).status).toBe(404)
    }
  )
})
