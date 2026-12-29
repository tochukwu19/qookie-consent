<template>
  <!-- The centre layout is a modal dialog, which must not outlive its answer. -->
  <Transition name="qookie-slide" :css="!isDialog" @before-leave="closeDialog">
    <component
      :is="isDialog ? 'dialog' : 'div'"
      v-if="isOpen"
      ref="banner"
      v-bind="$attrs"
      :class="['qookie-banner', `qookie-banner--${layout}`]"
      :role="isDialog ? undefined : 'region'"
      :tabindex="isDialog ? -1 : undefined"
      :aria-labelledby="`${id}-title`"
      :aria-describedby="isDialog ? `${id}-text` : undefined"
      @close="onClose"
    >
      <h2 :id="`${id}-title`" class="qookie-banner__title">{{ bannerLabels.title ?? 'Cookie consent' }}</h2>

      <p :id="`${id}-text`" class="qookie-banner__text">
        <slot name="message">
          {{ bannerLabels.message ?? defaultMessage }}
          <a :href="privacyPolicyHref" class="qookie-banner__link">
            {{ bannerLabels.learnMore ?? 'Learn more' }}
          </a>
        </slot>
      </p>

      <div class="qookie-banner__actions">
        <!-- Reject and Accept look the same, so that neither is suggested. -->
        <button type="button" class="qookie-banner__btn qookie-banner__btn--solid" @click="rejectAll">
          {{ bannerLabels.rejectAll ?? 'Reject all' }}
        </button>
        <button type="button" class="qookie-banner__btn qookie-banner__btn--solid" @click="acceptAll">
          {{ bannerLabels.acceptAll ?? 'Accept all' }}
        </button>
        <button type="button" class="qookie-banner__btn qookie-banner__btn--ghost" @click="openModal">
          {{ bannerLabels.manage ?? 'Manage' }}
        </button>
      </div>
    </component>
  </Transition>

  <button v-if="showSettingsButton" type="button" class="qookie-settings" @click="openModal">
    {{ settingsLabel }}
  </button>

  <!-- Outside the banner, so preferences can be reopened after a decision. -->
  <QookieModal v-if="showModal" @close="closeModal" />
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, useId, useSlots, useTemplateRef, watch } from 'vue'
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
const { decided, showBanner, showModal, acceptAll, rejectAll, openModal, closeModal } = store
const { organization, layout = 'right', settingsButton = true } = store.config
const privacyPolicyPath = store.config.privacyPolicyPath ?? '/privacy-policy'
const labels: QookieLabels = store.config.labels ?? {}
const bannerLabels = labels.banner ?? {}
const settingsLabel = labels.settings ?? labels.modal?.title ?? 'Cookie settings'

// Who, what for, and how to withdraw. Sites that translate replace all of it.
const purposes = store.categories.filter(c => !c.required).map(c => c.label).join(', ')
const defaultMessage = [
  organization ? `${organization} uses cookies to run this site` : 'This site uses cookies to work',
  purposes && ` and, if you agree, for: ${purposes}`,
  `. You can change or withdraw your choice at any time under “${settingsLabel}”.`,
].join('')

const id = `qookie-${useId()}`

// Set by vue-router and by Nuxt. Preferred over the address bar because it
// follows in-app navigation and leaves out the site's base path.
const router = getCurrentInstance()!.appContext.config.globalProperties as {
  $route?: { path: string }
  $router?: { resolve: (to: string) => { href: string } }
}

const addressPath = ref(typeof window !== 'undefined' ? window.location.pathname : '/')
const activePath = computed(() => props.currentPath ?? router.$route?.path ?? addressPath.value)
const isPrivacyPage = computed(() => trimSlash(activePath.value) === trimSlash(privacyPolicyPath))

const isDialog = layout === 'center'
// Escape closes the dialog. That is not an answer, so the next page load asks again.
const dismissed = ref(false)
const isOpen = computed(() => showBanner.value && !isPrivacyPage.value && !dismissed.value)
// Neither is true on the server, or before the saved choice has been read.
const showSettingsButton = computed(() =>
  settingsButton && (decided.value || showBanner.value) && !isOpen.value)

function closeDialog(el: Element) {
  if (isDialog) (el as HTMLDialogElement).close()
}

function onClose() {
  // Also fires when an answer or another page closed it.
  if (isOpen.value) dismissed.value = true
}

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

const slots = useSlots()
const banner = useTemplateRef<HTMLElement>('banner')
watch(banner, (el) => {
  if (!el) return
  if (isDialog) {
    (el as HTMLDialogElement).showModal()
    // Otherwise the browser picks the first link or button for the visitor.
    el.focus()
  }
  if (!getComputedStyle(el).getPropertyValue('--qookie-css')) {
    console.warn('[Qookie] The stylesheet is missing. Add: import \'@qookie-consent/vue/style.css\'')
  }
  if (store.config.debug && !organization && !bannerLabels.message && !slots.message) {
    console.warn('[Qookie] The banner does not say who is responsible for the cookies. Set `organization`.')
  }
})
</script>

<style scoped>
/* A card half way down the right side, unless a layout below says otherwise.
   Centred with margins: the slide uses `transform`. */
.qookie-banner {
  position: fixed;
  inset: 0 max(1rem, env(safe-area-inset-right, 0px)) 0 auto;
  z-index: 9999;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: calc(100% - 2rem);
  max-width: 380px;
  height: fit-content;
  max-height: calc(100vh - 2rem);
  max-height: calc(100dvh - 2rem);
  margin: auto 0;
  padding: 1.25rem;
  background: var(--qookie-bg, #ffffff);
  border: 1px solid var(--qookie-border, #e5e7eb);
  border-radius: calc(var(--qookie-radius, 6px) * 2);
  font-family: var(--qookie-font, inherit);
  /* Tells the component that this stylesheet has loaded. */
  --qookie-css: 1;
}

.qookie-banner--left {
  inset: 0 auto 0 max(1rem, env(safe-area-inset-left, 0px));
}

.qookie-banner--center {
  inset: 0;
  max-width: 480px;
  margin: auto;
  overscroll-behavior: contain;
}

/* `display` above would otherwise show a dialog that is not open. */
.qookie-banner--center:not([open]) {
  display: none;
}

/* The dialog holds focus only so that no button does. Those keep their outline. */
.qookie-banner--center:focus {
  outline: none;
}

.qookie-banner--center::backdrop {
  background: rgba(0, 0, 0, 0.45);
  /* The backdrop ignores overscroll-behavior unless it is a scroll container. */
  overflow: hidden;
  overscroll-behavior: contain;
}

.qookie-banner--bottom {
  inset: auto 0 0;
  width: auto;
  max-width: none;
  margin: 0;
  padding-bottom: max(1.25rem, env(safe-area-inset-bottom, 0px));
  border-width: 1px 0 0;
  border-radius: 0;
}

.qookie-banner__title {
  flex-shrink: 0;
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--qookie-text, #111827);
}

/* On a small screen the text scrolls, so that the buttons always show. */
.qookie-banner__text {
  min-height: 0;
  margin: 0;
  overflow-y: auto;
  overflow-wrap: anywhere;
  overscroll-behavior: contain;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--qookie-text, #374151);
}

.qookie-banner__link {
  color: var(--qookie-accent, #226845);
  text-decoration: underline;
}

.qookie-banner__actions {
  display: grid;
  flex-shrink: 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.qookie-banner__btn {
  box-sizing: border-box;
  min-height: 2.25rem;
  padding: 0.5rem 0.75rem;
  border-radius: var(--qookie-radius, 6px);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.3;
  overflow-wrap: anywhere;
  cursor: pointer;
  border: 1px solid var(--qookie-border, #d1d5db);
  transition: opacity 0.15s;
}

.qookie-banner__btn:hover {
  opacity: 0.85;
}

.qookie-banner__btn--ghost {
  grid-column: 1 / -1;
  background: transparent;
  color: var(--qookie-text, #374151);
}

.qookie-banner__btn--solid {
  background: var(--qookie-accent, #226845);
  color: var(--qookie-accent-fg, #ffffff);
  border-color: var(--qookie-accent, #226845);
}

@media (min-width: 768px) {
  .qookie-banner--bottom {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.25rem 2rem;
    align-items: center;
    padding-inline: max(1.5rem, (100% - 1200px) / 2);
  }

  .qookie-banner--bottom .qookie-banner__actions {
    grid-area: 1 / 2 / span 2;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    max-width: 480px;
  }

  .qookie-banner--bottom .qookie-banner__btn--ghost {
    grid-column: auto;
  }
}

.qookie-settings {
  position: fixed;
  bottom: max(1rem, env(safe-area-inset-bottom, 0px));
  left: max(1rem, env(safe-area-inset-left, 0px));
  z-index: 9998;
  max-width: calc(100% - 2rem);
  min-height: 2rem;
  padding: 0.375rem 0.75rem;
  background: var(--qookie-bg, #ffffff);
  color: var(--qookie-text, #374151);
  border: 1px solid var(--qookie-border, #d1d5db);
  border-radius: var(--qookie-radius, 6px);
  font-family: var(--qookie-font, inherit);
  font-size: 0.8125rem;
  cursor: pointer;
}

@media (pointer: coarse) {
  .qookie-banner__btn,
  .qookie-settings {
    min-height: 44px;
  }
}

@media print {
  .qookie-banner,
  .qookie-settings {
    display: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .qookie-slide-enter-active,
  .qookie-slide-leave-active {
    transition: transform 0.25s ease, opacity 0.25s ease;
  }

  .qookie-slide-enter-from,
  .qookie-slide-leave-to {
    transform: translateX(1rem);
    opacity: 0;
  }

  .qookie-banner--left.qookie-slide-enter-from,
  .qookie-banner--left.qookie-slide-leave-to {
    transform: translateX(-1rem);
  }

  .qookie-banner--bottom.qookie-slide-enter-from,
  .qookie-banner--bottom.qookie-slide-leave-to {
    transform: translateY(100%);
  }
}
</style>
