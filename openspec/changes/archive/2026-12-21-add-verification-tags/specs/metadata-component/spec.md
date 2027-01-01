# Spec Delta

## ADDED Requirements

### Requirement: Verification tags

The component SHALL render one `<meta name content>` tag for each code of the `verification` option: `google-site-verification` for `google`, `msvalidate.01` for `bing`, `yandex-verification` for `yandex`, and the given name for each key of `other`. Each page SHALL get the tags.

#### Scenario: Codes of more than one owner

- **WHEN** the config has `verification: { google: ["one", "two"], bing: "three", other: { "p:domain_verify": "four" } }`
- **THEN** each page has two `google-site-verification` tags, one `msvalidate.01` tag and one `p:domain_verify` tag, in this order

## MODIFIED Requirements

### Requirement: Tag order and base tags

The `<Metadata>` component SHALL render `<meta charset="UTF-8">` first and the `viewport` meta tag second. Then it SHALL render the title, description, canonical, robots, verification, theme color, Open Graph, Twitter (X), favicon, manifest, feed, hreflang and structured data tags, in this order.

#### Scenario: Charset in the first 1024 bytes

- **WHEN** a page renders `<Metadata title="Minimal" />` at the start of the `<head>`
- **THEN** the charset tag comes before the `<title>` tag
- **AND** the charset tag starts in the first 1024 bytes of the HTML
- **AND** the viewport content is `width=device-width, initial-scale=1`
