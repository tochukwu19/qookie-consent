<template>
  <div :id="id">
    <span class="decided">{{ decided }}</span>
    <span class="analytics">{{ isEnabled('analytics') }}</span>
    <button class="settings" @click="openModal">Cookie-Einstellungen öffnen</button>
  </div>
</template>

<script setup lang="ts">
import { useCookieConsent } from '@qookie-consent/vue'

defineProps<{ id: string }>()
const { decided, isEnabled, openModal } = useCookieConsent()
</script>
