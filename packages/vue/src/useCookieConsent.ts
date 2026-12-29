import { computed, getCurrentInstance, getCurrentScope, onMounted, ref, type Ref } from 'vue'
import { defaultPreferences } from '@qookie-consent/core'
import { bootstrapStore, resolveStore, type VueConsentStore } from './context'

export interface UseCookieConsentOptions {
  /** Load the saved choice once this component has mounted. Default true. */
  bootstrap?: boolean
}

/**
 * Returns the active consent store: reactive state (`decided`, `preferences`,
 * `record`, `showBanner`, `showModal`) plus actions (`hydrate`, `saveConsent`,
 * `acceptAll`, `rejectAll`, `openModal`, `closeModal`, `isEnabled`,
 * `onWithdraw`).
 *
 * In a component's setup it also loads the visitor's saved choice on mount, so
 * a page doesn't need the banner for consent to be known there.
 */
export function useCookieConsent({ bootstrap = true }: UseCookieConsentOptions = {}): VueConsentStore {
  const store = resolveStore()

  // A scope is active during setup but not while rendering, where lifecycle
  // hooks can't be registered.
  const instance = getCurrentScope() && getCurrentInstance()
  if (!instance) return store

  if (bootstrap) onMounted(() => bootstrapStore(store))

  // The vnode already has an element only when hydrating server-rendered HTML.
  return instance.vnode.el ? untilMountedAsServer(store) : store
}

/**
 * The server never knows the visitor's choice, so its HTML shows the defaults.
 * Another island may have loaded the choice before this component hydrates;
 * showing it straight away would not match that HTML. So this view of the store
 * reads as the defaults until the component has mounted.
 */
function untilMountedAsServer(store: VueConsentStore): VueConsentStore {
  const mounted = ref(false)
  onMounted(() => { mounted.value = true })

  const view = <T>(source: Ref<T>, initial: T): Ref<T> => computed({
    get: () => mounted.value ? source.value : initial,
    set: (value) => { source.value = value },
  })
  const preferences = view(store.preferences, defaultPreferences(store.categories))

  return {
    ...store,
    decided: view(store.decided, false),
    preferences,
    record: view(store.record, null),
    showBanner: view(store.showBanner, false),
    showModal: view(store.showModal, false),
    isEnabled: key => preferences.value[key] ?? false,
  }
}
