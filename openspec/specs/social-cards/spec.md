# social-cards Specification

## Purpose

The Open Graph and Twitter (X) tags give social sites and chat apps the title, description, image and URL of a link preview.

## Requirements

### Requirement: Open Graph basic tags

The `OpenGraph` part SHALL render `og:title` from the `title` prop without the title template, else the site name. It SHALL render `og:description` from the page description, `og:url` with the canonical URL, `og:type` from the `type` prop with the default `website`, and `og:site_name` from the site name of the locale. A page without a canonical URL, an error page or a page with `canonical={false}`, SHALL get no `og:url`.

#### Scenario: Title without the template

- **WHEN** the page has `title="About"` and the config has `titleTemplate: "%s | Config Site"`
- **THEN** `og:title` is `About`

#### Scenario: og:url equals the canonical URL

- **WHEN** a page renders
- **THEN** `og:url` has the same value as the canonical link

#### Scenario: No og:url without a canonical URL

- **WHEN** the page has `canonical={false}`
- **THEN** the page has no `og:url` tag

### Requirement: Social image

The page SHALL use the `image` prop, else the `image` site value with the URL and the alt text of the page locale. The component SHALL render `og:image` as an absolute URL with the `site` and the `base`. It SHALL render `og:image:type`, `og:image:alt`, `og:image:width` and `og:image:height` only when the image has these values.

#### Scenario: Localized site image

- **WHEN** the config has `image.url: { en: "/og.jpg", fi: "/og-fi.jpg" }` and the page locale is `fi`
- **THEN** `og:image` is `https://example.com/og-fi.jpg`

#### Scenario: Image without a size

- **WHEN** the image has no width and height
- **THEN** the page has no `og:image:width` and no `og:image:height` tag

#### Scenario: Image type

- **WHEN** the image has `type: "image/png"`
- **THEN** the page has `og:image:type` with the value `image/png`

### Requirement: Article tags

For `type="article"`, the component SHALL render `article:published_time` from `published` and `article:modified_time` from `modified`. A `Date` SHALL become an ISO 8601 text. A string SHALL stay unchanged.

#### Scenario: Article dates

- **WHEN** the page has `type="article"` and `published="2026-03-01"`
- **THEN** `article:published_time` is `2026-03-01`

#### Scenario: Dates on another type

- **WHEN** the page has `published` and no `type="article"`
- **THEN** the page has no `article:published_time` tag

### Requirement: Twitter (X) tags

The `Twitter` part SHALL render only the tags that Open Graph does not give: `twitter:card`, `twitter:site` and `twitter:creator`. The card SHALL be `summary` for a page without an image. With an image, the card SHALL be `twitter.card` of the config, with the default `summary_large_image`. `twitter:creator` SHALL come from the first author with a `twitter` handle.

#### Scenario: Page without an image

- **WHEN** the page has no image
- **THEN** `twitter:card` is `summary`

#### Scenario: Page with an image and an author handle

- **WHEN** the page has an image and `author={{ name: "Writer", twitter: "@acmewriter" }}`
- **THEN** `twitter:card` is `summary_large_image` and `twitter:creator` is `@acmewriter`
- **AND** the page has no `twitter:title`, `twitter:description` or `twitter:image` tag

### Requirement: Imported image

The `image` prop SHALL accept an imported image alone, and an imported image as the `url` of `{ url, alt, width, height, type }`. For an imported image, the package SHALL use its `src` as the path. It SHALL use the width, the height and the MIME type of its format when the page does not give them.

#### Scenario: Imported image with an alt text

- **WHEN** the page has `image={{ url: cover, alt: "A blue cover" }}` and `cover` is an imported JPEG of 1200 × 630 px
- **THEN** `og:image` is the absolute URL of the hashed file in `/_astro/`, and the build output contains this file
- **AND** `og:image:type` is `image/jpeg`, `og:image:width` is `1200`, `og:image:height` is `630` and `og:image:alt` is `A blue cover`

#### Scenario: Imported image alone

- **WHEN** the page has `image={cover}`
- **THEN** the page has the same `og:image`, type and size, and no `og:image:alt` tag

#### Scenario: Imported image with a base

- **WHEN** the Astro config has `base: "/docs"` and the page has an imported image
- **THEN** `og:image` starts with `https://example.com/docs/_astro/` and has only one base
