import type { ImageMetadata } from "astro"
import { describe, expectTypeOf, it } from "vitest"

import type { MetadataProps } from "../../src/lib/page.ts"

/** The data of an i18n library: the values of the page, and its hreflang links. */
type LibraryData = {
  page: { code: string; lang: string; path: string }
  hreflang: { href: string; hreflang: string }[]
}

describe("MetadataProps", () => {
  it("accepts the locale, the canonical path and the hreflang links of an i18n library", () => {
    expectTypeOf<LibraryData["page"]["code"]>().toExtend<NonNullable<MetadataProps["locale"]>>()
    expectTypeOf<LibraryData["page"]["lang"]>().toExtend<NonNullable<MetadataProps["locale"]>>()
    expectTypeOf<LibraryData["page"]["path"]>().toExtend<NonNullable<MetadataProps["canonical"]>>()
    expectTypeOf<LibraryData["hreflang"]>().toExtend<NonNullable<MetadataProps["hreflang"]>>()
  })

  it("accepts read-only lists", () => {
    const links = [{ hreflang: "en", href: "/" }] as const
    const breadcrumbs = [{ name: "Home", url: "/" }] as const
    const authors = ["Writer", { name: "Editor", url: "/editor" }] as const
    const items = [{ "@type": "Product", name: "Desk" }] as const
    expectTypeOf(links).toExtend<NonNullable<MetadataProps["hreflang"]>>()
    expectTypeOf(breadcrumbs).toExtend<NonNullable<MetadataProps["breadcrumbs"]>>()
    expectTypeOf(authors).toExtend<NonNullable<MetadataProps["author"]>>()
    expectTypeOf(items).toExtend<NonNullable<MetadataProps["schema"]>>()
  })

  it("accepts an imported image, alone or with the alt text", () => {
    expectTypeOf<ImageMetadata>().toExtend<NonNullable<MetadataProps["image"]>>()
    expectTypeOf<{ url: ImageMetadata; alt: string }>().toExtend<
      NonNullable<MetadataProps["image"]>
    >()
    expectTypeOf<{ url: string; alt: string; type: string }>().toExtend<
      NonNullable<MetadataProps["image"]>
    >()
  })

  it("accepts false for the title template and the canonical link, but not true", () => {
    expectTypeOf<false>().toExtend<MetadataProps["titleTemplate"]>()
    expectTypeOf<false>().toExtend<MetadataProps["canonical"]>()
    expectTypeOf<true>().not.toExtend<MetadataProps["titleTemplate"]>()
    expectTypeOf<true>().not.toExtend<MetadataProps["canonical"]>()
  })
})
