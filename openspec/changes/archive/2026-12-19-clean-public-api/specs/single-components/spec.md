# Spec Delta

## MODIFIED Requirements

### Requirement: Exported components

The `@mannisto/astro-metadata/components` entry SHALL export `Metadata`, `Title`, `Description`, `Canonical`, `Robots`, `ThemeColor`, `OpenGraph`, `Twitter`, `Favicon`, `Manifest`, `Feeds`, `Hreflang` and `Schema`. It SHALL also export the types `MetadataProps` and `HreflangLink`.

#### Scenario: Import of a single component

- **WHEN** a layout imports `{ Title, OpenGraph }` from `@mannisto/astro-metadata/components`
- **THEN** the import resolves and the components render

#### Scenario: Hreflang component

- **WHEN** a page renders `<Hreflang hreflang={[{ hreflang: "fi", href: "/fi/parts" }]} />`
- **THEN** the page has one hreflang link to `https://example.com/fi/parts/`

### Requirement: Props of the text components

Each single component SHALL accept only a subset of `MetadataProps`. `Title` SHALL take `title` and `locale`. `Description` SHALL take `description` and `locale`. `Canonical` SHALL take `canonical`. `Robots` SHALL take `index` and `follow`. `Manifest` and `Feeds` SHALL take `locale`. `Hreflang` SHALL take `hreflang`. `ThemeColor` and `Favicon` SHALL take no props.

#### Scenario: Only own tags

- **WHEN** a page renders only some single components
- **THEN** each component renders only its own tags, with the site values of the integration

## ADDED Requirements

### Requirement: Read-only lists

The list props `hreflang`, `author`, `breadcrumbs` and `schema` SHALL accept read-only lists, for example data with `as const`.

#### Scenario: Data with as const

- **WHEN** a page passes `breadcrumbs={[{ name: "Home", url: "/" }] as const}`
- **THEN** the type check passes and the page renders the breadcrumbs
