import { execFile } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

import { build } from "vite-plus"
import { afterAll, expect, it } from "vitest"

import { FIXTURE_NAMES, FIXTURES } from "../lib/fixtures.ts"

const ROOT = fileURLToPath(new URL("../../", import.meta.url))
const BROWSERS = "chrome >= 107, edge >= 107, firefox >= 104, safari >= 16"
const output = fs.mkdtempSync(path.join(os.tmpdir(), "astro-metadata-client-"))

afterAll(() => {
  fs.rmSync(output, { recursive: true, force: true })
})

/**
 * Bundles the dev toolbar app the same way as Vite does in a project. The app runs only in
 * dev, so the fixture builds do not contain it.
 */
async function buildToolbar(): Promise<void> {
  await build({
    configFile: false,
    root: ROOT,
    logLevel: "silent",
    build: {
      outDir: path.join(output, "_astro"),
      minify: false,
      lib: { entry: path.join(ROOT, "src/toolbar/app.ts"), formats: ["es"], fileName: "toolbar" },
    },
  })
}

it("ships client code that the supported browsers can run", { timeout: 60_000 }, async () => {
  await buildToolbar()
  const patterns = [
    `${output}/**/_astro/**/*.js`,
    ...FIXTURE_NAMES.map((fixture) => {
      return `${FIXTURES}${fixture}/dist/**/_astro/**/*.js`
    }),
  ]
  const run = promisify(execFile)
  const checker = path.join(ROOT, "node_modules/.bin/es-check")
  const options = [
    "--module",
    "--checkFeatures",
    "--looseGlobMatching",
    "--browserslistQuery",
    BROWSERS,
  ]
  await expect(run(checker, ["checkBrowser", ...patterns, ...options])).resolves.toBeDefined()
})
