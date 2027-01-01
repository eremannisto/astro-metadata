# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items N3 and F6) found that the `robots` option mixes the robots meta tag (`index`, `follow`, `extra`) and `robots.txt` (`ai`). The package also can not make a `robots.txt` without AI rules, can not add other rules, and always uses the sitemap name `sitemap-index.xml`.

## What Changes

- **BREAKING** A separate option `robotsTxt: boolean | { training, agents, rules, sitemap }` replaces `robots.ai`. `robots` is only the robots meta tag.
- `robotsTxt: true` makes a file that allows all crawlers, with the sitemap link.
- `rules` adds your own groups. A group for `*` replaces the default group.
- `sitemap` is true for the sitemap of `@astrojs/sitemap`, a path or URL for your own sitemap, or false for no link.
- **BREAKING** `search: false` is removed: the options never block search crawlers. A site can still block one crawler with `rules`.
- **BREAKING** The integration throws at start-up for `robots.ai`, with the new form.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `robots-txt`: generation, file content, own rules, sitemap.
- `site-values`: site value options, options of version 2.

## Impact

- Code: `src/lib/robots-txt.ts`, `src/lib/config.ts`, `src/runtime.ts`, `src/integration.js`.
- Tests: `tests/unit/robots-txt.test.ts`, `tests/unit/integration.test.ts`, `tests/types/integration.test-d.ts`, `tests/build/config.test.ts`, the `config` fixture.
