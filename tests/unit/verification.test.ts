import { afterEach, describe, expect, it } from "vitest"

import { Verification } from "../../src/lib/verification.ts"
import { clearConfig, setConfig } from "./lib/config.ts"

afterEach(() => {
  clearConfig()
})

describe("Verification.tags", () => {
  it("gives the meta tag of each search engine", () => {
    setConfig({ verification: { google: "g1", bing: "b1", yandex: "y1" } })
    expect(Verification.tags()).toEqual([
      { name: "google-site-verification", content: "g1" },
      { name: "msvalidate.01", content: "b1" },
      { name: "yandex-verification", content: "y1" },
    ])
  })

  it("gives one tag for each code of a list, and the other tags", () => {
    setConfig({
      verification: { google: ["g1", "g2"], other: { "p:domain_verify": "p1" } },
    })
    expect(Verification.tags()).toEqual([
      { name: "google-site-verification", content: "g1" },
      { name: "google-site-verification", content: "g2" },
      { name: "p:domain_verify", content: "p1" },
    ])
  })

  it("gives no tags without the option or without a code", () => {
    expect(Verification.tags()).toEqual([])
    setConfig({ verification: { google: undefined } })
    expect(Verification.tags()).toEqual([])
  })
})
