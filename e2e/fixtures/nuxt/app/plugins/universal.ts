// Reading consent in a plugin must also work while rendering on the server.
export default defineNuxtPlugin(() => {
  useCookieConsent().isEnabled('analytics')
})
