# Astro Metadata

![banner](./docs/banner.png)

![Astro](https://img.shields.io/badge/astro-%232C2052.svg?style=for-the-badge&logo=astro&logoColor=white)
![npm version](https://img.shields.io/npm/v/@mannisto/astro-metadata?style=for-the-badge)
![Astro version](https://img.shields.io/npm/dependency-version/@mannisto/astro-metadata/peer/astro?style=for-the-badge&label=astro)
![license](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)

The page metadata for Astro: the title, the description, the canonical URL, social cards, favicons, the web app manifest and structured data.

## Install

```bash
npm install @mannisto/astro-metadata
```

## Usage

```typescript
// astro.config.ts
import metadata from "@mannisto/astro-metadata"
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://example.com",
  integrations: [
    metadata({
      siteName: "Acme Studio",
      description: "Tools for small teams.",
    }),
  ],
})
```

```astro
---
// src/layouts/Layout.astro
import { Metadata } from "@mannisto/astro-metadata/components"
---

<head>
  <Metadata title="Home" />
</head>
```

## Documentation

Read the full documentation [here](https://docs.mannisto.io/astro-metadata).

## Contributing

Read the contributing guide [here](./CONTRIBUTING.md).

## License

MIT © [Ere Männistö](https://mannisto.io)
