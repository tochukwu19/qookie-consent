# Qookie

Cookie consent for the Vue ecosystem, built with the GDPR and Nigeria's rules (the Data
Protection Act 2023 and GAID 2025) in mind. A banner and preferences dialog, a record of
each choice, a cookie scanner, and a headless store. It **adds no third-party code to
your pages**.

![A shop's home page with the consent banner on the right. Reject all and Accept all look the same, with Manage below them.](docs/images/banner.png)

Qookie is a small monorepo of layered packages so the same consent engine runs in
Nuxt, Astro, Vite + Vue, or any Vue 3 app.

## Packages

| Package | Install for | |
|---|---|---|
| [`@qookie-consent/nuxt`](packages/nuxt) | **Nuxt 3.13+ / 4** — zero-config module, auto-imports, SSR | [README](packages/nuxt/README.md) |
| [`@qookie-consent/vue`](packages/vue) | **Astro, Vite + Vue, any Vue 3 app** | [README](packages/vue/README.md) |
| [`@qookie-consent/core`](packages/core) | **Framework-agnostic core** — build your own adapter | [README](packages/core/README.md) |

`@qookie-consent/nuxt` is a thin wrapper over `@qookie-consent/vue`, which is a Vue layer over
`@qookie-consent/core`. Pick the highest-level package that matches your framework.

## Which one do I install?

- **Nuxt** → `@qookie-consent/nuxt`
- **Astro (with `@astrojs/vue`)** → `@qookie-consent/vue`
- **Vite + Vue / plain Vue 3 SPA** → `@qookie-consent/vue`
- **React / Svelte / vanilla** → `@qookie-consent/core` (bring your own UI; a Vue-free
  reference is the store factory in core)

## What Qookie gives you

- **A banner that asks fairly** — Reject and Accept look the same, nothing is
  pre-ticked, and the default text says who is responsible, what the cookies are for
  and how to withdraw. Four layouts: `right` (default), `left`, `center` and `bottom`.
- **A way back** — a settings button lets visitors change or withdraw their choice,
  and `onWithdraw()` tells your code to clean up.
- **A consent record** — each choice writes a `ConsentRecord` (UUID, timestamp, config
  hash, policy version, preferences) to the visitor's own browser, where the next choice
  replaces it. **You hold no evidence unless you set `auditEndpoint`** and store what it
  receives.
- **Asks again when it should** — after 180 days, when your categories change, or when
  you change `policyVersion`.
- **Cookie scanner** — warns about cookies present on the page that aren't in your
  declared list.
- **Headless** — drive everything from `useCookieConsent()` / the core store if you
  want your own UI.

### What the defaults follow

The defaults follow our reading of Nigeria's General Application and Implementation
Directive (GAID) 2025:

| GAID 2025 | What Qookie does |
|---|---|
| Article 7(l): the notice "significantly obstructs the middle, the left or the right side of the home page", and isn't at the bottom where it may be ignored | `center` blocks the whole page and is the strictest fit. `right` and `left` are cards half way down that side, which we read as enough. **`bottom` does not meet this.** |
| Article 19(6): a specific yes or no for cookies that aren't necessary | Reject and Accept sit side by side and look the same |
| Article 19(7): visible without scrolling, clear, and says what the cookies are for, who is responsible and how to withdraw | The default text does, **once you set `organization`** |

This is a developer's reading of the rules, not legal advice, and installing Qookie does
not make a site compliant. That also depends on what you load, when you load it and
what your policy says.

![The preferences dialog: Necessary is locked on, Analytics, Functional and Marketing are switched off, above Reject all and Save preferences.](docs/images/preferences.png)

### Gating is your responsibility

Qookie surfaces consent state; it does **not** intercept or block scripts. That's
intentional — script-intercepting consent tools break SSR and create race
conditions. Gate in your own code, and watch the choice, because visitors make it
after the page has loaded and can change it later:

```ts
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

A plain `if (isEnabled('analytics'))` runs once, before the visitor has answered.
Full setups: [Nuxt](packages/nuxt/README.md#gate-a-script),
[Vue and Astro](packages/vue/README.md#gate-a-script).

## Repository layout

```
packages/
  core/         @qookie-consent/core   — types, storage, record, migrate, scanner, store
  vue/          @qookie-consent/vue    — createQookie, useCookieConsent, QookieBanner/Modal
  nuxt/         @qookie-consent/nuxt   — Nuxt module wrapping @qookie-consent/vue
e2e/            browser tests, and the Nuxt and Astro apps they run on
playgrounds/
  nuxt/         Nuxt 4 demo app
  astro/        Astro + @astrojs/vue demo app
```

## Development

```bash
pnpm install
pnpm build          # build all packages (topological order)
pnpm test           # run every package's suite
pnpm test:e2e       # install the built packages in real Nuxt and Astro apps, test in Chrome
pnpm dev:playground # run the Nuxt playground
pnpm screenshots    # retake the images in docs/images
```

You need Node 22.12 or later and pnpm 10. The browser tests run on Nuxt 4, Astro and the
oldest supported Nuxt 3.

[How to record a change and release](.changeset/README.md). What changed is in each
package's changelog: [nuxt](packages/nuxt/CHANGELOG.md), [vue](packages/vue/CHANGELOG.md),
[core](packages/core/CHANGELOG.md).

## License

MIT
