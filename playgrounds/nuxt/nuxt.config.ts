import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@qookie-consent/nuxt'],

  qookie: {
    storageKey: 'qookie:consent',
    organization: 'Acme Ltd',
    privacyPolicyPath: '/privacy-policy',
    declaredCookies: [
      { name: '_ga', category: 'analytics', description: 'Google Analytics' },
      { name: '_gid', category: 'analytics', description: 'Google Analytics session' },
      { name: 'session', category: 'necessary', description: 'Session identifier' },
    ],
  },
})
