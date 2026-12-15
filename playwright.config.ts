import { defineConfig } from "@playwright/test"

import { freePort } from "./tests/lib/port.ts"

const port = await freePort("ASTRO_METADATA_E2E_PORT")
const url = `http://localhost:${port}`

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./tests/e2e/results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: { baseURL: url, trace: "retain-on-failure" },
  webServer: {
    command: `pnpm astro dev --port ${port}`,
    cwd: "./tests/fixtures/config",
    url,
    reuseExistingServer: false,
    env: { ASTRO_DEV_BACKGROUND: "0", ASTRO_PREVIEW_BACKGROUND: "0" },
  },
})
