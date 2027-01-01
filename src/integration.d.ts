import type { AstroIntegration } from "astro"

import type { CustomRule, HeadData } from "./lib/checks"
import type { MetadataConfig } from "./lib/config.ts"
import type { FaviconFile } from "./lib/favicon-files"

export type { FaviconFile, HeadData, MetadataConfig }

/** A check rule of your own, for the `checks.rules` option. */
export type MetadataRule = CustomRule

export type FaviconOptions = {
  /**
   * The path of the source image, relative to the project root. An SVG gives the best
   * result. A PNG, WebP or JPEG source must be square and at least 512 px.
   *
   * @example "./src/assets/logo.svg"
   */
  source: string
  /**
   * The background color of the Apple icon. iOS shows transparent pixels as black,
   * so the icon needs a solid color. Defaults to "#ffffff".
   */
  background?: string
  /**
   * The files to generate. This list replaces the default files. The format comes from
   * the extension (.ico, .png or .svg), and the use comes from the name, format and size:
   * `.ico` and `.svg` files get an icon link tag, `apple-touch-icon.png` gets the Apple
   * link tag, other `.png` files smaller than 192 px get an icon link tag, and `.png`
   * files of 192 px or larger go into the web app manifest.
   *
   * @default
   * [
   *   { path: "/favicon.ico", sizes: [16, 32] },
   *   { path: "/favicon.svg" }, // only for an SVG source
   *   { path: "/apple-touch-icon.png", size: 180 },
   *   { path: "/favicon-192.png", size: 192 },
   *   { path: "/favicon-512.png", size: 512 },
   * ]
   */
  files?: FaviconFile[]
}

/**
 * The checks of the metadata: the Metadata app in the Astro dev toolbar, and the checks of
 * the built pages in the build log.
 */
export type CheckOptions = {
  /**
   * The Metadata app in the Astro dev toolbar.
   *
   * @default true
   */
  toolbar?: boolean
  /**
   * The checks of the built pages. `true` logs the problems. `"error"` also stops the build
   * when a page has an error. `false` turns the build checks off.
   *
   * @default true
   */
  build?: boolean | "error"
  /**
   * The pages without checks, as path patterns without the base. `*` matches one part
   * of the path, and `**` matches any number of parts. The dev toolbar app shows the
   * other values of these pages, without problems.
   *
   * @example ["/drafts/**"]
   */
  ignorePages?: string[]
  /**
   * The ids of the rules to turn off. The ids are in `src/lib/rules.js`.
   *
   * @example ["description-short", "og-image-alt-missing"]
   */
  ignoreRules?: string[]
  /** Your own rules. They run in the dev toolbar app and in the build. */
  rules?: MetadataRule[]
}

/**
 * The options of the integration: the site values, which the props of `<Metadata>`
 * override, and the build features.
 */
export type MetadataOptions = MetadataConfig & {
  /**
   * Generates the favicon files from one source image.
   */
  favicon?: FaviconOptions
  /**
   * The checks of the metadata. Set to false to turn off the dev toolbar app and the
   * build checks.
   *
   * @default true
   * @example { build: "error", ignoreRules: ["description-short"] }
   */
  checks?: boolean | CheckOptions
}

/**
 * The Astro integration of `@mannisto/astro-metadata`. It gives the site values to the
 * `<Metadata>` component, generates the favicons and the web app manifest, and checks
 * the metadata of the built pages.
 */
export default function metadata(options?: MetadataOptions): AstroIntegration
