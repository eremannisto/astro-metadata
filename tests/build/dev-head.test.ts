import { describe, expect, it } from "vitest"

import { parseHead } from "../../src/lib/head.js"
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

describe.each(FIXTURE_NAMES)("the head in dev of the %s fixture", (fixture) => {
  it.each(builtPages(fixture))("is the same as the built head of %s", async (page) => {
    const response = await fetchDev(fixture, devPath(fixture, page))
    expect(response.status).toBe(200)
    expect(parseHead(await response.text())).toEqual(readBuiltPage(fixture, page).head)
  })
})
