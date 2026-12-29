<template>
  <Teleport to="body">
    <!-- A native modal dialog: the browser holds focus inside it, closes it on
         Escape, makes the page behind it inert and returns focus afterwards. -->
    <dialog
      ref="dialog"
      class="qookie-modal"
      closedby="any"
      :aria-labelledby="`${id}-title`"
      @close="$emit('close')"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
    >
      <div class="qookie-modal__header">
        <h2 :id="`${id}-title`" class="qookie-modal__title">{{ modalLabels.title ?? 'Cookie Preferences' }}</h2>
        <button type="button" class="qookie-modal__close" :aria-label="modalLabels.close ?? 'Close'" @click="dialog?.close()">
          ✕
        </button>
      </div>

      <div class="qookie-modal__body">
        <div
          v-for="(cat, index) in categories"
          :key="cat.key"
          class="qookie-modal__row"
        >
          <div class="qookie-modal__info">
            <span :id="`${id}-label-${index}`" class="qookie-modal__label">{{ cat.label }}</span>
            <p :id="`${id}-desc-${index}`" class="qookie-modal__desc">{{ cat.description }}</p>
          </div>

          <button
            type="button"
            role="switch"
            class="qookie-modal__toggle"
            :class="{ 'qookie-modal__toggle--on': draft[cat.key] }"
            :disabled="cat.required"
            :aria-checked="!!draft[cat.key]"
            :aria-labelledby="`${id}-label-${index}`"
            :aria-describedby="`${id}-desc-${index}`"
            @click="toggle(cat.key)"
          >
            <span class="qookie-modal__thumb" />
          </button>
        </div>
      </div>

      <div class="qookie-modal__footer">
        <button type="button" class="qookie-modal__btn qookie-modal__btn--ghost" @click="rejectAll">
          {{ modalLabels.rejectAll ?? 'Reject all' }}
        </button>
        <button type="button" class="qookie-modal__btn qookie-modal__btn--solid" @click="saveConsent({ ...draft })">
          {{ modalLabels.savePreferences ?? 'Save preferences' }}
        </button>
      </div>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import type { ConsentPreferences, QookieLabels } from '@qookie-consent/core'
import { useCookieConsent } from '../useCookieConsent'

defineEmits<{ close: [] }>()

const store = useCookieConsent()
const { categories, preferences, saveConsent, rejectAll } = store
const modalLabels = (store.config.labels as QookieLabels | undefined)?.modal ?? {}

const id = `qookie-${useId()}`
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

onMounted(() => dialog.value?.showModal())
// Focus goes back to where it was only if the dialog closes before it is removed.
onBeforeUnmount(() => dialog.value?.close())

// Safari has no `closedby`, so close on a press that starts and ends outside.
let pressedOutside = false

function isOutside({ clientX, clientY }: PointerEvent): boolean {
  const box = dialog.value!.getBoundingClientRect()
  return clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom
}

function onPointerDown(event: PointerEvent) {
  pressedOutside = isOutside(event)
}

function onPointerUp(event: PointerEvent) {
  if ('closedBy' in HTMLDialogElement.prototype) return
  if (pressedOutside && isOutside(event)) dialog.value?.close()
}

const draft = ref<ConsentPreferences>({ ...preferences.value })
watch(preferences, (value) => { draft.value = { ...value } })

function toggle(key: string) {
  draft.value = { ...draft.value, [key]: !draft.value[key] }
}
</script>

<style scoped>
.qookie-modal {
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 0;
  border: 0;
  background: var(--qookie-bg, #ffffff);
  border-radius: calc(var(--qookie-radius, 6px) * 2);
  width: calc(100% - 2rem);
  max-width: 480px;
  max-height: 90vh;
  flex-direction: column;
  overflow: hidden;
  font-family: var(--qookie-font, inherit);
  /* Scrolling here, or over the backdrop below, must not move the page. */
  overscroll-behavior: contain;
}

/* Only while open: `display` would otherwise show a closed dialog. */
.qookie-modal[open] {
  display: flex;
}

.qookie-modal::backdrop {
  background: rgba(0, 0, 0, 0.45);
  /* The backdrop ignores overscroll-behavior unless it is a scroll container. */
  overflow: hidden;
  overscroll-behavior: contain;
}

.qookie-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--qookie-border, #e5e7eb);
  flex-shrink: 0;
}

.qookie-modal__title {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--qookie-text, #111827);
}

.qookie-modal__close {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  color: var(--qookie-muted, #6b7280);
  padding: 0.25rem;
}

.qookie-modal__body {
  overflow-y: auto;
  overscroll-behavior: contain;
  flex: 1;
}

.qookie-modal__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--qookie-border, #f3f4f6);
}

.qookie-modal__row:last-child {
  border-bottom: none;
}

.qookie-modal__info {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.qookie-modal__label {
  display: block;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--qookie-text, #111827);
  margin-bottom: 0.25rem;
}

.qookie-modal__desc {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--qookie-muted, #6b7280);
}

/* Toggle switch */
.qookie-modal__toggle {
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 24px;
  border-radius: 12px;
  background: var(--qookie-border, #d1d5db);
  border: none;
  cursor: pointer;
  padding: 0;
  transition: background 0.2s;
}

.qookie-modal__toggle--on {
  background: var(--qookie-accent, #226845);
}

.qookie-modal__toggle:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.qookie-modal__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s;
  display: block;
  pointer-events: none;
}

.qookie-modal__toggle--on .qookie-modal__thumb {
  transform: translateX(20px);
}

.qookie-modal__footer {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: flex-end;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--qookie-border, #e5e7eb);
  flex-shrink: 0;
}

.qookie-modal__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1.25rem;
  border-radius: var(--qookie-radius, 6px);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--qookie-border, #d1d5db);
  transition: opacity 0.15s;
}

.qookie-modal__btn:hover {
  opacity: 0.85;
}

.qookie-modal__btn--ghost {
  background: transparent;
  color: var(--qookie-text, #374151);
}

.qookie-modal__btn--solid {
  background: var(--qookie-accent, #226845);
  color: var(--qookie-accent-fg, #ffffff);
  border-color: var(--qookie-accent, #226845);
}
</style>
