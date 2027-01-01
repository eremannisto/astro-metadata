# Design

The `id` is the start URL of the first locale, not always `/`. Before, the browser used `start_url` as the identity. With a `startUrl` such as `/app/`, the identity of an installed app was `/app/`. The same value keeps that identity.

One app for all locales is the choice of the W3C spec: its internationalization section shows one app with a manifest for each language. Chrome can update the name of the installed app when the user opens the app from another locale (https://web.dev/articles/manifest-updates). This is expected for one app. The manifest localization members (`name_localized`) are only in Chrome and Edge 148 (https://developer.chrome.com/blog/manifest-localization), so the package does not use them yet.
