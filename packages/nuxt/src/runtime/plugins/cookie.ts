import { defineNuxtPlugin, useRuntimeConfig } from '#app'
import { ref } from 'vue'
import { createConsentStore } from '@qookie-consent/core'
import { QOOKIE_KEY, bootstrapStore, setActiveStore, type VueConsentStore } from '@qookie-consent/vue'
import type { RuntimeModuleOptions } from '../types'

// Universal plugin: the store must be provided during SSR (components render
// server-side) as well as on the client. State is only mutated in the browser,
// so the per-request store stays at defaults on the server — no cross-request leak.
export default defineNuxtPlugin({
  name: 'qookie',
  // Before the site's own plugins, so that they can use the store.
  enforce: 'pre',
  setup(nuxtApp) {
    const config = useRuntimeConfig().public.qookie as RuntimeModuleOptions

    const store = createConsentStore(
      {
        categories: config.categories,
        storageKey: config.storageKey,
        legacyStorageKey: config.legacyStorageKey,
        moduleVersion: config.moduleVersion,
        auditEndpoint: config.auditEndpoint,
        privacyPolicyPath: config.privacyPolicyPath,
        organization: config.organization,
        layout: config.layout,
        settingsButton: config.settingsButton,
        policyVersion: config.policyVersion,
        expiresAfterDays: config.expiresAfterDays,
        labels: config.labels,
        declaredCookies: config.declaredCookies,
        debug: import.meta.dev,
      },
      ref,
    ) as VueConsentStore

    // Reaches components, plugins and middleware, on the server as well.
    nuxtApp.vueApp.provide(QOOKIE_KEY, store)

    if (import.meta.client) {
      // Event handlers have no injection context. A browser has one app, so the
      // singleton is safe here; on the server it would be shared by all visitors.
      setActiveStore(store)

      // Not app:mounted: async pages are still hydrating then, and loading the
      // saved choice under them would not match the server's HTML.
      nuxtApp.hook('app:suspense:resolve', () => bootstrapStore(store))
    }
  },
})
