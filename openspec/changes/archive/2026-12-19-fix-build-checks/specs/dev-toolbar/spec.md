# Spec Delta

## ADDED Requirements

### Requirement: Page path without the base

The app SHALL remove the base from the page path only when the path is the base, or starts with the base and a slash.

#### Scenario: Path with the letters of the base

- **WHEN** the base is `/docs` and the page path is `/docsite/`
- **THEN** the app posts the path `/docsite/`
