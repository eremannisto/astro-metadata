# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Structured data rules

The head rules SHALL give an error for a JSON-LD script with invalid JSON, for missing required fields of `BreadcrumbList`, `Event`, `JobPosting`, `Product`, `Recipe` and `Review`, and for breadcrumb items without `position` or `name`. They SHALL not check `FAQPage`. They SHALL warn for a top-level item without `@context`, and for an `Article`, `NewsArticle` or `BlogPosting` without `headline`, `image`, `datePublished` or `author`.

#### Scenario: Event without a location

- **WHEN** the graph has an `Event` with `name` and `startDate` only
- **THEN** the rule `json-ld-required` gives an error that names `location`

#### Scenario: FAQ page

- **WHEN** the graph has a `FAQPage` without `mainEntity`
- **THEN** the rule `json-ld-required` gives no error
