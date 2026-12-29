---
"@qookie-consent/core": major
"@qookie-consent/vue": major
"@qookie-consent/nuxt": major
---

New layouts, matching buttons, consent that expires, and a hook for withdrawals.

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
