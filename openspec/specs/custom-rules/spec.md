# custom-rules Specification

## Purpose

The `checks.rules` option adds check rules of your own. They run after the rules of the package, in the build and in the dev toolbar app.

## Requirements

### Requirement: Rule validation at start-up

At `astro:config:setup`, the integration SHALL throw for a custom rule without a string `id`, with the id of another rule, without a `level` of `error`, `warning` or `info`, without a string or function `message`, or without a `check` function.

#### Scenario: Duplicate id

- **WHEN** a custom rule has the id `title-missing`
- **THEN** the integration throws an error that the rule has the id of another rule

### Requirement: Rule run

A custom rule SHALL get the parsed head of the page. When `check` returns true, the rule SHALL give its `message`, or the result of `message(head)`. When `check` returns a promise, the rule SHALL give the problem `The custom rule \`<id>\` returned a promise.` with the reason. The `field` SHALL default to `custom`. With `indexed: true`, the rule SHALL not run on a noindex page. `checks.ignoreRules` SHALL turn off a custom rule by its id.

#### Scenario: Message from the head

- **WHEN** a custom rule has `message: (head) => "Title: " + head.titles[0]`
- **THEN** the problem message contains the title of the page

#### Scenario: Async check

- **WHEN** a custom rule has an `async check()` function
- **THEN** the result has the problem `The custom rule \`<id>\` returned a promise. The \`check\` function must return true or false.`

### Requirement: Error in a rule

When `check` or `message` throws, the result SHALL contain a problem with the text `The custom rule \`<id>\` failed:` and the error message. The other rules SHALL still run.

#### Scenario: Throwing rule

- **WHEN** a custom rule throws `Error("broken")`
- **THEN** the result has the problem `The custom rule \`<id>\` failed: broken`

### Requirement: Rules in dev

The dev toolbar app SHALL get the results of the custom rules from the dev server, because the rules are functions in the Astro config.

#### Scenario: Custom rule in the toolbar

- **WHEN** a page matches the custom rule `own-title` of the config fixture
- **THEN** the dev toolbar app shows the warning `The page has its own title.`
