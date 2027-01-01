# Spec Delta

## MODIFIED Requirements

### Requirement: Props of the text components

Each single component SHALL accept only a subset of `MetadataProps`. `Title` SHALL take `title`, `titleTemplate` and `locale`. `Description` SHALL take `description` and `locale`. `Canonical` SHALL take `canonical`. `Robots` SHALL take `index` and `follow`. `Manifest` and `Feeds` SHALL take `locale`. `Hreflang` SHALL take `hreflang`. `ThemeColor` and `Favicon` SHALL take no props.

#### Scenario: Only own tags

- **WHEN** a page renders only some single components
- **THEN** each component renders only its own tags, with the site values of the integration
