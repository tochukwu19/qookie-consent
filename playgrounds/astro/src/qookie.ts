import { createQookie } from '@qookie-consent/vue'

// Created once (ES module singleton) and shared across every island via _app.ts.
// autoBootstrap is off — the first island that uses the store loads the saved
// choice once it has mounted.
export const qookie = createQookie({
  organization: 'Acme Ltd',
  privacyPolicyPath: '/privacy-policy',
  debug: true,
  declaredCookies: [
    { name: '_ga', category: 'analytics', description: 'Google Analytics' },
    { name: 'session', category: 'necessary', description: 'Session identifier' },
  ],
  autoBootstrap: false,
})
