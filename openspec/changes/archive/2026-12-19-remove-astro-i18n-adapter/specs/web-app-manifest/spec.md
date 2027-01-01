# Spec Delta

## MODIFIED Requirements

### Requirement: One file for each locale

When a text field of the manifest has one value for each locale, the first locale SHALL get `/manifest.webmanifest`, and each other locale SHALL get `/<locale>/manifest.webmanifest`. The locales SHALL be the keys of the first localized field. A page SHALL link the file of its locale, with the same match as a localized text value, or the root file for an unknown locale.

#### Scenario: Finnish manifest

- **WHEN** `manifest.name` is `{ en: "Config Site", fi: "Config-sivusto" }`
- **THEN** the build writes `/manifest.webmanifest` with the English name and `/fi/manifest.webmanifest` with the Finnish name

#### Scenario: Manifest of a BCP 47 tag

- **WHEN** a page has `locale="fi-FI"` and the manifest has the locales `en` and `fi`
- **THEN** the page links `/fi/manifest.webmanifest`
