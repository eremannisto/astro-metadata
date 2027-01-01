# Design

## Context

`duplicates()` in `src/lib/rules.js` grouped the pages by value with an array copy for each page, and compared each page with each other page of the group through `isLocaleVersion()`, which read the hreflang links of both pages. With one title on all pages, the time grew faster than the square of the page count.

## Goals / Non-Goals

**Goals:**

- The same problems and messages as before, in a short time.
- No change of the rule ids.

**Non-Goals:**

- One summary line for many pages with the same value (decision F8 of the review).

## Decisions

- `localeVersions()` makes one map from each page to the pages that link to it or that it links to with hreflang. This is the same relation as `isLocaleVersion()`.
- For each page of a group, the first other page that is not a locale version gives the path in the message. The count is the group size minus the page and its locale versions in the group.
- `decodePath()` returns the raw path when `decodeURIComponent()` throws.
- A promise from a custom rule gets a `catch`, so a rejected promise does not stop the process.

## Risks / Trade-offs

- A `Product` with only `name` now gets an error. The message names the three fields, and `rules.ignore` turns the rule off.
