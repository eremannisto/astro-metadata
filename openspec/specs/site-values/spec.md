# site-values Specification

## Purpose

The `metadata()` integration holds the values that all pages share. It gives them to the components at build time, and the `Site` namespace of the runtime entry gives them to your own code.

## Requirements

### Requirement: Site value options

The integration SHALL accept the site values `siteName`, `titleTemplate`, `description`, `image`, `twitter`, `themeColor`, `feeds`, `robots`, `robotsTxt`, `manifest`, `publisher` and `verification`. It SHALL give each set value to the components as a build-time constant through the Vite `define` option.

#### Scenario: Each typed option reaches the components

- **WHEN** a test sets each site value option of `integration.d.ts`
- **THEN** the runtime config of the components contains each value

### Requirement: Localized text values

`siteName`, `titleTemplate`, `description`, the image `url` and `alt`, and the feed `title` SHALL accept one string or an object with one string for each locale. For a locale, the package SHALL use the value of the same key, else of a key with the same tag without case and with `_` as `-`, else of a key with the same language, else the first value of the object.

#### Scenario: Value of the locale

- **WHEN** `description` is `{ en: "Default", fi: "Oletus" }` and the locale is `fi`
- **THEN** the description is `Oletus`

#### Scenario: Unknown locale

- **WHEN** the locale is `sv` and the object has only `en` and `fi`
- **THEN** the value is the `en` value

#### Scenario: Tag of the same language

- **WHEN** the locale is `fi-FI` or `fi_FI` and the object has the keys `en` and `fi`
- **THEN** the value is the `fi` value

### Requirement: Routing values from Astro

The integration SHALL also give the components the Astro `site`, `base`, `trailingSlash` and `build.format`. It SHALL record if `@astrojs/sitemap` is in the integrations.

#### Scenario: Routing values

- **WHEN** the Astro config has `base: "/docs"` and `trailingSlash: "never"`
- **THEN** the components use this base and remove the slash at the end of page URLs

### Requirement: Site runtime namespace

The `@mannisto/astro-metadata/runtime` entry SHALL export `Site` with the methods `name`, `template`, `description`, `image`, `twitter`, `themeColor` and `icons`. The text methods SHALL accept `{ locale }`. Each method SHALL return `undefined` for an option that is not set, and `icons()` SHALL return an empty list without the `favicon` option.

#### Scenario: Texts of a locale

- **WHEN** code calls `Site.description({ locale: "fi" })`
- **THEN** the result is the Finnish description, or the first description without a Finnish value

#### Scenario: Image with an absolute URL

- **WHEN** code calls `Site.image()` and the config has `image.url: "/og.jpg"` and `site: "https://example.com"`
- **THEN** the URL is `https://example.com/og.jpg` and the alt text is the value of the locale

#### Scenario: Twitter values

- **WHEN** the config has `twitter: { site: "@acme" }`
- **THEN** `Site.twitter()` returns `{ site: "@acme", card: "summary_large_image" }`

#### Scenario: No integration

- **WHEN** the site has no integration
- **THEN** each `Site` method returns `undefined`, and `Site.icons()` returns `[]`

### Requirement: Public types

The `/runtime` entry SHALL export only the types of the options, the props and the return values: `Feed`, `Localized`, `MetadataConfig`, `MetadataImage`, `ThemeColor`, `VerificationOptions`, `FaviconFile`, `ManifestIcon`, `ManifestConfig`, `RobotsTxtOptions`, `RobotsTxtRule`, `SchemaAuthor`, `SchemaBreadcrumb`, `SchemaData`, `SchemaPublisher` and `SiteOptions`. The root entry SHALL not export `BuildContext`.

#### Scenario: Internal type

- **WHEN** code imports `SchemaPage` from `@mannisto/astro-metadata/runtime`
- **THEN** the type check fails

### Requirement: Start-up warnings

At `astro:config:setup`, the integration SHALL warn one time when the Astro config has no `site`. It SHALL warn for each `titleTemplate` value without `%s`, and name the locale of a localized value.

#### Scenario: No site

- **WHEN** the Astro config has no `site`
- **THEN** the integration logs a warning that starts with "Set `site` in the Astro config."

#### Scenario: Template without %s

- **WHEN** the config has `titleTemplate: { en: "%s | Site", fi: "Sivusto" }`
- **THEN** the integration logs one warning for `fi`

### Requirement: Options of version 2

At `astro:config:setup`, the integration SHALL throw one error when the options contain `debug`, `pages`, `rules`, `schema` or `robots.ai`. The error SHALL list each old option with its new form.

#### Scenario: Old debug option

- **WHEN** the config has `debug: false`
- **THEN** the integration throws an error that contains "The `debug` option is now `checks`."

#### Scenario: Old schema option

- **WHEN** the config has `schema: false`
- **THEN** the integration throws an error that contains "The `schema` option is now `publisher`."

#### Scenario: Old robots.ai option

- **WHEN** the config has `robots: { ai: { training: false } }`
- **THEN** the integration throws an error that contains "The `robots.ai` option is now `robotsTxt`."

### Requirement: Verification codes

The `verification` option SHALL accept `google`, `bing`, `yandex` and `other`. Each search engine value SHALL be one code or a list of codes. `other` SHALL be an object from a meta tag name to one code or a list of codes. The integration SHALL stop at start-up with an error for another key, and for a code that is empty or not a text.

#### Scenario: Unknown key

- **WHEN** the config has `verification: { yahoo: "abc" }`
- **THEN** the start fails with an error that names `yahoo` and the valid keys

#### Scenario: Empty code

- **WHEN** the config has `verification: { google: "" }`
- **THEN** the start fails with the error "Each code of the `verification` option must be a text that is not empty."
