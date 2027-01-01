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

Read the [documentation of astro-metadata](https://docs.mannisto.io/astro-metadata/overview).

## Contributing

Read the [contributing guide](./CONTRIBUTING.md).

## License

MIT © [Ere Männistö](https://mannisto.io)
