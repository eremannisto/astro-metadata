## MODIFIED Requirements

### Requirement: Site and publisher

When the `publisher` option is not `false` and a publisher name exists, the graph SHALL contain a `WebSite` with the `@id` `<site>/#website` and its publisher with the `@id` `<site>/#publisher`. The `WebSite` SHALL get the site name of the locale as `name`, else the publisher name. It SHALL also get the site description, the site URL, the page locale as `inLanguage`, and a link to the publisher.

#### Scenario: Default publisher

- **WHEN** the config has only `siteName: "Acme"`
- **THEN** the graph contains a `WebSite` and an `Organization` with the name `Acme`

#### Scenario: Schema off

- **WHEN** the config has `publisher: false`
- **THEN** the graph has no `WebSite` and no publisher

#### Scenario: Person as the publisher

- **WHEN** the config has `siteName: "Acme"` and `publisher: { type: "Person", name: "Jane Doe" }`
- **THEN** the `WebSite` has the name `Acme` and the `Person` has the name `Jane Doe`

### Requirement: Publisher values

The publisher type SHALL be `publisher.type`, with the default `Organization`. The publisher name SHALL be `publisher.name`, else the site name of the locale. An `Organization` SHALL get `logo` as an absolute URL. `sameAs` SHALL go into the publisher unchanged.

#### Scenario: Organization logo

- **WHEN** the config has `publisher: { logo: "/logo.png" }`
- **THEN** the publisher has `logo: "https://example.com/logo.png"`
