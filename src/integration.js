import crypto from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath, URL } from "node:url"

import { defaultFaviconFiles, resolveFaviconFiles } from "./lib/favicon-files.js"

const NAME = "@mannisto/astro-metadata"

const SITE_KEYS = [
  "siteName",
  "titleTemplate",
  "description",
  "image",
  "twitter",
  "themeColor",
  "feeds",
  "robots",
  "robotsTxt",
  "manifest",
  "publisher",
  "verification",
]

const VERIFICATION_KEYS = new Set(["google", "bing", "yandex", "other"])

const LIT_MODULES = [
  "lit",
  "lit/directives/style-map.js",
  "lit/directives/unsafe-html.js",
  "lit/directives/unsafe-svg.js",
]

/**
 * Finds sharp: first the copy that Astro installs as an optional dependency,
 * then a copy in the project.
 *
 * @param {URL} root - The root of the Astro project.
 * @returns {string} The absolute path of the sharp package.
 * @throws {Error} When sharp is not installed.
 */
function findSharp(root) {
  const fromProject = createRequire(fileURLToPath(new URL("./package.json", root)))
  try {
    const astro = fromProject.resolve("astro/package.json")
    return createRequire(astro).resolve("sharp")
  } catch {
    // Astro was installed without its optional dependencies
  }
  try {
    return fromProject.resolve("sharp")
  } catch {
    throw new Error(
      `${NAME} The favicon option needs sharp. Install it in your project: npm install sharp`
    )
  }
}

const I18N_FILE = fileURLToPath(new URL("./lib/i18n.ts", import.meta.url))

/**
 * Returns the adapter module for the `i18n` option of Astro.
 *
 * @param {NonNullable<import("astro").AstroConfig["i18n"]>} i18n
 * @param {string} base - The `base` of the Astro config.
 * @returns {string}
 */
function i18nAdapter(i18n, base) {
  // A locale is a code, or a path with codes, e.g. { path: "spanish", codes: ["es"] }
  const locales = i18n.locales.map((entry) => {
    return typeof entry === "string"
      ? { path: entry, code: entry }
      : { path: entry.path, code: entry.codes[0] }
  })

  return `import { getRelativeLocaleUrl } from "astro:i18n"

const LOCALES = ${JSON.stringify(locales)}
const DEFAULT_LOCALE = ${JSON.stringify(i18n.defaultLocale)}
const BASE = ${JSON.stringify(base.replace(/\/$/, ""))}

// Returns the path of the page without the base and the locale prefix, e.g. "about/"
function pagePath(page) {
  let path = page.url.pathname
  if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length) || "/"
  const parts = path.split("/")
  const prefixed = LOCALES.some((locale) => {
    return locale.path === parts[1]
  })
  return (prefixed ? parts.slice(2) : parts.slice(1)).join("/")
}

export const i18n = {
  alternates(page) {
    const path = pagePath(page)
    const links = LOCALES.map((locale) => {
      return { hreflang: locale.code, href: getRelativeLocaleUrl(locale.code, path) }
    })
    return [...links, { hreflang: "x-default", href: getRelativeLocaleUrl(DEFAULT_LOCALE, path) }]
  },
}
`
}

/**
 * Returns a Vite plugin that replaces the i18n module of `<Metadata>` with an adapter.
 *
 * @param {string} adapter - The code of the adapter module.
 * @returns {import("vite").Plugin}
 */
function i18nPlugin(adapter) {
  return {
    name: "astro-metadata:i18n",
    enforce: "pre",
    load(id) {
      if (id.split("?")[0] === I18N_FILE) return adapter
      return undefined
    },
  }
}

/**
 * Loads sharp for the image sizes of the build checks, or undefined without sharp.
 *
 * @param {URL | undefined} root - The root of the Astro project.
 * @returns {import("./lib/checks").BuildContext["sharp"]}
 */
function loadSharp(root) {
  if (!root) return undefined
  try {
    return createRequire(import.meta.url)(findSharp(root))
  } catch {
    return undefined
  }
}

/**
 * Checks the favicon source and returns the data for the generated files.
 * Warns about a source that gives blurred or cut icons.
 *
 * @param {URL} root - The root of the Astro project.
 * @param {URL} publicDir - The public directory of the Astro project.
 * @param {import("./integration").FaviconOptions} options - The `favicon` option.
 * @param {import("astro").AstroIntegrationLogger} logger - The integration logger.
 * @returns {Promise<import("./lib/favicon").FaviconInfo>} The favicon data.
 */
async function resolveFavicon(root, publicDir, options, logger) {
  const source = fileURLToPath(new URL(options.source, root))
  if (!fs.existsSync(source)) throw new Error(`${NAME} Favicon source not found: ${options.source}`)

  const content = fs.readFileSync(source)
  const svg = path.extname(source).toLowerCase() === ".svg"
  const hash = crypto.createHash("sha256").update(content).digest("hex").slice(0, 8)

  // The endpoints load sharp from the same path: see `loadSharp` in lib/favicon-image.ts
  const sharpPath = findSharp(root)
  const sharp = createRequire(import.meta.url)(sharpPath)
  const { width = 0, height = 0 } = await sharp(content).metadata()
  if (width !== height) {
    logger.warn(`The favicon source is not square (${width}x${height}). The icons get empty space.`)
  }
  if (!svg && Math.min(width, height) < 512) {
    logger.warn(`The favicon source is smaller than 512 px. The large icons become blurred.`)
  }
  if (svg && !/viewBox=/i.test(content.toString("utf-8"))) {
    logger.warn("The favicon SVG has no viewBox. It can not scale correctly.")
  }

  let files
  try {
    files = resolveFaviconFiles(options.files ?? defaultFaviconFiles(svg), svg)
  } catch (error) {
    throw new Error(`${NAME} ${error instanceof Error ? error.message : String(error)}`, {
      cause: error,
    })
  }

  for (const file of files) {
    if (fs.existsSync(fileURLToPath(new URL(`.${file.path}`, publicDir)))) {
      logger.warn(
        `public${file.path} replaces the generated ${file.path}. Remove it from public/ to use the generated file.`
      )
    }
  }

  return {
    source,
    background: options.background ?? "#ffffff",
    svg,
    hash,
    sharp: sharpPath,
    files,
  }
}

/**
 * Returns the paths of all HTML files in a directory and its subdirectories.
 *
 * @param {string} directory
 * @returns {string[]}
 */
function findHtmlFiles(directory) {
  return fs
    .readdirSync(directory, { recursive: true, encoding: "utf-8" })
    .filter((file) => {
      return file.endsWith(".html")
    })
    .map((file) => {
      return path.join(directory, file)
    })
    .toSorted()
}

const MIME_TYPES = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
}

/**
 * Returns the path of your own `robots.txt` in the project: a file in `public/`, or an
 * endpoint in `src/pages/`. Returns undefined without one.
 *
 * @param {import("astro").AstroConfig} config
 * @returns {string | undefined} The path relative to the project root, e.g. "src/pages/robots.txt.ts".
 */
function findOwnRobotsTxt(config) {
  const root = fileURLToPath(config.root)
  const publicFile = fileURLToPath(new URL("./robots.txt", config.publicDir))
  if (fs.existsSync(publicFile)) return path.relative(root, publicFile)

  const pagesDirectory = fileURLToPath(new URL("./pages/", config.srcDir))
  if (!fs.existsSync(pagesDirectory)) return undefined
  const endpoint = fs.readdirSync(pagesDirectory).find((file) => {
    return /^robots\.txt\.(js|mjs|ts|mts)$/.test(file)
  })
  return endpoint ? path.relative(root, path.join(pagesDirectory, endpoint)) : undefined
}

/**
 * Returns true when the integration can generate `robots.txt`, and warns when crawlers
 * can not find the file: your own `robots.txt` replaces it, and with a `base`, it is not
 * at the root of the domain.
 *
 * @param {import("astro").AstroConfig} config
 * @param {import("astro").AstroIntegrationLogger} logger
 * @returns {boolean} False with your own `robots.txt`.
 */
function canGenerateRobotsTxt(config, logger) {
  const own = findOwnRobotsTxt(config)
  if (own) {
    logger.warn(
      `${own} replaces the generated robots.txt. Remove it to use the \`robotsTxt\` option.`
    )
    return false
  }

  const base = config.base.replace(/\/$/, "")
  if (base) {
    logger.warn(
      `The generated robots.txt is at ${base}/robots.txt. Crawlers read robots.txt only at the root of the domain.`
    )
  }
  return true
}

/**
 * Warns about options that give wrong metadata without an error: no `site` in the Astro
 * config, and a `titleTemplate` without `%s`.
 *
 * @param {import("astro").AstroConfig} config
 * @param {import("./integration").MetadataOptions} options
 * @param {import("astro").AstroIntegrationLogger} logger
 */
function warnAboutOptions(config, options, logger) {
  if (!config.site) {
    logger.warn(
      "Set `site` in the Astro config. Without `site`, the canonical URL, `og:url`, `og:image` and the hreflang links are not absolute, and social sites can not load the image."
    )
  }

  const template = options.titleTemplate
  const templates = typeof template === "object" ? Object.entries(template) : [["", template]]
  for (const [locale, value] of templates) {
    if (typeof value !== "string" || value.includes("%s")) continue
    const name = locale ? `The \`titleTemplate\` of "${locale}"` : "The `titleTemplate`"
    logger.warn(`${name} has no %s. The pages show their title without the template.`)
  }
}

/**
 * The options of version 2, and the error that tells how to change each one.
 */
const OLD_OPTIONS = [
  {
    find: (options) => {
      return options.debug !== undefined
    },
    message:
      "The `debug` option is now `checks`. Use `checks: false` for `debug: false`, `checks: { toolbar: false }` for `debug: { client: false }` and `checks: { build: false }` for `debug: { build: false }`.",
  },
  {
    find: (options) => {
      return options.pages !== undefined
    },
    message: "The `pages.ignore` option is now `checks.ignorePages`.",
  },
  {
    find: (options) => {
      return options.rules !== undefined
    },
    message:
      "The `rules` option is now in `checks`. Use `checks.ignoreRules` for `rules.ignore` and `checks.rules` for `rules.custom`.",
  },
  {
    find: (options) => {
      return options.schema !== undefined
    },
    message:
      "The `schema` option is now `publisher`. Use `publisher: { name, logo }` for `schema: { publisher: { name, logo } }` and `publisher: false` for `schema: false`.",
  },
  {
    find: (options) => {
      return options.robots?.ai !== undefined
    },
    message:
      "The `robots.ai` option is now `robotsTxt`. Use `robotsTxt: { training: false }` for `robots: { ai: { training: false } }`. The AI search crawlers are not blocked now: to block one, add it to `robotsTxt.rules`.",
  },
]

/**
 * Stops at start-up when the options contain an option of version 2. The error tells
 * how to change each old option.
 *
 * @param {Record<string, any>} options - The options of the integration.
 * @throws {Error} For one or more old options.
 */
function rejectOldOptions(options) {
  const messages = OLD_OPTIONS.filter((option) => {
    return option.find(options)
  }).map((option) => {
    return `- ${option.message}`
  })
  if (messages.length === 0) return
  throw new Error(`${NAME} Change the options of version 2:\n${messages.join("\n")}`)
}

/**
 * Stops at start-up for a `verification` option with an unknown search engine, or with a
 * code that is not a text or is empty.
 *
 * @param {import("./integration").MetadataOptions["verification"]} verification
 * @throws {Error} For an unknown key, or a code that is not a text or is empty.
 */
function validateVerification(verification) {
  if (verification === undefined) return

  const unknown = Object.keys(verification).filter((key) => {
    return !VERIFICATION_KEYS.has(key)
  })
  if (unknown.length > 0) {
    throw new Error(
      `${NAME} The \`verification\` option has no \`${unknown.join("`, `")}\`. Use \`google\`, \`bing\`, \`yandex\` or \`other: { "meta-name": "code" }\`.`
    )
  }

  const { other, ...engines } = verification
  const codes = [...Object.values(engines), ...Object.values(other ?? {})].flat()
  const invalid = codes.some((code) => {
    return code !== undefined && (typeof code !== "string" || code.trim() === "")
  })
  if (invalid)
    throw new Error(
      `${NAME} Each code of the \`verification\` option must be a text that is not empty.`
    )
}

/**
 * Returns the `checks` option with its default values.
 *
 * @param {import("./integration").MetadataOptions["checks"]} checks
 * @returns {Required<Pick<import("./integration").CheckOptions, "toolbar" | "build">> & import("./integration").CheckOptions}
 */
function checkOptions(checks) {
  if (typeof checks === "boolean") return { toolbar: checks, build: checks }
  return { ...checks, toolbar: checks?.toolbar ?? true, build: checks?.build ?? true }
}

/**
 * Returns a decoded URL path. A path with a "%" that is not an escape, for example "/100%.jpg",
 * stays unchanged.
 *
 * @param {string} pathname
 * @returns {string}
 */
function decodePath(pathname) {
  try {
    return decodeURIComponent(pathname)
  } catch {
    return pathname
  }
}

/**
 * Returns the path of a file of the site in the output directory, or undefined for
 * a file on another site.
 *
 * @param {string} url - The URL or path of the file.
 * @param {import("./lib/checks").BuildContext} context
 * @returns {string | undefined}
 */
function outputFile(url, context) {
  const site = context.site ? new URL(context.site) : undefined
  let parsed
  try {
    parsed = new URL(url, site ?? "http://localhost/")
  } catch {
    return undefined
  }
  if (site ? parsed.origin !== site.origin : /^https?:\/\//i.test(url)) return undefined

  // The output directory has no folder for the base
  const base = context.base.replace(/\/$/, "")
  let pathname = decodePath(parsed.pathname)
  if (base && pathname.startsWith(`${base}/`)) pathname = pathname.slice(base.length)
  return path.join(context.dir, pathname)
}

/**
 * Reads a file of the page from the output directory: whether it exists, its type,
 * its size in bytes, and the size of an image.
 *
 * @param {string} url
 * @param {import("./lib/checks").BuildContext} context
 * @returns {Promise<import("./lib/checks").Asset | undefined>} Undefined for a file on another site.
 */
async function readAsset(url, context) {
  const file = outputFile(url, context)
  if (!file) return undefined
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return { url, ok: false }

  /** @type {import("./lib/checks").Asset} */
  const asset = {
    url,
    ok: true,
    type: MIME_TYPES[path.extname(file).toLowerCase()],
    bytes: fs.statSync(file).size,
  }
  if (context.sharp && asset.type !== "image/x-icon") {
    try {
      const { width, height } = await context.sharp(file).metadata()
      asset.width = width
      asset.height = height
    } catch {
      // sharp can not read the file: the checks skip the image size
    }
  }
  return asset
}

/**
 * Reads the `og:image` and the favicons of a page from the output directory.
 *
 * @param {import("./lib/checks").HeadData} head
 * @param {import("./lib/checks").BuildContext} context
 * @param {Map<string, Promise<import("./lib/checks").Asset | undefined>>} cache - The files that other pages already read.
 * @returns {Promise<import("./lib/checks").PageAssets>}
 */
async function readAssets(head, context, cache) {
  const read = (url) => {
    let asset = cache.get(url)
    if (!asset) {
      asset = readAsset(url, context)
      cache.set(url, asset)
    }
    return asset
  }

  const image = head.meta["og:image"] ? await read(head.meta["og:image"]) : undefined
  const links = head.links.filter((link) => {
    return /(^|\s)(icon|apple-touch-icon)(\s|$)/i.test(link.rel ?? "") && link.href
  })
  const icons = await Promise.all(
    links.map((link) => {
      // The query, e.g. "?v=3f2a1c9e", is not part of the file name
      return read(link.href.split("?")[0])
    })
  )
  return {
    image,
    icons: icons.filter((icon) => {
      return icon !== undefined
    }),
  }
}

/**
 * Returns the URL path of a built HTML file: "/blog/index.html" becomes "/blog/",
 * and "/about.html" becomes "/about".
 *
 * @param {string} file - The path of the file in the output directory.
 * @returns {string}
 */
function pagePath(file) {
  if (file.endsWith("/index.html")) return file.slice(0, -"index.html".length)
  return file.replace(/\.html$/, "")
}

/**
 * Returns the URL of a built HTML file, with the site and the base, e.g.
 * "https://example.com/docs/blog/" for "/blog/index.html". Undefined without `site`.
 *
 * @param {string} file - The path of the file in the output directory.
 * @param {import("./lib/checks").BuildContext} context
 * @returns {string | undefined}
 */
function pageUrl(file, context) {
  if (!context.site) return undefined
  const base = context.base.replace(/\/$/, "")
  return new URL(`${base}${pagePath(file)}`, context.site).href
}

/**
 * Checks the metadata of the built pages and logs the errors and the warnings:
 * the head of each page, its files, and the pages of the site together.
 *
 * @param {import("./lib/checks").BuildContext} context
 * @param {import("astro").AstroIntegrationLogger} logger - The integration logger.
 * @returns {Promise<number>} The number of pages with an error.
 */
async function checkPages(context, logger) {
  const { checkAssets, checkHead, checkSite, isIgnored, parseHead, sortChecks } =
    await import("./lib/checks.js")
  const options = context.checks

  const pages = []
  for (const file of findHtmlFiles(context.dir)) {
    const html = fs.readFileSync(file, "utf-8")
    // Astro writes redirects as HTML pages without metadata
    if (/<meta[^>]+http-equiv=["']?refresh/i.test(html)) continue

    const page = `/${path.relative(context.dir, file).split(path.sep).join("/")}`
    if (isIgnored(pagePath(page), options.ignorePages)) continue

    pages.push({ path: page, head: parseHead(html), url: pageUrl(page, context) })
  }

  const siteChecks = checkSite(pages, options)
  const cache = new Map()
  let count = 0
  let errors = 0

  const assetsOfPages = await Promise.all(
    pages.map((page) => {
      return readAssets(page.head, context, cache)
    })
  )

  for (const [index, page] of pages.entries()) {
    const assets = assetsOfPages[index]
    const checks = sortChecks([
      ...checkHead(page.head, options),
      ...checkAssets(page.head, assets, options),
      ...(siteChecks.get(page.path) ?? []),
    ])
    const problems = checks.filter((check) => {
      return check.level !== "info"
    })
    if (problems.length === 0) continue

    count++
    if (
      problems.some((check) => {
        return check.level === "error"
      })
    ) {
      errors++
    }
    const lines = problems.map((check) => {
      return `  - ${check.message}`
    })
    logger.warn(`${page.path}\n${lines.join("\n")}`)
  }

  if (count > 0) {
    const label = count === 1 ? "1 page has" : `${count} pages have`
    logger.warn(
      `${label} metadata problems. Turn off a rule with \`checks.ignoreRules\`, or the build checks with \`checks: { build: false }\`.`
    )
  }
  return errors
}

const CHECK_PATH = "/__astro-metadata/check"

/**
 * Reads the body of a request as text.
 *
 * @param {import("node:http").IncomingMessage} request
 * @returns {Promise<string>}
 */
function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = ""
    request.setEncoding("utf-8")
    request.on("data", (chunk) => {
      body += chunk
    })
    request.on("end", () => {
      resolve(body)
    })
    request.on("error", reject)
  })
}

/**
 * Answers a check request of the dev toolbar app with the checks of the page as JSON.
 *
 * @param {import("node:http").IncomingMessage} request
 * @param {import("node:http").ServerResponse} response
 * @param {import("./lib/checks").BuildContext} context
 * @returns {Promise<void>}
 */
async function answerCheck(request, response, context) {
  try {
    const body = JSON.parse(await readBody(request))
    const result = await checkDevPage(body, context)
    response.setHeader("Content-Type", "application/json")
    response.end(JSON.stringify(result))
  } catch (error) {
    response.statusCode = 500
    response.end(JSON.stringify({ error: String(error) }))
  }
}

/**
 * Checks a page for the dev toolbar app: its head, and the files that the app loaded.
 *
 * @param {{ html: string, path: string, assets: import("./lib/checks").PageAssets }} page
 * @param {import("./lib/checks").BuildContext} context
 * @returns {Promise<{ ignored: boolean, checks: import("./lib/checks").Check[] }>}
 */
async function checkDevPage(page, context) {
  const { checkAssets, checkHead, isIgnored, parseHead, sortChecks } =
    await import("./lib/checks.js")
  if (isIgnored(page.path, context.checks.ignorePages)) return { ignored: true, checks: [] }

  const head = parseHead(page.html)
  const checks = sortChecks([
    ...checkHead(head, context.checks),
    ...checkAssets(head, page.assets, context.checks),
  ])
  return { ignored: false, checks }
}

/**
 * The Astro integration of `@mannisto/astro-metadata`. It gives the site values to the
 * `<Metadata>` component, generates the favicons and the web app manifest, and checks
 * the metadata of the built pages.
 *
 * @param {import("./integration").MetadataOptions} [options]
 * @returns {import("astro").AstroIntegration}
 */
export default function metadata(options = {}) {
  const checks = checkOptions(options.checks)

  /** @type {import("./lib/checks").BuildContext} */
  const context = {
    dir: "",
    base: "/",
    checks: {
      ignorePages: checks.ignorePages,
      ignoreRules: checks.ignoreRules,
      rules: checks.rules,
    },
  }

  return {
    name: NAME,
    hooks: {
      "astro:config:setup": async ({
        config,
        command,
        updateConfig,
        injectRoute,
        addDevToolbarApp,
        logger,
      }) => {
        rejectOldOptions(options)
        validateVerification(options.verification)

        const { validateCustomRules } = await import("./lib/checks.js")
        try {
          validateCustomRules(checks.rules)
        } catch (error) {
          throw new Error(`${NAME} ${error instanceof Error ? error.message : String(error)}`, {
            cause: error,
          })
        }

        warnAboutOptions(config, options, logger)

        const toolbar = command === "dev" && checks.toolbar
        context.root = config.root
        context.site = config.site
        context.base = config.base

        const favicon = options.favicon
          ? await resolveFavicon(config.root, config.publicDir, options.favicon, logger)
          : undefined

        /** @type {import("./lib/config").RuntimeConfig} */
        const runtime = {
          favicon,
          site: config.site,
          base: config.base,
          trailingSlash: config.trailingSlash,
          buildFormat: config.build.format,
          sitemap: config.integrations.some((integration) => {
            return integration.name === "@astrojs/sitemap"
          }),
        }
        for (const key of SITE_KEYS) {
          if (options[key] !== undefined) runtime[key] = options[key]
        }

        const adapter = config.i18n ? i18nAdapter(config.i18n, config.base) : undefined

        // The config is plain data, so it goes to the components as a build-time constant
        updateConfig({
          vite: {
            plugins: adapter ? [i18nPlugin(adapter)] : [],
            define: { __ASTRO_METADATA__: JSON.stringify(runtime) },
            // The dev toolbar app uses Lit. Without this list, Vite finds Lit only when the
            // app loads, and the page reloads one time.
            optimizeDeps: toolbar
              ? {
                  include: LIT_MODULES.map((module) => {
                    return `${NAME} > ${module}`
                  }),
                }
              : undefined,
          },
        })

        if (typeof options.manifest === "object") {
          injectRoute({
            pattern: "/[...lang]/manifest.webmanifest",
            entrypoint: new URL("./routes/manifest.ts", import.meta.url),
            prerender: true,
          })
        }

        if (options.robotsTxt && canGenerateRobotsTxt(config, logger)) {
          injectRoute({
            pattern: "/robots.txt",
            entrypoint: new URL("./routes/robots-txt.ts", import.meta.url),
            prerender: true,
          })
        }

        if (favicon) {
          for (const file of favicon.files) {
            injectRoute({
              pattern: file.path,
              entrypoint: new URL("./routes/favicon.ts", import.meta.url),
              prerender: true,
            })
          }
        }

        if (toolbar) {
          addDevToolbarApp({
            id: "mannisto-astro-metadata",
            name: "Metadata",
            icon: fs.readFileSync(
              new URL("./assets/icons/binoculars.svg", import.meta.url),
              "utf-8"
            ),
            entrypoint: new URL("./toolbar/app.ts", import.meta.url),
          })
        }
      },
      // The dev toolbar app sends the page to this endpoint, and the server runs the
      // checks. The custom rules are functions in the Astro config, so only the server has them.
      "astro:server:setup": ({ server }) => {
        if (!checks.toolbar) return

        server.middlewares.use((request, response, next) => {
          const url = request.url?.split("?")[0] ?? ""
          if (request.method === "POST" && url.endsWith(CHECK_PATH)) {
            void answerCheck(request, response, context)
          } else {
            next()
          }
        })
      },
      "astro:build:done": async ({ dir, logger }) => {
        if (!checks.build) return

        context.dir = fileURLToPath(dir)
        context.sharp = loadSharp(context.root)
        const errors = await checkPages(context, logger)
        if (checks.build === "error" && errors > 0) {
          const label = errors === 1 ? "1 page has" : `${errors} pages have`
          throw new Error(
            `${NAME} ${label} metadata errors. The build stops because of \`checks: { build: "error" }\`.`
          )
        }
      },
    },
  }
}
