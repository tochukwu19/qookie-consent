<template>
  <Transition name="qookie-slide">
    <div
      v-if="showBanner && !isPrivacyPage"
      ref="banner"
      v-bind="$attrs"
      class="qookie-banner"
      role="region"
      :aria-label="bannerLabels.ariaLabel ?? 'Cookie consent'"
    >
      <div class="qookie-banner__inner">
        <p class="qookie-banner__text">
          <slot name="message">
            {{ bannerLabels.message ?? 'We use cookies to improve your experience.' }}
            <a :href="privacyPolicyHref" class="qookie-banner__link">
              {{ bannerLabels.learnMore ?? 'Learn more' }}
            </a>
          </slot>
        </p>

        <div class="qookie-banner__actions">
          <!-- Reject and Accept share the same dimensions — compliance requirement -->
          <button type="button" class="qookie-banner__btn qookie-banner__btn--ghost" @click="rejectAll">
            {{ bannerLabels.rejectAll ?? 'Reject all' }}
          </button>
          <button type="button" class="qookie-banner__btn qookie-banner__btn--ghost" @click="openModal">
            {{ bannerLabels.manage ?? 'Manage' }}
          </button>
          <button type="button" class="qookie-banner__btn qookie-banner__btn--solid" @click="acceptAll">
            {{ bannerLabels.acceptAll ?? 'Accept all' }}
          </button>
        </div>
      </div>
    </div>
  </Transition>

  <!-- Outside the banner, so preferences can be reopened after a decision. -->
  <QookieModal v-if="showModal" @close="closeModal" />
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { QookieLabels } from '@qookie-consent/core'
import { useCookieConsent } from '../useCookieConsent'
import QookieModal from './QookieModal.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** Current route path; found from vue-router or the address bar if left out. */
    currentPath?: string
    /** Load the saved choice on mount. Set false when a host does that itself. */
    bootstrap?: boolean
  }>(),
  { bootstrap: true },
)

const store = useCookieConsent({ bootstrap: props.bootstrap })
const { showBanner, showModal, acceptAll, rejectAll, openModal, closeModal } = store
const privacyPolicyPath = store.config.privacyPolicyPath ?? '/privacy-policy'
const bannerLabels = (store.config.labels as QookieLabels | undefined)?.banner ?? {}

// Set by vue-router and by Nuxt. Preferred over the address bar because it
// follows in-app navigation and leaves out the site's base path.
const router = getCurrentInstance()!.appContext.config.globalProperties as {
  $route?: { path: string }
  $router?: { resolve: (to: string) => { href: string } }
}

const addressPath = ref(typeof window !== 'undefined' ? window.location.pathname : '/')
const activePath = computed(() => props.currentPath ?? router.$route?.path ?? addressPath.value)
const isPrivacyPage = computed(() => trimSlash(activePath.value) === trimSlash(privacyPolicyPath))

const isOwnPath = privacyPolicyPath.startsWith('/') && !privacyPolicyPath.startsWith('//')
const privacyPolicyHref = (isOwnPath && router.$router?.resolve(privacyPolicyPath).href) || privacyPolicyPath

function trimSlash(path: string) {
  return path.replace(/\/+$/, '') || '/'
}

function syncPath() {
  addressPath.value = window.location.pathname
}

// Reports pushState too, which popstate does not. Not in every browser yet, so
// popstate stays as the fallback.
const navigation = () => (window as { navigation?: EventTarget }).navigation

onMounted(() => {
  window.addEventListener('popstate', syncPath)
  navigation()?.addEventListener('currententrychange', syncPath)
})

onBeforeUnmount(() => {
  window.removeEventListener('popstate', syncPath)
  navigation()?.removeEventListener('currententrychange', syncPath)
  // Otherwise the dialog would reopen with the next banner, on another page.
  closeModal()
})

const banner = useTemplateRef<HTMLElement>('banner')
watch(banner, (el) => {
  if (el && !getComputedStyle(el).getPropertyValue('--qookie-css')) {
    console.warn('[Qookie] The stylesheet is missing. Add: import \'@qookie-consent/vue/style.css\'')
  }
})
</script>

<style scoped>
.qookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  background: var(--qookie-bg, #ffffff);
  border-top: 1px solid var(--qookie-border, #e5e7eb);
  box-shadow: 0 -2px 16px rgba(0, 0, 0, 0.06);
  font-family: var(--qookie-font, inherit);
  /* Tells the component that this stylesheet has loaded. */
  --qookie-css: 1;
}

.qookie-banner__inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.qookie-banner__text {
  margin: 0;
  font-size: 0.875rem;
  color: var(--qookie-text, #374151);
  flex: 1;
  min-width: 200px;
}

.qookie-banner__link {
  color: var(--qookie-accent, #226845);
  text-decoration: underline;
}

.qookie-banner__actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  min-width: 0;
}

/* Both variants share the same dimensions — equal visual weight is a compliance requirement */
.qookie-banner__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 96px;
  max-width: 100%;
  padding: 0.5rem 1.25rem;
  border-radius: var(--qookie-radius, 6px);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--qookie-border, #d1d5db);
  transition: opacity 0.15s;
}

@media (max-width: 640px) {
  .qookie-banner__actions,
  .qookie-banner__btn {
    flex: 1 1 auto;
  }
}

.qookie-banner__btn:hover {
  opacity: 0.85;
}

.qookie-banner__btn--ghost {
  background: transparent;
  color: var(--qookie-text, #374151);
}

.qookie-banner__btn--solid {
  background: var(--qookie-accent, #226845);
  color: var(--qookie-accent-fg, #ffffff);
  border-color: var(--qookie-accent, #226845);
}

.qookie-slide-enter-active,
.qookie-slide-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.qookie-slide-enter-from,
.qookie-slide-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
