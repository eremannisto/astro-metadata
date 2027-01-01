## REMOVED Requirements

### Requirement: Generation only with the ai option

**Reason**: The `robotsTxt` option replaces `robots.ai`.
**Migration**: Use `robotsTxt: { training: false }` for `robots: { ai: { training: false } }`.

### Requirement: Search crawlers

**Reason**: The options of `robotsTxt` never block search crawlers.
**Migration**: To block one crawler, add a group to `robotsTxt.rules`, for example `{ userAgent: "PerplexityBot", disallow: "/" }`.

## ADDED Requirements

### Requirement: Generation with the robotsTxt option

The integration SHALL add the prerendered route `/robots.txt` when `robotsTxt` is true or an object. When `public/robots.txt` or an endpoint `src/pages/robots.txt.(js|mjs|ts|mts)` exists, the integration SHALL warn and SHALL not add the route. With a `base`, the integration SHALL warn that crawlers read `robots.txt` only at the root of the domain.

#### Scenario: Own robots.txt

- **WHEN** `robotsTxt` is set and `public/robots.txt` exists
- **THEN** the integration logs a warning and adds no route

#### Scenario: Base

- **WHEN** `robotsTxt` is set and the config has `base: "/docs"`
- **THEN** the integration warns that the file is at `/docs/robots.txt`

### Requirement: Own rules

Each item of `robotsTxt.rules` SHALL give one group: a `User-agent` line for each name of `userAgent`, then an `Allow` line for each path of `allow`, then a `Disallow` line for each path of `disallow`. When a rule has the name `*`, the file SHALL not add the default group for all crawlers.

#### Scenario: Own group for all crawlers

- **WHEN** the config has `robotsTxt: { rules: [{ userAgent: "*", disallow: "/private/" }] }`
- **THEN** the file is `User-agent: *` with `Disallow: /private/`

### Requirement: Sitemap link

`robotsTxt.sitemap` SHALL default to true. True SHALL link `sitemap-index.xml` only with `@astrojs/sitemap`. A path SHALL get the `site` and the `base`. A URL SHALL stay unchanged. False SHALL give no link. Without `site`, a path SHALL give no link.

#### Scenario: Own sitemap

- **WHEN** the config has `robotsTxt: { sitemap: "/sitemap.xml" }`, `site: "https://example.com"` and `base: "/docs"`
- **THEN** the file ends with `Sitemap: https://example.com/docs/sitemap.xml`

## MODIFIED Requirements

### Requirement: File content

The file SHALL contain the group of the blocked AI crawlers first, if any, then the groups of `robotsTxt.rules`, then `User-agent: *` with `Allow: /`, then the sitemap link. The response type SHALL be `text/plain; charset=utf-8`.

#### Scenario: Sitemap link

- **WHEN** the site has `@astrojs/sitemap`, `site: "https://example.com"` and `base: "/docs"`
- **THEN** the file contains `Sitemap: https://example.com/docs/sitemap-index.xml`

#### Scenario: No site

- **WHEN** the Astro config has no `site`
- **THEN** the file has no `Sitemap` line

### Requirement: Robots meta stays separate

The `robots` option SHALL go only into the robots meta tag. The `robots.extra` directives SHALL not go into `robots.txt`.

#### Scenario: Extra directives

- **WHEN** the config has `robots.extra: "max-image-preview:large"` and `robotsTxt`
- **THEN** `robots.txt` does not contain `max-image-preview`
