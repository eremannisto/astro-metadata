# Spec Delta

## MODIFIED Requirements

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
