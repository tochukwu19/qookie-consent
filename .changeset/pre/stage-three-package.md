---
"@qookie-consent/nuxt": major
---

Correct package details, tested on Nuxt 3.13 and Nuxt 4.

- Needs Nuxt 3.13 or later. Older versions of Nuxt 3 were allowed but never tested.
- `@nuxt/kit` is now a dependency. The module used it without saying so, which can fail with package managers that keep undeclared packages out of reach.
- Nuxt now knows the module by its npm name, `@qookie-consent/nuxt`, instead of `qookie-nuxt`. That only matters if you look it up, as with `hasNuxtModule()`.
- The MIT licence is in `package.json`, where npm and licence checkers look for it.
