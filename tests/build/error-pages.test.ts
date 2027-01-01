import fs from "node:fs"

import { describe, expect, it } from "vitest"

import { findLink, parseHead } from "../../src/lib/head.js"
import type { HeadData } from "../../src/lib/head.js"
import { fetchDev } from "../lib/dev.ts"
import { builtFile } from "../lib/fixtures.ts"
import { hreflang, schemaGraph } from "../lib/head.ts"

/**
 * Checks the head of an error page: no canonical link, no og:url, no hreflang links, and noindex.
 */
function expectErrorHead(head: HeadData): void {
  expect(findLink(head, "canonical")).toBeUndefined()
  expect(head.meta["og:url"]).toBeUndefined()
  expect(hreflang(head)).toEqual({})
  expect(head.meta.robots).toBe("noindex")
  expect(head.titles).toEqual(["Not found"])
  const types = schemaGraph(head).map((item) => {
    return item["@type"]
  })
  expect(types).toEqual(["WebSite", "Organization"])
}

describe("the 404 page", () => {
  it("has no canonical URL, no locale versions and noindex in the build", () => {
    expectErrorHead(parseHead(fs.readFileSync(builtFile("native", "404.html"), "utf-8")))
  })

  it("has no canonical URL, no locale versions and noindex in dev", async () => {
    const response = await fetchDev("native", "/not-a-page/")
    expect(response.status).toBe(404)
    expectErrorHead(parseHead(await response.text()))
  })
})
