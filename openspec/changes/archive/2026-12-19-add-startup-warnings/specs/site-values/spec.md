# Spec Delta

## ADDED Requirements

### Requirement: Start-up warnings

At `astro:config:setup`, the integration SHALL warn one time when the Astro config has no `site`. It SHALL warn for each `titleTemplate` value without `%s`, and name the locale of a localized value.

#### Scenario: No site

- **WHEN** the Astro config has no `site`
- **THEN** the integration logs a warning that starts with "Set `site` in the Astro config."

#### Scenario: Template without %s

- **WHEN** the config has `titleTemplate: { en: "%s | Site", fi: "Sivusto" }`
- **THEN** the integration logs one warning for `fi`
