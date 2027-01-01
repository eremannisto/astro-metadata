import metadata from "@mannisto/astro-metadata"
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://example.com",
  integrations: [
    metadata({
      siteName: { en: "Props Site", fi: "Props-sivusto" },
      manifest: { name: { en: "Props Site", fi: "Props-sivusto" } },
    }),
  ],
})
