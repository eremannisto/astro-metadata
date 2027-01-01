# Design

## Names

- `checks` is the name of the feature in the docs ("Checks"), so the option has the same name.
- `toolbar` replaces `client`: the docs call it the dev toolbar app, not the client.
- `build: true | false | "error"`. `true` logs the problems, as before. `"error"` is the only new value. A separate `failOn` option is not necessary.
- `ignorePages` and `ignoreRules` replace the two `ignore` keys, so each name tells what it turns off.
- `rules` replaces `rules.custom`: in `checks`, the only rules that you give are your own rules.

## Old options

The integration does not accept the old options silently. A silent change would turn the checks back on for a site with `debug: false`. The error lists each old option with its new form, so one start gives all changes.

## Internal names

`checks.js` uses the same names (`ignoreRules`, `rules`), so the integration gives the option object to the check functions without a copy.
