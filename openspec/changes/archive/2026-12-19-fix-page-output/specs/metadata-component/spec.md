# Spec Delta

## ADDED Requirements

### Requirement: Error pages

On the routes `/404` and `/500`, the components SHALL render no canonical link, no `og:url` and no hreflang links, also with the props. The robots tag SHALL contain `noindex` unless the page sets the `index` prop.

#### Scenario: 404 page with the i18n option of Astro

- **WHEN** a site with the `i18n` option of Astro builds `src/pages/404.astro` with `<Metadata>`
- **THEN** `404.html` has no canonical link, no `og:url`, no hreflang links, and the robots content `noindex`

#### Scenario: Missing page in dev

- **WHEN** the dev server renders the 404 page for a missing path
- **THEN** the page has no canonical link and no hreflang links

## MODIFIED Requirements

### Requirement: Canonical URL

The canonical link SHALL use the `canonical` prop, else `Astro.url.pathname`. The component SHALL make the URL absolute with the Astro `site` and `base`, and SHALL add or remove the slash at the end of the path part the same as Astro. A path that already starts with the base SHALL get no second base. An absolute URL in the prop SHALL stay unchanged.

#### Scenario: Trailing slash of Astro

- **WHEN** the site uses the default `trailingSlash: "ignore"` and `build.format: "directory"`
- **THEN** the canonical URL of `/about` is `https://example.com/about/`

#### Scenario: trailingSlash never with a base

- **WHEN** the config has `base: "/docs"` and `trailingSlash: "never"`
- **THEN** the canonical URL of the about page is `https://example.com/docs/about`

#### Scenario: Paths with a file extension, a query or a hash

- **WHEN** the canonical path is `/feed.xml`, `/blog?page=2` or `/blog#top`, and the config has `trailingSlash: "always"`
- **THEN** `/feed.xml` stays unchanged, and the other paths become `/blog/?page=2` and `/blog/#top`

#### Scenario: No site in the Astro config

- **WHEN** the Astro config has no `site`
- **THEN** the canonical link has the path with the base, not an absolute URL
