## MODIFIED Requirements

### Requirement: Manifest fields

The generated manifest SHALL contain `id`, `name`, `short_name`, `description`, `lang`, `start_url`, `scope`, `display`, `theme_color`, `background_color` and `icons`. `id` SHALL be the start URL of the first locale with the base, in each locale file. `start_url` SHALL default to `/` with the base, `scope` SHALL be the base, and `display` SHALL default to `standalone`. Empty fields SHALL not be in the file. The response type SHALL be `application/manifest+json`.

#### Scenario: Default values

- **WHEN** the manifest has only `name`
- **THEN** the file has `id: "/"`, `start_url: "/"`, `scope: "/"` and `display: "standalone"`

#### Scenario: Same app for each locale

- **WHEN** the manifest has `startUrl: { en: "/", fi: "/fi/" }`
- **THEN** `/manifest.webmanifest` and `/fi/manifest.webmanifest` both have `id: "/"`
