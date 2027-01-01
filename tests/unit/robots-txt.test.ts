import { afterEach, describe, expect, it } from "vitest"

import AI_BOTS from "../../src/lib/ai-bots.json"
import { RobotsTxt } from "../../src/lib/robots-txt.ts"
import { clearConfig, setConfig } from "./lib/config.ts"

afterEach(() => {
  clearConfig()
})

const KEPT_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
  "DuckAssistBot",
  "YandexBot",
  "Baiduspider",
  "PetalBot",
  "OAI-SearchBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Amzn-SearchBot",
  "MistralAI-Index",
  "meta-webindexer",
  "Kimi-SearchBot",
  "facebookexternalhit",
]

/**
 * Returns the names of a kind in `ai-bots.json`.
 */
function namesOf(kind: string): string[] {
  return Object.entries(AI_BOTS)
    .filter(([, value]) => {
      return value === kind
    })
    .map(([name]) => {
      return name
    })
}

describe("ai-bots.json", () => {
  it("has a valid robots.txt name and a known kind for each crawler", () => {
    for (const [name, kind] of Object.entries(AI_BOTS)) {
      expect(name).toMatch(/^[A-Za-z_-]+$/)
      expect(["training", "agents", "search", "other"]).toContain(kind)
    }
  })

  it("has each crawler one time, compared without case", () => {
    const names = Object.keys(AI_BOTS).map((name) => {
      return name.toLowerCase()
    })
    expect(new Set(names).size).toBe(names.length)
  })

  it("has the documented kind of the crawlers of the large companies", () => {
    expect(AI_BOTS).toMatchObject({
      GPTBot: "training",
      ClaudeBot: "training",
      "Google-Extended": "training",
      "Applebot-Extended": "training",
      CCBot: "training",
      "meta-externalagent": "training",
      "MistralAI-Training": "training",
      "ChatGPT-User": "agents",
      "Claude-User": "agents",
      "Perplexity-User": "agents",
      "meta-externalfetcher": "agents",
      "MistralAI-User": "agents",
      "OAI-SearchBot": "search",
      "Claude-SearchBot": "search",
      PerplexityBot: "search",
      Applebot: "search",
      DuckAssistBot: "search",
      facebookexternalhit: "other",
    })
  })
})

describe("RobotsTxt.blocked", () => {
  it("blocks no crawlers by default", () => {
    setConfig({ robotsTxt: true })
    expect(RobotsTxt.blocked()).toEqual([])
  })

  it("blocks only the training crawlers with training false", () => {
    setConfig({ robotsTxt: { training: false } })
    expect(RobotsTxt.blocked()).toEqual(namesOf("training"))
    expect(RobotsTxt.blocked()).toEqual(
      expect.arrayContaining(["GPTBot", "ClaudeBot", "Google-Extended", "__usage_ai-training"])
    )
    expect(RobotsTxt.blocked()).not.toContain("ChatGPT-User")
  })

  it("blocks only the assistants and agents with agents false", () => {
    setConfig({ robotsTxt: { agents: false } })
    expect(RobotsTxt.blocked()).toEqual(namesOf("agents"))
    expect(RobotsTxt.blocked()).toEqual(
      expect.arrayContaining(["ChatGPT-User", "Claude-User", "Perplexity-User"])
    )
    expect(RobotsTxt.blocked()).not.toContain("GPTBot")
  })

  it("never blocks a search crawler or a link preview, also not by a part of its name", () => {
    setConfig({ robotsTxt: { training: false, agents: false } })
    const blocked = RobotsTxt.blocked().map((name) => {
      return name.toLowerCase()
    })
    for (const crawler of [...KEPT_CRAWLERS, ...namesOf("search")]) {
      for (const name of blocked) {
        expect(crawler.toLowerCase()).not.toContain(name)
      }
    }
  })
})

describe("RobotsTxt.build", () => {
  it("allows all crawlers with robotsTxt: true", () => {
    setConfig({ robotsTxt: true })
    expect(RobotsTxt.build()).toBe("User-agent: *\nAllow: /\n")
  })

  it("blocks the AI crawlers in their own group, before the other groups", () => {
    setConfig({ robotsTxt: { agents: false } })
    const groups = RobotsTxt.build().split("\n\n")
    expect(groups).toHaveLength(2)
    expect(groups[0]).toMatch(/^User-agent: amazon-QBusiness\n/)
    expect(groups[0]).toMatch(/\nUser-agent: YiyanBot\nDisallow: \/$/)
    expect(groups[1]).toBe("User-agent: *\nAllow: /\n")
  })

  it("adds your own rules, and keeps the group for all crawlers last", () => {
    setConfig({
      robotsTxt: {
        rules: [
          { userAgent: ["Googlebot", "Bingbot"], allow: "/", disallow: ["/drafts/", "/admin/"] },
          { userAgent: "Bytespider", disallow: "/" },
        ],
      },
    })
    expect(RobotsTxt.build()).toBe(
      [
        "User-agent: Googlebot",
        "User-agent: Bingbot",
        "Allow: /",
        "Disallow: /drafts/",
        "Disallow: /admin/",
        "",
        "User-agent: Bytespider",
        "Disallow: /",
        "",
        "User-agent: *",
        "Allow: /",
        "",
      ].join("\n")
    )
  })

  it("uses your own group for all crawlers in place of the default group", () => {
    setConfig({ robotsTxt: { rules: [{ userAgent: "*", disallow: "/private/" }] } })
    expect(RobotsTxt.build()).toBe("User-agent: *\nDisallow: /private/\n")
  })

  it("links the sitemap of @astrojs/sitemap with the site and the base", () => {
    setConfig({ robotsTxt: true, sitemap: true, site: "https://example.com", base: "/docs/" })
    expect(RobotsTxt.build()).toBe(
      "User-agent: *\nAllow: /\n\nSitemap: https://example.com/docs/sitemap-index.xml\n"
    )
  })

  it.each([
    ["a path", "/sitemap.xml", "https://example.com/docs/sitemap.xml"],
    ["a URL", "https://cdn.example.org/sitemap.xml", "https://cdn.example.org/sitemap.xml"],
  ])("links your own sitemap from %s", (_, sitemap, link) => {
    setConfig({ robotsTxt: { sitemap }, site: "https://example.com", base: "/docs/" })
    expect(RobotsTxt.build()).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${link}\n`)
  })

  it("does not link the sitemap with sitemap: false or without the site", () => {
    setConfig({ robotsTxt: { sitemap: false }, sitemap: true, site: "https://example.com" })
    expect(RobotsTxt.build()).toBe("User-agent: *\nAllow: /\n")
    setConfig({ robotsTxt: true, sitemap: true })
    expect(RobotsTxt.build()).toBe("User-agent: *\nAllow: /\n")
  })
})
