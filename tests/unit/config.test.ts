import { afterEach, describe, expect, it } from "vitest"

import { getConfig, Locale, localize } from "../../src/lib/config.ts"
import { clearConfig, setConfig } from "./lib/config.ts"

afterEach(() => {
  clearConfig()
})

describe("localize", () => {
  it("returns a string unchanged", () => {
    expect(localize("My Site", "fi")).toBe("My Site")
  })

  it("returns the value of the locale", () => {
    expect(localize({ en: "My Site", fi: "Sivustoni" }, "fi")).toBe("Sivustoni")
  })

  it("returns the first value for an unknown or missing locale", () => {
    expect(localize({ en: "My Site", fi: "Sivustoni" }, "de")).toBe("My Site")
    expect(localize({ en: "My Site", fi: "Sivustoni" })).toBe("My Site")
  })

  it("returns undefined without a value", () => {
    expect(localize(undefined, "fi")).toBeUndefined()
  })

  it.each(["fi-FI", "fi_FI", "FI"])("returns the value of the language for %s", (locale) => {
    expect(localize({ en: "My Site", fi: "Sivustoni" }, locale)).toBe("Sivustoni")
  })
})

describe("Locale.match", () => {
  it("prefers the same key, then the same tag, then the same language", () => {
    expect(Locale.match(["en", "en-GB"], "en-GB")).toBe("en-GB")
    expect(Locale.match(["en", "en-GB"], "en_gb")).toBe("en-GB")
    expect(Locale.match(["en-US", "en-GB"], "en")).toBe("en-US")
    expect(Locale.match(["en", "fi"], "fi-FI")).toBe("fi")
  })

  it("returns undefined without a locale or without a match", () => {
    expect(Locale.match(["en", "fi"], undefined)).toBeUndefined()
    expect(Locale.match(["en", "fi"], "sv-FI")).toBeUndefined()
  })
})

describe("getConfig", () => {
  it("returns an empty config without the integration", () => {
    expect(getConfig()).toEqual({})
  })

  it("returns the config of the integration", () => {
    setConfig({ siteName: "My Site" })
    expect(getConfig()).toEqual({ siteName: "My Site" })
  })
})
