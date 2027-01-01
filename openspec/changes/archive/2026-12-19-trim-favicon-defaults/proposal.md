# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, item F9) found that the default favicon set has `favicon-16.png` and `favicon-32.png` next to `favicon.ico`, which has the same two sizes. The current Evil Martians guide "How to Favicon in 2026" (https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs) uses `favicon.ico` (32 px), `icon.svg`, `apple-touch-icon.png` (180 px) and the 192 px and 512 px manifest icons, without separate 16 px and 32 px PNG files.

## What Changes

- **BREAKING** The default files do not include `/favicon-16.png` and `/favicon-32.png`. A site that needs them adds them to `favicon.files`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `favicons`: default files.

## Impact

- Code: `src/lib/favicon-files.js`, `src/integration.d.ts`.
- Tests: `tests/unit/favicon-files.test.ts`, `tests/unit/favicon.test.ts`, `tests/unit/integration.test.ts`, `tests/build/config.test.ts`, `tests/build/favicon.test.ts`, `tests/build/dev-files.test.ts`.
