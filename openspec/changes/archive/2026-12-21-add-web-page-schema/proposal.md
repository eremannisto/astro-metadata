# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, item F11) found that the graph has no `WebPage`, and that `WebSite.inLanguage` changes from page to page with the same `@id`. On a site with more than one language, the pages then give conflicting values for one item. Nuxt SEO and unhead add a `WebPage` to each page.

## What Changes

- Each page gets a `WebPage` with `@id` and `url` set to the page URL, `name`, `description`, `inLanguage`, `isPartOf` (the `WebSite`) and `breadcrumb` (the `BreadcrumbList`, if the page has breadcrumbs).
- **BREAKING (output)**: `inLanguage` moves from `WebSite` to `WebPage`. The `Article` keeps its `inLanguage`.
- **BREAKING (output)**: `Article.mainEntityOfPage` is now the node link `{ "@id": <page URL> }`, in place of the URL text.
- The 404 and 500 pages get no `WebPage`.
- The `WebPage` comes with the `WebSite`: `publisher: false` and a site without a name give no `WebPage`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `structured-data`: site and publisher, a new web page requirement, article.

## Impact

- Code: `src/lib/schema.ts`, `src/components/Schema.astro`.
- Tests: `tests/unit/schema.test.ts`, `tests/build/config.test.ts`, `tests/build/locales.test.ts`, `tests/build/basic.test.ts`, `tests/build/error-pages.test.ts`, `tests/e2e/toolbar.test.ts`.
- The JSON-LD of each page changes. Code that reads `@graph[0].inLanguage` must read the `WebPage`.
