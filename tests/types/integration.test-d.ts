import type { AstroIntegration } from "astro"
import { describe, expectTypeOf, it } from "vitest"

import metadata from "../../src/integration.js"
import type { MetadataConfig, MetadataOptions } from "../../src/integration.js"
import type { CustomRule } from "../../src/lib/checks.js"

describe("integration.d.ts", () => {
  it("types the default export as an Astro integration", () => {
    expectTypeOf(metadata).toEqualTypeOf<(options?: MetadataOptions) => AstroIntegration>()
  })

  it("has the options that integration.js reads", () => {
    expectTypeOf<keyof MetadataConfig>().toEqualTypeOf<
      | "siteName"
      | "titleTemplate"
      | "description"
      | "image"
      | "twitter"
      | "themeColor"
      | "feeds"
      | "robots"
      | "manifest"
      | "schema"
    >()
    expectTypeOf<Exclude<keyof MetadataOptions, keyof MetadataConfig>>().toEqualTypeOf<
      "favicon" | "debug" | "pages" | "rules"
    >()
  })

  it("types the debug, pages and rules options", () => {
    expectTypeOf<MetadataOptions["debug"]>().toEqualTypeOf<
      boolean | { client?: boolean; build?: boolean } | undefined
    >()
    expectTypeOf<NonNullable<MetadataOptions["pages"]>>().toEqualTypeOf<{ ignore?: string[] }>()
    expectTypeOf<NonNullable<MetadataOptions["rules"]>>().toEqualTypeOf<{
      ignore?: string[]
      custom?: CustomRule[]
    }>()
  })
})
