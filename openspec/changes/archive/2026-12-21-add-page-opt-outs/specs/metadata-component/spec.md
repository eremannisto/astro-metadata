# Spec Delta

## MODIFIED Requirements

### Requirement: Title and title template

The `<title>` SHALL be the `title` prop in the `titleTemplate` of the page locale, with `%s` replaced one time. A template without `%s` SHALL give the title unchanged. The `titleTemplate={false}` prop SHALL give the title without the template. A page without a title SHALL get the `siteName` of the page locale as its title. The replacement SHALL keep `$` patterns in the title as text.

#### Scenario: Template applied

- **WHEN** the config has `titleTemplate: "%s | Config Site"` and the page has `title="About"`
- **THEN** the title is `About | Config Site`

#### Scenario: Template turned off on a page

- **WHEN** the config has `titleTemplate: "%s | Config Site"` and the page has `title="Config Site: the full title"` and `titleTemplate={false}`
- **THEN** the title is `Config Site: the full title`

#### Scenario: Page without a title

- **WHEN** the page has no `title` prop and the config has a `siteName`
- **THEN** the title is the site name of the page locale

#### Scenario: Dollar patterns

- **WHEN** the title contains `$&`
- **THEN** the rendered title contains `$&` as text

### Requirement: Canonical URL

The canonical link SHALL use the `canonical` prop, else `Astro.url.pathname`. The component SHALL make the URL absolute with the Astro `site` and `base`, and SHALL add or remove the slash at the end of the path part the same as Astro. A path that already starts with the base SHALL get no second base. An absolute URL in the prop SHALL stay unchanged. With `canonical={false}`, the page SHALL get no canonical link and no `og:url`, and it SHALL keep the hreflang links.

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

#### Scenario: Canonical turned off on a page

- **WHEN** the page has `canonical={false}` and the `hreflang` prop
- **THEN** the page has no canonical link and no `og:url`
- **AND** the page has the hreflang links and the `og:locale:alternate` tags of the other locales
- **AND** the `WebPage` of the structured data has the URL of the page
