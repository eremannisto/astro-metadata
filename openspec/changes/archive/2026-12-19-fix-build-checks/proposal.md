# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items B1, B2, B6, B7, B8 and B9) found bugs in the checks. A `%` in a file name stops the build. The duplicate rules take 40 s for 4,000 pages with one title. An `async` custom rule always reports its problem. The rich result rule is wrong for `FAQPage` and `Product`. The toolbar removes the base from a path that only starts with the same letters.

## What Changes

- The build checks use the raw path of a file when the path has a `%` that is not an escape.
- The duplicate site rules find the locale versions of each page one time, and push to the result lists. The result does not change.
- A custom rule that returns a promise gives a problem with a clear message.
- `json-ld-required` does not check `FAQPage`, because Google shows no FAQ rich result since 7 May 2026.
- `json-ld-required` needs `offers`, `review` or `aggregateRating` for a `Product`, as Google does.
- The toolbar removes the base only at a slash boundary.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `check-rules`: structured data rules, build checks, speed of the site rules.
- `custom-rules`: a rule that returns a promise.
- `dev-toolbar`: the page path without the base.

## Impact

- Code: `src/integration.js`, `src/lib/rules.js`, `src/lib/checks.js`, `src/toolbar/data.ts`.
- Tests: `tests/unit/integration.test.ts`, `tests/unit/checks.test.ts`, new `tests/unit/toolbar-data.test.ts`.
- A site with a `Product` without these fields gets a new error. This is correct: Google shows no rich result for it.
