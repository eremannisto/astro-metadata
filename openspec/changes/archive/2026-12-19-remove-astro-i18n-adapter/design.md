# Design

## Context

`src/lib/i18n.ts` exports `i18n`, which is `undefined` by default. A Vite plugin of the integration replaces the module with an adapter. There were two adapters: one for `@mannisto/astro-i18n` (`locale`, `path`, `alternates` from its runtime) and one for the `i18n` option of Astro. For the Astro option, `locale(page)` returns `Astro.currentLocale` and `path(page)` returns `Astro.url.pathname`. `pageLocale` and `pageCanonical` already use these two values before the adapter, so only `alternates` gives a value of its own.

## Goals / Non-Goals

**Goals:**

- No code that depends on `@mannisto/astro-i18n`.
- The same output for the `i18n` option of Astro and for a site without i18n.
- Props that accept the data of `Locale.use()` and `Locale.hreflang()` of an i18n library without a conversion.

**Non-Goals:**

- A new automatic integration with any i18n library.
- Changes to the hreflang links of the `i18n` option of Astro. The 404 page and pages in one locale keep their links in this change.

## Decisions

- The adapter type keeps only `alternates(page)`. `pageLocale` is `props.locale ?? Astro.currentLocale`, and `pageCanonical` uses `props.canonical ?? Astro.url.pathname`. The result for the Astro option is the same, because its adapter returned these values.
- `withBase()` keeps a path that already starts with the base. An i18n library can give the path with the base, for example `Locale.url()`.
- A localized value uses the first match of: the exact key, the same tag without case and with `_` as `-`, the same language, then the first value. The manifest link uses the same match. An alternative was a warning for each missing key, but a tag such as `fi-FI` for the key `fi` is a correct setup.
- `og:locale:alternate` leaves out the hreflang link whose URL is the canonical URL of the page. The slash at the end does not count. This removes the page itself when its hreflang value is more specific than the `locale` prop.
- The `props` fixture imitates an i18n library in `src/lib/locale.ts`. It has no package dependency.

## Risks / Trade-offs

- Sites with `@mannisto/astro-i18n` and without the props lose the hreflang links and the locale values after the update, without an error. The package cannot detect the other package without a mention of it. Mitigation: the migration note in the changelog and the docs, and the build rule `canonical-not-page`, which warns when the default locale page has the canonical URL with the prefix.

## Migration

Old (2.x): the integration found `@mannisto/astro-i18n`, and the layout had only `<Metadata title={title} />`.

New (3.0): pass the values in the layout.

```astro
---
import { Locale } from "@mannisto/astro-i18n/runtime"
import { Metadata } from "@mannisto/astro-metadata/components"

const { lang, path } = Locale.use(Astro)
---

<Metadata
  title={title}
  locale={lang}
  canonical={path}
  hreflang={Locale.hreflang(Astro.url, Astro.site)}
/>
```
