# Spec Delta

## ADDED Requirements

### Requirement: hreflang links of the Astro i18n option

The integration SHALL replace the i18n module of the components through a Vite plugin only when the Astro config has the `i18n` option. The module SHALL give one hreflang link for each locale of the option and an `x-default` link to the default locale. Without the option, the components SHALL have no hreflang links of their own. The integration SHALL not read the config or the runtime of other integrations.

#### Scenario: Astro i18n option

- **WHEN** the Astro config has the `i18n` option
- **THEN** the integration adds the Vite plugin `astro-metadata:i18n`

#### Scenario: Other integrations

- **WHEN** the Astro config has no `i18n` option and has other integrations
- **THEN** the integration adds no Vite plugin and logs no warning

## MODIFIED Requirements

### Requirement: Page locale

The page locale SHALL be the `locale` prop, else `Astro.currentLocale`. The `locale` prop SHALL accept a locale code, for example `fi`, or a BCP 47 tag, for example `fi-FI`. A tag with `_`, for example `fi_FI`, SHALL also work. The `inLanguage` of the structured data SHALL use `-` in place of `_`.

#### Scenario: Locale from the URL

- **WHEN** a page at `/fi/about` renders with the `i18n` option of Astro
- **THEN** the site values use the `fi` values and the `WebSite` has `inLanguage: "fi"`

#### Scenario: BCP 47 tag

- **WHEN** a page has `locale="fi-FI"` and the config has `siteName: { en: "Site", fi: "Sivusto" }`
- **THEN** `og:site_name` is `Sivusto`, `og:locale` is `fi_FI` and the `WebSite` has `inLanguage: "fi-FI"`

#### Scenario: Tag with an underscore

- **WHEN** a page has `locale="fi_FI"`
- **THEN** `og:locale` is `fi_FI` and the `WebSite` has `inLanguage: "fi-FI"`

### Requirement: hreflang links

The page SHALL use the `hreflang` prop, else the links of the `i18n` option of Astro. `[]` SHALL turn off the links. The prop SHALL accept a read-only list. Each link SHALL get an absolute URL with the slash at the end of Astro. An absolute URL SHALL stay unchanged.

#### Scenario: Default locale without a prefix

- **WHEN** a site has the locales `en` and `fi`, the default `en` and no prefix for the default locale
- **THEN** `/about` links `en` to `https://example.com/about/`, `fi` to `https://example.com/fi/about/` and `x-default` to `https://example.com/about/`

#### Scenario: Page outside the locale folder

- **WHEN** a site without the `i18n` option of Astro renders `/privacy` without the `hreflang` prop
- **THEN** the canonical URL is `https://example.com/privacy/` and the page has no hreflang links

### Requirement: Open Graph locales

`og:locale` SHALL be the page locale as an ISO 639-1 language and an ISO 3166-1 country, for example `fi_FI`. A locale without a country SHALL get the most likely country of its language. `og:locale:alternate` SHALL list the other hreflang locales in this format, without duplicates, without the page locale, without `x-default`, and without the link whose URL is the canonical URL of the page. A locale without this format SHALL give no tag.

#### Scenario: Finnish page

- **WHEN** the page locale is `fi` and the hreflang locales are `en`, `fi` and `x-default`
- **THEN** `og:locale` is `fi_FI` and `og:locale:alternate` is `en_US`

#### Scenario: Region that is not a country

- **WHEN** the locale is `es-419`
- **THEN** `og:locale` is `es_ES`

#### Scenario: Link of the page with a more specific tag

- **WHEN** the page locale is `en`, and the hreflang link `en-GB` has the canonical URL of the page
- **THEN** `og:locale` is `en_US` and `og:locale:alternate` does not contain `en_GB`

### Requirement: Props for other libraries

With another i18n library, the `locale`, `canonical` and `hreflang` props SHALL give the locale, the canonical URL and the language versions of the page. The props SHALL accept the data of the library without a conversion: a locale code or a BCP 47 tag, a path with or without the Astro base or an absolute URL, and a list of `{ hreflang, href }` objects with absolute or relative URLs.

#### Scenario: Manual hreflang

- **WHEN** a page passes `hreflang={[{ hreflang: "en", href: "/about" }]}`
- **THEN** the page has one hreflang link with an absolute URL

#### Scenario: Data of an i18n library

- **WHEN** a page at `/about` passes `locale="en"`, `canonical="/about"` and absolute links for `en-GB`, `fi-FI` and `x-default`
- **THEN** the canonical URL and the hreflang links are the given URLs with the slash at the end of Astro, `og:locale` is `en_US` and `og:locale:alternate` is `fi_FI`

#### Scenario: Default locale rendered with a prefix

- **WHEN** a page renders at `/en/about` and passes `canonical="/about"`
- **THEN** the canonical URL and `og:url` are `https://example.com/about/`

## REMOVED Requirements

### Requirement: i18n adapter selection

**Reason**: The package has no adapter for `@mannisto/astro-i18n`. The two packages stay independent.
**Migration**: Pass `locale`, `canonical` and `hreflang` to `<Metadata>` in the layout. The new requirement "hreflang links of the Astro i18n option" covers the `i18n` option of Astro.

### Requirement: Canonical URL of a locale

**Reason**: The canonical path came from the runtime of `@mannisto/astro-i18n`.
**Migration**: Pass the public path of the page in the `canonical` prop, for example `canonical={path}`.
