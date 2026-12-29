export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@qookie-consent/nuxt'],
  qookie: {
    privacyPolicyPath: '/privacy-policy',
    categories: [
      { key: 'necessary', label: 'Necessary', description: 'Essential cookies.', required: true },
      { key: 'analytics', label: 'Analytics', description: 'How visitors use the site.' },
      { key: 'marketing', label: 'Marketing', description: 'Relevant adverts.' },
    ],
  },
})
