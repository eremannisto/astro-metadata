import { execFile, spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify, stripVTControlCharacters } from "node:util"

import { parseHead } from "../../src/lib/head.js"
import type { HeadData } from "../../src/lib/head.js"

const ROOT = fileURLToPath(new URL("../../", import.meta.url))

/** The absolute path of the folder with the fixtures. */
export const FIXTURES = path.join(ROOT, "tests/fixtures/")

/** The names of the fixtures, one for each folder in `tests/fixtures`. */
export const FIXTURE_NAMES = ["basic", "config", "favicon", "native", "props"] as const

export type FixtureName = (typeof FIXTURE_NAMES)[number]

/** The folders of a fixture that the build and the dev server write. */
const OUTPUT_FOLDERS = new Set(["dist", ".astro", "node_modules"])

/**
 * Returns the absolute path of a file in the build output of a fixture.
 *
 * @param file - The path of the file in `dist`, e.g. "/favicon.ico".
 */
export function builtFile(fixture: FixtureName, file: string): string {
  return path.join(FIXTURES, fixture, "dist", file)
}

/**
 * Returns the built HTML of a page and its parsed head.
 *
 * @param page - The URL path of the page without the base, e.g. "/" or "/fi/about".
 */
export function readBuiltPage(
  fixture: FixtureName,
  page: string
): { html: string; head: HeadData } {
  const html = fs.readFileSync(builtFile(fixture, path.join(page, "index.html")), "utf-8")
  return { html, head: parseHead(html) }
}

/**
 * Returns the URL paths of all built pages of a fixture, without the base, e.g. ["/", "/about"].
 */
export function builtPages(fixture: FixtureName): string[] {
  const directory = builtFile(fixture, "")
  return fs
    .readdirSync(directory, { recursive: true, encoding: "utf-8" })
    .filter((file) => {
      return file.endsWith("index.html")
    })
    .map((file) => {
      const page = `/${path.dirname(file).split(path.sep).join("/")}`
      return page === "/." ? "/" : page
    })
    .sort()
}

/**
 * Returns the newest modification time of the files in a folder, in milliseconds.
 */
function newestChange(folder: string, skip: Set<string> = new Set()): number {
  return fs
    .readdirSync(folder, { withFileTypes: true })
    .filter((entry) => {
      return !skip.has(entry.name)
    })
    .reduce((newest, entry) => {
      const file = path.join(folder, entry.name)
      const time = entry.isDirectory() ? newestChange(file) : fs.statSync(file).mtimeMs
      return Math.max(newest, time)
    }, 0)
}

/**
 * Tells if the build output of a fixture is newer than the package source, the fixture and
 * the lockfile, which changes when the Astro version changes.
 */
function isBuildCurrent(fixture: FixtureName): boolean {
  const page = builtFile(fixture, "index.html")
  if (!fs.existsSync(page)) return false

  const sources = Math.max(
    newestChange(path.join(ROOT, "src")),
    newestChange(path.join(FIXTURES, fixture), OUTPUT_FOLDERS),
    fs.statSync(path.join(ROOT, "pnpm-lock.yaml")).mtimeMs
  )
  return fs.statSync(page).mtimeMs > sources
}

/**
 * Returns the command that runs the Astro CLI of a fixture with Node, without a shell.
 */
function astroCommand(fixture: FixtureName): string[] {
  const folder = fs.realpathSync(path.join(FIXTURES, fixture, "node_modules/astro"))
  const manifest = JSON.parse(fs.readFileSync(path.join(folder, "package.json"), "utf-8"))
  return [process.execPath, path.join(folder, manifest.bin.astro)]
}

/**
 * Returns the environment for the Astro CLI. Vitest sets `NODE_ENV` and its own variables,
 * which change the output of Astro. Astro 7 detaches the server when it detects an agent,
 * and the two `BACKGROUND` variables stop that.
 */
export function astroEnvironment(): NodeJS.ProcessEnv {
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => {
      return name !== "NODE_ENV" && !name.startsWith("VITEST")
    })
  )
  return { ...environment, ASTRO_DEV_BACKGROUND: "0", ASTRO_PREVIEW_BACKGROUND: "0" }
}

/**
 * Builds the fixtures at the same time. Skips a fixture when its build is current.
 */
export async function buildFixtures(): Promise<void> {
  const run = promisify(execFile)
  const outdated = FIXTURE_NAMES.filter((fixture) => {
    return !isBuildCurrent(fixture)
  })
  await Promise.all(
    outdated.map(async (fixture) => {
      const [node, astro] = astroCommand(fixture)
      await run(node, [astro, "build"], {
        cwd: path.join(FIXTURES, fixture),
        env: astroEnvironment(),
      }).catch((error: { stdout?: string; stderr?: string }) => {
        throw new Error(
          `The build of the ${fixture} fixture failed.\n${error.stdout}${error.stderr}`
        )
      })
    })
  )
}

/** A dev server of a fixture. */
export type DevServer = { url: string; stop(): void }

/**
 * Starts the Astro dev server of a fixture. Waits until the server prints its address, then
 * loads the home page once, so that the first test does not wait for the first compile.
 *
 * @param port - A free port.
 */
export async function startDevServer(fixture: FixtureName, port: number): Promise<DevServer> {
  const [node, astro] = astroCommand(fixture)
  const server = spawn(node, [astro, "dev", "--port", String(port)], {
    cwd: path.join(FIXTURES, fixture),
    env: astroEnvironment(),
  })
  const stop = (): void => {
    server.kill()
  }
  let output = ""

  const home = await new Promise<string>((resolve, reject) => {
    server.stdout.setEncoding("utf-8")
    server.stderr.setEncoding("utf-8")
    server.stderr.on("data", (text: string) => {
      output += text
    })
    server.stdout.on("data", (text: string) => {
      output += text
      const address = stripVTControlCharacters(output).match(/http:\/\/localhost:\d+\S*/)
      if (address) resolve(address[0])
    })
    server.once("exit", (code) => {
      reject(new Error(`The dev server of the ${fixture} fixture stopped (${code}).\n${output}`))
    })
  })

  const response = await fetch(home)
  if (!response.ok) {
    stop()
    throw new Error(`The home page of the ${fixture} fixture answered ${response.status}.`)
  }
  return { url: new URL(home).origin, stop }
}
