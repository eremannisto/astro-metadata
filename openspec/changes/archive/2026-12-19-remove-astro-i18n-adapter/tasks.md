# Tasks

## 1. Remove the adapter

- [x] 1.1 Remove the adapter for `@mannisto/astro-i18n` and its warning from `src/integration.js`
- [x] 1.2 Keep only `alternates` in the i18n module, and read the locale and the canonical path from Astro
- [x] 1.3 Remove all mentions of `@mannisto/astro-i18n` from `src`, the tests, the fixtures and `CONTRIBUTING.md`

## 2. Props for the data of an i18n library

- [x] 2.1 Match a localized value and the manifest link by tag and by language
- [x] 2.2 Leave the link of the page itself out of `og:locale:alternate`
- [x] 2.3 Accept a read-only `hreflang` list

## 3. Tests

- [x] 3.1 Replace the `i18n` fixture with the `props` fixture, and test the data shapes of an i18n library
- [x] 3.2 Add a 404 page and a page in one locale to the `native` fixture, and compare the built output of `native`, `basic` and `config` with the output before the change
- [x] 3.3 Add unit tests for the plugin selection, the locale match and the Open Graph alternates
- [x] 3.4 Add type tests for the props
