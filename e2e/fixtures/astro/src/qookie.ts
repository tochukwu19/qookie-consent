import { createQookie } from '@qookie-consent/vue'

export const qookie = createQookie({
  privacyPolicyPath: '/privacy-policy',
  autoBootstrap: false,
  categories: [
    { key: 'necessary', label: 'Unbedingt erforderlich', description: 'Für den Betrieb der Website.', required: true },
    { key: 'analytics', label: 'Datenverkehrsanalyse', description: 'Wie Besucher die Website nutzen.' },
    { key: 'marketing', label: 'Werbeeinwilligungseinstellungen', description: 'Relevante Werbung.' },
  ],
  // Long labels on purpose: these overflowed small screens.
  labels: {
    banner: {
      message: 'Wir verwenden Cookies, um Ihre Erfahrung zu verbessern.',
      learnMore: 'Mehr erfahren',
      rejectAll: 'Alle Cookies ablehnen',
      manage: 'Einstellungen verwalten',
      acceptAll: 'Alle Cookies akzeptieren',
    },
    modal: { title: 'Cookie-Einstellungen', savePreferences: 'Auswahl speichern', rejectAll: 'Alle ablehnen', close: 'Schließen' },
  },
})
