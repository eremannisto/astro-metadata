# Design

## Names

The field names follow the kinds of crawlers in `ai-bots.json` (`training`, `agents`) and the names of other tools: Next.js uses `rules` with `userAgent`, `allow` and `disallow`, and `sitemap` (https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots).

## Order of the groups

1. The blocked AI crawlers, one group with `Disallow: /`.
2. Your own groups, in the order of `rules`.
3. `User-agent: *` with `Allow: /`, only when no rule has `*`.
4. The `Sitemap` line.

## Sitemap

A path gets the `site` and the `base`, the same as the other paths of the package. A URL stays unchanged. Without `site`, a path gives no line, because `robots.txt` needs an absolute URL.
