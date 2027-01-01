# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, item F4) found no option for the verification meta tags of search engines. Google Search Console and Bing Webmaster Tools verify the owner of a site with a meta tag on the home page. Next.js has `verification: { google, yandex, yahoo, other }`.

## What Changes

- New integration option `verification: { google, bing, yandex, other }`. Each value is one code or a list of codes.
- New component `<Verification />`. `<Metadata>` renders it after the robots tag.
- The meta tag names: `google-site-verification`, `msvalidate.01` and `yandex-verification`. `other` takes the name of the meta tag, for example `p:domain_verify` of Pinterest.
- The integration stops at start-up for an unknown key, and for a code that is empty or not a text.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-values`: the new option and its type.
- `metadata-component`: the tag order and the verification tags.
- `single-components`: the new component.

## Impact

- Code: `src/lib/config.ts`, new `src/lib/verification.ts`, new `src/components/Verification.astro`, `src/components/Metadata.astro`, `src/components/index.ts`, `src/integration.js`, `src/runtime.ts`.
- Tests: new `tests/unit/verification.test.ts`, `tests/unit/integration.test.ts`, `tests/types/integration.test-d.ts`, `tests/build/config.test.ts`, the `config` fixture.
- Additive.
