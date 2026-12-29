export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  // Lets the Nuxt 3 copy of this app use the app/ folder too.
  future: { compatibilityVersion: 4 },
  modules: ['@qookie-consent/nuxt'],
  qookie: {
    privacyPolicyPath: '/privacy-policy',
    organization: 'Acme Ltd',
    policyVersion: '2',
    categories: [
      { key: 'necessary', label: 'Necessary', description: 'Essential cookies.', required: true },
      { key: 'analytics', label: 'Analytics', description: 'How visitors use the site.' },
      { key: 'marketing', label: 'Marketing', description: 'Relevant adverts.' },
    ],
  },
})
