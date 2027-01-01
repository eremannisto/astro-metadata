# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items F2 and F3) found two missing page opt-outs. A page can not show a title without the site template, for example a home page with the title "Acme Studio: tools for small teams". A page can not remove the canonical link, for example a search page or a page that sets its canonical link in another way. Next.js has `title.absolute`, unhead has `titleTemplate: null`, and astro-seo has `canonical={null}`.

## What Changes

- `titleTemplate={false}` on a page gives the `<title>` without the title template.
- `canonical={false}` on a page removes the canonical link and `og:url`. The hreflang links and `og:locale:alternate` stay. The structured data uses the URL of the page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `metadata-component`: title and canonical URL.
- `social-cards`: `og:url`.
- `single-components`: the props of `Title`.

## Impact

- Code: `src/lib/page.ts`, `src/components/Title.astro`, `src/components/Canonical.astro`, `src/components/OpenGraph.astro`, `src/components/Schema.astro`.
- Tests: `tests/unit/page.test.ts`, `tests/types/props.test-d.ts`, `tests/build/config.test.ts`, two pages of the `config` fixture.
- Additive. Pages without the new values get the same output as before.
