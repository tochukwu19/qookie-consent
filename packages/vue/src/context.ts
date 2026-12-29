import { hasInjectionContext, inject, ref, type InjectionKey, type Ref } from 'vue'
import {
  createConsentStore,
  type ConsentPreferences,
  type ConsentRecord,
  type ConsentStore,
  type ConsentStoreConfig,
  type RefFactory,
} from '@qookie-consent/core'

/** The consent store with its state typed as Vue refs. */
export interface VueConsentStore extends ConsentStore {
  decided: Ref<boolean>
  preferences: Ref<ConsentPreferences>
  record: Ref<ConsentRecord | null>
  showBanner: Ref<boolean>
  showModal: Ref<boolean>
}

/** Vue injection key for a per-app consent store (optional override of the singleton). */
export const QOOKIE_KEY: InjectionKey<VueConsentStore> = Symbol('qookie')

// Vue's `ref` is structurally compatible with core's RefFactory contract.
const vueRef = (<T>(value: T) => ref(value)) as RefFactory

// Module-level singleton. In Astro every island is its own Vue app, so
// provide/inject can't share state across islands — a singleton in the shared
// bundle can. SSR-safe because state is only mutated client-side.
let activeStore: VueConsentStore | null = null

export function createStore(config: ConsentStoreConfig): VueConsentStore {
  activeStore = createConsentStore(config, vueRef) as VueConsentStore
  return activeStore
}

export function getActiveStore(): VueConsentStore | null {
  return activeStore
}

/**
 * Makes a store reachable where there is no injection context, such as event
 * handlers. Never call it on a server that keeps one store per request: the
 * singleton is shared by every request.
 */
export function setActiveStore(store: VueConsentStore): void {
  activeStore = store
}

/**
 * Resolves the store for a consumer: a provided (per-app) store wins wherever
 * `inject` works (components, and Nuxt plugins and middleware), otherwise the
 * module singleton. Throws if neither exists.
 */
export function resolveStore(): VueConsentStore {
  const injected = hasInjectionContext() ? inject(QOOKIE_KEY, null) : null
  const store = injected ?? activeStore
  if (store) return store
  throw new Error(
    '[Qookie] No consent store found. Call createQookie(options) (and app.use it) '
    + 'before using useCookieConsent() or the Qookie components.',
  )
}

// Ensures hydrate + scanner run at most once per store, regardless of whether
// createQookie or a mounted component triggers it first.
const bootstrapped = new WeakSet<ConsentStore>()

export function bootstrapStore(store: ConsentStore): void {
  if (typeof window === 'undefined') return
  if (bootstrapped.has(store)) return
  bootstrapped.add(store)
  store.hydrate()
  store.startScanner()
}

// Exposed for test isolation.
export function _resetStore(): void {
  activeStore = null
}
