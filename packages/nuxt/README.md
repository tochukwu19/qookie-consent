# @qookie-consent/nuxt

Cookie consent for Nuxt 4 and Nuxt 3.13 or later, built with the GDPR and Nigeria's rules in mind ([what the defaults follow](https://github.com/tochukwu19/qookie-consent#what-the-defaults-follow)). Drop-in banner and preferences dialog, fully themeable, with no third-party code added to your pages.

![A shop's home page with the consent banner on the right. Reject all and Accept all look the same, with Manage below them.](https://raw.githubusercontent.com/tochukwu19/qookie-consent/main/docs/images/banner.png)

> Not on Nuxt? The same banner, modal and store work in Astro, Vite + Vue and any Vue 3 app via [`@qookie-consent/vue`](https://github.com/tochukwu19/qookie-consent/tree/main/packages/vue).

- SSR-safe — the store is provided during SSR; consent hydrates from localStorage after mount, so there's no hydration mismatch
- Asks fairly — Reject and Accept look the same, and the default text says who is responsible, what the cookies are for and how to withdraw
- Four layouts, and a settings button so that visitors can change their mind
- A consent record for each choice, kept in the visitor's browser and optionally sent to your server
- Cookie scanner — detects cookies on your site that aren't in your declared list
- Asks again when consent expires, when your categories change, or when you change your policy version
- Headless-ready — use the composable directly if you want your own UI

![The preferences dialog: Necessary is locked on, Analytics, Functional and Marketing are switched off, above Reject all and Save preferences.](https://raw.githubusercontent.com/tochukwu19/qookie-consent/main/docs/images/preferences.png)

---

## How it works — read this first

Installing and configuring this module gives you:

- A **consent banner** that appears on first visit
- A **preferences modal** where users manage their choices per category
- A **composable** (`useCookieConsent`) that exposes the current consent state

**What the module does not do automatically:**

- It does not block or gate any scripts, cookies, or network requests on its own
- It does not load or prevent third-party tools from running

- It does not make your site compliant. That also depends on what you load, when, and what your policy says

**Gating is your responsibility.** The module surfaces consent state — you decide what to do with it. See [Gate a script](#gate-a-script) for a working example.

This is intentional. Cookie consent tools that intercept scripts automatically tend to break SSR, create race conditions, and are fragile. Explicit gating in your own code is more reliable and easier to debug.

---

## Installation

```bash
npm install @qookie-consent/nuxt
# or
pnpm add @qookie-consent/nuxt
```

Register the module in `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ['@qookie-consent/nuxt'],
})
```

Add `<QookieBanner />` to your root component, next to what is already there:

```vue
<!-- app/app.vue on Nuxt 4, app.vue on Nuxt 3 -->
<template>
  <div>
    <NuxtPage />
    <QookieBanner />
  </div>
</template>
```

It can go in a layout instead, but a layout only renders if `app.vue` contains `<NuxtLayout>`.

Then name the organisation responsible for the cookies, which the banner's text needs:

```ts
export default defineNuxtConfig({
  modules: ['@qookie-consent/nuxt'],
  qookie: { organization: 'Acme Ltd' },
})
```

The banner will appear on first visit. That's the minimum setup.

---

## Realistic end-to-end example

This is what a real integration looks like: install, configure categories, style it, and gate a third-party script.

**1. Configure your categories in `nuxt.config.ts`**

```ts
export default defineNuxtConfig({
  modules: ['@qookie-consent/nuxt'],

  qookie: {
    organization: 'Acme Ltd',
    privacyPolicyPath: '/privacy-policy',
    categories: [
      {
        key: 'necessary',
        label: 'Necessary',
        description: 'Essential cookies required for the site to function.',
        required: true,
      },
      {
        key: 'analytics',
        label: 'Analytics',
        description: 'Help us understand how visitors use the site.',
      },
      {
        key: 'marketing',
        label: 'Marketing',
        description: 'Used to deliver relevant advertisements.',
      },
    ],
  },
})
```

**2. Add the banner to `app.vue`**

```vue
<!-- app/app.vue on Nuxt 4, app.vue on Nuxt 3 -->
<template>
  <div>
    <NuxtPage />
    <QookieBanner />
  </div>
</template>
```

**3. Style it to match your brand**

Add these CSS variables to your global stylesheet. Only set the ones you want to change — all have defaults.

```css
/* app/assets/main.css (assets/main.css on Nuxt 3) */
:root {
  --qookie-accent: #your-brand-color;
  --qookie-bg: #ffffff;
  --qookie-radius: 8px;
}
```

Make sure this file is loaded globally. In `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  css: ['~/assets/main.css'],
  // ...
})
```

**4. Gate a third-party script behind consent**

```ts
// app/plugins/analytics.client.ts
export default defineNuxtPlugin(() => {
  const { isEnabled, onWithdraw } = useCookieConsent()
  let loaded = false

  watch(() => isEnabled('analytics'), (enabled) => {
    if (!enabled || loaded) return
    loaded = true
    const script = document.createElement('script')
    script.src = 'https://example.com/analytics.js'
    document.head.append(script)
  }, { immediate: true })

  onWithdraw((categories) => {
    if (!categories.includes('analytics')) return
    // Delete what the script stored, with the path and domain it used.
    document.cookie = '_analytics=; path=/; max-age=0'
    // A script that has run can't be unloaded, so start again without it.
    window.location.reload()
  })
})
```

This loads the script for returning visitors who already agreed, for new visitors when they accept, and for anyone who changes their mind later. Withdrawing consent deletes its cookie and reloads the page without it.

---

## Configuration

All options go under the `qookie` key in `nuxt.config.ts`. Everything has defaults so you only set what you need.

### Options reference

| Option | Type | Default | Description |
|---|---|---|---|
| `organization` | `string` | – | Who is responsible for the cookies. Named in the default text; set it |
| `layout` | `'right' \| 'left' \| 'center' \| 'bottom'` | `'right'` | Where the banner sits — see [Layouts](#layouts) |
| `settingsButton` | `boolean` | `true` | Show a small button that reopens preferences whenever the banner is not showing |
| `expiresAfterDays` | `number \| false` | `180` | Ask again after this many days — see [When visitors are asked again](#when-visitors-are-asked-again) |
| `policyVersion` | `string` | – | Change it when your cookie policy changes, to ask everyone again |
| `storageKey` | `string` | `'qookie:consent'` | localStorage key where consent is stored |
| `legacyStorageKey` | `string` | `undefined` | An older key of your own to carry a decision over from — see [Migrating](#migrating-from-a-previous-version) |
| `privacyPolicyPath` | `string` | `'/privacy-policy'` | Banner is hidden on this route |
| `categories` | `CategoryConfig[]` | 4 defaults (see below) | Cookie categories shown in the modal |
| `declaredCookies` | `DeclaredCookie[]` | `[]` | Known cookies on your site — enables the scanner |
| `auditEndpoint` | `string` | `undefined` | POST endpoint that receives the consent record after every decision |
| `labels` | `QookieLabels` | `{}` | Override any UI string — see [Language / i18n](#language--i18n) |
| `fontFamily` | `string` | your site's own font | CSS font-family applied via `--qookie-font` |
| `loadPoppins` | `boolean` | `false` | Load Poppins from Google Fonts and use it |

### Layouts

| `layout` | Where | Notes |
|---|---|---|
| `right` (default), `left` | A card half way down that side; across the middle on phones | The page stays usable |
| `center` | A dialog in the middle | Blocks the page until the visitor answers. Escape closes it without recording an answer, and the next page load asks again |
| `bottom` | A bar along the bottom | Nigeria's GAID 2025, Article 7(l), treats a notice at the bottom that may be ignored as a lack of transparency |

<img src="https://raw.githubusercontent.com/tochukwu19/qookie-consent/main/docs/images/phone.png" width="260" alt="On a phone, the banner sits across the middle of the screen.">

The settings button takes its name from `labels.settings`, then `labels.modal.title`, then "Cookie settings", and the default text tells visitors to look for that name. If you turn the button off, give them [your own control](#open-the-preferences-modal-from-anywhere) with the same name, on every page: withdrawing must be as easy as agreeing.

### Default categories

When `categories` is not set, these four are used. When it is set, your list replaces them.

| Key | Label | Required |
|---|---|---|
| `necessary` | Necessary | ✅ yes |
| `analytics` | Analytics | no |
| `functional` | Functional | no |
| `marketing` | Marketing | no |

---

## Theming

The UI is driven entirely by CSS custom properties. Set them in your global stylesheet — there is no theme config object or prop system.

```css
/* app/assets/main.css (assets/main.css on Nuxt 3) */
:root {
  --qookie-font: 'Inter', sans-serif;   /* font family */
  --qookie-accent: #0f766e;             /* buttons, toggles, links */
  --qookie-accent-fg: #ffffff;          /* text on accent-coloured buttons */
  --qookie-bg: #ffffff;                 /* banner and modal background */
  --qookie-text: #111827;               /* primary text */
  --qookie-muted: #6b7280;              /* descriptions and secondary text */
  --qookie-border: #e5e7eb;             /* dividers and button borders */
  --qookie-toggle-off: #6b7280;         /* switched-off toggles; keep 3:1 contrast with --qookie-bg */
  --qookie-radius: 6px;                 /* border radius for buttons and modal */
}
```

If you don't have a global CSS file yet, create that one and register it:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ['~/assets/main.css'],
})
```

### Using a different font

The banner uses your site's own font and loads nothing. To use a different one, name it:

```ts
qookie: {
  fontFamily: "'Inter', sans-serif",
}
```

Then load the font yourself, ideally from your own server.

`loadPoppins: true` loads Poppins from Google Fonts. That sends every visitor's IP address to Google before they have made a choice, so check that your site may do that.

---

## Language / i18n

All UI strings have English defaults and can be overridden via the `labels` option in `nuxt.config.ts`. None of the keys are required — only set the ones you want to change.

```ts
qookie: {
  labels: {
    banner: {
      title: 'Vos cookies',
      message: 'Acme SARL utilise des cookies pour faire fonctionner ce site et, si vous l’acceptez, pour mesurer l’audience et la publicité. Vous pouvez changer ou retirer votre choix à tout moment sous « Paramètres des cookies ».',
      learnMore: 'En savoir plus',
      acceptAll: 'Tout accepter',
      rejectAll: 'Tout refuser',
      manage: 'Gérer',
    },
    modal: {
      title: 'Préférences de cookies',
      close: 'Fermer',
      savePreferences: 'Sauvegarder',
      rejectAll: 'Tout refuser',
    },
    settings: 'Paramètres des cookies', // the button that reopens preferences
  },
}
```

`message` replaces the whole default text, so say who is responsible, what the cookies are for and how to withdraw.

### Custom banner HTML (`#message` slot)

For full control over banner message markup — rich text, inline links, or a custom privacy notice — use the `#message` slot on `<QookieBanner />`. When the slot is provided, the `labels.banner.message` and `labels.banner.learnMore` options are ignored.

```vue
<QookieBanner>
  <template #message>
    Acme Ltd uses cookies to run this site and, if you agree, to measure traffic.
    Change or withdraw your choice at any time under “Cookie settings”.
    Read our <a href="/privacy-policy">privacy policy</a> and
    <a href="/cookie-policy">cookie policy</a>.
  </template>
</QookieBanner>
```

---

## Composable API

`useCookieConsent()` is auto-imported and works in components, plugins, route middleware and event handlers. This is how you read consent state and trigger actions from your own code.

The server never knows the visitor's choice, so optional categories read as off there and on the first page load until hydration has finished. Watch the value if you act on it outside a template.

```ts
const {
  // State — all are Ref<T>, use .value outside templates
  decided,      // Ref<boolean> — true once the user has made any choice
  preferences,  // Ref<{ [categoryKey]: boolean }>
  record,       // Ref<ConsentRecord | null> — when and to what the visitor agreed
  showBanner,   // Ref<boolean>
  showModal,    // Ref<boolean>
  categories,   // CategoryConfig[] from your nuxt.config (not a Ref)

  // Actions
  acceptAll,          // () => void — accept every category
  rejectAll,          // () => void — reject all optional categories
  saveConsent,        // (prefs) => void — change only the categories you pass
  openModal,          // () => void
  closeModal,         // () => void
  isEnabled,          // (key: string) => boolean — check a single category
  onWithdraw,         // (callback) => stop — called with the categories just switched off
} = useCookieConsent()
```

### Check if a category is enabled

```ts
const { isEnabled } = useCookieConsent()

isEnabled('analytics')  // true or false
```

### Gate a UI element

```vue
<template>
  <div v-if="isEnabled('analytics')">
    <!-- only rendered if the user consented to analytics -->
  </div>
</template>

<script setup lang="ts">
const { isEnabled } = useCookieConsent()
</script>
```

### Gate a script

Watch `isEnabled()` in a client plugin, as in [step 4 above](#realistic-end-to-end-example). A plain `if` runs once, before the visitor has answered, and watching `decided` misses anyone who changes their mind.

With [Nuxt Scripts](https://scripts.nuxt.com/docs/api/use-script-trigger-consent), pass the choice as a trigger:

```ts
const { isEnabled } = useCookieConsent()

useScript('https://example.com/analytics.js', {
  trigger: useScriptTriggerConsent({ consent: computed(() => isEnabled('analytics')) }),
})
```

This loads the script on consent. It doesn't undo one that has already run, so clean up and reload in `onWithdraw`, as in step 4.

### Clean up when consent is withdrawn

`onWithdraw(callback)` gets the keys of the categories a visitor has just switched off, after the new choice is saved. That includes what an expired choice had allowed, because those cookies may still be there. Qookie deletes no cookies itself: it can't know the path and domain they were set with.

It returns a function that unsubscribes. In a plugin you don't need it; in a component, call it in `onUnmounted`.

### Open the preferences modal from anywhere

```vue
<button @click="openModal">Manage cookie preferences</button>

<script setup lang="ts">
const { openModal } = useCookieConsent()
</script>
```

The settings button does this for you. Use your own if you set `settingsButton: false`, such as a "Cookie settings" link in your footer. It needs `<QookieBanner />` on the page, which renders the dialog.

### Custom banner / headless usage

Skip `<QookieBanner />` entirely and drive everything from the composable:

```vue
<template>
  <div v-if="showBanner" class="my-banner">
    <p>Acme Ltd uses cookies to run this site and, if you agree, to measure traffic. You can change your mind at any time under “Cookie settings”.</p>
    <button @click="rejectAll">Reject all</button>
    <button @click="acceptAll">Accept all</button>
  </div>
  <button v-else-if="decided" @click="showBanner = true">Cookie settings</button>
</template>

<script setup lang="ts">
const { showBanner, decided, acceptAll, rejectAll } = useCookieConsent()
</script>
```

---

## Consent record

Every decision creates a `ConsentRecord`, stored with the preferences in the visitor's own browser.

**That is not proof you can show anyone.** The visitor can delete it, the next choice replaces it, and you never see it. If you have to demonstrate consent, set `auditEndpoint` and store what it receives.

```ts
interface ConsentRecord {
  id: string            // UUID — unique per decision
  timestamp: string     // ISO 8601
  configHash: string    // hash of your category config at time of consent
  bannerVersion: string  // tracks the installed package version
  policyVersion?: string // your policyVersion at the time, if you set one
  preferences: { [categoryKey]: boolean }
}
```

Access it at runtime:

```ts
const { record } = useCookieConsent()
console.log(record.value)
// {
//   id: "3f2a1b4c-...",
//   timestamp: "2025-01-15T10:23:00.000Z",
//   configHash: "1a2b3c4d",
//   bannerVersion: "0.2.0",   // matches your installed package version
//   preferences: { necessary: true, analytics: false, marketing: false }
// }
```

### Sending records to your backend

Set `auditEndpoint` and every consent decision will be POSTed there automatically as JSON:

```ts
qookie: {
  auditEndpoint: 'https://your-api.com/consent-audit',
}
```

The full `ConsentRecord` is the request body. It doesn't say who the visitor is, so add what you need on your server. A request that fails is not sent again; in development it is logged to the console.

---

## Cookie scanner

When you provide `declaredCookies`, the module polls `document.cookie` every 3 seconds and warns about any cookies present that are not in your list. This is a development and audit tool — it helps you discover cookies you haven't accounted for.

```ts
qookie: {
  declaredCookies: [
    { name: '_ga',     category: 'analytics', description: 'Google Analytics' },
    { name: '_gid',    category: 'analytics', description: 'Google Analytics session' },
    { name: 'session', category: 'necessary', description: 'Session identifier' },
  ],
}
```

In development, undeclared cookies are logged to the browser console:

```
[Qookie] Undeclared cookies detected: ['auth_token']
[Qookie] Add these to the declaredCookies option in nuxt.config.ts
```

In all environments a `qookie:undeclared` custom event fires on `window`:

```ts
window.addEventListener('qookie:undeclared', (e) => {
  console.warn('Undeclared cookies:', e.detail.undeclared)
})
```

> **Note:** `HttpOnly` cookies are invisible to JavaScript by design and will not appear in the scanner. This is correct — they are managed server-side and are outside the scope of client-side consent.

---

## When visitors are asked again

An old choice stops counting, and the banner shows again, when:

- **It has expired.** After 180 days by default. GAID 2025 sets no limit that we could find. Six months is what France's regulator [calls good practice](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ). Change it with `expiresAfterDays`, or set `false` to never ask again.
- **You change `policyVersion`.** Do that when the policy changes in a way visitors should agree to again, such as a new purpose or a new company receiving data. Any text works, such as a date. Setting it for the first time also asks everyone again.
- **You add, remove, rename or reorder categories,** or change which are required. This is automatic.

```ts
qookie: {
  expiresAfterDays: 365,
  policyVersion: '2026-12-29',
}
```

Until they answer, optional categories read as off.

---

## Privacy policy page

The banner hides itself when the user is on the `privacyPolicyPath` route (default: `/privacy-policy`):

```ts
qookie: {
  privacyPolicyPath: '/legal/privacy',
}
```

---

## Migrating from a previous version

If your site stored consent under another localStorage key, name it and Qookie carries the decision over on the next visit:

```ts
qookie: {
  legacyStorageKey: 'cookieConsent',
}
```

The old value must look like `{ "decided": true, "preferences": { "necessary": true, "analytics": false } }` and answer exactly your current categories. Anything else is left alone and the visitor is asked.

A decision carried over has no consent record (`record` is `null`), because the old data can't show when or to what the visitor agreed. If you need that evidence, leave this option out and ask again. It expires from the day it was carried over, and doesn't count once you set a `policyVersion`.

---

## TypeScript

All types are exported from the package:

```ts
import type {
  ModuleOptions,
  CategoryConfig,
  DeclaredCookie,
  ConsentPreferences,
  ConsentRecord,
  QookieLabels,
  QookieLayout,
} from '@qookie-consent/nuxt'
```

The `qookie` key in `nuxt.config.ts` is fully typed — your IDE will autocomplete all options and flag unknown keys.

---

## Components

Both components are auto-imported — no manual import needed anywhere.

### `<QookieBanner />`

Shows on first visit, hides after any decision, hides on the privacy policy page. Contains Reject all, Accept all and Manage buttons, and sits where [`layout`](#layouts) says. Also renders the settings button and `<QookieModal />`, which that button, Manage and `openModal()` open.

Supports a `#message` slot for custom banner copy or markup. See [Language / i18n](#language--i18n).

### `<QookieModal />`

Per-category preferences in a native `<dialog>`, so it sits above your own layout and closes on Escape or a click outside. Required categories are shown as disabled (locked on). Has Reject all and Save preferences actions.

---

## Changelog

[CHANGELOG.md](https://github.com/tochukwu19/qookie-consent/blob/main/packages/nuxt/CHANGELOG.md)

## License

MIT
