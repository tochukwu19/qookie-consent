export default defineNuxtRouteMiddleware(() => {
  useCookieConsent().isEnabled('analytics')
})
