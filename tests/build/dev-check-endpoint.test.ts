import { describe, expect, it } from "vitest"

import { fetchDev } from "../lib/dev.ts"

const CHECK = "/__astro-metadata/check"

const PAGE = `<html lang="en"><head><meta charset="UTF-8"><title>Own page</title>
<meta name="description" content="Short."></head></html>`

/**
 * Sends a body to the check endpoint of the config fixture.
 */
function postCheck(body: string): Promise<Response> {
  return fetchDev("config", CHECK, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  })
}

describe("the check endpoint of the dev toolbar app", () => {
  it("answers with the checks of the page and the options of the config", async () => {
    const response = await postCheck(
      JSON.stringify({
        html: PAGE,
        path: "/drafts",
        assets: { icons: [{ url: "/gone.png", ok: false }] },
      })
    )
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("application/json")

    const result = await response.json()
    expect(result.ignored).toBe(false)
    const ids = result.checks.map((check: { id: string }) => {
      return check.id
    })
    expect(ids).toEqual(
      expect.arrayContaining(["favicon-not-found", "own-title", "viewport-missing"])
    )
    expect(ids).not.toContain("description-short")
    expect(result.checks[0].level).toBe("error")
  })

  it("skips the checks of an ignored page", async () => {
    const response = await postCheck(
      JSON.stringify({ html: PAGE, path: "/unknown-locale", assets: { icons: [] } })
    )
    expect(await response.json()).toEqual({ ignored: true, checks: [] })
  })

  it("answers 500 for a body that is not JSON", async () => {
    const response = await postCheck("{not json")
    expect(response.status).toBe(500)
    expect((await response.json()).error).toContain("SyntaxError")
  })

  it("does not answer other methods", async () => {
    expect((await fetchDev("config", CHECK)).status).toBe(404)
  })
})
