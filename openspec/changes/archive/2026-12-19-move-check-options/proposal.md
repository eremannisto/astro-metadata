# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items N2 and F7) found that the check options are in three places with unclear names: `debug`, `pages.ignore` and `rules.ignore` / `rules.custom`. Two options have the name `ignore` with two meanings. The build checks also can not stop the build. Version 3 is the time for breaking changes, so the user approved one `checks` option.

## What Changes

- **BREAKING** One option `checks: boolean | { toolbar, build, ignorePages, ignoreRules, rules }` replaces `debug`, `pages` and `rules`.
- `checks.build: "error"` stops the build when a page has an error. Warnings do not stop the build.
- **BREAKING** The integration throws at start-up for the old options `debug`, `pages` and `rules`. The error tells the new option for each.
- The summary line of the build checks and the toolbar text use the new option names.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `check-rules`: build checks, ignore options, debug option.
- `custom-rules`: the rule run uses `checks.ignoreRules`.
- `dev-toolbar`: app registration and the check endpoint use `checks.toolbar`.
- `site-values`: errors for the options of version 2.

## Impact

- Code: `src/integration.js`, `src/integration.d.ts`, `src/lib/checks.js`, `src/lib/checks.d.ts`, `src/toolbar/data.ts`, `src/toolbar/views/overview-view.ts`.
- Tests: `tests/unit/integration.test.ts`, `tests/unit/checks.test.ts`, `tests/types/integration.test-d.ts`, the `config` fixture and the sandbox.
