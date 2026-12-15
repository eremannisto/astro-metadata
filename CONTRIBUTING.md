# Contributing

Report bugs and ideas in the [GitHub issues](https://github.com/eremannisto/astro-metadata/issues).

## Setup

```bash
git clone https://github.com/eremannisto/astro-metadata.git
cd astro-metadata
pnpm install                          # Install the dependencies
pnpm exec playwright install chromium # Install the browser for the e2e tests
```

## Development

```bash
pnpm format # Format the code
pnpm lint   # Check the format, the lint rules and the types
pnpm check  # Fix the format and the lint problems that have a safe fix
```

The package has no build step. It ships the files in `src`.

## Tests

```bash
pnpm test:unit     # Run the unit tests
pnpm test:types    # Run the type tests
pnpm test:coverage # Run the unit tests with a coverage report
pnpm test:build    # Build the fixtures, start the dev servers and check the pages and files
pnpm test:e2e      # Open the dev toolbar app in a headless browser
pnpm test:package  # Pack the package, install it in a copy of a fixture and build the copy
pnpm test          # Run all the tests
```

Each script runs alone. The coverage report must stay above the thresholds in `vitest.config.ts`.

| Folder | Tool | Content |
|---|---|---|
| `tests/unit/` | Vitest | The functions in `src/lib`, and the hooks of the integration with a temporary `dist` folder |
| `tests/types/` | Vitest | The types of `src/integration.d.ts` |
| `tests/build/` | Vitest | The built pages and files of the fixtures, the client code for old browsers, and HTTP checks on the dev servers |
| `tests/e2e/` | Playwright | The dev toolbar app in a browser |
| `tests/package/` | Vitest | The packed package in a new project |
| `tests/fixtures/` | | The Astro sites that the build tests and the e2e tests use |
| `tests/lib/` | | The shared helpers: free ports, the fixture builds and the dev servers |

The fixtures:

| Fixture | Content |
|---|---|
| `basic` | The components without the integration |
| `config` | The site values, an SVG favicon, the manifest, `robots.txt` and custom rules |
| `favicon` | A PNG favicon with custom files, a `base` and `trailingSlash: "never"` |
| `i18n` | The locales of `@mannisto/astro-i18n` |
| `native` | The `i18n` option of Astro |

The global setup of the build tests builds all fixtures at the same time. It skips a fixture when its `dist` is newer than `src`, the fixture and `pnpm-lock.yaml`. To build again, delete the `dist` folder of the fixture. Then the setup starts one dev server for each fixture. The `dev-*.test.ts` files send requests to these servers. `dev-head.test.ts` compares the head of each page in dev with the built head.

Each server gets a free port when the tests start, so a server on port 4321 does not change the results.

The build tests bundle the dev toolbar app and check it with `es-check`. The app must run in Chrome 107, Edge 107, Firefox 104 and Safari 16. Use `[...list].sort()` in place of `toSorted()`.

CI runs the jobs at the same time: lint, unit and types, build, e2e and package. The build, e2e and package jobs run on the newest Astro 7 and on Astro 6.4.6, the lowest version that the package supports.

## Project structure

```
astro-metadata/
  src/
    assets/icons/     # The icons of the dev toolbar app
    components/       # The Metadata component (@mannisto/astro-metadata/components)
    lib/              # The Site, Favicon, Manifest, RobotsTxt and Schema namespaces, and the checks
    routes/           # The injected favicon, manifest and robots.txt endpoints
    toolbar/          # The dev toolbar app
    integration.js    # The integration (plain JavaScript, the default export)
    integration.d.ts  # The types of the integration
    runtime.ts        # The namespaces (@mannisto/astro-metadata/runtime)
  scripts/            # The update script of the AI crawler list
  tests/
```

## AI crawler list

`src/lib/ai-bots.json` has the AI crawler names of [ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt). A GitHub Action updates the list each month and opens a pull request. To update the list yourself, run:

```bash
pnpm bots:update
```

`src/lib/robots-txt.ts` has three short lists: the AI search crawlers, the training crawlers of the large companies, and the crawlers that `robots.txt` never blocks. Update them from the documentation of each company.

## Pull requests

1. Create a feature branch from `main`.
2. Make your changes.
3. Run `pnpm lint` and `pnpm test`.
4. Send a pull request with a clear description.

## Code style

- Use TypeScript for the source files. The integration loads some files in Node, which does not strip types in `node_modules`. These files are plain JavaScript with JSDoc, and a `.d.ts` file next to them. Change the `.d.ts` file when you change the JavaScript file.
- Add a check rule to `src/lib/rules.js`: `RULES` for the head of a page, `ASSET_RULES` for its files, and `SITE_RULES` for the rules that need the built pages. Add a case for the new rule to `tests/unit/rules.test.ts`. A test fails when a rule has no case.
- Follow the patterns of the code.
- Write tests for new features.
- Put new functions into the namespace of their feature.

## Publishing

```bash
# Switch to main and make sure that it is up to date
git checkout main
git pull origin main

# Change the version number, then create and push a version tag
git tag vX.Y.Z
git push origin vX.Y.Z

# Publish to npm
pnpm publish --access public
```

The `prepublishOnly` script runs `pnpm lint` and `pnpm test` before it publishes.
