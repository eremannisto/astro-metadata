import { describe, expect, it } from "vitest"

import { parseHead } from "../../src/lib/head.js"
import type { HeadData } from "../../src/lib/head.js"
import { fetchDev } from "../lib/dev.ts"
import { builtPages, FIXTURE_NAMES, readBuiltPage } from "../lib/fixtures.ts"
import type { FixtureName } from "../lib/fixtures.ts"

/** The routing options of the fixtures that do not use the defaults of Astro. */
const ROUTING: Partial<Record<FixtureName, { base: string; trailingSlash: boolean }>> = {
  favicon: { base: "/docs", trailingSlash: false },
}

/**
 * Returns the dev URL path of a built page, with the base and the trailing slash of the fixture.
 */
function devPath(fixture: FixtureName, page: string): string {
  const { base = "", trailingSlash = true } = ROUTING[fixture] ?? {}
  if (page === "/") return base || "/"
  return `${base}${page}${trailingSlash ? "/" : ""}`
}

/**
 * Returns the head with the same `og:image` in dev and in the build for an imported image.
 * Dev serves the source file from `/@fs/`, and the build writes a file to `/_astro/`.
 */
function withBuiltImage(devHead: HeadData, builtHead: HeadData): HeadData {
  const image = builtHead.meta["og:image"]
  if (!image?.includes("/_astro/")) return devHead
  return { ...devHead, meta: { ...devHead.meta, "og:image": image } }
}

describe.each(FIXTURE_NAMES)("the head in dev of the %s fixture", (fixture) => {
  it.each(builtPages(fixture))("is the same as the built head of %s", async (page) => {
    const response = await fetchDev(fixture, devPath(fixture, page))
    expect(response.status).toBe(200)
    const builtHead = readBuiltPage(fixture, page).head
    expect(withBuiltImage(parseHead(await response.text()), builtHead)).toEqual(builtHead)
  })
})

describe("an imported image in dev", () => {
  it("has an og:image that the dev server serves", async () => {
    const html = await (await fetchDev("config", "/imported-image/")).text()
    const image = new URL(parseHead(html).meta["og:image"] ?? "")
    expect(image.pathname).toMatch(/^\/@fs\/.+\/cover\.jpg$/)
    const response = await fetchDev("config", `${image.pathname}${image.search}`)
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("image/jpeg")
  })
})
