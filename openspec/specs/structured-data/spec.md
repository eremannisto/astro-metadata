# structured-data Specification

## Purpose

The `<Schema>` part renders the JSON-LD structured data of a page as one schema.org graph: the site and its publisher, the web page, an article, the breadcrumbs, and items of your own.

## Requirements

### Requirement: One graph

The component SHALL render one `application/ld+json` script with `@context: "https://schema.org"` and a `@graph` list. Without items, it SHALL render no script.

#### Scenario: Page without items

- **WHEN** the site has no site name and the page has no article, breadcrumbs or own items
- **THEN** the page has no JSON-LD script

### Requirement: Site and publisher

When the `publisher` option is not `false` and a publisher name exists, the graph SHALL contain a `WebSite` with the `@id` `<site>/#website` and its publisher with the `@id` `<site>/#publisher`. The `WebSite` SHALL get the site name of the locale as `name`, else the publisher name. It SHALL also get the site description, the site URL and a link to the publisher. It SHALL not get `inLanguage`: the `WebPage` has the language of the page.

#### Scenario: Default publisher

- **WHEN** the config has only `siteName: "Acme"`
- **THEN** the graph contains a `WebSite` and an `Organization` with the name `Acme`

#### Scenario: Schema off

- **WHEN** the config has `publisher: false`
- **THEN** the graph has no `WebSite` and no publisher

#### Scenario: Person as the publisher

- **WHEN** the config has `siteName: "Acme"` and `publisher: { type: "Person", name: "Jane Doe" }`
- **THEN** the `WebSite` has the name `Acme` and the `Person` has the name `Jane Doe`

#### Scenario: Language of the page

- **WHEN** the page locale is `fi_FI`
- **THEN** the `WebSite` has no `inLanguage`, and the `WebPage` has `inLanguage: "fi-FI"`

### Requirement: Publisher values

The publisher type SHALL be `publisher.type`, with the default `Organization`. The publisher name SHALL be `publisher.name`, else the site name of the locale. An `Organization` SHALL get `logo` as an absolute URL. `sameAs` SHALL go into the publisher unchanged.

#### Scenario: Organization logo

- **WHEN** the config has `publisher: { logo: "/logo.png" }`
- **THEN** the publisher has `logo: "https://example.com/logo.png"`

### Requirement: Article

For `type="article"`, the graph SHALL contain an `Article` with the `@id` `<canonical>#article`, `headline` from the title without the template, `description`, `image` as a list with the absolute social image URL, `datePublished`, `dateModified`, `author` as `Person` items, `publisher` as a link, `mainEntityOfPage` as a link to the page with `{ "@id": <page URL> }`, and `inLanguage`. An author object SHALL give `name` and an absolute `url`.

#### Scenario: Article of a blog post

- **WHEN** the page has `type="article"`, a title, an image, `published` and `author="Writer"`
- **THEN** the `Article` has `headline`, `image`, `datePublished` and `author: [{ "@type": "Person", "name": "Writer" }]`
- **AND** `mainEntityOfPage` is `{ "@id": <page URL> }`, the `@id` of the `WebPage`

### Requirement: Breadcrumbs

The `breadcrumbs` prop SHALL add a `BreadcrumbList` with the `@id` `<canonical>#breadcrumbs`. Each step SHALL become a `ListItem` with `position` from 1, `name` and an absolute `item` URL.

#### Scenario: Two steps

- **WHEN** the page has `breadcrumbs={[{ name: "Home", url: "/" }, { name: "Exhibitions", url: "/exhibitions" }]}`
- **THEN** the list has positions 1 and 2 with absolute URLs

### Requirement: Own items

The `schema` prop SHALL accept one item or a list. Each item SHALL go into the graph without its `@context`.

#### Scenario: Own Product

- **WHEN** the page has `schema={{ "@context": "https://schema.org", "@type": "Product", name: "Chair" }}`
- **THEN** the graph contains the `Product` without `@context`

### Requirement: Safe JSON

`Schema.stringify` SHALL escape `<`, `>`, `&`, U+2028 and U+2029 as JSON unicode escapes, so that a value cannot end the script tag.

#### Scenario: Script end in a value

- **WHEN** a title contains `</script>`
- **THEN** the JSON-LD script contains `</script>` and the page HTML stays valid

### Requirement: Web page

When the graph has a `WebSite`, it SHALL also contain a `WebPage` for the page, except on the routes `/404` and `/500`. The `WebPage` SHALL have the page URL as `@id` and `url`: the canonical URL, else the URL of the page. It SHALL have `name` from the title without the template, `description`, the page locale as a BCP 47 tag in `inLanguage`, `isPartOf` with a link to the `WebSite`, and `breadcrumb` with a link to the `BreadcrumbList` when the page has breadcrumbs.

#### Scenario: Page with breadcrumbs

- **WHEN** the page `/fi/schema` has `title="Rakenne"`, `locale="fi"` and breadcrumbs
- **THEN** the graph has a `WebPage` with `@id` `https://example.com/fi/schema/`, `name: "Rakenne"`, `inLanguage: "fi"`, `isPartOf: { "@id": "https://example.com/#website" }` and `breadcrumb: { "@id": "https://example.com/fi/schema/#breadcrumbs" }`

#### Scenario: Error page

- **WHEN** a site builds `src/pages/404.astro` with `<Metadata>`
- **THEN** the graph has the `WebSite` and the publisher, and no `WebPage`

#### Scenario: Publisher off

- **WHEN** the config has `publisher: false`
- **THEN** the graph has no `WebPage`
