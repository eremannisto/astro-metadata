# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
