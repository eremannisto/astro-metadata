import type { ImageMetadata } from "astro"

import type { FaviconInfo } from "./favicon.ts"
import type { ManifestConfig } from "./manifest.ts"
import type { RobotsTxtOptions } from "./robots-txt.ts"
import type { SchemaPublisher } from "./schema.ts"

/**
 * A text value: one string for all locales, or one string for each locale.
 *
 * @example "Acme Studio"
 * @example { en: "Acme Studio", fi: "Acme Studio Suomi" }
 */
export type Localized = string | Record<string, string>

/**
 * An image for the social cards. Use an image of 1200 × 630 px.
 */
export type MetadataImage = {
  /** The path or URL of the image, for example "/og.jpg", or an imported image. */
  url: string | ImageMetadata
  /** A description of the image. */
  alt?: string
  /** Defaults to the width of an imported image. */
  width?: number
  /** Defaults to the height of an imported image. */
  height?: number
  /** The MIME type, for example "image/jpeg". Defaults to the type of an imported image. */
  type?: string
}

/**
 * The codes of the meta tags that verify the site in the tools of search engines. A value
 * is one code, or a list of codes for more than one owner.
 */
export type VerificationOptions = {
  /** The `google-site-verification` code of Google Search Console. */
  google?: string | string[]
  /** The `msvalidate.01` code of Bing Webmaster Tools. */
  bing?: string | string[]
  /** The `yandex-verification` code of Yandex Webmaster. */
  yandex?: string | string[]
  /**
   * Other verification tags: the name of the meta tag and its code.
   *
   * @example { "p:domain_verify": "1a2b3c" }
   */
  other?: Record<string, string | string[]>
}

/**
 * The color of the browser interface: one color, or one color for each color mode.
 */
export type ThemeColor = string | { light: string; dark: string }

/**
 * A feed of the site: RSS, Atom or JSON.
 */
export type Feed = {
  /** The path of the feed, e.g. "/rss.xml". */
  href: string
  title?: Localized
  /** Defaults to "rss". */
  type?: "rss" | "atom" | "json"
}

/**
 * The site values in the `metadata()` integration. The props of `<Metadata>` override them.
 */
export type MetadataConfig = {
  /** The name of the site: the title of a page without a title, and `og:site_name`. */
  siteName?: Localized
  /** The title template, e.g. "%s | My Site". */
  titleTemplate?: Localized
  /** The description of a page without a description. */
  description?: Localized
  /** The social image of a page without an image. The URL and the alt text can have a value for each locale. */
  image?: Omit<MetadataImage, "url" | "alt"> & { url: Localized; alt?: Localized }
  /**
   * The verification codes of search engines. Each page gets the meta tags, so the tools
   * find them on the home page.
   *
   * @example { google: "1a2b3c", bing: "4d5e6f" }
   */
  verification?: VerificationOptions
  twitter?: {
    /** The card type for pages with an image. Defaults to "summary_large_image". */
    card?: "summary" | "summary_large_image"
    /** The Twitter (X) handle of the site, e.g. "@mysite". */
    site?: string
  }
  /** The color of the browser interface, e.g. the address bar on Android. */
  themeColor?: ThemeColor
  /** The feeds of the site. */
  feeds?: Feed[]
  /** The robots meta tag of all pages. */
  robots?: {
    /** Set to false to keep all pages out of search results, e.g. on a staging site. */
    index?: boolean
    /** Set to false to tell search engines not to follow the links. */
    follow?: boolean
    /**
     * Other directives of the robots meta tag for all pages, e.g. "max-image-preview:large".
     * They do not go into `robots.txt`.
     */
    extra?: string
  }
  /**
   * Generates `robots.txt`: true for a file that allows all crawlers, or an object to block
   * AI crawlers and to add your own rules.
   *
   * @example { training: false }
   */
  robotsTxt?: boolean | RobotsTxtOptions
  /** The web app manifest: an object to generate it, or the path of your own manifest. */
  manifest?: ManifestConfig | string
  /**
   * The organization or the person behind the site. Each page gets the `WebSite` and this
   * publisher in its structured data. The default is an organization with the site name.
   * Set to false to remove the `WebSite` and the publisher.
   */
  publisher?: SchemaPublisher | false
}

/**
 * The data that the integration gives to the components at build time.
 */
export type RuntimeConfig = MetadataConfig & {
  /** The generated favicon files. */
  favicon?: FaviconInfo
  /** The `trailingSlash` setting of the Astro config. */
  trailingSlash?: "always" | "never" | "ignore"
  /** The `build.format` setting of the Astro config. */
  buildFormat?: "directory" | "file" | "preserve"
  /** The `base` of the Astro config. */
  base?: string
  /** The `site` of the Astro config. The dev toolbar app loads its files from the dev server. */
  site?: string
  /** True with `@astrojs/sitemap`: `robots.txt` links its sitemap. */
  sitemap?: boolean
}

// The integration replaces this name with the config, with Vite's `define`
declare const __ASTRO_METADATA__: RuntimeConfig | undefined

/**
 * Returns the config of the integration, or an empty config without the integration.
 */
export function getConfig(): RuntimeConfig {
  return typeof __ASTRO_METADATA__ === "undefined" ? {} : __ASTRO_METADATA__
}

/**
 * Returns a locale tag in lowercase with "-", for example "fi-fi" for "fi_FI".
 */
function normalizeTag(locale: string): string {
  return locale.replaceAll("_", "-").toLowerCase()
}

/**
 * Returns the language of a locale tag, for example "fi" for "fi-FI".
 */
function languageOf(locale: string): string {
  return normalizeTag(locale).split("-")[0]
}

/**
 * The locale keys of the localized values in the config.
 */
export const Locale = {
  /**
   * Returns the key that matches a locale: the same key, else a key with the same tag
   * without case and with "_" as "-", else the first key with the same language.
   *
   * @example Locale.match(["en", "fi"], "fi-FI") // "fi"
   *
   * @param keys - The locales of a value, for example ["en", "fi"].
   * @param locale - The locale of the page, for example "fi" or "fi-FI".
   * @returns The key, or undefined when no key matches.
   */
  match(keys: string[], locale: string | undefined): string | undefined {
    if (!locale) return undefined
    if (keys.includes(locale)) return locale

    const tag = normalizeTag(locale)
    const sameTag = keys.find((key) => {
      return normalizeTag(key) === tag
    })
    if (sameTag) return sameTag

    const language = languageOf(locale)
    return keys.find((key) => {
      return languageOf(key) === language
    })
  },
}

/**
 * Returns the value of a text for a locale. The locale matches the keys with
 * `Locale.match()`. A locale without a match uses the first value.
 *
 * @param value - A string or an object with one string for each locale.
 * @param locale - The current locale, for example "fi" or "fi-FI".
 * @returns The text, or undefined without a value.
 */
export function localize(value: Localized | undefined, locale?: string): string | undefined {
  if (value === undefined || typeof value === "string") return value
  const key = Locale.match(Object.keys(value), locale)
  return key === undefined ? Object.values(value)[0] : value[key]
}
