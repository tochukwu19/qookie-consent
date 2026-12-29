import type { CategoryConfig, ConsentPreferences } from './types'
import { clearConsent, readConsent, readDecision, writeConsent } from './storage'

export interface LegacyConsent {
  decided: boolean
  preferences: ConsentPreferences
}

/**
 * Moves a `{ decided, preferences }` decision from an older key to `newKey`.
 *
 * It is stored without a consent record: the old data doesn't say when or to
 * what the visitor agreed, and a record made now would claim something false.
 * Returns null, leaving the old key in place, when there is no usable decision,
 * when it doesn't cover exactly today's categories, or when it can't be saved.
 */
export function migrateLegacyConsent(
  newKey: string,
  legacyKey: string,
  categories: CategoryConfig[],
): LegacyConsent | null {
  if (readConsent(newKey)) return null

  const legacy = readDecision(legacyKey)
  if (!legacy?.decided || !coversCategories(legacy.preferences, categories)) return null

  const { decided, preferences } = legacy
  const migratedAt = new Date().toISOString()
  if (!writeConsent(newKey, { decided, preferences, record: null, migratedAt })) return null
  clearConsent(legacyKey)
  return { decided, preferences }
}

/** True when the preferences hold an answer for each category and no others. */
export function coversCategories(preferences: ConsentPreferences, categories: CategoryConfig[]): boolean {
  return Object.keys(preferences).length === categories.length
    && categories.every(c => c.key in preferences)
}
