# @qookie-consent/nuxt

## 1.0.0

### Major Changes

- cd16e1f: Fix the problems found by testing the packages in real Nuxt and Astro apps.
  
  **You need to act on these**
  
  - **vue:** styles are now a real file. Add `import '@qookie-consent/vue/style.css'`. The Nuxt module adds it for you. Styles used to be injected by JavaScript, which a nonce-based Content-Security-Policy blocked and Astro's ClientRouter dropped.
  - **nuxt:** `categories` now replaces the default categories instead of being added to them. Visitors of a site that sets it will be asked again.
  - **nuxt:** Poppins is no longer loaded from Google Fonts. The banner uses the site's own font. Set `loadPoppins: true` to get it back.
  - **core, vue, nuxt:** an old `cookieConsent` key is no longer read and deleted. Set `legacyStorageKey` to carry a decision over from a key of your own. It has no consent record, so `record` can be `null` after a decision.
  - **vue:** the preferences modal is a native `<dialog>`, so `.qookie-overlay` is gone. To restyle the backdrop, use `dialog.qookie-modal.qookie-modal::backdrop`.
  - **vue, nuxt:** if you render `<QookieModal>` yourself next to the banner, remove it. The banner now always renders it, so two dialogs would open.
  
  **Fixed**
  
  - Preferences can be reopened after a decision, so visitors can change or withdraw consent.
  - `useCookieConsent()` works in Nuxt plugins, route middleware and event handlers.
  - Any component that uses `useCookieConsent()` loads the saved choice, not only the banner, and without hydration mismatches.
  - Broken stored data asks the visitor again instead of crashing the page. Blocked or full storage no longer hides the banner or throws.
  - `saveConsent()` changes only the categories it is given and always keeps required ones on.
  - The banner follows in-app navigation, trailing slashes and `app.baseURL` when it checks for the privacy policy page.
  - Banner buttons and long labels fit on small screens.
  - The dialog holds focus, closes on Escape and returns focus. Its toggles are switches named in the site's language.
  - The audit request is sent even if the page reloads straight after a choice.
  - The README setup steps and script-gating examples work as written.
- ac1f10a: Correct package details, tested on Nuxt 3.13 and Nuxt 4.
  
  - Needs Nuxt 3.13 or later. Older versions of Nuxt 3 were allowed but never tested.
  - `@nuxt/kit` is now a dependency. The module used it without saying so, which can fail with package managers that keep undeclared packages out of reach.
  - Nuxt now knows the module by its npm name, `@qookie-consent/nuxt`, instead of `qookie-nuxt`. That only matters if you look it up, as with `hasNuxtModule()`.
  - The MIT licence is in `package.json`, where npm and licence checkers look for it.
- ac1f10a: New layouts, matching buttons, consent that expires, and a hook for withdrawals.
  
  **You will see these change**
  
  - The banner is now a card on the right side instead of a bar along the bottom, and has no shadow. Set `layout` to `left`, `center` or `bottom` to move it. `bottom` is the old place, which Nigeria's GAID 2025, Article 7(l), speaks against.
  - A small "Cookie settings" button shows whenever the banner does not, so visitors can withdraw. Set `settingsButton: false` if you have your own.
  - Consent now expires after 180 days, so visitors who chose longer ago are asked again. Change it with `expiresAfterDays`, or set `false`.
  - Reject all looks the same as Accept all, and the same as Save preferences in the dialog. The order is now Reject, Accept, Manage. If you style them yourself, `.qookie-banner__btn--ghost` is now only Manage, and the dialog's buttons no longer have `--ghost` and `--solid`.
  - The default text names the organisation, the purposes and how to withdraw. Set `organization`. Your own `labels.banner.message` or `#message` slot still replaces it.
  
  **Added**
  
  - `policyVersion`: change it to ask every visitor again.
  - `onWithdraw(callback)`: called with the categories a visitor has just switched off, to delete cookies and stop scripts.
  - `labels.banner.title`, `labels.settings` and `--qookie-toggle-off`.
  - A failed audit request is logged in development.
  
  **Fixed**
  
  - Switched-off toggles are dark enough to see.
  - The banner doesn't slide for visitors who ask for less motion.
  - The documentation no longer calls the banner compliant or the record in the visitor's browser proof, and names Nigeria's current rules instead of the NDPR.

### Patch Changes

- Updated dependencies [cd16e1f]
- Updated dependencies [ac1f10a]
  - @qookie-consent/core@1.0.0
  - @qookie-consent/vue@1.0.0

## 1.0.0-rc.0

### Major Changes

- cd16e1f: Fix the problems found by testing the packages in real Nuxt and Astro apps.
  
  **You need to act on these**
  
  - **vue:** styles are now a real file. Add `import '@qookie-consent/vue/style.css'`. The Nuxt module adds it for you. Styles used to be injected by JavaScript, which a nonce-based Content-Security-Policy blocked and Astro's ClientRouter dropped.
  - **nuxt:** `categories` now replaces the default categories instead of being added to them. Visitors of a site that sets it will be asked again.
  - **nuxt:** Poppins is no longer loaded from Google Fonts. The banner uses the site's own font. Set `loadPoppins: true` to get it back.
  - **core, vue, nuxt:** an old `cookieConsent` key is no longer read and deleted. Set `legacyStorageKey` to carry a decision over from a key of your own. It has no consent record, so `record` can be `null` after a decision.
  - **vue:** the preferences modal is a native `<dialog>`, so `.qookie-overlay` is gone. To restyle the backdrop, use `dialog.qookie-modal.qookie-modal::backdrop`.
  - **vue, nuxt:** if you render `<QookieModal>` yourself next to the banner, remove it. The banner now always renders it, so two dialogs would open.
  
  **Fixed**
  
  - Preferences can be reopened after a decision, so visitors can change or withdraw consent.
  - `useCookieConsent()` works in Nuxt plugins, route middleware and event handlers.
  - Any component that uses `useCookieConsent()` loads the saved choice, not only the banner, and without hydration mismatches.
  - Broken stored data asks the visitor again instead of crashing the page. Blocked or full storage no longer hides the banner or throws.
  - `saveConsent()` changes only the categories it is given and always keeps required ones on.
  - The banner follows in-app navigation, trailing slashes and `app.baseURL` when it checks for the privacy policy page.
  - Banner buttons and long labels fit on small screens.
  - The dialog holds focus, closes on Escape and returns focus. Its toggles are switches named in the site's language.
  - The audit request is sent even if the page reloads straight after a choice.
  - The README setup steps and script-gating examples work as written.
- ac1f10a: Correct package details, tested on Nuxt 3.13 and Nuxt 4.
  
  - Needs Nuxt 3.13 or later. Older versions of Nuxt 3 were allowed but never tested.
  - `@nuxt/kit` is now a dependency. The module used it without saying so, which can fail with package managers that keep undeclared packages out of reach.
  - Nuxt now knows the module by its npm name, `@qookie-consent/nuxt`, instead of `qookie-nuxt`. That only matters if you look it up, as with `hasNuxtModule()`.
  - The MIT licence is in `package.json`, where npm and licence checkers look for it.
- ac1f10a: New layouts, matching buttons, consent that expires, and a hook for withdrawals.
  
  **You will see these change**
  
  - The banner is now a card on the right side instead of a bar along the bottom, and has no shadow. Set `layout` to `left`, `center` or `bottom` to move it. `bottom` is the old place, which Nigeria's GAID 2025, Article 7(l), speaks against.
  - A small "Cookie settings" button shows whenever the banner does not, so visitors can withdraw. Set `settingsButton: false` if you have your own.
  - Consent now expires after 180 days, so visitors who chose longer ago are asked again. Change it with `expiresAfterDays`, or set `false`.
  - Reject all looks the same as Accept all, and the same as Save preferences in the dialog. The order is now Reject, Accept, Manage. If you style them yourself, `.qookie-banner__btn--ghost` is now only Manage, and the dialog's buttons no longer have `--ghost` and `--solid`.
  - The default text names the organisation, the purposes and how to withdraw. Set `organization`. Your own `labels.banner.message` or `#message` slot still replaces it.
  
  **Added**
  
  - `policyVersion`: change it to ask every visitor again.
  - `onWithdraw(callback)`: called with the categories a visitor has just switched off, to delete cookies and stop scripts.
  - `labels.banner.title`, `labels.settings` and `--qookie-toggle-off`.
  - A failed audit request is logged in development.
  
  **Fixed**
  
  - Switched-off toggles are dark enough to see.
  - The banner doesn't slide for visitors who ask for less motion.
  - The documentation no longer calls the banner compliant or the record in the visitor's browser proof, and names Nigeria's current rules instead of the NDPR.

### Patch Changes

- Updated dependencies [cd16e1f]
- Updated dependencies [ac1f10a]
  - @qookie-consent/core@1.0.0-rc.0
  - @qookie-consent/vue@1.0.0-rc.0

## 0.2.1

14 July 2026. The first release under this name; it was `qookie-nuxt` before.

- The module is now a thin layer over `@qookie-consent/vue` and `@qookie-consent/core`, which also work outside Nuxt.
- `CategoryConfig`, `DeclaredCookie`, `ConsentPreferences`, `ConsentRecord` and `QookieLabels` can be imported from the package, as the README said.

## Earlier versions, as `qookie-nuxt`

- **0.2.1**, 6 May 2026: installs on Nuxt 4 as well as Nuxt 3.
- **0.2.0**, 6 May 2026: a `labels` option for every piece of text, a `#message` slot on `<QookieBanner>`, and the installed version in each consent record.
- **0.1.1**, 1 May 2026: README changes.
- **0.1.0**, 1 May 2026: first release.
