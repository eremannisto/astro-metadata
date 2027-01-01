## MODIFIED Requirements

### Requirement: Site value options

The integration SHALL accept the site values `siteName`, `titleTemplate`, `description`, `image`, `twitter`, `themeColor`, `feeds`, `robots`, `robotsTxt`, `manifest` and `publisher`. It SHALL give each set value to the components as a build-time constant through the Vite `define` option.

#### Scenario: Each typed option reaches the components

- **WHEN** a test sets each site value option of `integration.d.ts`
- **THEN** the runtime config of the components contains each value

### Requirement: Options of version 2

At `astro:config:setup`, the integration SHALL throw one error when the options contain `debug`, `pages`, `rules`, `schema` or `robots.ai`. The error SHALL list each old option with its new form.

#### Scenario: Old debug option

- **WHEN** the config has `debug: false`
- **THEN** the integration throws an error that contains "The `debug` option is now `checks`."

#### Scenario: Old schema option

- **WHEN** the config has `schema: false`
- **THEN** the integration throws an error that contains "The `schema` option is now `publisher`."

#### Scenario: Old robots.ai option

- **WHEN** the config has `robots: { ai: { training: false } }`
- **THEN** the integration throws an error that contains "The `robots.ai` option is now `robotsTxt`."
