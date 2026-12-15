import { describe, expect, it } from "vitest"

import { defaultFaviconFiles, resolveFaviconFiles } from "../../src/lib/favicon-files.js"

const defaultPaths = (svg: boolean) => {
  return defaultFaviconFiles(svg).map((file) => {
    return file.path
  })
}

describe("defaultFaviconFiles", () => {
  it("adds favicon.svg only for an SVG source", () => {
    expect(defaultPaths(true)).toEqual([
      "/favicon.ico",
      "/favicon.svg",
      "/favicon-16.png",
      "/favicon-32.png",
      "/apple-touch-icon.png",
      "/favicon-192.png",
      "/favicon-512.png",
    ])
    expect(defaultPaths(false)).not.toContain("/favicon.svg")
  })
})

describe("resolveFaviconFiles", () => {
  it("finds the use of each file from its name and format", () => {
    expect(resolveFaviconFiles(defaultFaviconFiles(true), true)).toEqual([
      { path: "/favicon.ico", type: "ico", use: "icon", sizes: [16, 32] },
      { path: "/favicon.svg", type: "svg", use: "icon", sizes: [] },
      { path: "/favicon-16.png", type: "png", use: "icon", sizes: [16] },
      { path: "/favicon-32.png", type: "png", use: "icon", sizes: [32] },
      { path: "/apple-touch-icon.png", type: "png", use: "apple", sizes: [180] },
      { path: "/favicon-192.png", type: "png", use: "manifest", sizes: [192] },
      { path: "/favicon-512.png", type: "png", use: "manifest", sizes: [512] },
    ])
  })

  it("puts PNG files of 192 px or larger into the manifest", () => {
    const files = resolveFaviconFiles(
      [
        { path: "/favicon-96.png", size: 96 },
        { path: "/favicon-191.png", size: 191 },
        { path: "/favicon-192.png", size: 192 },
        { path: "/apple-touch-icon.png", size: 256 },
      ],
      false
    )
    const uses = files.map((file) => {
      return file.use
    })
    expect(uses).toEqual(["icon", "icon", "manifest", "apple"])
  })

  it("sorts the ICO sizes and accepts one size", () => {
    const files = resolveFaviconFiles(
      [
        { path: "/favicon.ico", sizes: [48, 16, 32] },
        { path: "/small.ico", size: 16 },
      ],
      false
    )
    expect(files[0].sizes).toEqual([16, 32, 48])
    expect(files[1].sizes).toEqual([16])
  })

  it.each<[string, Parameters<typeof resolveFaviconFiles>[0], boolean, string]>([
    ["a path without a slash", [{ path: "favicon.ico" }], false, 'must start with "/"'],
    ["a path two times", [{ path: "/favicon.ico" }, { path: "/favicon.ico" }], false, "two times"],
    [
      "a WebP file",
      [{ path: "/favicon.webp", size: 32 }],
      false,
      "must be an .ico, .png or .svg file",
    ],
    ["an SVG file without an SVG source", [{ path: "/favicon.svg" }], false, "needs an SVG source"],
    ["an SVG file with a size", [{ path: "/favicon.svg", size: 32 }], true, "has no size"],
    ["an ICO size over 256", [{ path: "/favicon.ico", sizes: [512] }], false, "from 1 to 256"],
    [
      "an ICO file with size and sizes",
      [{ path: "/favicon.ico", size: 16, sizes: [32] }],
      false,
      '"size" and "sizes"',
    ],
    ["a PNG file without a size", [{ path: "/favicon-96.png" }], false, 'needs a "size"'],
    [
      "a PNG file with sizes",
      [{ path: "/favicon-96.png", sizes: [96] }],
      false,
      'use "size", not "sizes"',
    ],
  ])("rejects %s", (_, files, svg, message) => {
    expect(() => {
      return resolveFaviconFiles(files, svg)
    }).toThrow(message)
  })
})
