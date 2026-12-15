import { execFile } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { findLink, parseHead } from "../../src/lib/head.js"
import { astroEnvironment, FIXTURES } from "../lib/fixtures.ts"

const run = promisify(execFile)
const ROOT = fileURLToPath(new URL("../../", import.meta.url))
const FIXTURE = path.join(FIXTURES, "config")
const work = fs.mkdtempSync(path.join(os.tmpdir(), "astro-metadata-package-"))
const project = path.join(work, "project")
let log = ""

/**
 * Returns the version of a package in the node_modules of this repository.
 */
function installedVersion(name: string): string {
  return readManifest(path.join(ROOT, "node_modules", name)).version
}

/**
 * Returns the package.json of a folder.
 */
function readManifest(folder: string): { version: string; packageManager?: string } {
  return JSON.parse(fs.readFileSync(path.join(folder, "package.json"), "utf-8"))
}

/**
 * Returns the environment without the npm config of the parent command.
 * For example, `npm publish --dry-run` sets `npm_config_dry_run`, and then `pnpm pack` writes no tarball.
 */
function packageManagerEnvironment(): NodeJS.ProcessEnv {
  return Object.fromEntries(
    Object.entries(process.env).filter(([name]) => {
      return !name.toLowerCase().startsWith("npm_config_")
    })
  )
}

/**
 * Returns a file of the build output of the project.
 */
function built(file: string): string {
  return fs.readFileSync(path.join(project, "dist", file), "utf-8")
}

beforeAll(async () => {
  await run("pnpm", ["pack", "--pack-destination", work], {
    cwd: ROOT,
    env: packageManagerEnvironment(),
  })
  const tarball = fs.readdirSync(work).find((file) => {
    return file.endsWith(".tgz")
  })
  if (!tarball) throw new Error("pnpm pack wrote no tarball")

  fs.mkdirSync(project)
  for (const entry of ["astro.config.mjs", "src", "public"]) {
    fs.cpSync(path.join(FIXTURE, entry), path.join(project, entry), { recursive: true })
  }
  const manifest = {
    name: "astro-metadata-package-test",
    private: true,
    type: "module",
    dependencies: {
      "@mannisto/astro-metadata": `file:${path.join(work, tarball)}`,
      astro: installedVersion("astro"),
      sharp: installedVersion("sharp"),
    },
    pnpm: { onlyBuiltDependencies: ["esbuild", "sharp"] },
    packageManager: readManifest(ROOT).packageManager,
  }
  fs.writeFileSync(path.join(project, "package.json"), JSON.stringify(manifest, null, 2))

  await run("pnpm", ["install", "--ignore-workspace", "--prefer-offline"], {
    cwd: project,
    env: packageManagerEnvironment(),
  })
  const result = await run("pnpm", ["exec", "astro", "build"], {
    cwd: project,
    env: astroEnvironment(),
  })
  log = result.stdout + result.stderr
})

afterAll(() => {
  fs.rmSync(work, { recursive: true, force: true })
})

describe("the packed package", () => {
  it("installs from the tarball, not from the workspace", () => {
    const installed = fs.realpathSync(path.join(project, "node_modules/@mannisto/astro-metadata"))
    expect(installed.startsWith(ROOT)).toBe(false)
  })

  it("builds a site with the integration and the components", () => {
    const head = parseHead(built("index.html"))
    expect(head.titles).toEqual(["Home | Config Site"])
    expect(findLink(head, "icon")).toMatch(/^\/favicon\.ico\?v=[0-9a-f]{8}$/)
    expect(findLink(head, "manifest")).toBe("/manifest.webmanifest")
    expect(head.schemas).toHaveLength(1)
  })

  it("generates the favicons, the manifest and robots.txt", () => {
    expect(fs.existsSync(path.join(project, "dist/favicon.ico"))).toBe(true)
    expect(JSON.parse(built("manifest.webmanifest")).name).toBe("Config Site")
    expect(built("robots.txt")).toContain("User-agent: GPTBot\n")
  })

  it("runs the build checks", () => {
    expect(log).toContain("pages have metadata problems.")
  })
})
