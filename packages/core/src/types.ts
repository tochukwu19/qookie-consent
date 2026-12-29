export type CategoryKey = string

export interface CategoryConfig {
  key: CategoryKey
  label: string
  description: string
  required?: boolean
}

export interface DeclaredCookie {
  name: string
  category: CategoryKey
  description?: string
}

export interface ConsentPreferences {
  [key: CategoryKey]: boolean
}

export interface ConsentRecord {
  id: string
  timestamp: string
  configHash: string
  bannerVersion: string
  /** The site's `policyVersion` when the visitor chose, if it had one. */
  policyVersion?: string
  preferences: ConsentPreferences
}

export interface StoredConsent {
  decided: boolean
  preferences: ConsentPreferences
  /** Null for a decision migrated from an older key, which has no evidence. */
  record: ConsentRecord | null
  /** When a decision without a record was migrated. It expires from this date. */
  migratedAt?: string
}

/** Where the banner sits. */
export type QookieLayout = 'right' | 'left' | 'center' | 'bottom'

export interface QookieLabels {
  banner?: {
    /** Heading, and the banner's name for screen readers. */
    title?: string
    /**
     * Replaces the whole default text. Say who is responsible, what the cookies
     * are for and how to withdraw consent.
     */
    message?: string
    learnMore?: string
    acceptAll?: string
    rejectAll?: string
    manage?: string
  }
  modal?: {
    title?: string
    close?: string
    savePreferences?: string
    rejectAll?: string
  }
  /** The button that reopens preferences. Defaults to the dialog's title if set. */
  settings?: string
}
