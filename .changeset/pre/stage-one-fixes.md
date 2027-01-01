---
"@qookie-consent/core": major
"@qookie-consent/vue": major
"@qookie-consent/nuxt": major
---

Fix the problems found by testing the packages in real Nuxt and Astro apps.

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
