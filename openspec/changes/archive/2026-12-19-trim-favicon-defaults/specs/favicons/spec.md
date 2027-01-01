## MODIFIED Requirements

### Requirement: Default files

Without `favicon.files`, the integration SHALL generate `/favicon.ico` (16 and 32 px), `/apple-touch-icon.png` (180 px), `/favicon-192.png` and `/favicon-512.png`. An SVG source SHALL also give `/favicon.svg`.

#### Scenario: SVG source

- **WHEN** the source is an SVG file
- **THEN** the default files include `/favicon.svg`

#### Scenario: No small PNG files

- **WHEN** the config has `favicon` without `files`
- **THEN** the build has no `/favicon-16.png` and no `/favicon-32.png`
