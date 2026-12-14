# Astro Metadata

![banner](./docs/banner.png)

![Astro](https://img.shields.io/badge/astro-%232C2052.svg?style=for-the-badge&logo=astro&logoColor=white)
![npm version](https://img.shields.io/npm/v/@mannisto/astro-metadata?style=for-the-badge)
![Astro version](https://img.shields.io/npm/dependency-version/@mannisto/astro-metadata/peer/astro?style=for-the-badge&label=astro)
![license](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)

The page metadata for Astro: the title, the description, the canonical URL, social cards, favicons, the web app manifest and structured data. Set the site values one time, and give each page only its own values. In dev, an app in the Astro dev toolbar checks each page.

## Install

```bash
npm install @mannisto/astro-metadata
```

## Usage

Add the integration to the Astro config:

```typescript
// astro.config.ts
import metadata from "@mannisto/astro-metadata"
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://example.com",
  integrations: [
    metadata({
      siteName: "Acme Studio",
      titleTemplate: "%s | Acme Studio",
      description: "Tools for small teams.",
      image: {
        url: "/og.jpg",
        alt: "Acme Studio",
        width: 1200,
        height: 630,
      },
      twitter: {
        site: "@acmestudio",
      },
      themeColor: "#111111",
      feeds: [
        {
          href: "/rss.xml",
          title: "News",
        },
      ],
      favicon: {
        source: "./src/assets/logo.svg",
      },
      manifest: {
        name: "Acme Studio",
      },
    }),
  ],
})
```

Put `<Metadata>` into the `<head>` of your layout, and give it the values of the page:

```astro
---
// src/layouts/Layout.astro
import { Metadata, type MetadataProps } from "@mannisto/astro-metadata/components"

type Props = MetadataProps
---

<html lang="en">
  <head>
    <Metadata {...Astro.props} />
  </head>
  <body>
    <slot />
  </body>
</html>
```

## Documentation

Read the full documentation at [docs.mannisto.io](https://docs.mannisto.io/astro-metadata/overview):

- [Metadata component](https://docs.mannisto.io/astro-metadata/guides/metadata-component) and [multiple languages](https://docs.mannisto.io/astro-metadata/guides/multiple-languages)
- [Favicons](https://docs.mannisto.io/astro-metadata/guides/favicons), the [web app manifest](https://docs.mannisto.io/astro-metadata/guides/web-app-manifest) and [structured data](https://docs.mannisto.io/astro-metadata/guides/structured-data)
- [AI crawlers](https://docs.mannisto.io/astro-metadata/guides/ai-crawlers)
- [Dev toolbar app](https://docs.mannisto.io/astro-metadata/checks/dev-toolbar-app), [check rules](https://docs.mannisto.io/astro-metadata/checks/rules) and [custom rules](https://docs.mannisto.io/astro-metadata/checks/custom-rules)
- [Configuration](https://docs.mannisto.io/astro-metadata/reference/configuration) and [Metadata props](https://docs.mannisto.io/astro-metadata/reference/metadata-props)
- [Migrate from v1](https://docs.mannisto.io/astro-metadata/migrate-from-v1)

## Contributing

Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the setup and the test commands. Report bugs and ideas in [GitHub issues](https://github.com/eremannisto/astro-metadata/issues).

## License

MIT © [Ere Männistö](https://github.com/eremannisto)
