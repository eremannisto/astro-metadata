# Design

## Context

Sources:

- schema.org `inLanguage` (https://schema.org/inLanguage): "The language of the content or performance or used in an action", with BCP 47 codes. It is a property of `CreativeWork`, so `WebSite` and `WebPage` can both have it.
- schema.org `WebPage` (https://schema.org/WebPage): "Every web page is implicitly assumed to be declared to be of type WebPage". It has `breadcrumb` (`BreadcrumbList`), and from `CreativeWork` `isPartOf` and `inLanguage`.
- schema.org `mainEntityOfPage` (https://schema.org/mainEntityOfPage): the type is `CreativeWork` or `URL`, and the inverse is `mainEntity`.
- Google site names (https://developers.google.com/search/docs/appearance/site-names): `WebSite` needs `name` and `url`, and "The WebSite structured data must be on the home page of the site". The page does not mention `inLanguage`.

## Goals / Non-Goals

**Goals:**

- One value for each item with the same `@id` on all pages, for the language.
- A `WebPage` that links the page to the site and to its breadcrumbs.

**Non-Goals:**

- A `WebSite` for each locale with its own `@id`. `WebSite.name` and `description` still use the locale of the page.
- `primaryImageOfPage`, dates or `mainEntity` on the `WebPage`.

## Decisions

- `inLanguage` is not on `WebSite`. schema.org allows it there, but the package does not know the default language of the site: with the props of an i18n library, only the page locale is known. No value is better than a value that changes with the page.
- The `@id` of the `WebPage` is the page URL. A node link `{ "@id": <page URL> }` then points to the page also when the graph has no `WebPage`, for example with `publisher: false`. So `Article.mainEntityOfPage` is always this link, with no condition.
- The URL of the `WebPage` is the canonical URL, else the URL of the page (`pageAddress()`), so `canonical={false}` still gives an `@id`.
- The `WebPage` needs the `WebSite`. `publisher: false` keeps its meaning: the package adds no automatic site items. A site without a name also gets no new JSON-LD script.
- An error page gets no `WebPage`. The page has no canonical URL, its URL can be any missing path, and it is `noindex`. The `WebSite` and the publisher stay, because they do not depend on the page URL.
- The order: `WebSite`, publisher, `WebPage`, `Article`, `BreadcrumbList`, own items.

## Risks / Trade-offs

- An own `WebPage` in the `schema` prop gives two `WebPage` items with other `@id` values. Use the same `@id` (the page URL) in your item, or use `publisher: false`.
