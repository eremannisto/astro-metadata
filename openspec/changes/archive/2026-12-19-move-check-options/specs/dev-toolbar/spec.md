## MODIFIED Requirements

### Requirement: App registration

In `astro dev`, when `checks.toolbar` is not false, the integration SHALL add a dev toolbar app with the id `mannisto-astro-metadata`, the name `Metadata` and a binoculars icon. It SHALL add the Lit modules to the Vite `optimizeDeps.include` list, so the page does not reload when the app loads.

#### Scenario: Build command

- **WHEN** the command is `astro build`
- **THEN** the integration adds no dev toolbar app

### Requirement: Check endpoint

When `checks.toolbar` is not false, the dev server SHALL answer `POST` requests to a path that ends with `/__astro-metadata/check`. The body SHALL contain the page `html`, the `path` without the base and the loaded `assets`. The answer SHALL be JSON with `ignored` and the sorted `checks`. For an ignored page, the answer SHALL be `{ ignored: true, checks: [] }`. A body that is not JSON SHALL get status 500 with an `error` text. Other methods SHALL go to the next middleware.

#### Scenario: Checks of a page

- **WHEN** the app posts a page with a missing favicon file
- **THEN** the answer contains `favicon-not-found` first, as an error

#### Scenario: GET request

- **WHEN** a client sends `GET /__astro-metadata/check`
- **THEN** the dev server answers 404
