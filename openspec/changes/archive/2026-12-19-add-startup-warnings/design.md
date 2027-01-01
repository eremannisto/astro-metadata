# Design

## Context

The integration already warns at start-up about the favicon source and `robots.txt`. The new warnings use the same logger.

## Goals / Non-Goals

**Goals:**

- One clear warning for each mistake, before the build.

**Non-Goals:**

- An error that stops the build. A site without `site` can still be correct, for example a local preview.

## Decisions

- `warnAboutOptions()` runs first in `astro:config:setup`, so the warnings come before the other messages.
- A localized template gets one warning for each locale without `%s`, with the locale in the text.

## Risks / Trade-offs

- A site that has no `site` on purpose gets the warning on each start. The warning is one line.
