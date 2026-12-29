// The gating recipe from packages/nuxt/README.md. Keep the two in step.
export default defineNuxtPlugin(() => {
  const { isEnabled } = useCookieConsent()
  let loaded = false

  watch(() => isEnabled('analytics'), (enabled) => {
    if (enabled && !loaded) {
      loaded = true
      const script = document.createElement('script')
      script.src = '/analytics.js'
      document.head.append(script)
    } else if (!enabled && loaded) {
      // A script that has run can't be unloaded, so start again without it.
      window.location.reload()
    }
  }, { immediate: true })
})
