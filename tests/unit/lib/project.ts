import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

import type { AstroConfig, AstroIntegration } from "astro"
import sharp from "sharp"
import { vi } from "vitest"

import metadata from "../../../src/integration.js"
import type { MetadataOptions } from "../../../src/integration.js"

const NODE_MODULES = fileURLToPath(new URL("../../../node_modules", import.meta.url))

/** A temporary Astro project with a `dist` folder. */
export type Project = {
  root: string
  /**
   * Writes a file into the project, e.g. "dist/index.html", and makes its folders.
   */
  write(file: string, content: string | Buffer): void
  remove(): void
}

/**
 * Makes an empty Astro project in the temporary folder of the system.
 *
 * @param withPackages - False for a project without `node_modules`, so without sharp.
 */
export function makeProject(withPackages = true): Project {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "astro-metadata-"))
  fs.writeFileSync(path.join(root, "package.json"), "{}")
  if (withPackages) fs.symlinkSync(NODE_MODULES, path.join(root, "node_modules"), "dir")
  return {
    root,
    write(file, content) {
      const target = path.join(root, file)
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(target, content)
    },
    remove() {
      fs.rmSync(root, { recursive: true, force: true })
    },
  }
}

/**
 * Returns a PNG image of one color.
 */
export function png(width: number, height: number): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 4, background: "#336699" },
  })
    .png()
    .toBuffer()
}

/**
 * Returns a logger that records the messages of each level.
 */
export function mockLogger() {
  const logger = {
    info: vi.fn<(message: string) => void>(),
    warn: vi.fn<(message: string) => void>(),
    error: vi.fn<(message: string) => void>(),
    debug: vi.fn<(message: string) => void>(),
  }
  return { ...logger, fork: () => logger, label: "test" }
}

type Logger = ReturnType<typeof mockLogger>

/**
 * Runs the `astro:config:setup` hook of the integration for a project, and records the
 * routes, the toolbar apps and the config updates.
 */
export async function setUp(
  project: Project,
  options: MetadataOptions = {},
  config: Partial<AstroConfig> & { command?: "dev" | "build" } = {}
) {
  const { command = "build", ...overrides } = config
  const root = pathToFileURL(`${project.root}/`)
  const astroConfig = {
    root,
    srcDir: new URL("./src/", root),
    publicDir: new URL("./public/", root),
    site: "https://example.com",
    base: "/",
    trailingSlash: "ignore",
    build: { format: "directory" },
    integrations: [],
    ...overrides,
  }
  const integration: AstroIntegration = metadata(options)
  const logger = mockLogger()
  const routes: { pattern: string }[] = []
  const apps: { id: string }[] = []
  const updates: { vite: { define: Record<string, string>; plugins: unknown[] } }[] = []
  await integration.hooks["astro:config:setup"]?.({
    config: astroConfig,
    command,
    logger,
    injectRoute: (route: { pattern: string }) => {
      routes.push(route)
    },
    addDevToolbarApp: (app: { id: string }) => {
      apps.push(app)
    },
    updateConfig: (update: (typeof updates)[number]) => {
      updates.push(update)
    },
  } as never)
  return { integration, logger, routes, apps, updates }
}

/**
 * Runs the `astro:build:done` hook of the integration with the `dist` folder of the project.
 */
export async function buildDone(integration: AstroIntegration, project: Project): Promise<Logger> {
  const logger = mockLogger()
  await integration.hooks["astro:build:done"]?.({
    dir: pathToFileURL(path.join(project.root, "dist/")),
    logger,
  } as never)
  return logger
}

/**
 * Returns all messages of a mock logger function.
 */
export function messages(log: Logger["warn"]): string[] {
  return log.mock.calls.map((call) => {
    return call[0]
  })
}
