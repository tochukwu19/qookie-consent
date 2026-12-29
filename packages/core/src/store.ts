import type {
  CategoryConfig,
  ConsentPreferences,
  ConsentRecord,
  DeclaredCookie,
  QookieLabels,
  StoredConsent,
} from './types'
import { readConsent, writeConsent } from './storage'
import { buildConsentRecord, isConsentStale } from './record'
import { coversCategories, migrateLegacyConsent } from './migrate'
import { runScanner } from './scanner'

/**
 * Minimal reactive-ref contract. Structurally compatible with Vue's `ref`,
 * so `@qookie-consent/vue` can pass Vue's `ref` directly while core stays dep-free.
 */
export interface Ref<T> {
  value: T
}

export type RefFactory = <T>(value: T) => Ref<T>

/** Resolved, framework-neutral configuration the store operates on. */
export interface ConsentStoreConfig {
  categories: CategoryConfig[]
  storageKey: string
  /**
   * Key of an older `{ decided, preferences }` decision to carry over once.
   * Off by default: only name a key that your own site wrote.
   */
  legacyStorageKey?: string
  moduleVersion: string
  auditEndpoint?: string
  privacyPolicyPath?: string
  labels?: QookieLabels
  declaredCookies?: DeclaredCookie[]
  /** When true, undeclared-cookie warnings are logged to the console. */
  debug?: boolean
}

export interface ConsentStore {
  // reactive state
  decided: Ref<boolean>
  preferences: Ref<ConsentPreferences>
  record: Ref<ConsentRecord | null>
  showBanner: Ref<boolean>
  showModal: Ref<boolean>
  // resolved config passthrough
  config: ConsentStoreConfig
  categories: CategoryConfig[]
  // actions
  hydrate: () => void
  /**
   * Saves a decision. Categories left out keep their current value, required
   * ones are always on, and unknown ones are ignored.
   */
  saveConsent: (prefs: ConsentPreferences) => void
  acceptAll: () => void
  rejectAll: () => void
  openModal: () => void
  closeModal: () => void
  isEnabled: (key: string) => boolean
  /**
   * Starts the cookie scanner (no-op when no cookies are declared or when not
   * in a browser). Returns a cleanup function, or undefined if nothing started.
   */
  startScanner: (onUndeclared?: (names: string[]) => void) => (() => void) | undefined
}

/** What applies before any decision: required categories only. */
export function defaultPreferences(categories: CategoryConfig[]): ConsentPreferences {
  return Object.fromEntries(categories.map(c => [c.key, c.required ?? false]))
}

/** The default Necessary, Analytics, Functional and Marketing categories. */
export const defaultCategories: CategoryConfig[] = [
  { key: 'necessary', label: 'Necessary', description: 'Essential cookies required for the site to function.', required: true },
  { key: 'analytics', label: 'Analytics', description: 'Help us understand how visitors interact with the site.', required: false },
  { key: 'functional', label: 'Functional', description: 'Enable enhanced functionality like live chat.', required: false },
  { key: 'marketing', label: 'Marketing', description: 'Used to deliver relevant advertisements.', required: false },
]

/**
 * Builds a framework-neutral consent store. Pass a reactive `ref` factory
 * (e.g. Vue's `ref`) so the returned state is reactive in the host framework.
 */
export function createConsentStore(config: ConsentStoreConfig, ref: RefFactory): ConsentStore {
  const { categories, storageKey, legacyStorageKey, auditEndpoint, moduleVersion } = config

  const decided = ref<boolean>(false)
  const preferences = ref<ConsentPreferences>(defaultPreferences(categories))
  const record = ref<ConsentRecord | null>(null)
  const showBanner = ref<boolean>(false)
  const showModal = ref<boolean>(false)

  /** Fills gaps from `base`, forces required categories on, drops unknown ones. */
  function complete(prefs: ConsentPreferences, base: ConsentPreferences): ConsentPreferences {
    return Object.fromEntries(
      categories.map(c => [c.key, c.required || (prefs[c.key] ?? base[c.key] ?? false)]),
    )
  }

  /** A saved decision counts only if it was made about today's categories. */
  function readCurrent(): StoredConsent | null {
    const stored = readConsent(storageKey)
    if (!stored?.decided) return null
    const current = stored.record
      ? !isConsentStale(stored.record, categories)
      : coversCategories(stored.preferences, categories)
    return current ? stored : null
  }

  function hydrate() {
    if (legacyStorageKey) migrateLegacyConsent(storageKey, legacyStorageKey, categories)

    const defaults = defaultPreferences(categories)
    const stored = readCurrent()
    decided.value = stored !== null
    preferences.value = stored ? complete(stored.preferences, defaults) : defaults
    record.value = stored?.record ?? null
    showBanner.value = stored === null
  }

  function saveConsent(prefs: ConsentPreferences) {
    const saved = complete(prefs, preferences.value)
    const r = buildConsentRecord(saved, categories, moduleVersion)

    decided.value = true
    preferences.value = saved
    record.value = r
    showBanner.value = false
    showModal.value = false

    const persisted = writeConsent(storageKey, { decided: true, preferences: saved, record: r })
    if (!persisted && config.debug) {
      console.warn('[Qookie] The browser refused to save this choice, so it lasts only until the page is closed.')
    }

    if (auditEndpoint) {
      fetch(auditEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(r),
        // Sites reload the page on withdrawal, which would cancel the request.
        keepalive: true,
      }).catch(() => {})
    }
  }

  function acceptAll() {
    saveConsent(Object.fromEntries(categories.map(c => [c.key, true])))
  }

  function rejectAll() {
    saveConsent(defaultPreferences(categories))
  }

  function startScanner(onUndeclared?: (names: string[]) => void): (() => void) | undefined {
    if (typeof window === 'undefined') return undefined
    const declared = config.declaredCookies ?? []
    if (declared.length === 0) return undefined

    return runScanner(declared, (undeclared) => {
      if (config.debug) {
        console.warn('[Qookie] Undeclared cookies detected:', undeclared)
        console.warn('[Qookie] Add these to the declaredCookies option')
      }
      window.dispatchEvent(new CustomEvent('qookie:undeclared', { detail: { undeclared } }))
      onUndeclared?.(undeclared)
    })
  }

  return {
    decided,
    preferences,
    record,
    showBanner,
    showModal,
    config,
    categories,
    hydrate,
    saveConsent,
    acceptAll,
    rejectAll,
    openModal: () => { showModal.value = true },
    closeModal: () => { showModal.value = false },
    isEnabled: (key: string) => preferences.value[key] ?? false,
    startScanner,
  }
}
