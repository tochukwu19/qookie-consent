import { createRequire } from 'node:module'
import { defineNuxtModule, addPlugin, addComponent, addImports, createResolver } from '@nuxt/kit'
import type { NuxtModule } from 'nuxt/schema'
import { defaultCategories, defaultExpiryDays, type CategoryConfig } from '@qookie-consent/core'
import pkg from '../package.json'
import type { ModuleOptions, RuntimeModuleOptions } from './runtime/types'

export type { ModuleOptions, RuntimeModuleOptions } from './runtime/types'
export type {
  CategoryConfig,
  DeclaredCookie,
  ConsentPreferences,
  ConsentRecord,
  QookieLabels,
  QookieLayout,
} from '@qookie-consent/core'

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;1,400&display=swap'

function uniqueByKey(categories: CategoryConfig[]): CategoryConfig[] {
  return categories.filter((c, i) => categories.findIndex(other => other.key === c.key) === i)
}

const qookie: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@qookie-consent/nuxt',
    configKey: 'qookie',
    compatibility: { nuxt: '^3.13.0 || ^4.0.0' },
  },
  // No default categories here: Nuxt merges lists, so they would be added to the
  // site's own list instead of being replaced by it. See setup().
  defaults: {
    storageKey: 'qookie:consent',
    privacyPolicyPath: '/privacy-policy',
    // Empty means unset. A NUXT_PUBLIC_QOOKIE_* variable needs a value to replace.
    organization: '',
    policyVersion: '',
    layout: 'right',
    settingsButton: true,
    expiresAfterDays: defaultExpiryDays,
    declaredCookies: [],
    auditEndpoint: undefined,
    loadPoppins: false,
  },
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    // --- Stylesheet ---
    // First, so the site's own CSS can override it. Resolved from here because
    // strict package managers hide @qookie-consent/vue from the site.
    const require = createRequire(import.meta.url)
    nuxt.options.css.unshift(require.resolve('@qookie-consent/vue/style.css'))

    // --- Font (build-time only, not passed to runtime config) ---
    // By default the banner uses the site's own font and loads nothing.
    const fontFamily = options.fontFamily ?? (options.loadPoppins ? "'Poppins', sans-serif" : undefined)

    if (fontFamily) {
      nuxt.options.app.head.style ??= []
      nuxt.options.app.head.style.push({
        innerHTML: `:root { --qookie-font: ${fontFamily}; }`,
      })
    }

    if (options.loadPoppins) {
      nuxt.options.app.head.link ??= []
      nuxt.options.app.head.link.push(
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: GOOGLE_FONTS_URL },
      )
    }

    // --- Runtime config (font options excluded — they're already applied above) ---
    const { fontFamily: _f, loadPoppins: _l, ...runtimeOptions } = options
    nuxt.options.runtimeConfig.public.qookie = {
      ...runtimeOptions,
      // Layers can each add a category with the same key; the site's own wins.
      categories: uniqueByKey(options.categories?.length ? options.categories : defaultCategories),
      labels: runtimeOptions.labels ?? {},
      moduleVersion: pkg.version,
    } as RuntimeModuleOptions

    // Bundle these packages with the app, so that it holds one copy of the store.
    nuxt.options.build.transpile.push('@qookie-consent/vue', '@qookie-consent/core')

    // --- Plugin (universal: provides the store on server + client) ---
    addPlugin(resolver.resolve('./runtime/plugins/cookie'))

    // --- Components + composable re-exported from @qookie-consent/vue ---
    addComponent({ name: 'QookieBanner', filePath: '@qookie-consent/vue', export: 'QookieBanner' })
    addComponent({ name: 'QookieModal', filePath: '@qookie-consent/vue', export: 'QookieModal' })

    addImports({ name: 'useCookieConsent', as: 'useCookieConsent', from: '@qookie-consent/vue' })
  },
})

export default qookie
