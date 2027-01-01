# Spec Delta

## ADDED Requirements

### Requirement: Public types

The `/runtime` entry SHALL export only the types of the options, the props and the return values: `Feed`, `Localized`, `MetadataConfig`, `MetadataImage`, `ThemeColor`, `FaviconFile`, `ManifestIcon`, `ManifestConfig`, `SchemaAuthor`, `SchemaBreadcrumb`, `SchemaConfig`, `SchemaData`, `SchemaPublisher` and `SiteOptions`. The root entry SHALL not export `BuildContext`.

#### Scenario: Internal type

- **WHEN** code imports `SchemaPage` from `@mannisto/astro-metadata/runtime`
- **THEN** the type check fails
