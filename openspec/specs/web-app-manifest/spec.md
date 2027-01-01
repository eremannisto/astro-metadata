# web-app-manifest Specification

## Purpose

The `manifest` option generates a web app manifest for each locale, or links a manifest of your own. The generated manifest uses the generated favicons as its icons.

## Requirements

### Requirement: Generated or own manifest

An object in `manifest` SHALL add the prerendered route `/[...lang]/manifest.webmanifest`. A string SHALL be the path of your own manifest: the integration SHALL add no route, and the link SHALL use the path with the base.

#### Scenario: Own manifest

- **WHEN** the config has `manifest: "/manifest.webmanifest"` and `base: "/docs"`
- **THEN** the page links `/docs/manifest.webmanifest` and the integration adds no manifest route

### Requirement: One file for each locale

When a text field of the manifest has one value for each locale, the first locale SHALL get `/manifest.webmanifest`, and each other locale SHALL get `/<locale>/manifest.webmanifest`. The locales SHALL be the keys of the first localized field. A page SHALL link the file of its locale, with the same match as a localized text value, or the root file for an unknown locale.

#### Scenario: Finnish manifest

- **WHEN** `manifest.name` is `{ en: "Config Site", fi: "Config-sivusto" }`
- **THEN** the build writes `/manifest.webmanifest` with the English name and `/fi/manifest.webmanifest` with the Finnish name

#### Scenario: Manifest of a BCP 47 tag

- **WHEN** a page has `locale="fi-FI"` and the manifest has the locales `en` and `fi`
- **THEN** the page links `/fi/manifest.webmanifest`

### Requirement: Manifest fields

The generated manifest SHALL contain `id`, `name`, `short_name`, `description`, `lang`, `start_url`, `scope`, `display`, `theme_color`, `background_color` and `icons`. `id` SHALL be the start URL of the first locale with the base, in each locale file. `start_url` SHALL default to `/` with the base, `scope` SHALL be the base, and `display` SHALL default to `standalone`. Empty fields SHALL not be in the file. The response type SHALL be `application/manifest+json`.

#### Scenario: Default values

- **WHEN** the manifest has only `name`
- **THEN** the file has `id: "/"`, `start_url: "/"`, `scope: "/"` and `display: "standalone"`

#### Scenario: Same app for each locale

- **WHEN** the manifest has `startUrl: { en: "/", fi: "/fi/" }`
- **THEN** `/manifest.webmanifest` and `/fi/manifest.webmanifest` both have `id: "/"`

### Requirement: Theme color and icons

`theme_color` SHALL default to the site `themeColor`, or its light color. `icons` SHALL be the generated PNG files of 192 px or larger. The fields of `extra` SHALL go into the file unchanged.

#### Scenario: Light theme color

- **WHEN** the config has `themeColor: { light: "#fff", dark: "#000" }` and the manifest has no `themeColor`
- **THEN** `theme_color` is `#fff`

#### Scenario: Extra fields

- **WHEN** the manifest has `extra: { categories: ["art"] }`
- **THEN** the file contains `"categories": ["art"]`

### Requirement: Icons for your own manifest

`Site.icons()` SHALL return the generated PNG files of 192 px or larger as manifest icons, with `src`, `sizes` and `type`.

#### Scenario: Own manifest endpoint

- **WHEN** your own endpoint returns `Response.json({ icons: Site.icons() })`
- **THEN** the icons contain only the large PNG files, with the base and the hash in `src`
