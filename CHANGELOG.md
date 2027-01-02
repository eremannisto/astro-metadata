# Changelog

## 3.0.1 (2027-01-02)

### Other changes

- The README is shorter. It shows the install command, a small example and a link to the documentation.

The code of the package does not change. The update needs no changes to your site.

## 3.0.0

Version 3 removes the connection to `@mannisto/astro-i18n`, puts the options in clear groups and changes some output. The integration stops at start-up for each option of version 2, and the error tells the new form.

### Breaking changes

#### No code for astro-i18n

The package does not import `@mannisto/astro-i18n` now. Give the values in the layout. This example needs astro-i18n 4.0, because `Locale.use(Astro)` returns `lang` and `path` only in version 4:

```astro
---
import { Metadata } from "@mannisto/astro-metadata/components"
import { Locale } from "@mannisto/astro-i18n/runtime"

const { lang, path } = Locale.use(Astro)
---

<Metadata locale={lang} canonical={path} hreflang={Locale.hreflang(Astro.url, Astro.site)} />
```

With astro-i18n 3.x, use `locale={hreflang}` and `canonical={Astro.url.pathname}`, with `hreflang` from `Locale.use(Astro)`.

Do not also add `<LocaleHreflang>` of astro-i18n, or the page gets two sets of links. The `i18n` option of Astro still works with no code.

#### New option names

```diff
metadata({
- debug: { client: true, build: true },
- pages: { ignore: ["/drafts/**"] },
- rules: { ignore: ["description-short"], custom: [brandRule] },
- schema: { publisher: { logo: "/logo.png" } },
- robots: { index: true, ai: { training: false } },
+ checks: {
+   toolbar: true,
+   build: true, // or "error" to stop the build for an error
+   ignorePages: ["/drafts/**"],
+   ignoreRules: ["description-short"],
+   rules: [brandRule],
+ },
+ publisher: { logo: "/logo.png" },
+ robots: { index: true },
+ robotsTxt: { training: false },
})
```

#### No `robots.ai.search` option

`robots.ai.search: false` is removed. The options never block the search crawlers now. To block one crawler, add a group for it to `robotsTxt.rules`.

#### `LanguageAlternates` is now `Hreflang`

```diff
- import { LanguageAlternates } from "@mannisto/astro-metadata/components"
+ import { Hreflang } from "@mannisto/astro-metadata/components"
```

#### Output changes

| Change | Version 2 | Version 3 |
| --- | --- | --- |
| 404 and 500 pages | Canonical link, `og:url`, hreflang links | No canonical link, no `og:url`, no hreflang links, `noindex` |
| `training: false` | Blocks 198 names, also search crawlers and agents | Blocks 44 training crawlers and adds `__usage_ai-training`. `agents: false` is new. |
| Default favicons | 7 files with an SVG source, 6 with a PNG source | 5 files with an SVG source, 4 with a PNG source, without `favicon-16.png` and `favicon-32.png` |
| Manifest | No `id` | `id` is the start URL of the first locale. `manifest.extra.id` replaces it. |
| JSON-LD `WebSite.name` with a `Person` publisher | The person name | `siteName` |
| JSON-LD `inLanguage` | On the `WebSite` | On the new `WebPage` |
| JSON-LD `Article.mainEntityOfPage` | The URL as text | `{ "@id": <page URL> }`, the `WebPage` |
| `json-ld-required` | `FAQPage` errors, a `Product` with only `name` passes | No `FAQPage` errors, a `Product` needs `offers`, `review` or `aggregateRating` |
| Canonical with a query and `trailingSlash: "always"` | `/blog?page=2` | `/blog/?page=2` |

#### Removed type exports

`BuildContext`, `ResolvedFaviconFile`, `FaviconConfig`, `FaviconLink`, `ManifestPath`, `SchemaPage` and `SchemaConfig` are not public now.

### New features

- `image` accepts an imported image: `image={cover}`, or `image={{ url: cover, alt: "A cover" }}`. `og:image` is the absolute URL of the built file. The width, the height and the type come from the image.
- `og:image:type` from the new `type` field of an image.
- `titleTemplate={false}` on a page shows the title without the site template.
- `canonical={false}` on a page removes the canonical link and `og:url`. The hreflang links stay.
- `verification: { google, bing, yandex, other }` adds the verification meta tags of Google Search Console, Bing Webmaster Tools, Yandex Webmaster and other tools. `<Verification />` is the single component.
- Each page gets a `WebPage` in the JSON-LD, with `inLanguage`, a link to the `WebSite` and to the breadcrumbs. Error pages get no `WebPage`.
- `robotsTxt: true | { training, agents, rules, sitemap }` writes `robots.txt` with your own rules and the sitemap link. A group for `*` in `rules` replaces the default group.
- `checks: { build: "error" }` stops the build when a page has an error.
- The `locale` prop accepts a BCP 47 tag, for example `fi-FI`. The tag uses the `fi` values.
- Start-up warnings for a missing `site` and for a `titleTemplate` without `%s`.
- The integration stops at start-up for an unknown key in `verification`, and for an empty code.
- The `canonical` prop accepts a path with or without the `base`, or an absolute URL.
- The `hreflang` prop accepts relative links and read-only lists. `author` and `breadcrumbs` also accept read-only lists.
- `Site.image()` also returns the `type` of the image.

### Fixes

- A `%` in an image or favicon path does not stop the build.
- The duplicate checks are fast on big sites: 4000 pages took 40 s and now take less than 0.1 s.
- An `async` custom rule gives a clear error.
- The dev toolbar app removes the `base` only at a slash boundary.
- `og:locale:alternate` does not list the page itself.

## 2.2.1 (2026-12-15)

### Fixes

- The dev toolbar and the build checks use `sort()` in place of `toSorted()`, so they also work in browsers that Vite supports by default, for example Safari 16.

### Other changes

- The documentation is now on [docs.mannisto.io](https://docs.mannisto.io/astro-metadata/overview). The README is short and links to it.
- The package uses Vite+ for the format, the lint rules and the type checks. ESLint and Prettier are removed.
- The code follows stricter lint rules. The behaviour of the package does not change.
- The build checks read the files of all pages at the same time, so the checks are faster on large sites.
- The tests are in clear groups: unit, types, build (fetch checks against the dev server, without a browser), browser tests for the toolbar, and a test of the packed package.

## 2.2.0 (2026-11-27)

### New features

- The new `robots.ai` option generates `robots.txt` for the AI crawlers. `search: false` keeps the site out of AI answers, and `training: false` keeps its content out of AI training. Both default to `true`.

  ```typescript
  metadata({
    robots: {
      ai: {
        search: true,
        training: false,
      },
    },
  })
  ```

  With `training: false`, the file also blocks the other AI crawlers of the [ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt) list. The file never blocks `Applebot` and `facebookexternalhit`. With `@astrojs/sitemap`, the file also links the sitemap.

  Without the option, the package does not generate `robots.txt`, so you do not need to change your config. Your own `public/robots.txt` or `src/pages/robots.txt.ts` replaces the generated file.

- The build shows a warning when the canonical URL of a page is not the URL of the page, for example after a wrong locale prefix or a missing `base`. To turn off the warning, add `canonical-not-page` to `rules.ignore`.

### Other changes

- The README says that `robots.extra` changes only the robots meta tag, and not `robots.txt`.
- The dependencies are updated, also Astro 7.4.13 with its security fixes.
- Dependabot checks the dependencies and the GitHub Actions each month.

## 2.1.0 (2026-11-01)

### New features

- The social image of the config can have one image for each locale, for example when the image has text on it. `url` takes one path, as before, or an object with one path for each locale. `<Metadata>` uses the image of the page locale, and `Site.image({ locale: "fi" })` returns it.

  ```typescript
  metadata({
    image: {
      url: {
        en: "/og-en.jpg",
        fi: "/og-fi.jpg",
      },
      width: 1200,
      height: 630,
    },
  })
  ```

  A plain string still works, so you do not need to change your config.

### Other changes

- The README shows the supported Astro versions as a badge, and some texts are simpler.

## 2.0.0 (2026-10-17)

Version 2 is a new API. You set the site values one time in the integration, and each page gives only its own values. The [README](https://github.com/eremannisto/astro-metadata#migrate-from-v1) shows how to update from v1.

### Breaking changes

#### The site values go in the integration

The default export is the `metadata()` integration. The site name, the title template, the default description and image, the Twitter (X) handle, the theme color, the feeds and the robots values go in the Astro config.

```diff
// astro.config.mjs
+ import metadata from "@mannisto/astro-metadata"

export default defineConfig({
  site: "https://example.com",
+ integrations: [
+   metadata({
+     siteName: "Acme Studio",
+     titleTemplate: "%s | Acme Studio",
+     description: "Tools for small teams.",
+   }),
+ ],
})
```

#### `<Metadata>` replaces `<Head>`

`<Metadata>` renders all tags in the recommended order, also `charset` and `viewport`. It does not render the `<head>` element: put it inside your own `<head>`.

```diff
---
- import { Head } from "@mannisto/astro-metadata"
+ import { Metadata } from "@mannisto/astro-metadata/components"
---

- <Head title="About" titleTemplate="%s | Acme Studio" description="..." />
+ <head>
+   <Metadata title="About" description="..." />
+ </head>
```

#### The single components take the props of `<Metadata>`

`<Title>`, `<Description>`, `<Canonical>`, `<Robots>`, `<OpenGraph>`, `<Twitter>`, `<Favicon>`, `<LanguageAlternates>` and `<Schema>` still exist, but they take the same props as `<Metadata>`. `<Metadata>` renders all of them.

```diff
- <LanguageAlternates alternates={links} />
+ <LanguageAlternates hreflang={links} />
```

#### Other breaking changes

- v2 has no `Metadata.set()` and `Metadata.resolve()`. Give the values as props to your layout.
- The `robots` object is now the `index` and `follow` props. Use `robots.extra` in the config for other directives, for example `"noarchive"`.
- You can not turn off a tag with `false` anymore, for example `openGraph={false}`. `<Metadata>` renders only the tags that have a value.
- v2 has no `<Keywords>`, because search engines do not use the tag.
- The package has three entry points: `@mannisto/astro-metadata` (the integration), `/components` and `/runtime`.
- The integration requires Astro 6.4.6 or later, or Astro 7.

### New features

#### Translations and locales

Each text can be one string, or one string for each locale. `<Metadata>` finds the locale of the page, and the language versions, from `@mannisto/astro-i18n` or the native i18n of Astro. It renders the hreflang links, `og:locale` and `og:locale:alternate`. With another i18n library, give `locale` and `hreflang` as props.

#### Generated favicons

`favicon` generates all favicon files from one SVG or PNG: `favicon.ico`, `favicon.svg`, the 16 and 32 px PNG files, `apple-touch-icon.png`, and the 192 and 512 px PNG files for the web app manifest. The URLs have a hash of the source, so browsers load a new icon.

#### Web app manifest

`manifest` generates the manifest with the generated icons, one file for each locale. A path links your own manifest.

#### Structured data

`<Metadata>` renders the JSON-LD of each page by itself: the `WebSite` and its publisher, an `Article` for `type="article"`, and a `BreadcrumbList` for the `breadcrumbs` prop. Your own items in `schema` go into the same graph.

#### Feeds

`feeds` renders the links of your RSS, Atom or JSON feeds.

#### Metadata checks

The build checks each prerendered page and logs the errors and the warnings. About 50 rules check the titles, the descriptions, the canonical URLs, the social tags, the images, the structured data and the hreflang links. Turn off rules with `rules.ignore`, add your own with `rules.custom`, and skip pages with `pages.ignore`.

#### Dev toolbar app

The Metadata app in the Astro dev toolbar checks the current page, and shows its tags and the link previews of Google, Twitter (X), Facebook, LinkedIn, WhatsApp, Discord and Slack.

#### `Site`

`Site` returns the values that you set in the integration, for example for a footer, a feed or your own manifest: `Site.name()`, `Site.template()`, `Site.description()`, `Site.image()`, `Site.twitter()`, `Site.themeColor()` and `Site.icons()`.

#### Other new features

- The canonical URL and the hreflang links follow the `trailingSlash` and `build.format` options of Astro.
- The social image URLs are absolute, with the `site` and the `base` of the Astro config.
- The package exports the public types, for example `MetadataProps`, `MetadataRule` and `MetadataImage`.

### Fixes

- The package escapes the JSON-LD, so a `</script>` in a value can not end the script.
- `$` patterns in titles stay as text.

## 1.0.2 (2026-10-02)

### New features

- Support for Astro 7. The package supports Astro 4.3 or later, 5, 6 and 7.

### Fixes

- `Schema` escapes the JSON, so a `</script>` in a value can not end the script.
- `$` patterns in titles stay as text. For example, `$&` in a title stays `$&`.
- `charset` is the first tag in the head, so the browser reads it before the other tags.
- The `Twitter` component does not render `twitter:url`, because Twitter (X) does not read it. The `url` prop is deprecated, and the component ignores it.
- Favicon types are found also with a query or capital letters in the path, for example `/icon.SVG?v=2`.

### Tests

- CI runs the e2e tests on Astro 5, 6 and 7.

## 1.0.1 (2026-03-15)

- Feature: Remove `biome` and add support for Astro `v6` ([#9](https://github.com/eremannisto/astro-metadata/pull/9))

## 1.0.0 (2026-02-28)

First release.
