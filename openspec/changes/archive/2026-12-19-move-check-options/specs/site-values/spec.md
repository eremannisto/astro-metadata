## ADDED Requirements

### Requirement: Options of version 2

At `astro:config:setup`, the integration SHALL throw one error when the options contain `debug`, `pages` or `rules`. The error SHALL list each old option with its new form in `checks`.

#### Scenario: Old debug option

- **WHEN** the config has `debug: false`
- **THEN** the integration throws an error that contains "The `debug` option is now `checks`."
