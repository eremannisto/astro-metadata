# Spec Delta

## MODIFIED Requirements

### Requirement: Rule run

A custom rule SHALL get the parsed head of the page. When `check` returns true, the rule SHALL give its `message`, or the result of `message(head)`. When `check` returns a promise, the rule SHALL give the problem `The custom rule \`<id>\` returned a promise.` with the reason. The `field` SHALL default to `custom`. With `indexed: true`, the rule SHALL not run on a noindex page. `rules.ignore` SHALL turn off a custom rule by its id.

#### Scenario: Message from the head

- **WHEN** a custom rule has `message: (head) => "Title: " + head.titles[0]`
- **THEN** the problem message contains the title of the page

#### Scenario: Async check

- **WHEN** a custom rule has an `async check()` function
- **THEN** the result has the problem `The custom rule \`<id>\` returned a promise. The \`check\` function must return true or false.`
