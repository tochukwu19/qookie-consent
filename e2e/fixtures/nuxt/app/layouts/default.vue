<template>
  <div>
    <nav>
      <NuxtLink id="to-home" to="/">Home</NuxtLink>
      <NuxtLink id="to-privacy" to="/privacy-policy">Privacy</NuxtLink>
    </nav>
    <slot />
    <div style="height: 1500px" />
    <button id="settings" @click="openModal">Manage cookie preferences</button>
    <QookieBanner />
  </div>
</template>

<script setup lang="ts">
const { openModal } = useCookieConsent()
</script>
