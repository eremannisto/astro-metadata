## MODIFIED Requirements

### Requirement: Build checks

After the build, when `checks.build` is not false, the integration SHALL check each HTML file of the output folder. It SHALL skip the redirect pages of Astro (`http-equiv="refresh"`) and the pages of `checks.ignorePages`. It SHALL read the `og:image` and the favicons from the output folder, read the image size with sharp when it is available, and read each file one time. It SHALL log only errors and warnings, one block for each page, and one summary line.

#### Scenario: Site without problems

- **WHEN** the build checks a site without problems
- **THEN** the integration logs nothing

#### Scenario: Summary for more pages

- **WHEN** three pages have problems
- **THEN** the last log line starts with `3 pages have metadata problems`

#### Scenario: Base

- **WHEN** the site has `base: "/docs"` and the `og:image` is `/docs/og.jpg`
- **THEN** the build reads `og.jpg` from the root of the output folder

## REMOVED Requirements

### Requirement: Ignore options

**Reason**: The `checks` option replaces `rules.ignore` and `pages.ignore`.
**Migration**: Use `checks.ignoreRules` for `rules.ignore` and `checks.ignorePages` for `pages.ignore`.

### Requirement: Debug option

**Reason**: The `checks` option replaces `debug`.
**Migration**: Use `checks: false` for `debug: false`, `checks: { toolbar: false }` for `debug: { client: false }` and `checks: { build: false }` for `debug: { build: false }`.

## ADDED Requirements

### Requirement: Checks option

The integration SHALL accept `checks: boolean | { toolbar, build, ignorePages, ignoreRules, rules }`. `checks: false` SHALL turn off the dev toolbar app and the build checks. `toolbar` and `build` SHALL default to true. `ignoreRules` SHALL turn off the rules with the listed ids in the build and in the dev toolbar app. `ignorePages` SHALL turn off all checks of the matching pages.

#### Scenario: Build checks off

- **WHEN** the config has `checks: { build: false }`
- **THEN** the build logs no metadata problems

### Requirement: Page patterns

In a pattern of `checks.ignorePages`, `*` SHALL match one part of the path, `**` SHALL match any number of parts, and the slash at the end SHALL not count.

#### Scenario: Ignored page pattern

- **WHEN** `checks.ignorePages` is `["/drafts/**"]`
- **THEN** `/drafts/hello/` gets no checks

### Requirement: Build errors stop the build

With `checks.build: "error"`, the integration SHALL log the problems as before, and then throw an error when one or more pages have a problem with the level `error`. Warnings SHALL not stop the build.

#### Scenario: Page without a title

- **WHEN** the config has `checks: { build: "error" }` and one page has no title
- **THEN** the build fails with `1 page has metadata errors. The build stops because of \`checks: { build: "error" }\`.`

#### Scenario: Only warnings

- **WHEN** the config has `checks: { build: "error" }` and one page has a title of 61 characters
- **THEN** the build logs the warning and does not fail
