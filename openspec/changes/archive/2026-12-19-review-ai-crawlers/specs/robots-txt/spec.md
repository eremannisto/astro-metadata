## REMOVED Requirements

### Requirement: Training crawlers

**Reason**: `training: false` blocked search crawlers and agents. The reviewed kinds in `ai-bots.json` replace the lists in the code.
**Migration**: None for `training: false`. Use `agents: false` to block the assistants and agents.

### Requirement: Kept crawlers and duplicates

**Reason**: The kinds `search` and `other` replace the list of kept crawlers.
**Migration**: None.

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Crawler list update

The script `pnpm bots:update` SHALL download the names from the ai.robots.txt project. It SHALL keep the kind of each name in `src/lib/ai-bots.json`. It SHALL add each new valid name with the kind of its upstream category, skip the usage signal entries and the names that are in the file without case, and list the new names for review.

#### Scenario: Update

- **WHEN** a maintainer runs `pnpm bots:update`
- **THEN** `src/lib/ai-bots.json` keeps the reviewed kinds and the command lists the new names with their kind
