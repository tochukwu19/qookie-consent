import type { CategoryConfig, DeclaredCookie, QookieLabels } from '@qookie-consent/core'

export type { CategoryConfig, DeclaredCookie, QookieLabels } from '@qookie-consent/core'

export interface ModuleOptions {
  storageKey?: string
  /**
   * Key of an older `{ decided, preferences }` decision to carry over once.
   * Off by default: only name a key that your own site wrote.
   */
  legacyStorageKey?: string
  /** Replaces the default Necessary, Analytics, Functional and Marketing. */
  categories?: CategoryConfig[]
  privacyPolicyPath?: string
  auditEndpoint?: string
  declaredCookies?: DeclaredCookie[]
  labels?: QookieLabels
  /** CSS font-family for the banner and dialog. Defaults to the site's own font. */
  fontFamily?: string
  /**
   * Load Poppins from Google Fonts and use it. Defaults to false, because it
   * sends each visitor's IP address to Google before they have made a choice.
   */
  loadPoppins?: boolean
}

export interface RuntimeModuleOptions {
  storageKey: string
  legacyStorageKey?: string
  categories: CategoryConfig[]
  privacyPolicyPath: string
  auditEndpoint: string | undefined
  declaredCookies: DeclaredCookie[]
  labels: QookieLabels
  moduleVersion: string
}

declare module 'nuxt/schema' {
  interface NuxtConfig {
    qookie?: ModuleOptions
  }
  interface PublicRuntimeConfig {
    qookie: RuntimeModuleOptions
  }
}
