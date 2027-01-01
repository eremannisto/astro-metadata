# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items B3, B4 and B5) found wrong output. The 404 and 500 pages get a canonical link, `og:url` and, with the `i18n` option of Astro, hreflang links to URLs that do not exist, for example `https://example.com/fi/404/`. A `Person` publisher replaces the site name in the `WebSite` item, and Google uses `WebSite.name` for the site name in search results. A canonical path with a query keeps the wrong slash, for example `/blog?page=2` with `trailingSlash: "always"`.

## What Changes

- On the routes `/404` and `/500`, the components render no canonical link, no `og:url` and no hreflang links, also with the props. The robots tag gets `noindex` unless the page sets `index`.
- `WebSite.name` is the `siteName` of the locale, else the publisher name.
- A canonical path with a query or a hash gets the slash rule of Astro on its path part. The query and the hash stay unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `metadata-component`: canonical URL with a query, error pages.
- `structured-data`: the name of the `WebSite`.

## Impact

- Code: `src/lib/page.ts`, `src/lib/url.ts`, `src/lib/schema.ts`, `src/components/Canonical.astro`, `src/components/OpenGraph.astro`, `src/components/Robots.astro`.
- Tests: `tests/unit/page.test.ts`, `tests/unit/url.test.ts`, `tests/unit/schema.test.ts`, new `tests/build/error-pages.test.ts`, the 404 page of the `native` fixture.
- The output of error pages and of sites with a `Person` publisher changes.
