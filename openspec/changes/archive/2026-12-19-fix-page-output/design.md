# Design

## Context

The components get the Astro global as the page. `Astro.routePattern` is in Astro 5 and later, and the package needs Astro 6.4.6 or later. The value is `/404` for `src/pages/404.astro`, in the build and in dev, also when dev renders the 404 page for a missing path.

## Goals / Non-Goals

**Goals:**

- No tags on error pages that point to a URL that does not exist.
- The site name in `WebSite.name`.

**Non-Goals:**

- A `canonical={false}` prop for other pages (decision F3 of the review).
- hreflang links only for the locale versions that exist (audit M2).

## Decisions

- `isErrorPage(page)` compares `routePattern` with `/404` and `/500`. The path is not a good source: in dev, a missing page has its own path.
- The props do not change this. A layout often gives `canonical` and `hreflang` to all pages, also to the 404 page.
- `noindex` protects hosts that send the 404 page with status 200. The rules with `indexed: true` then skip the page, so the build checks do not warn about the missing canonical link.
- `pageCanonical()` still returns a URL, because the structured data uses it for the `@id` values.
- `pagePath()` splits the path at the first `?` or `#`, uses the slash rule on the first part, and adds the rest unchanged. It uses `trimSlash()` of `head.js` in place of its own loop.

## Risks / Trade-offs

- A site that wants the 404 page in search results must set `index={true}`. This is rare and not a good practice.
