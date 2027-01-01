# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, item N4) found two things with the name `schema`: the `schema` option is the publisher of the site, and the `schema` prop is a list of your own items. The option has only one key, `publisher`, so the extra level has no use.

## What Changes

- **BREAKING** The `publisher` option replaces `schema: { publisher }`. `publisher: false` replaces `schema: false`.
- **BREAKING** The integration throws at start-up for the old `schema` option, with the new form.
- The type `SchemaConfig` is removed from `@mannisto/astro-metadata/runtime`. `SchemaPublisher` is the type of the option.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `structured-data`: site and publisher, publisher values.
- `site-values`: site value options, options of version 2.

## Impact

- Code: `src/lib/config.ts`, `src/lib/schema.ts`, `src/runtime.ts`, `src/integration.js`.
- Tests: `tests/unit/schema.test.ts`, `tests/unit/integration.test.ts`, `tests/types/integration.test-d.ts`, the sandbox.
