# Spec Delta

## MODIFIED Requirements

### Requirement: Canonical URL

The canonical link SHALL use the `canonical` prop, else `Astro.url.pathname`. The component SHALL make the URL absolute with the Astro `site` and `base`, and SHALL add or remove the slash at the end the same as Astro. A path that already starts with the base SHALL get no second base. An absolute URL in the prop SHALL stay unchanged.

#### Scenario: Trailing slash of Astro

- **WHEN** the site uses the default `trailingSlash: "ignore"` and `build.format: "directory"`
- **THEN** the canonical URL of `/about` is `https://example.com/about/`

#### Scenario: trailingSlash never with a base

- **WHEN** the config has `base: "/docs"` and `trailingSlash: "never"`
- **THEN** the canonical URL of the about page is `https://example.com/docs/about`

#### Scenario: Paths with a file extension, a query or a hash

- **WHEN** the canonical path has a file extension, a query or a hash
- **THEN** the slash at the end stays unchanged

#### Scenario: No site in the Astro config

- **WHEN** the Astro config has no `site`
- **THEN** the canonical link has the path with the base, not an absolute URL
