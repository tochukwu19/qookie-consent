import type { ConsentPreferences, ConsentRecord, StoredConsent } from './types'

// Merely touching `localStorage` throws when the browser blocks site data, and
// writing throws when it is full, so every access here is guarded.

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPreferences(value: unknown): value is ConsentPreferences {
  return isObject(value) && Object.values(value).every(v => typeof v === 'boolean')
}

function isRecord(value: unknown): value is ConsentRecord {
  return isObject(value)
    && typeof value.id === 'string'
    && typeof value.timestamp === 'string'
    && typeof value.configHash === 'string'
    && isPreferences(value.preferences)
}

/**
 * Reads and parses a consent decision (`{ decided, preferences }`), or returns
 * null when it is missing, unreadable or not in that shape.
 */
export function readDecision(
  key: string,
): { decided: boolean, preferences: ConsentPreferences, record?: unknown, migratedAt?: unknown } | null {
  if (typeof window === 'undefined') return null
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!isObject(value) || typeof value.decided !== 'boolean' || !isPreferences(value.preferences)) return null
    const { decided, preferences, record, migratedAt } = value
    return { decided, preferences, record, migratedAt }
  } catch {
    return null
  }
}

/** Reads stored consent. Anything malformed counts as no consent. */
export function readConsent(key: string): StoredConsent | null {
  const stored = readDecision(key)
  if (!stored) return null
  const { decided, preferences, record = null, migratedAt } = stored
  if (record !== null && !isRecord(record)) return null
  return typeof migratedAt === 'string'
    ? { decided, preferences, record, migratedAt }
    : { decided, preferences, record }
}

/**
 * Stores consent. Returns false when the browser refused to save it, after
 * removing any older decision: a visitor who has just withdrawn consent must be
 * asked again next time, not treated as still agreeing.
 */
export function writeConsent(key: string, consent: StoredConsent): boolean {
  if (typeof window === 'undefined') return false
  try {
    localStorage.setItem(key, JSON.stringify(consent))
    return true
  } catch {
    clearConsent(key)
    return false
  }
}

export function clearConsent(key: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(key)
  } catch {
    // Storage is blocked, so there is nothing to clear.
  }
}
