import type { HreflangLink } from "./page.ts"

/** The values of the Astro page that the i18n adapter reads. */
export type I18nPage = {
  url: URL
}

/**
 * Reads the hreflang links of a page from the `i18n` option of Astro.
 */
export type I18nAdapter = {
  /** The path of the page in each locale, and `x-default`. */
  alternates(page: I18nPage): HreflangLink[]
}

/**
 * The adapter for the `i18n` option of Astro. Without the option, there is no adapter.
 * With the option, the integration replaces this module with the adapter.
 */
export const i18n: I18nAdapter | undefined = undefined
