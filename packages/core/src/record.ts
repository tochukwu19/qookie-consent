import type { CategoryConfig, ConsentPreferences, ConsentRecord } from './types'

function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// Deterministic hash of category keys + required flags.
// Changes when the category config is updated so stale consent can be detected.
export function hashConfig(categories: CategoryConfig[]): string {
  const str = categories.map(c => `${c.key}:${String(c.required ?? false)}`).join(',')
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i)
    hash = hash & hash
  }
  return (hash >>> 0).toString(16)
}

export function buildConsentRecord(
  preferences: ConsentPreferences,
  categories: CategoryConfig[],
  version: string,
  policyVersion?: string,
): ConsentRecord {
  return {
    id: uuid(),
    timestamp: new Date().toISOString(),
    configHash: hashConfig(categories),
    bannerVersion: version,
    ...(policyVersion ? { policyVersion: String(policyVersion) } : {}),
    preferences,
  }
}

/** True when the choice was about other categories or another policy version. */
export function isConsentStale(
  record: ConsentRecord,
  categories: CategoryConfig[],
  policyVersion?: string,
): boolean {
  return record.configHash !== hashConfig(categories)
    // Compared as text: a version set through an environment variable can be a number.
    || String(record.policyVersion ?? '') !== String(policyVersion ?? '')
}

/** True when `date` is more than `days` ago, missing or unreadable. */
export function isExpired(date: string | undefined, days: number): boolean {
  const given = Date.parse(date ?? '')
  return Number.isNaN(given) || Date.now() - given > days * 24 * 60 * 60 * 1000
}
