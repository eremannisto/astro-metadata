# Design

## Context

`og:url` is the canonical URL by definition. The Open Graph protocol says: "The canonical URL of your object that will be used as its permanent ID in the graph" (https://ogp.me/). Meta says: "The canonical URL for your page" (https://developers.facebook.com/docs/sharing/webmasters/). The error pages already get no canonical link and no `og:url`.

Google does not connect hreflang to a canonical link. The page about localized versions (https://developers.google.com/search/docs/specialty/international/localized-versions) asks that "Each language version must list itself as well as all other language versions", and it does not mention `rel=canonical`.

## Goals / Non-Goals

**Goals:**

- One clear opt-out for each value, with the type `false`.

**Non-Goals:**

- A string `titleTemplate` for one page. A page can give the full title with `titleTemplate={false}`.

## Decisions

- The type of both props includes `false` only, not `true`. `true` has no meaning, so the type check rejects it.
- `titleTemplate={false}` changes only `<title>`. `og:title` never has the template.
- `canonical={false}` removes `og:url` too. `og:url` declares a canonical URL. With `og:url` and no canonical link, the page tells social sites a canonical URL that it does not tell search engines. A layout that sets its own canonical link would also get a second, other value. Without `og:url`, social sites use the URL that they loaded.
- `canonical={false}` keeps the hreflang links. Google does not need a canonical link for hreflang. `hreflang={[]}` still removes the links.
- `pageCanonical()` returns `undefined` for an error page and for `canonical={false}`. The new `pageAddress()` returns the canonical URL, else the URL of the current page. The `og:locale:alternate` filter and the structured data use `pageAddress()`, because they need the URL of the page and not a canonical claim.

## Risks / Trade-offs

- The Open Graph protocol lists `og:url` as a required property. Social sites still show the card without it. A site that needs `og:url` can give `canonical` with a URL in place of `false`.
- The build rule `canonical-missing` warns for an indexed page with `canonical={false}`. This is correct: a page in the search results should have a canonical link. Use `checks.ignorePages` for such pages.
