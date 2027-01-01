# Proposal

## Why

The integration finds `@mannisto/astro-i18n` in the Astro config and imports its runtime from the project of the user. This makes the two packages depend on each other. The adapter also gives other values than astro-i18n: the locale code in place of the language tag, its own `x-default` rule, and links on pages that have no locale versions. The user decided that the two packages stay independent. A site that uses both packages links them in its layout with the `locale`, `canonical` and `hreflang` props.

## What Changes

- **BREAKING** Remove the adapter for `@mannisto/astro-i18n` from `src/integration.js`. The package has no code and no mention of `@mannisto/astro-i18n`.
- Keep the support for the `i18n` option of Astro and the setup without i18n. Their output does not change.
- The i18n module of the components keeps only the hreflang links of the `i18n` option of Astro. The page locale and the canonical path come from Astro directly, with the same result.
- Make the props accept the data of an i18n library: a locale code or a BCP 47 tag in `locale`, a path with or without the base or an absolute URL in `canonical`, and absolute or relative links in `hreflang` (also a read-only list).
- A localized site value and the manifest of a locale also match a tag of the same language, for example `fi-FI` uses the `fi` value.
- `og:locale:alternate` does not list the hreflang link of the page itself, so `locale="en"` with the link `en-GB` does not give `en_GB` as an alternate.
- Replace the `i18n` fixture, which installs `@mannisto/astro-i18n`, with the `props` fixture. It gives the props the same data as an i18n library.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `languages`: no adapter for `@mannisto/astro-i18n`; locale, canonical and hreflang come from the props or from the `i18n` option of Astro; Open Graph alternates without the page itself.
- `site-values`: a localized value also matches a tag of the same language.
- `metadata-component`: the canonical URL has no adapter step.
- `web-app-manifest`: the manifest link of a page also matches a tag of the same language.

## Impact

- Code: `src/integration.js`, `src/lib/i18n.ts`, `src/lib/page.ts`, `src/lib/config.ts`, `src/lib/manifest.ts`, `src/lib/open-graph.ts`, `src/components/OpenGraph.astro`.
- Tests: `tests/fixtures/i18n` is replaced by `tests/fixtures/props`, `tests/build/locales.test.ts`, `tests/unit/integration.test.ts`, new unit and type tests.
- Dependencies: the lockfile has no `@mannisto/astro-i18n` after the change.
- Users of `@mannisto/astro-i18n` must pass the props in their layout. See the migration in design.md.
