import type { ImageMetadata } from "astro"

import { getConfig, localize } from "./config.ts"
import type { MetadataImage } from "./config.ts"
import { trimSlash } from "./head.js"
import { i18n } from "./i18n.ts"
import type { I18nPage } from "./i18n.ts"
import { openGraphAlternates, openGraphLocale } from "./open-graph.ts"
import type { SchemaAuthor, SchemaBreadcrumb, SchemaData } from "./schema.ts"
import { pageUrl } from "./url.ts"

/** The values of the Astro page that the components read. */
export type AstroPage = I18nPage & {
  /** The locale of the page from the `i18n` option of Astro. */
  currentLocale?: string
  /** The route of the page, for example "/404" or "/blog/[slug]". */
  routePattern?: string
}

/** The routes of the error pages. They have no canonical URL and no locale versions. */
const ERROR_ROUTES = new Set(["/404", "/500"])

export type HreflangLink = {
  /** The locale of the version, e.g. "en", "fi" or "en-US", or "x-default". */
  hreflang: string
  /** The path or URL of the page in that locale. */
  href: string
}

/** The props of `<Metadata>`. The small components take the props that they use. */
export type MetadataProps = {
  /** The page title. The title template of the config adds the site name. */
  title?: string
  /** Set to false to show the title without the title template of the config. */
  titleTemplate?: false
  /** Defaults to the description of the config. */
  description?: string
  /**
   * The social image: `{ url, alt }`, or an imported image. An imported image also gives
   * the width, the height and the type. Defaults to the image of the config.
   */
  image?: MetadataImage | ImageMetadata
  /**
   * The Open Graph type. Defaults to "website". "article" also adds the `Article`
   * structured data, with the title, the description, the image and the dates.
   */
  type?: string
  /**
   * The author of an article: a name, or `{ name, url, twitter }`. The Twitter (X) handle
   * gives `twitter:creator`.
   */
  author?: SchemaAuthor | readonly SchemaAuthor[]
  /** The publication date of an article. */
  published?: Date | string
  /** The date of the last change of an article. */
  modified?: Date | string
  /**
   * The canonical path or URL, for example "/about" or "https://example.com/about". A path can
   * start with the base. Defaults to the path of the current page. Set to false to remove
   * the canonical link and `og:url`.
   */
  canonical?: string | false
  /** Set to false to keep the page out of search results. Defaults to true. */
  index?: boolean
  /** Set to false to tell search engines not to follow the links. Defaults to true. */
  follow?: boolean
  /**
   * The hreflang links: the page in each locale, and `x-default`. The URLs can be paths or
   * absolute URLs. With the `i18n` option of Astro, the links are made for you. `[]` turns
   * them off.
   */
  hreflang?: readonly HreflangLink[]
  /** The path from the home page to this page. It adds the `BreadcrumbList` structured data. */
  breadcrumbs?: readonly SchemaBreadcrumb[]
  /**
   * Structured data items of your own, e.g. a `Product`. They go into the structured data
   * of the page, with the site from the config.
   */
  schema?: SchemaData | readonly SchemaData[]
  /**
   * The locale of the page: a code, for example "fi", or a BCP 47 tag, for example "fi-FI".
   * Defaults to `Astro.currentLocale`.
   */
  locale?: string
}

/** A social image with the path or URL as text. */
export type PageImage = MetadataImage & { url: string }

/** The MIME types of the formats of an imported image. */
const IMAGE_TYPES: Record<string, string> = {
  avif: "image/avif",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  tiff: "image/tiff",
  webp: "image/webp",
}

/**
 * Returns true for an imported image.
 */
function isImported(value: unknown): value is ImageMetadata {
  return typeof value === "object" && value !== null && "src" in value
}

/**
 * The values of a page that the components render: the title, the canonical URL, the
 * hreflang links, the image, the description and the robots tag.
 */
export const Page = {
  /**
   * Returns the full title of a page: the title in the title template, or the site name
   * for a page without a title. `titleTemplate` false gives the title without the template.
   *
   * @example Page.title("About") // "About | My Site"
   */
  title(title?: string, locale?: string, titleTemplate?: false): string | undefined {
    const config = getConfig()
    if (!title) return localize(config.siteName, locale)
    if (titleTemplate === false) return title

    const template = localize(config.titleTemplate, locale)
    if (!template?.includes("%s")) return title

    // A replacer function keeps "$&" and other "$" patterns in the title as text
    return template.replace("%s", () => {
      return title
    })
  },

  /**
   * Returns true for the 404 and the 500 page. An error page gets no canonical link, no
   * `og:url` and no hreflang links, and `noindex` unless the page sets `index`.
   */
  isError(page: AstroPage): boolean {
    return ERROR_ROUTES.has(page.routePattern ?? "")
  },

  /**
   * Returns the locale of the page: the prop, or `Astro.currentLocale`.
   */
  locale(page: AstroPage, props: MetadataProps): string | undefined {
    return props.locale ?? page.currentLocale
  },

  /**
   * Returns the absolute canonical URL of the page: the prop, or the current path.
   * Returns undefined for an error page and for `canonical` false.
   */
  canonical(page: AstroPage, props: MetadataProps): string | undefined {
    if (Page.isError(page) || props.canonical === false) return undefined
    return pageUrl(props.canonical ?? page.url.pathname)
  },

  /**
   * Returns the absolute URL of the page: the canonical URL, or the current path for a page
   * without a canonical URL.
   */
  address(page: AstroPage, props: MetadataProps): string {
    return Page.canonical(page, props) ?? pageUrl(page.url.pathname)
  },

  /**
   * Returns the hreflang links of the page: the prop, or the links of the `i18n` option of
   * Astro. An error page has no links.
   */
  hreflang(page: AstroPage, props: MetadataProps): readonly HreflangLink[] {
    if (Page.isError(page)) return []
    return props.hreflang ?? i18n?.alternates(page) ?? []
  },

  /**
   * Returns a social image with the path or URL as text. An imported image gives its path,
   * and the width, the height and the type that the image does not set.
   *
   * @example Page.socialImage(cover) // { url: "/_astro/cover.Bx3k9a.jpg", width: 1200, height: 630, type: "image/jpeg" }
   */
  socialImage(image: MetadataImage | ImageMetadata): PageImage {
    if (isImported(image)) return Page.socialImage({ url: image })
    if (typeof image.url === "string") return { ...image, url: image.url }

    const imported = image.url
    return {
      ...image,
      url: imported.src,
      width: image.width ?? imported.width,
      height: image.height ?? imported.height,
      type: image.type ?? IMAGE_TYPES[imported.format],
    }
  },

  /**
   * Returns the social image of the page: the prop, or the image of the config with the URL
   * and the alt text of the locale.
   */
  image(props: MetadataProps, locale?: string): PageImage | undefined {
    if (props.image) return Page.socialImage(props.image)

    const image = getConfig().image
    const url = localize(image?.url, locale)
    if (!image || !url) return undefined
    return { ...image, url, alt: localize(image.alt, locale) }
  },

  /**
   * Returns the description of the page: the prop, or the description of the config.
   */
  description(props: MetadataProps, locale?: string): string | undefined {
    return props.description ?? localize(getConfig().description, locale)
  },

  /**
   * Returns the content of the robots tag, or an empty text. Search engines index and follow
   * by default, so the tag is only necessary for other values. An error page gets `noindex`
   * unless the page sets `index`.
   */
  robots(page: AstroPage, props: MetadataProps): string {
    const robots = getConfig().robots
    const index = props.index ?? (Page.isError(page) ? false : (robots?.index ?? true))
    const follow = props.follow ?? robots?.follow ?? true

    return [!index && "noindex", !follow && "nofollow", robots?.extra].filter(Boolean).join(", ")
  },

  /**
   * Returns the Open Graph locale of the page and its other locales, for example "fi_FI".
   * The hreflang link to the canonical URL is the page itself, so it is not another locale.
   *
   * @param locale - The locale of the page.
   * @param hreflang - The hreflang links of the page.
   * @param canonical - The absolute canonical URL of the page.
   */
  openGraphLocales(
    locale: string | undefined,
    hreflang: readonly HreflangLink[],
    canonical: string
  ): { locale?: string; alternates: string[] } {
    const codes = hreflang
      .filter((link) => {
        return trimSlash(pageUrl(link.href)) !== trimSlash(canonical)
      })
      .map((link) => {
        return link.hreflang
      })
    return { locale: openGraphLocale(locale), alternates: openGraphAlternates(locale, codes) }
  },
}
