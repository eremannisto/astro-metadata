# Design

## Context

`src/runtime.ts` re-exports the types of each library file, also the types that only the components and the integration use. `src/integration.d.ts` exports `BuildContext`, which only `src/integration.js` uses in its JSDoc.

## Goals / Non-Goals

**Goals:**

- Public types only for the options, the props and the return values of public functions.
- One name for one thing: hreflang.

**Non-Goals:**

- New option names for the checks, `robots` or `schema` (decisions N2, N3 and N4 of the review).

## Decisions

- `BuildContext` moves to `src/lib/checks.d.ts`. That file is not a public entry.
- The public types of `/runtime` are `Feed`, `Localized`, `MetadataConfig`, `MetadataImage`, `ThemeColor`, `FaviconFile`, `ManifestIcon`, `ManifestConfig`, `SchemaAuthor`, `SchemaBreadcrumb`, `SchemaConfig`, `SchemaData`, `SchemaPublisher` and `SiteOptions`.
- No alias for `LanguageAlternates`. This is a major version, and an alias keeps two names for one component.
- `authorList()` in `schema.ts` replaces `pageAuthors()` in `page.ts`, and uses `[author].flat()`, which also accepts a read-only list.

## Risks / Trade-offs

- A TypeScript user who imported a removed type gets a type error. The types were internal, so this is rare.
