# robots-txt Specification

## Purpose

The `robotsTxt` option generates `robots.txt`: it can block the AI training crawlers, the AI assistants and agents, or both, and it adds your own rules and the sitemap link. It never blocks search crawlers.

## Requirements

### Requirement: File content

The file SHALL contain the group of the blocked AI crawlers first, if any, then the groups of `robotsTxt.rules`, then `User-agent: *` with `Allow: /`, then the sitemap link. The response type SHALL be `text/plain; charset=utf-8`.

#### Scenario: Sitemap link

- **WHEN** the site has `@astrojs/sitemap`, `site: "https://example.com"` and `base: "/docs"`
- **THEN** the file contains `Sitemap: https://example.com/docs/sitemap-index.xml`

#### Scenario: No site

- **WHEN** the Astro config has no `site`
- **THEN** the file has no `Sitemap` line

### Requirement: Robots meta stays separate

The `robots` option SHALL go only into the robots meta tag. The `robots.extra` directives SHALL not go into `robots.txt`.

#### Scenario: Extra directives

- **WHEN** the config has `robots.extra: "max-image-preview:large"` and `robotsTxt`
- **THEN** `robots.txt` does not contain `max-image-preview`

### Requirement: Crawler list update

The script `pnpm bots:update` SHALL download the names from the ai.robots.txt project. It SHALL keep the kind of each name in `src/lib/ai-bots.json`. It SHALL add each new valid name with the kind of its upstream category, skip the usage signal entries and the names that are in the file without case, and list the new names for review.

#### Scenario: Update

- **WHEN** a maintainer runs `pnpm bots:update`
- **THEN** `src/lib/ai-bots.json` keeps the reviewed kinds and the command lists the new names with their kind

### Requirement: Generation with the robotsTxt option

The integration SHALL add the prerendered route `/robots.txt` when `robotsTxt` is true or an object. When `public/robots.txt` or an endpoint `src/pages/robots.txt.(js|mjs|ts|mts)` exists, the integration SHALL warn and SHALL not add the route. With a `base`, the integration SHALL warn that crawlers read `robots.txt` only at the root of the domain.

#### Scenario: Own robots.txt

- **WHEN** `robotsTxt` is set and `public/robots.txt` exists
- **THEN** the integration logs a warning and adds no route

#### Scenario: Base

- **WHEN** `robotsTxt` is set and the config has `base: "/docs"`
- **THEN** the integration warns that the file is at `/docs/robots.txt`

### Requirement: Own rules

Each item of `robotsTxt.rules` SHALL give one group: a `User-agent` line for each name of `userAgent`, then an `Allow` line for each path of `allow`, then a `Disallow` line for each path of `disallow`. When a rule has the name `*`, the file SHALL not add the default group for all crawlers.

#### Scenario: Own group for all crawlers

- **WHEN** the config has `robotsTxt: { rules: [{ userAgent: "*", disallow: "/private/" }] }`
- **THEN** the file is `User-agent: *` with `Disallow: /private/`

### Requirement: Sitemap link

`robotsTxt.sitemap` SHALL default to true. True SHALL link `sitemap-index.xml` only with `@astrojs/sitemap`. A path SHALL get the `site` and the `base`. A URL SHALL stay unchanged. False SHALL give no link. Without `site`, a path SHALL give no link.

#### Scenario: Own sitemap

- **WHEN** the config has `robotsTxt: { sitemap: "/sitemap.xml" }`, `site: "https://example.com"` and `base: "/docs"`
- **THEN** the file ends with `Sitemap: https://example.com/docs/sitemap.xml`

### Requirement: Crawler kinds

`src/lib/ai-bots.json` SHALL map each crawler name to one kind: `training`, `agents`, `search` or `other`. Each name SHALL contain only letters, `_` and `-`, and SHALL be in the file one time, compared without case.

#### Scenario: Invalid name

- **WHEN** the upstream list has the name `ChatGPT Agent`
- **THEN** `ai-bots.json` does not contain it

### Requirement: Training option

`robotsTxt.training: false` SHALL block each name of the kind `training`, for example `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot` and `__usage_ai-training`.

#### Scenario: Training off

- **WHEN** the config has `robotsTxt: { training: false }`
- **THEN** one group lists the training crawlers with `Disallow: /`
- **AND** `ChatGPT-User` and `OAI-SearchBot` are not in that group

### Requirement: Agents option

`robotsTxt.agents: false` SHALL block each name of the kind `agents`, for example `ChatGPT-User`, `Claude-User` and `Perplexity-User`.

#### Scenario: Agents off

- **WHEN** the config has `robotsTxt: { agents: false }`
- **THEN** one group lists the agents with `Disallow: /`
- **AND** `GPTBot` is not in that group

### Requirement: Search crawlers are never blocked

The options SHALL never block a name of the kind `search` or `other`. No blocked name SHALL be a part of the name of a search crawler, compared without case.

#### Scenario: Both off

- **WHEN** both `training` and `agents` are false
- **THEN** the file does not block `Applebot`, `OAI-SearchBot`, `DuckAssistBot`, `Baiduspider` or `facebookexternalhit`
