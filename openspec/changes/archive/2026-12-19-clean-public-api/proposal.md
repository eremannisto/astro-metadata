# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items N1, D1, D2, D3 and D5) found names and exports that do not fit. The component `LanguageAlternates` renders the `hreflang` prop, but all other names say hreflang. The public entries export internal types, and each public type is a promise for the next versions. Two getters have no use. A JSDoc example calls a namespace that is not public. List props do not accept read-only lists.

## What Changes

- **BREAKING** Rename the component `LanguageAlternates` to `Hreflang`.
- **BREAKING** Remove the internal types from the public entries: `ResolvedFaviconFile`, `FaviconConfig`, `FaviconLink`, `ManifestPath` and `SchemaPage` from `/runtime`, and `BuildContext` from the root entry.
- Remove `Favicon.config`, `Manifest.config` and the type `FaviconConfig`, which have no use.
- Fix the JSDoc example of `Favicon.icons()`: user code calls `Site.icons()`.
- `author`, `breadcrumbs` and `schema` accept read-only lists, the same as `hreflang`.
- One function makes the list of authors for the Twitter tags and the structured data.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `single-components`: the name `Hreflang`.
- `site-values`: the types of the runtime entry.

## Impact

- Code: `src/components/Hreflang.astro` (was `LanguageAlternates.astro`), `src/components/index.ts`, `src/components/Metadata.astro`, `src/components/Twitter.astro`, `src/runtime.ts`, `src/integration.d.ts`, `src/integration.js`, `src/lib/checks.d.ts`, `src/lib/favicon.ts`, `src/lib/manifest.ts`, `src/lib/page.ts`, `src/lib/schema.ts`.
- Tests: type tests for the entries and the lists, the `parts` page of the `config` fixture.

## Migration

- `import { LanguageAlternates } from "@mannisto/astro-metadata/components"` becomes `import { Hreflang } from "@mannisto/astro-metadata/components"`. The old name gives a build error that names the missing export.
- Code that imports a removed type uses its own type. For example, `ReturnType<typeof Site.icons>` replaces a list of `FaviconLink` values.
