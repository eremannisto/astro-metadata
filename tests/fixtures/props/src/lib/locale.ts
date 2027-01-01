/** A locale of the site: its code in the URL, and its language tag. */
type LocaleEntry = { code: string; lang: string }

const LOCALES: LocaleEntry[] = [
  { code: "en", lang: "en-GB" },
  { code: "fi", lang: "fi-FI" },
]

const DEFAULT_LOCALE = "en"

/**
 * Returns the public path of a page in a locale. The default locale has no prefix.
 */
function localize(code: string, path: string): string {
  return code === DEFAULT_LOCALE ? path : `/${code}${path}`
}

/**
 * Returns the locale code of a URL path, and the path without the locale prefix.
 */
function split(pathname: string): { code: string; path: string } {
  const [, first, ...rest] = pathname.split("/")
  const known = LOCALES.some((locale) => {
    return locale.code === first
  })
  return known
    ? { code: first, path: `/${rest.join("/")}` }
    : { code: DEFAULT_LOCALE, path: pathname }
}

/**
 * The locale data of a page, in the same shapes as an i18n library gives them.
 */
export const Locale = {
  /**
   * Returns the locale code, the language tag and the public path of a page.
   */
  use(astro: { url: URL }): { code: string; lang: string; path: string } {
    const { code, path } = split(astro.url.pathname)
    const lang = LOCALES.find((locale) => {
      return locale.code === code
    })?.lang
    return { code, lang: lang ?? code, path: localize(code, path) }
  },

  /**
   * Returns the hreflang links of a page with absolute URLs: one link for each locale with
   * its language tag, and `x-default`.
   */
  hreflang(url: URL, site: URL | string | undefined): { hreflang: string; href: string }[] {
    const { path } = split(url.pathname)
    const links = LOCALES.map((locale) => {
      return { hreflang: locale.lang, href: new URL(localize(locale.code, path), site).href }
    })
    return [
      ...links,
      { hreflang: "x-default", href: new URL(localize(DEFAULT_LOCALE, path), site).href },
    ]
  },
}
