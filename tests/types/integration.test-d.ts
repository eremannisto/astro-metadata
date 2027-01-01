import type { AstroIntegration } from "astro"
import { describe, expectTypeOf, it } from "vitest"

import metadata from "../../src/integration.js"
import type { CheckOptions, MetadataConfig, MetadataOptions } from "../../src/integration.js"
import type { CustomRule } from "../../src/lib/checks.js"
import type { RobotsTxtOptions, SchemaPublisher, VerificationOptions } from "../../src/runtime.ts"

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
      | "robotsTxt"
      | "manifest"
      | "publisher"
      | "verification"
    >()
    expectTypeOf<Exclude<keyof MetadataOptions, keyof MetadataConfig>>().toEqualTypeOf<
      "favicon" | "checks"
    >()
  })

  it("types the checks option", () => {
    expectTypeOf<MetadataOptions["checks"]>().toEqualTypeOf<boolean | CheckOptions | undefined>()
    expectTypeOf<CheckOptions>().toEqualTypeOf<{
      toolbar?: boolean
      build?: boolean | "error"
      ignorePages?: string[]
      ignoreRules?: string[]
      rules?: CustomRule[]
    }>()
  })

  it("types the robotsTxt and publisher options", () => {
    expectTypeOf<MetadataConfig["robotsTxt"]>().toEqualTypeOf<
      boolean | RobotsTxtOptions | undefined
    >()
    expectTypeOf<MetadataConfig["publisher"]>().toEqualTypeOf<SchemaPublisher | false | undefined>()
    expectTypeOf<NonNullable<MetadataConfig["robots"]>>().toEqualTypeOf<{
      index?: boolean
      follow?: boolean
      extra?: string
    }>()
  })

  it("types the verification option", () => {
    expectTypeOf<MetadataConfig["verification"]>().toEqualTypeOf<VerificationOptions | undefined>()
    expectTypeOf<VerificationOptions>().toEqualTypeOf<{
      google?: string | string[]
      bing?: string | string[]
      yandex?: string | string[]
      other?: Record<string, string | string[]>
    }>()
  })
})

describe("the public entry points", () => {
  it("export the Site namespace and the components", () => {
    expectTypeOf<keyof typeof import("../../src/runtime.ts")>().toEqualTypeOf<"Site">()
    expectTypeOf<keyof typeof import("../../src/components/index.ts")>().toEqualTypeOf<
      | "Canonical"
      | "Description"
      | "Favicon"
      | "Feeds"
      | "Hreflang"
      | "Manifest"
      | "Metadata"
      | "OpenGraph"
      | "Robots"
      | "Schema"
      | "ThemeColor"
      | "Title"
      | "Twitter"
      | "Verification"
    >()
  })
})
