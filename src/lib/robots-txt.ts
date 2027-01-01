import AI_BOTS from "./ai-bots.json"
import { getConfig } from "./config.ts"

/**
 * A group of `robots.txt`: the crawlers, and the paths that they can and can not load.
 *
 * @example { userAgent: "*", disallow: "/admin/" }
 */
export type RobotsTxtRule = {
  /** The names of the crawlers, for example "Googlebot", or "*" for all crawlers. */
  userAgent: string | string[]
  /** The paths that the crawlers can load, for example "/". */
  allow?: string | string[]
  /** The paths that the crawlers can not load, for example "/admin/". */
  disallow?: string | string[]
}

/**
 * The `robotsTxt` option. `training` and `agents` never block the search crawlers.
 */
export type RobotsTxtOptions = {
  /**
   * Set to false to block the crawlers that collect pages to train AI models,
   * for example `GPTBot`, `ClaudeBot` and `Google-Extended`.
   *
   * @default true
   */
  training?: boolean
  /**
   * Set to false to block the AI assistants and agents that load a page for a user,
   * for example `ChatGPT-User`, `Claude-User` and `Perplexity-User`.
   *
   * @default true
   */
  agents?: boolean
  /** Your own groups. Without a group for "*", the file allows all other crawlers. */
  rules?: RobotsTxtRule[]
  /**
   * The sitemap link. `true` links `sitemap-index.xml` of `@astrojs/sitemap`. A string is
   * the path or the URL of your own sitemap. `false` gives no link.
   *
   * @default true
   * @example "/sitemap.xml"
   */
  sitemap?: boolean | string
}

/**
 * Returns a value as a list: one value becomes a list with one item.
 */
function list(value: string | string[] | undefined): string[] {
  return value === undefined ? [] : [value].flat()
}

/**
 * Returns a group of the file: the crawlers, and the rules for them.
 */
function group(names: string[], rules: string[]): string {
  const agents = names.map((name) => {
    return `User-agent: ${name}`
  })
  return [...agents, ...rules].join("\n")
}

/**
 * Returns the `robotsTxt` option as an object.
 */
function options(): RobotsTxtOptions {
  const value = getConfig().robotsTxt
  return typeof value === "object" ? value : {}
}

/**
 * Returns the absolute URL of the sitemap, or undefined without a sitemap or without
 * the `site` for a path.
 */
function sitemapUrl(): string | undefined {
  const { site, base = "/", sitemap: hasSitemap } = getConfig()
  const value = options().sitemap ?? true
  if (value === false || (value === true && !hasSitemap)) return undefined

  const path = value === true ? "/sitemap-index.xml" : value
  if (/^https?:\/\//i.test(path)) return path
  if (!site) return undefined
  return new URL(`${base.replace(/\/$/, "")}${path}`, site).href
}

/**
 * The `robots.txt` file of the `robotsTxt` option.
 */
export const RobotsTxt = {
  /**
   * Returns the AI crawlers that the file blocks. `ai-bots.json` gives the kind of each
   * crawler: "training" collects pages to train AI models, "agents" loads a page for a user,
   * "search" makes a search index, and "other" has another or an unclear use.
   * `training: false` blocks the "training" kind, and `agents: false` the "agents" kind.
   */
  blocked(): string[] {
    const { training = true, agents = true } = options()
    return Object.entries(AI_BOTS)
      .filter(([, kind]) => {
        return (kind === "training" && !training) || (kind === "agents" && !agents)
      })
      .map(([name]) => {
        return name
      })
  },

  /**
   * Returns the text of the file: the blocked AI crawlers, your own rules, the rule for
   * all other crawlers, and the sitemap.
   */
  build(): string {
    const blocked = RobotsTxt.blocked()
    const rules = options().rules ?? []
    const hasAllGroup = rules.some((rule) => {
      return list(rule.userAgent).includes("*")
    })

    const groups = [
      ...(blocked.length > 0 ? [group(blocked, ["Disallow: /"])] : []),
      ...rules.map((rule) => {
        const allow = list(rule.allow).map((path) => {
          return `Allow: ${path}`
        })
        const disallow = list(rule.disallow).map((path) => {
          return `Disallow: ${path}`
        })
        return group(list(rule.userAgent), [...allow, ...disallow])
      }),
      ...(hasAllGroup ? [] : [group(["*"], ["Allow: /"])]),
    ]
    const sitemap = sitemapUrl()
    if (sitemap) groups.push(`Sitemap: ${sitemap}`)
    return `${groups.join("\n\n")}\n`
  },
}
