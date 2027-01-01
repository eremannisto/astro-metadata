# metadata-component Specification

## Purpose

The `<Metadata>` component renders all metadata tags of a page in the `<head>`. The page props override the site values of the integration. The component also works without the integration.

## Requirements

### Requirement: Tag order and base tags

The `<Metadata>` component SHALL render `<meta charset="UTF-8">` first and the `viewport` meta tag second. Then it SHALL render the title, description, canonical, robots, verification, theme color, Open Graph, Twitter (X), favicon, manifest, feed, hreflang and structured data tags, in this order.

#### Scenario: Charset in the first 1024 bytes

- **WHEN** a page renders `<Metadata title="Minimal" />` at the start of the `<head>`
- **THEN** the charset tag comes before the `<title>` tag
- **AND** the charset tag starts in the first 1024 bytes of the HTML
- **AND** the viewport content is `width=device-width, initial-scale=1`

### Requirement: Minimum output

The component SHALL render only the tags that have a value. A page with only a title and no integration SHALL get only `<title>`, `og:title`, `og:type`, `og:url`, `twitter:card`, `viewport`, the charset and the canonical link.

#### Scenario: Page with only a title

- **WHEN** a site without the integration renders `<Metadata title="Minimal" />`
- **THEN** the meta tags are `og:title`, `og:type`, `og:url`, `twitter:card` and `viewport`
- **AND** the only link is the canonical link
- **AND** the page has no JSON-LD script
- **AND** `twitter:card` is `summary`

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

### Requirement: Description

The description meta tag SHALL use the `description` prop, else the `description` site value of the page locale. Without a value, the component SHALL render no description tag.

#### Scenario: Site description as the default

- **WHEN** the page has no `description` prop and the config has a description
- **THEN** the description tag has the description of the config for the page locale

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

### Requirement: Robots meta tag

The component SHALL render a `robots` meta tag only when the value is not the default. The value SHALL contain `noindex` when the `index` prop or the `robots.index` option is false, `nofollow` when `follow` is false, and the `robots.extra` text. A page prop SHALL override the config value.

#### Scenario: Default values

- **WHEN** no prop and no option changes the robots values
- **THEN** the page has no robots meta tag

#### Scenario: Combined values

- **WHEN** the page has `index={false}` and the config has `robots.extra: "max-image-preview:large"`
- **THEN** the robots content is `noindex, max-image-preview:large`

### Requirement: Theme color

The component SHALL render one `theme-color` meta tag for a string `themeColor`. For `{ light, dark }`, it SHALL render two tags with the media queries `(prefers-color-scheme: light)` and `(prefers-color-scheme: dark)`.

#### Scenario: One color

- **WHEN** the config has `themeColor: "#123456"`
- **THEN** the page has one `theme-color` tag without a media attribute

### Requirement: Feed links

The component SHALL render one `rel="alternate"` link for each feed of the `feeds` option. The type SHALL be `application/rss+xml` for `rss` (the default), `application/atom+xml` for `atom` and `application/feed+json` for `json`. The title SHALL use the value of the page locale. The href SHALL get the Astro base.

#### Scenario: Localized feed title

- **WHEN** the config has `feeds: [{ href: "/rss.xml", title: { en: "Blog", fi: "Blogi" } }]` and the page locale is `fi`
- **THEN** the feed link has the title `Blogi` and the type `application/rss+xml`

### Requirement: Use without the integration

The component SHALL work without the integration. It SHALL then use only the page props and the Astro `site` and `base`.

#### Scenario: No integration

- **WHEN** a site renders `<Metadata>` and has no `metadata()` integration
- **THEN** the build succeeds and the page gets the tags of its props

### Requirement: Same head in dev and in the build

The head that the dev server renders SHALL be the same as the head of the built page.

#### Scenario: Dev and build parity

- **WHEN** a test loads each built page of a fixture from the dev server
- **THEN** the parsed head of the dev response equals the parsed head of the built file

### Requirement: Error pages

On the routes `/404` and `/500`, the components SHALL render no canonical link, no `og:url` and no hreflang links, also with the props. The robots tag SHALL contain `noindex` unless the page sets the `index` prop.

#### Scenario: 404 page with the i18n option of Astro

- **WHEN** a site with the `i18n` option of Astro builds `src/pages/404.astro` with `<Metadata>`
- **THEN** `404.html` has no canonical link, no `og:url`, no hreflang links, and the robots content `noindex`

#### Scenario: Missing page in dev

- **WHEN** the dev server renders the 404 page for a missing path
- **THEN** the page has no canonical link and no hreflang links

### Requirement: Verification tags

The component SHALL render one `<meta name content>` tag for each code of the `verification` option: `google-site-verification` for `google`, `msvalidate.01` for `bing`, `yandex-verification` for `yandex`, and the given name for each key of `other`. Each page SHALL get the tags.

#### Scenario: Codes of more than one owner

- **WHEN** the config has `verification: { google: ["one", "two"], bing: "three", other: { "p:domain_verify": "four" } }`
- **THEN** each page has two `google-site-verification` tags, one `msvalidate.01` tag and one `p:domain_verify` tag, in this order
