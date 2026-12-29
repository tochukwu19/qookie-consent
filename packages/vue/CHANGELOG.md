# @qookie-consent/vue

## 0.1.1

14 July 2026. If you are on 0.1.0, upgrade: it didn't work once installed in a real Astro or Vite app.

- The package is one file, so the banner and `createQookie()` share one store. In 0.1.0 they could end up with two, and the banner failed with "No consent store found".

## 0.1.0

14 July 2026. First release: `<QookieBanner>`, `<QookieModal>`, `createQookie()` and `useCookieConsent()` for Astro, Vite + Vue and any Vue 3 app.
