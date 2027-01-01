# Tasks

## 1. Fixes

- [x] 1.1 Detect the error pages, and remove the canonical link, `og:url` and the hreflang links on them
- [x] 1.2 Add `noindex` to error pages unless the page sets `index`
- [x] 1.3 Use the site name for `WebSite.name`
- [x] 1.4 Use the slash rule on the path part of a path with a query or a hash

## 2. Tests

- [x] 2.1 Unit tests for the error pages, the `WebSite` name and the query
- [x] 2.2 Build and dev tests for the 404 page of the `native` fixture
