# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items N5 and F1) found that an imported image does not work in the `image` prop. Astro gives an imported image as `ImageMetadata` with `src`, `width`, `height` and `format`. Today a page must copy three fields by hand: `{ url: cover.src, width: cover.width, height: cover.height }`.

## What Changes

- The `image` prop accepts an imported image: `image={cover}`, or `image={{ url: cover, alt: "..." }}` for the alt text.
- The package uses `src` as the image path. `og:image` is the absolute URL of the built file, for example `https://example.com/_astro/cover.Bx3k9a.jpg`.
- `width`, `height` and the new `type` come from the imported image when the page does not give them.
- New field `type` in `MetadataImage`, and a new `og:image:type` tag when the type is known.
- The `image` option of the integration stays a path: the Astro config can not import an image.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `social-cards`: the social image.

## Impact

- Code: `src/lib/config.ts`, `src/lib/page.ts`, `src/lib/site.ts`, `src/components/OpenGraph.astro`.
- Tests: `tests/unit/page.test.ts`, `tests/types/props.test-d.ts`, `tests/build/config.test.ts`, `tests/build/dev-head.test.ts`, two pages and `src/assets/cover.jpg` in the `config` fixture.
- Additive. Pages with a path get the same output as before.
