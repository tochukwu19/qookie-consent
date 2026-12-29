# @qookie-consent/vue

Cookie consent for **Astro, Vite + Vue, and any Vue 3 app**, built with the GDPR and
Nigeria's rules in mind ([what the defaults follow](https://github.com/tochukwu19/qookie-consent#what-the-defaults-follow)). Provides the
`QookieBanner` / `QookieModal` components, a `useCookieConsent()` composable, and a
`createQookie()` factory over the framework-agnostic [`@qookie-consent/core`](https://github.com/tochukwu19/qookie-consent/tree/main/packages/core).

> On Nuxt? Use [`@qookie-consent/nuxt`](https://github.com/tochukwu19/qookie-consent/tree/main/packages/nuxt) instead — it wraps this package with
> auto-imports, runtime config and SSR wiring.

![A shop's home page with the consent banner on the right. Reject all and Accept all look the same, with Manage below them.](https://raw.githubusercontent.com/tochukwu19/qookie-consent/main/docs/images/banner.png)

- Adds no third-party code to your pages; Vue comes from your site
- A consent record, expiry, policy versions and a cookie scanner — all from core
- Works across Astro islands via a single shared store

## Installation

```bash
pnpm add @qookie-consent/vue vue
```

Then import the stylesheet once, wherever your global CSS goes. Without it the
banner has no styling, and Qookie warns in the console.

```ts
import '@qookie-consent/vue/style.css'
```

## Quick start — Vite + Vue (SPA)

Install the plugin once, then drop the banner into your root component.

```ts
// main.ts
import { createApp } from 'vue'
import { createQookie } from '@qookie-consent/vue'
import '@qookie-consent/vue/style.css'
import App from './App.vue'

createApp(App)
  .use(createQookie({ organization: 'Acme Ltd', privacyPolicyPath: '/privacy' }))
  .mount('#app')
```

```vue
<!-- App.vue -->
<script setup lang="ts">
import { QookieBanner } from '@qookie-consent/vue'
</script>

<template>
  <RouterView />
  <QookieBanner />
</template>
```

## Quick start — Astro

Add Astro's Vue integration if you don't have it yet:

```bash
npx astro add vue
```

Astro renders each island as its own Vue app, so install the shared store through
the Vue integration's `appEntrypoint`. That way the banner and any other island
(a footer "Cookie settings" button, a live status panel, …) resolve the **same**
consent state.

```js
// astro.config.mjs
import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'

export default defineConfig({
  integrations: [vue({ appEntrypoint: '/src/_app.ts' })],
})
```

```ts
// src/qookie.ts — create the store once (module singleton)
import { createQookie } from '@qookie-consent/vue'

export const qookie = createQookie({
  organization: 'Acme Ltd',
  privacyPolicyPath: '/privacy-policy',
  // The saved choice loads once the first island that uses it has mounted.
  autoBootstrap: false,
})
```

```ts
// src/_app.ts — install it for every island
import type { App } from 'vue'
import { qookie } from './qookie'

export default (app: App) => {
  app.use(qookie)
}
```

```astro
---
// src/layouts/Layout.astro
import { QookieBanner } from '@qookie-consent/vue'
import '@qookie-consent/vue/style.css'
---
<html>
  <body>
    <slot />
    <QookieBanner client:load />
  </body>
</html>
```

## `createQookie(options)`

Creates the consent store and returns a Vue plugin (`app.use(...)`).

| Option | Type | Default | Description |
|---|---|---|---|
| `organization` | `string` | – | Who is responsible for the cookies. Named in the default text; set it. |
| `layout` | `'right' \| 'left' \| 'center' \| 'bottom'` | `'right'` | Where the banner sits, see [Layouts](#layouts) |
| `settingsButton` | `boolean` | `true` | Show a small button that reopens preferences whenever the banner is not showing |
| `expiresAfterDays` | `number \| false` | `180` | Ask again after this many days. `false` never does |
| `policyVersion` | `string` | – | Change it when your cookie policy changes, to ask everyone again |
| `categories` | `CategoryConfig[]` | 4 defaults | Cookie categories shown in the modal |
| `storageKey` | `string` | `'qookie:consent'` | localStorage key |
| `legacyStorageKey` | `string` | – | An older key of your own to carry a decision over from, once. It must hold `{ decided, preferences }` with an answer for exactly your current categories; anything else is left alone and the visitor is asked. |
| `privacyPolicyPath` | `string` | `'/privacy-policy'` | Banner hides on this path |
| `auditEndpoint` | `string` | – | POST target for each `ConsentRecord`. Without it, the only copy is in the visitor's browser |
| `declaredCookies` | `DeclaredCookie[]` | `[]` | Enables the cookie scanner |
| `labels` | `QookieLabels` | `{}` | Override any UI string (i18n) |
| `debug` | `boolean` | `false` | Log undeclared cookies, failed audit requests and a missing `organization` |
| `version` | `string` | – | Recorded as the consent record's `bannerVersion` |
| `autoBootstrap` | `boolean` | `true` | Run hydrate + scanner on the client immediately |

### Layouts

| `layout` | Where | Notes |
|---|---|---|
| `right` (default), `left` | A card half way down that side; across the middle on phones | The page stays usable |
| `center` | A dialog in the middle | Blocks the page until the visitor answers. Escape closes it without recording an answer, and the next page load asks again |
| `bottom` | A bar along the bottom | Nigeria's GAID 2025, Article 7(l), treats a notice at the bottom that may be ignored as a lack of transparency |

<img src="https://raw.githubusercontent.com/tochukwu19/qookie-consent/main/docs/images/phone.png" width="260" alt="On a phone, the banner sits across the middle of the screen.">

The settings button takes its name from `labels.settings`, then `labels.modal.title`, then
"Cookie settings", and the default text tells visitors to look for that name. If you turn
the button off, give them your own control with the same name, on every page: withdrawing
must be as easy as agreeing.

## `useCookieConsent()`

Resolves the active store from any component, event handler or module after the
plugin is installed. In a component it also loads the visitor's saved choice on
mount, so consent is known on pages without the banner too.

```ts
const {
  decided,      // Ref<boolean>
  preferences,  // Ref<{ [key]: boolean }>
  record,       // Ref<ConsentRecord | null>
  showBanner,   // Ref<boolean>
  showModal,    // Ref<boolean>
  categories,   // CategoryConfig[]
  acceptAll, rejectAll, saveConsent,
  openModal, closeModal, isEnabled, onWithdraw,
} = useCookieConsent()
```

`saveConsent({ marketing: true })` changes only the categories you pass. Required
categories always stay on.

### Gate a script

Watch the choice. A plain `if` runs once, before the visitor has answered.

```ts
// main.ts, after app.use(createQookie(...))
import { watch } from 'vue'
import { useCookieConsent } from '@qookie-consent/vue'

const { isEnabled, onWithdraw } = useCookieConsent()
let loaded = false

watch(() => isEnabled('analytics'), (enabled) => {
  if (!enabled || loaded) return
  loaded = true
  loadAnalytics() // your code
}, { immediate: true })

onWithdraw((categories) => {
  if (!categories.includes('analytics')) return
  // Delete what the script stored, with the path and domain it used.
  document.cookie = '_analytics=; path=/; max-age=0'
  // A script that has run can't be unloaded, so start again without it.
  window.location.reload()
})
```

`onWithdraw` runs after the choice is saved and returns a function that unsubscribes.
Inside a component, call that in `onUnmounted`.

In Astro, put the same code in a `<script>` in your layout and take the store from
your own file, so that it exists before you read it:

```astro
<script>
  import { watch } from 'vue'
  import { qookie } from '../qookie'

  const { isEnabled, onWithdraw } = qookie.store
  // …then the same code as above
</script>
```

The page also needs an island that uses Qookie, such as the banner, because that
is what loads the saved choice.

### Composable in an Astro island

You don't need `<QookieBanner>` to read consent — any Vue island resolves the same
shared store (as long as `createQookie` is installed via the `appEntrypoint`, per
the Astro setup above). `openModal()` does need the banner on the page, because the
banner renders the dialog. Example: a "cookie settings" island that reads live
state and reopens the dialog, before or after a decision.

```vue
<!-- src/components/CookieSettings.vue -->
<template>
  <div>
    <p>Analytics: {{ isEnabled('analytics') ? 'enabled' : 'disabled' }}</p>
    <button @click="openModal">Manage cookie preferences</button>
    <button v-if="!decided" @click="acceptAll">Accept all</button>
  </div>
</template>

<script setup lang="ts">
import { useCookieConsent } from '@qookie-consent/vue'

const { decided, isEnabled, openModal, acceptAll } = useCookieConsent()
</script>
```

```astro
---
// any .astro page/layout
import CookieSettings from '../components/CookieSettings.vue'
---
<CookieSettings client:load />
```

State stays in sync across islands: accepting here updates `<QookieBanner>` (and
vice-versa) because they share one store. `decided`, `preferences`, etc. are Vue
refs — use them directly in templates; add `.value` in plain `<script>`/`.ts`.

## Components

- **`<QookieBanner>`** — the banner, the settings button and the dialog. Reject and Accept
  look the same. Hides on the privacy policy page, following vue-router when there is one and the
  address bar when not. Props: `currentPath` (override that path) and `bootstrap`
  (set `false` when a host loads the saved choice itself). Supports a `#message`
  slot for custom copy; say who is responsible, what the cookies are for and how to
  withdraw, because it replaces the default text that does.
- **`<QookieModal>`** — per-category preferences in a native `<dialog>`. The banner
  renders it for you. Closes on Escape or a click outside.

## Theming

The UI is driven by CSS custom properties — set the ones you want in a global
stylesheet:

```css
:root {
  --qookie-font: 'Inter', sans-serif;
  --qookie-accent: #0f766e;
  --qookie-accent-fg: #ffffff;
  --qookie-bg: #ffffff;
  --qookie-text: #111827;
  --qookie-muted: #6b7280;
  --qookie-border: #e5e7eb;
  --qookie-toggle-off: #6b7280; /* keep 3:1 contrast with --qookie-bg */
  --qookie-radius: 6px;
}
```

The banner uses your site's own font. To use another, set `--qookie-font` and load
that font yourself.

## Changelog

[CHANGELOG.md](https://github.com/tochukwu19/qookie-consent/blob/main/packages/vue/CHANGELOG.md)

## License

MIT
