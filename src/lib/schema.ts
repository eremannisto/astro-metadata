import type { Graph, Thing } from "schema-dts"

import { getConfig, localize } from "./config.ts"
import type { Localized } from "./config.ts"
import { url } from "./url.ts"

/**
 * A structured data item of your own, e.g. a `Product` or an `Event`. The schema.org types
 * give the editor completion, and other objects are also accepted. `@context` is not
 * necessary: the items go into one graph with the context.
 *
 * `@context` is an optional property, not `WithContext<Thing>`: that type makes the union of
 * schema-dts too large for TypeScript when a layout spreads its props into `<Metadata>`.
 */
export type SchemaData = (Thing & { "@context"?: string }) | Record<string, unknown>

/**
 * The organization or the person behind the site: the `publisher` option. It is the
 * publisher of the site and of the articles.
 */
export type SchemaPublisher = {
  /** Defaults to "Organization". */
  type?: "Organization" | "Person"
  /** Defaults to `siteName` in the config. */
  name?: Localized
  /** The path or URL of the logo of an organization, e.g. "/logo.png". */
  logo?: string
  /** The profiles on other sites, e.g. the GitHub or LinkedIn page. */
  sameAs?: string[]
}

/** The author of an article: a name, or a name with a profile URL and a Twitter (X) handle. */
export type SchemaAuthor =
  | string
  | {
      name: string
      /** The path or URL of the profile page of the author, e.g. "/about". */
      url?: string
      /** The Twitter (X) handle of the author, e.g. "@acmewriter". */
      twitter?: string
    }

/** A step in the breadcrumbs: from the home page to the current page. */
export type SchemaBreadcrumb = {
  name: string
  /** The path or URL of the page, e.g. "/exhibitions". */
  url: string
}

/** The values of a page that the structured data uses. `<Metadata>` gives them. */
export type SchemaPage = {
  /** The absolute URL of the page. */
  url: string
  /** True for the 404 and the 500 page. An error page gets no `WebPage`. */
  errorPage?: boolean
  /** The title of the page without the title template. */
  title?: string
  description?: string
  /** The absolute URL of the social image. */
  image?: string
  locale?: string
  /** The Open Graph type: "article" adds an `Article`. */
  type?: string
  published?: Date | string
  modified?: Date | string
  author?: SchemaAuthor | readonly SchemaAuthor[]
  breadcrumbs?: readonly SchemaBreadcrumb[]
  /** Your own items. */
  items?: readonly SchemaData[]
}

/**
 * Returns a date as an ISO 8601 text. A text stays unchanged.
 */
export function isoDate(value: Date | string | undefined): string | undefined {
  if (value === undefined || typeof value === "string") return value
  return value.toISOString()
}

/**
 * Returns an author as a schema.org person.
 */
function person(author: SchemaAuthor): Record<string, unknown> {
  if (typeof author === "string") return { "@type": "Person", name: author }
  return {
    "@type": "Person",
    name: author.name,
    url: author.url ? url(author.url) : undefined,
  }
}

/**
 * Returns the publisher of the site, or undefined without a name.
 */
function publisher(page: SchemaPage, id: string): Record<string, unknown> | undefined {
  const config = getConfig()
  const options = config.publisher || {}
  const name = localize(options.name, page.locale) ?? localize(config.siteName, page.locale)
  if (!name) return undefined

  const type = options.type ?? "Organization"
  return {
    "@type": type,
    "@id": id,
    name,
    url: url("/"),
    logo: type === "Organization" && options.logo ? url(options.logo) : undefined,
    sameAs: options.sameAs,
  }
}

/**
 * Returns an item without `@context`: the graph has the context.
 */
function withoutContext(item: SchemaData): Record<string, unknown> {
  const copy = { ...(item as Record<string, unknown>) }
  delete copy["@context"]
  return copy
}

/**
 * Returns the structured data of a page as one graph:
 * - the `WebSite` and its publisher, from the config,
 * - the `WebPage` of the page in the `WebSite`, but not on an error page,
 * - an `Article` for a page with the type "article",
 * - a `BreadcrumbList` for a page with breadcrumbs,
 * - and your own items.
 * The items link to each other with `@id`. The `@id` of the `WebPage` is the URL of the page.
 * `inLanguage` is the locale as a BCP 47 tag, for example "fi-FI" for "fi_FI". Returns undefined
 * without items.
 */
function graph(page: SchemaPage): Graph | undefined {
  const config = getConfig()
  const site = url("/")
  const language = page.locale?.replaceAll("_", "-")
  const breadcrumbs = page.breadcrumbs && page.breadcrumbs.length > 0 ? page.breadcrumbs : []
  const breadcrumbsId = `${page.url}#breadcrumbs`
  const items: Record<string, unknown>[] = []

  const owner = config.publisher === false ? undefined : publisher(page, `${site}#publisher`)
  const ownerLink = owner ? { "@id": owner["@id"] } : undefined

  if (owner) {
    items.push({
      "@type": "WebSite",
      "@id": `${site}#website`,
      name: localize(config.siteName, page.locale) ?? owner.name,
      description: localize(config.description, page.locale),
      url: site,
      publisher: ownerLink,
    })
    items.push(owner)
  }

  if (owner && !page.errorPage) {
    items.push({
      "@type": "WebPage",
      "@id": page.url,
      url: page.url,
      name: page.title,
      description: page.description,
      inLanguage: language,
      isPartOf: { "@id": `${site}#website` },
      breadcrumb: breadcrumbs.length > 0 ? { "@id": breadcrumbsId } : undefined,
    })
  }

  if (page.type === "article") {
    const authors = Schema.authors(page.author)
    items.push({
      "@type": "Article",
      "@id": `${page.url}#article`,
      headline: page.title,
      description: page.description,
      image: page.image ? [page.image] : undefined,
      datePublished: isoDate(page.published),
      dateModified: isoDate(page.modified),
      author: authors.length > 0 ? authors.map(person) : undefined,
      publisher: ownerLink,
      mainEntityOfPage: { "@id": page.url },
      inLanguage: language,
    })
  }

  if (breadcrumbs.length > 0) {
    items.push({
      "@type": "BreadcrumbList",
      "@id": breadcrumbsId,
      itemListElement: breadcrumbs.map((step, index) => {
        return { "@type": "ListItem", position: index + 1, name: step.name, item: url(step.url) }
      }),
    })
  }

  for (const item of page.items ?? []) {
    items.push(withoutContext(item))
  }

  if (items.length === 0) return undefined
  return { "@context": "https://schema.org", "@graph": items } as unknown as Graph
}

/**
 * The structured data of the pages. `<Metadata>` renders it: the site from the config,
 * and the article, the breadcrumbs and your own items of a page.
 */
export const Schema = {
  graph,

  /**
   * Returns the authors as a list.
   *
   * @example Schema.authors("Ada") // ["Ada"]
   *
   * @param author - One author, a list of authors, or undefined.
   */
  authors(author: SchemaPage["author"]): SchemaAuthor[] {
    return author === undefined ? [] : [author].flat()
  },

  /**
   * Returns the data as JSON that is safe inside a script tag. Empty values are removed.
   *
   * @example <script type="application/ld+json" set:html={Schema.stringify(data)} />
   */
  stringify(data: unknown): string {
    // Escape the characters that can end the script tag or break the JavaScript parser.
    // A value such as "</script>" in the schema then stays inside the JSON.
    return JSON.stringify(data)
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029")
  },
}
