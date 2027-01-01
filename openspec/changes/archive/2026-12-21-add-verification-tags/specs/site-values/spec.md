# Spec Delta

## ADDED Requirements

### Requirement: Verification codes

The `verification` option SHALL accept `google`, `bing`, `yandex` and `other`. Each search engine value SHALL be one code or a list of codes. `other` SHALL be an object from a meta tag name to one code or a list of codes. The integration SHALL stop at start-up with an error for another key, and for a code that is empty or not a text.

#### Scenario: Unknown key

- **WHEN** the config has `verification: { yahoo: "abc" }`
- **THEN** the start fails with an error that names `yahoo` and the valid keys

#### Scenario: Empty code

- **WHEN** the config has `verification: { google: "" }`
- **THEN** the start fails with the error "Each code of the `verification` option must be a text that is not empty."

## MODIFIED Requirements

### Requirement: Site value options

The integration SHALL accept the site values `siteName`, `titleTemplate`, `description`, `image`, `twitter`, `themeColor`, `feeds`, `robots`, `robotsTxt`, `manifest`, `publisher` and `verification`. It SHALL give each set value to the components as a build-time constant through the Vite `define` option.

#### Scenario: Each typed option reaches the components

- **WHEN** a test sets each site value option of `integration.d.ts`
- **THEN** the runtime config of the components contains each value

### Requirement: Public types

The `/runtime` entry SHALL export only the types of the options, the props and the return values: `Feed`, `Localized`, `MetadataConfig`, `MetadataImage`, `ThemeColor`, `VerificationOptions`, `FaviconFile`, `ManifestIcon`, `ManifestConfig`, `RobotsTxtOptions`, `RobotsTxtRule`, `SchemaAuthor`, `SchemaBreadcrumb`, `SchemaData`, `SchemaPublisher` and `SiteOptions`. The root entry SHALL not export `BuildContext`.

#### Scenario: Internal type

- **WHEN** code imports `SchemaPage` from `@mannisto/astro-metadata/runtime`
- **THEN** the type check fails
