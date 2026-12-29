import type { CategoryConfig, DeclaredCookie, QookieLabels, QookieLayout } from '@qookie-consent/core'

export type { CategoryConfig, DeclaredCookie, QookieLabels, QookieLayout } from '@qookie-consent/core'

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
  organization: string
  layout: QookieLayout
  settingsButton: boolean
  policyVersion: string
  expiresAfterDays: number | false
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
