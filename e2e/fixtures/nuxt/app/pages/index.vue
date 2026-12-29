<template>
  <main>
    <h1>Home</h1>
    <p id="decided">{{ decided }}</p>
    <p id="necessary">{{ isEnabled('necessary') }}</p>
    <p id="analytics">{{ isEnabled('analytics') }}</p>
    <p id="marketing">{{ isEnabled('marketing') }}</p>
    <button id="allow-marketing" @click="saveConsent({ marketing: true })">Allow marketing</button>
    <button id="in-handler" @click="() => useCookieConsent().openModal()">Open from a handler</button>
  </main>
</template>

<script setup lang="ts">
const { decided, isEnabled, saveConsent } = useCookieConsent()

// Async pages finish hydrating after the layout around them has mounted.
await useAsyncData('slow', () => new Promise<string>(resolve => setTimeout(resolve, 50, 'done')))
</script>
