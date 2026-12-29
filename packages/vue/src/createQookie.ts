import type { App } from 'vue'
import {
  defaultCategories,
  type CategoryConfig,
  type ConsentStoreConfig,
  type DeclaredCookie,
  type QookieLabels,
  type QookieLayout,
} from '@qookie-consent/core'
import { bootstrapStore, createStore, QOOKIE_KEY, type VueConsentStore } from './context'

export { defaultCategories }

export interface QookieOptions {
  categories?: CategoryConfig[]
  storageKey?: string
  /**
   * Key of an older `{ decided, preferences }` decision to carry over once.
   * Off by default: only name a key that your own site wrote.
   */
  legacyStorageKey?: string
  privacyPolicyPath?: string
  /** Who is responsible for the cookies. Named in the default text. */
  organization?: string
  /** Where the banner sits. Default `right`. */
  layout?: QookieLayout
  /** Show a button that reopens preferences once the banner is gone. Default true. */
  settingsButton?: boolean
  /** Change this when your cookie policy changes, to ask every visitor again. */
  policyVersion?: string
  /** Ask again after this many days. Default 180. `false` never asks again. */
  expiresAfterDays?: number | false
  auditEndpoint?: string
  declaredCookies?: DeclaredCookie[]
  labels?: QookieLabels
  /** Log undeclared-cookie warnings to the console. */
  debug?: boolean
  /** Recorded as the consent record's bannerVersion. */
  version?: string
  /** Run hydrate + scanner on the client immediately. Default true. */
  autoBootstrap?: boolean
}

export interface Qookie {
  store: VueConsentStore
  install(app: App): void
}

export function resolveConfig(options: QookieOptions = {}): ConsentStoreConfig {
  return {
    categories: options.categories ?? defaultCategories,
    storageKey: options.storageKey ?? 'qookie:consent',
    legacyStorageKey: options.legacyStorageKey,
    privacyPolicyPath: options.privacyPolicyPath ?? '/privacy-policy',
    organization: options.organization,
    layout: options.layout,
    settingsButton: options.settingsButton,
    policyVersion: options.policyVersion,
    expiresAfterDays: options.expiresAfterDays,
    auditEndpoint: options.auditEndpoint,
    declaredCookies: options.declaredCookies ?? [],
    labels: options.labels ?? {},
    debug: options.debug ?? false,
    moduleVersion: options.version ?? '0.1.0',
  }
}

/**
 * Creates the Qookie consent store and returns a Vue plugin.
 *
 * ```ts
 * app.use(createQookie({ privacyPolicyPath: '/privacy' }))
 * ```
 */
export function createQookie(options: QookieOptions = {}): Qookie {
  const store = createStore(resolveConfig(options))
  if (options.autoBootstrap !== false) bootstrapStore(store)
  return {
    store,
    install(app: App) {
      app.provide(QOOKIE_KEY, store)
    },
  }
}
