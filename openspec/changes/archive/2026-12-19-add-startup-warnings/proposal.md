# Proposal

## Why

Two mistakes give wrong metadata without an error (review items E1 and E2). Without `site` in the Astro config, the canonical URL, `og:url`, `og:image` and the hreflang links are paths, and social sites cannot load the image. Only the page checks report it, one time for each page. A `titleTemplate` without `%s`, for example the typo `%S | My Site`, gives all titles without the template. Next.js also warns at start-up when `metadataBase` is missing.

## What Changes

- At `astro:config:setup`, the integration warns one time when the Astro config has no `site`.
- It warns for each `titleTemplate` value without `%s`, with the locale for a localized template.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-values`: start-up warnings for the options.

## Impact

- Code: `src/integration.js`.
- Tests: `tests/unit/integration.test.ts`.
