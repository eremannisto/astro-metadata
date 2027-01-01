# dev-toolbar Specification

## Purpose

The Metadata app in the Astro dev toolbar shows the metadata of the current page, link previews of social sites, the raw tags, and the problems that the check rules find.

## Requirements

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

### Requirement: Badge

At page load and after each `astro:after-swap` event, the app SHALL check the page and show a notification with the worst level: `error` or `warning`. Information SHALL not count as a problem.

#### Scenario: Page with a warning

- **WHEN** the page has one warning and no error
- **THEN** the toolbar shows a warning notification on the app

### Requirement: Asset loading in dev

The app SHALL load the `og:image` and the favicons from the dev server, also when their URL has the origin of the `site` option. It SHALL measure the size of the image in the browser. It SHALL not load files of other sites.

#### Scenario: Image on the production origin

- **WHEN** `og:image` is `https://example.com/og.jpg` and `site` is `https://example.com`
- **THEN** the app loads `/og.jpg` from the dev server

### Requirement: Panel

The panel SHALL have the heading `Metadata` and tabs for the overview, the link previews and the raw code. The previews SHALL show Google, Twitter (X), Facebook, LinkedIn, WhatsApp, Discord and Slack, with only the first one open. The raw tab SHALL show the head tags, the JSON-LD with its types, and the manifest with its URL. Escape SHALL close the panel. An ignored page SHALL show the alert `Checks are off for this page`.

#### Scenario: Previews

- **WHEN** the user opens the Previews tab
- **THEN** seven sections show, and six of them are closed

#### Scenario: Escape

- **WHEN** the panel is open and the user presses Escape
- **THEN** the panel closes

### Requirement: Endpoint failure

When the check request fails, the app SHALL show one error with the id `check-failed` and the reason.

#### Scenario: Server error

- **WHEN** the check endpoint answers 500
- **THEN** the app shows `The dev server could not check the page` with the reason

### Requirement: Page path without the base

The app SHALL remove the base from the page path only when the path is the base, or starts with the base and a slash.

#### Scenario: Path with the letters of the base

- **WHEN** the base is `/docs` and the page path is `/docsite/`
- **THEN** the app posts the path `/docsite/`
