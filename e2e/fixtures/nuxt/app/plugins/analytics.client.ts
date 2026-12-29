// The gating recipe from packages/nuxt/README.md. Keep the two in step.
export default defineNuxtPlugin(() => {
  const { isEnabled, onWithdraw } = useCookieConsent()
  let loaded = false

  watch(() => isEnabled('analytics'), (enabled) => {
    if (!enabled || loaded) return
    loaded = true
    const script = document.createElement('script')
    script.src = '/analytics.js'
    document.head.append(script)
  }, { immediate: true })

  onWithdraw((categories) => {
    if (!categories.includes('analytics')) return
    // Delete what the script stored, with the path and domain it used.
    document.cookie = '_analytics=; path=/; max-age=0'
    // A script that has run can't be unloaded, so start again without it.
    window.location.reload()
  })
})
