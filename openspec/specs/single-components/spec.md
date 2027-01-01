# single-components Specification

## Purpose

The single components render one group of the metadata tags each. A layout can use them in place of `<Metadata>` to control the tags. Each component takes only the props that it uses.

## Requirements

### Requirement: Exported components

The `@mannisto/astro-metadata/components` entry SHALL export `Metadata`, `Title`, `Description`, `Canonical`, `Robots`, `Verification`, `ThemeColor`, `OpenGraph`, `Twitter`, `Favicon`, `Manifest`, `Feeds`, `Hreflang` and `Schema`. It SHALL also export the types `MetadataProps` and `HreflangLink`.

#### Scenario: Import of a single component

- **WHEN** a layout imports `{ Title, OpenGraph }` from `@mannisto/astro-metadata/components`
- **THEN** the import resolves and the components render

#### Scenario: Hreflang component

- **WHEN** a page renders `<Hreflang hreflang={[{ hreflang: "fi", href: "/fi/parts" }]} />`
- **THEN** the page has one hreflang link to `https://example.com/fi/parts/`

### Requirement: Props of the text components

Each single component SHALL accept only a subset of `MetadataProps`. `Title` SHALL take `title`, `titleTemplate` and `locale`. `Description` SHALL take `description` and `locale`. `Canonical` SHALL take `canonical`. `Robots` SHALL take `index` and `follow`. `Manifest` and `Feeds` SHALL take `locale`. `Hreflang` SHALL take `hreflang`. `ThemeColor`, `Favicon` and `Verification` SHALL take no props.

#### Scenario: Only own tags

- **WHEN** a page renders only some single components
- **THEN** each component renders only its own tags, with the site values of the integration

### Requirement: Props of the social and schema components

`OpenGraph` SHALL take `title`, `description`, `image`, `type`, `published`, `modified`, `canonical`, `hreflang` and `locale`. `Twitter` SHALL take `image` and `author`. `Schema` SHALL take `title`, `description`, `image`, `type`, `published`, `modified`, `author`, `canonical`, `breadcrumbs`, `schema` and `locale`.

#### Scenario: OpenGraph alone

- **WHEN** a page renders `<OpenGraph title="About" />`
- **THEN** the page has `og:title` with the value `About` and no `<title>` tag from the package

### Requirement: Same values as Metadata

A single component SHALL render the same tags as the matching part of `<Metadata>` for the same props and config.

#### Scenario: Title component

- **WHEN** a page renders `<Title title="About" />` with `titleTemplate: "%s | Config Site"`
- **THEN** the title is `About | Config Site`

### Requirement: Read-only lists

The list props `hreflang`, `author`, `breadcrumbs` and `schema` SHALL accept read-only lists, for example data with `as const`.

#### Scenario: Data with as const

- **WHEN** a page passes `breadcrumbs={[{ name: "Home", url: "/" }] as const}`
- **THEN** the type check passes and the page renders the breadcrumbs
