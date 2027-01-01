# Spec Delta

## MODIFIED Requirements

### Requirement: Open Graph basic tags

The `OpenGraph` part SHALL render `og:title` from the `title` prop without the title template, else the site name. It SHALL render `og:description` from the page description, `og:url` with the canonical URL, `og:type` from the `type` prop with the default `website`, and `og:site_name` from the site name of the locale. A page without a canonical URL, an error page or a page with `canonical={false}`, SHALL get no `og:url`.

#### Scenario: Title without the template

- **WHEN** the page has `title="About"` and the config has `titleTemplate: "%s | Config Site"`
- **THEN** `og:title` is `About`

#### Scenario: og:url equals the canonical URL

- **WHEN** a page renders
- **THEN** `og:url` has the same value as the canonical link

#### Scenario: No og:url without a canonical URL

- **WHEN** the page has `canonical={false}`
- **THEN** the page has no `og:url` tag
