# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, item F12) found that the generated manifest has no `id`. Without `id`, the browser uses `start_url` as the identity of the app (https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/id), so a site with `/manifest.webmanifest` and `/fi/manifest.webmanifest` gives two apps with the start URLs `/` and `/fi/`. MDN says: "You should always include an id", and "use a leading / to specify that the id is a root-relative URL path". The W3C spec (https://w3c.github.io/manifest/) treats a manifest with the same `id` as the same app, "even if it is served from a different URL".

## What Changes

- Each generated manifest file gets `id`: the start URL of the first locale, with the base. All locale files of a site have the same `id`, so the browser installs one app.
- For a site with one locale and the default `startUrl`, the `id` is `/`, the same identity as before, so installed apps do not change.
- `extra: { id }` replaces the value.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `web-app-manifest`: manifest fields.

## Impact

- Code: `src/lib/manifest.ts`.
- Tests: `tests/unit/manifest.test.ts`, `tests/build/config.test.ts`.
