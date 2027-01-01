import { describe, expect, it } from "vitest"

import { Path } from "../../src/toolbar/data.ts"

describe("Path.withoutBase", () => {
  it.each([
    ["/docs/blog/", "/docs/", "/blog/"],
    ["/docs", "/docs/", "/"],
    ["/docsite/", "/docs/", "/docsite/"],
    ["/blog/", "/", "/blog/"],
  ])("returns the path of %s without the base %s: %s", (path, base, expected) => {
    expect(Path.withoutBase(path, base)).toBe(expected)
  })
})
