# Design

## Sources

- ai.robots.txt list: https://github.com/ai-robots-txt/ai.robots.txt (the `function` field).
- Known Agents categories: https://knownagents.com/agents (AI Data Scraper, AI Assistant, AI Agent, AI Coding Agent, AI Search Crawler, AI Data Provider, Undocumented AI Agent).
- OpenAI https://developers.openai.com/api/docs/bots, Anthropic https://support.claude.com/en/articles/8896518, Google https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers, Perplexity https://docs.perplexity.ai/docs/resources/perplexity-crawlers, Apple https://support.apple.com/en-us/119829, DuckDuckGo https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot, Common Crawl https://commoncrawl.org/ccbot, Meta https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers, Mistral https://docs.mistral.ai/robots, Amazon https://developer.amazon.com/docs/amazonbot/amazonbot, Kimi https://www.kimi.ai/policies/kimi-crawlers, Bing https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/.
- RFC 9309 https://www.rfc-editor.org/rfc/rfc9309 (product token syntax).

## Kinds

- `training`: the operator or the source says that the data trains AI models or builds training data sets (Known Agents: AI Data Scraper).
- `agents`: the crawler loads a page when a user asks (Known Agents: AI Assistant, AI Agent, AI Coding Agent).
- `search`: the crawler makes a search index or the results of a search service (Known Agents: AI Search Crawler).
- `other`: data providers, link previews, ad checks, SEO tools, undocumented crawlers and generic names.

The documentation of the operator wins over the upstream category. Examples: `Applebot` is search, because Apple puts the training choice on `Applebot-Extended`. `DuckAssistBot` is search, because DuckDuckGo calls it "a web crawler for DuckDuckGo Search" and does not train with the data. `Amazonbot` is training, because Amazon says that its data "may be used to train Amazon AI models" and `Amzn-SearchBot` is the search crawler. `GrokBot` is training, because its description says it collects content to train Grok.

## Generic names

`Spider` is `other`: a crawler that matches a group by a part of its name, for example `Baiduspider`, could read it. A unit test checks that no blocked name is a part of the name of a search crawler.

## Invalid names

25 names have a space, a dot, a slash or a digit. Google's parser reads only the letters, `_` and `-` before the first other character, so `ChatGPT Agent` becomes `ChatGPT`. The list leaves these names out. Six of them (`AI2Bot`, `AI2Bot-DeepResearchEval`, `Ai2Bot-Dolma`, `Channel3Bot`, `Crawl4AI`, `img2dataset`) have only a digit as the invalid character. A site can add them with `rules`.

## Limits

Many user-triggered fetchers ignore `robots.txt` (OpenAI, Google, Perplexity, Meta say this). `agents: false` is a request, not a block.
