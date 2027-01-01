# check-rules Specification

## Purpose

The check rules find problems in the metadata of the pages. The same rules run in the dev toolbar app and in the build, so both give the same results.

## Requirements

### Requirement: Three kinds of rules

The package SHALL have head rules (`RULES`) that check the head of one page, asset rules (`ASSET_RULES`) that check the loaded `og:image` and favicon files, and site rules (`SITE_RULES`) that compare the built pages. Only the build SHALL run the site rules. Each rule SHALL have a unique `id`, a `field` and a `level` of `error`, `warning` or `info`.

#### Scenario: Unique ids

- **WHEN** a test collects the ids of all rules
- **THEN** each id is unique

### Requirement: Head parsing

`parseHead` SHALL read the `lang` of `<html>`, the charset, all `<title>` texts, the meta tags by `name`, `property` or `http-equiv`, the count of each meta key, the link tags and the JSON-LD scripts. It SHALL read the tags only before `</head>`, except JSON-LD, which it SHALL also read in the body. For a repeated meta key, it SHALL keep the first value. It SHALL decode HTML entities.

#### Scenario: Tags after the head

- **WHEN** a meta tag is in the body
- **THEN** `parseHead` does not read it

### Requirement: Title and document rules

The head rules SHALL give an error for a page without a title, with more than one title, or with placeholder text in a title. They SHALL warn for a title longer than 60 characters, a missing charset, a missing viewport, a missing `lang` attribute and a `lang` value with a wrong format.

#### Scenario: Placeholder text

- **WHEN** the title is `undefined | My Site`
- **THEN** the rule `placeholder-title` gives an error

#### Scenario: Two titles

- **WHEN** the head has two `<title>` tags
- **THEN** the rule `title-duplicate` gives an error

### Requirement: Description and canonical rules

The head rules SHALL warn for a missing description, a description longer than 160 characters, and more than one description tag. They SHALL give information for a description shorter than 50 characters, and an error for placeholder text. They SHALL warn for a missing or a relative canonical link, and give an error for more than one canonical link.

#### Scenario: Relative canonical URL

- **WHEN** the canonical href is `/about/`
- **THEN** the rule `canonical-relative` gives a warning

### Requirement: Open Graph rules

The head rules SHALL warn for a missing `og:title`, `og:description` or `og:image`, an `og:url` that is not the canonical URL, and an `og:locale` with another language than `lang`.

#### Scenario: og:url mismatch

- **WHEN** `og:url` is `https://example.com/a/` and the canonical URL is `https://example.com/b/`
- **THEN** the rule `og-url-mismatch` gives a warning

### Requirement: Social image rules

The head rules SHALL warn for a relative or `http` image URL, an image without width and height, a size under 600 × 315 px, and a ratio outside 1.6 to 2.1 on a large card. A size under 200 px SHALL be an error. A missing alt text SHALL be information.

#### Scenario: Image too small

- **WHEN** `og:image:width` and `og:image:height` are 150
- **THEN** the rule `og-image-too-small` gives an error

#### Scenario: Square image on a small card

- **WHEN** the image is 600 × 600 px and `twitter:card` is `summary`
- **THEN** the rule `og-image-ratio` gives no warning

### Requirement: Twitter card rules

A missing `twitter:card` SHALL be a warning. A value other than `summary`, `summary_large_image`, `app` or `player` SHALL be an error.

#### Scenario: Invalid card

- **WHEN** `twitter:card` is `large`
- **THEN** the rule `twitter-card-invalid` gives an error

### Requirement: Favicon rules

The head rules SHALL warn for a page without an icon link. They SHALL give information for a page with an icon link and without an `apple-touch-icon` link.

#### Scenario: No favicon

- **WHEN** the head has no `rel="icon"` link
- **THEN** the rule `favicon-missing` gives a warning

### Requirement: Structured data rules

The head rules SHALL give an error for a JSON-LD script with invalid JSON, for missing required fields of `BreadcrumbList`, `Event`, `JobPosting`, `Product`, `Recipe` and `Review`, and for breadcrumb items without `position` or `name`. They SHALL not check `FAQPage`. They SHALL warn for a top-level item without `@context`, and for an `Article`, `NewsArticle` or `BlogPosting` without `headline`, `image`, `datePublished` or `author`.

#### Scenario: Event without a location

- **WHEN** the graph has an `Event` with `name` and `startDate` only
- **THEN** the rule `json-ld-required` gives an error that names `location`

#### Scenario: FAQ page

- **WHEN** the graph has a `FAQPage` without `mainEntity`
- **THEN** the rule `json-ld-required` gives no error

### Requirement: hreflang rules

The head rules SHALL warn for hreflang links without `x-default`, without a link to the canonical URL of the page, with a relative URL, and with one locale on more than one link.

#### Scenario: Duplicate locale

- **WHEN** two hreflang links have the locale `en`
- **THEN** the rule `hreflang-duplicate` gives a warning

### Requirement: Complete page

A page with all recommended tags SHALL get no problem from the head rules. A page with `noindex` SHALL get the `noindex` information.

#### Scenario: Complete page

- **WHEN** the rules check a page with all recommended tags
- **THEN** the result has no problems

### Requirement: noindex pages

The rules with `indexed: true` SHALL not run on a page with `noindex` in its robots meta tag. These are the search and sharing rules.

#### Scenario: noindex page without a description

- **WHEN** a page has `noindex` and no description
- **THEN** the result has no `description-missing` problem and has the `noindex` information

### Requirement: Asset rules

The asset rules SHALL give an error for an `og:image` that does not load, an SVG `og:image` and a favicon that does not load. They SHALL warn for an `og:image` that is not JPEG, PNG or WebP, a file over 600 KB, and a real size that is not the size in `og:image:width` and `og:image:height`. Files on another site SHALL not be checked.

#### Scenario: Wrong image size

- **WHEN** `og:image` is 800 × 400 px and the tags give 1200 × 630
- **THEN** the rule `og-image-size-mismatch` gives a warning

### Requirement: Site rules

The site rules SHALL warn for a title or a description that other indexed pages also have, except the versions of the page in other locales. They SHALL warn for a canonical URL that is not the URL of the page, with the slash at the end ignored. They SHALL warn for an hreflang link to a page that does not link back. A page without a known URL SHALL skip the canonical rule.

#### Scenario: Same title on two pages

- **WHEN** two indexed pages have the same title and no hreflang link between them
- **THEN** each page gets the `title-not-unique` warning

#### Scenario: Locale versions

- **WHEN** `/about/` and `/fi/about/` have the same title and link each other with hreflang
- **THEN** no `title-not-unique` warning occurs

### Requirement: Build checks

After the build, when `checks.build` is not false, the integration SHALL check each HTML file of the output folder. It SHALL skip the redirect pages of Astro (`http-equiv="refresh"`) and the pages of `checks.ignorePages`. It SHALL read the `og:image` and the favicons from the output folder, read the image size with sharp when it is available, and read each file one time. It SHALL log only errors and warnings, one block for each page, and one summary line.

#### Scenario: Site without problems

- **WHEN** the build checks a site without problems
- **THEN** the integration logs nothing

#### Scenario: Summary for more pages

- **WHEN** three pages have problems
- **THEN** the last log line starts with `3 pages have metadata problems`

#### Scenario: Base

- **WHEN** the site has `base: "/docs"` and the `og:image` is `/docs/og.jpg`
- **THEN** the build reads `og.jpg` from the root of the output folder

### Requirement: Speed of the site rules

The site rules SHALL find the locale versions of all pages one time. The time SHALL grow about in proportion to the page count, also when all pages have the same title.

#### Scenario: Many pages with one title

- **WHEN** the site rules check 4,000 pages with the same title
- **THEN** the check takes less than 2 s, and each page gets the `title-not-unique` warning

### Requirement: Rich result fields of a Product

The rule `json-ld-required` SHALL give an error for a `Product` without `offers`, `review` or `aggregateRating`, because Google needs one of them for a rich result.

#### Scenario: Product without an offer

- **WHEN** the graph has a `Product` with only `name`
- **THEN** the rule `json-ld-required` gives an error that names `offers`, `review` and `aggregateRating`

### Requirement: File paths with a percent sign

The build checks SHALL keep a file path unchanged when it has a `%` that is not an escape.

#### Scenario: Percent sign in a file name

- **WHEN** the `og:image` is `/100%.jpg` and the file exists
- **THEN** the build checks find the file and the build does not stop

### Requirement: Checks option

The integration SHALL accept `checks: boolean | { toolbar, build, ignorePages, ignoreRules, rules }`. `checks: false` SHALL turn off the dev toolbar app and the build checks. `toolbar` and `build` SHALL default to true. `ignoreRules` SHALL turn off the rules with the listed ids in the build and in the dev toolbar app. `ignorePages` SHALL turn off all checks of the matching pages.

#### Scenario: Build checks off

- **WHEN** the config has `checks: { build: false }`
- **THEN** the build logs no metadata problems

### Requirement: Page patterns

In a pattern of `checks.ignorePages`, `*` SHALL match one part of the path, `**` SHALL match any number of parts, and the slash at the end SHALL not count.

#### Scenario: Ignored page pattern

- **WHEN** `checks.ignorePages` is `["/drafts/**"]`
- **THEN** `/drafts/hello/` gets no checks

### Requirement: Build errors stop the build

With `checks.build: "error"`, the integration SHALL log the problems as before, and then throw an error when one or more pages have a problem with the level `error`. Warnings SHALL not stop the build.

#### Scenario: Page without a title

- **WHEN** the config has `checks: { build: "error" }` and one page has no title
- **THEN** the build fails with `1 page has metadata errors. The build stops because of \`checks: { build: "error" }\`.`

#### Scenario: Only warnings

- **WHEN** the config has `checks: { build: "error" }` and one page has a title of 61 characters
- **THEN** the build logs the warning and does not fail
