# Tasks

## 1. Code

- [x] 1.1 Add the `titleTemplate` prop with the type `false`, and use it in `fullTitle()` and `Title`
- [x] 1.2 Accept `false` in the `canonical` prop, and return `undefined` from `pageCanonical()`
- [x] 1.3 Add `pageAddress()` for the structured data and `og:locale:alternate`
- [x] 1.4 Render `og:url` only with a canonical URL

## 2. Tests

- [x] 2.1 Unit tests for `fullTitle()`, `pageCanonical()`, `pageAddress()` and `pageHreflang()`
- [x] 2.2 Type tests: `false` is accepted and `true` is not
- [x] 2.3 Build tests for the pages `/without-template` and `/without-canonical` of the `config` fixture
