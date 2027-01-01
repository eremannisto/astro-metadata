# Proposal

## Why

The review of v3 (`METADATA-V3-REVIEW.md`, items B10 and F14) found that `training: false` blocked 198 names. The upstream category of 82 of them is search, assistant or agent, for example `Amzn-SearchBot`, `DuckAssistBot` and `Google-Agent`. Some names, for example `ChatGPT Agent`, are not valid `robots.txt` names: RFC 9309 allows only letters, `_` and `-`.

## What Changes

- `src/lib/ai-bots.json` maps each name to a reviewed kind: `training`, `agents`, `search` or `other`. The kinds come from the documentation of the operators and from the categories of Known Agents (before: Dark Visitors).
- **BREAKING** `training: false` blocks only the `training` kind (44 names, before 198).
- `agents: false` blocks the `agents` kind: AI assistants, AI agents and coding agents that load a page for a user.
- The options never block the `search` and `other` kinds.
- `training: false` also adds the shared token `__usage_ai-training`, which Bing reads from 1 February 2027 (source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/, also in `design.md`).
- The list has only valid names (letters, `_` and `-`).
- `pnpm bots:update` keeps the reviewed kinds, adds new valid names with the kind of their upstream category, and lists them for review.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `robots-txt`: training crawlers, agents, search crawlers, crawler list update.

## Impact

- Code: `src/lib/ai-bots.json`, `src/lib/robots-txt.ts`, `scripts/update-ai-bots.mjs`, `.github/workflows/ai-bots.yaml`.
- Tests: `tests/unit/robots-txt.test.ts`, `tests/build/config.test.ts`.
