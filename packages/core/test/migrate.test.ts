import { describe, it, expect, beforeEach, vi } from 'vitest'
import { migrateLegacyConsent } from '../src/migrate'
import type { CategoryConfig } from '../src/types'

const store: Record<string, string> = {}
const localStorageMock = {
  getItem: (key: string) => store[key] ?? null,
  setItem: (key: string, value: string) => { store[key] = value },
  removeItem: (key: string) => { delete store[key] },
}

const NEW = 'qookie:consent'
const OLD = 'cookieConsent'
const categories: CategoryConfig[] = [
  { key: 'necessary', label: 'Necessary', description: '', required: true },
  { key: 'analytics', label: 'Analytics', description: '' },
]
const legacy = { decided: true, preferences: { necessary: true, analytics: true } }

const migrate = () => migrateLegacyConsent(NEW, OLD, categories)

beforeEach(() => {
  Object.keys(store).forEach(k => delete store[k])
  vi.stubGlobal('localStorage', { ...localStorageMock })
})

describe('migrateLegacyConsent', () => {
  it('returns null when the old key does not exist', () => {
    expect(migrate()).toBeNull()
  })

  it('moves the decision and invents no consent record for it', () => {
    store[OLD] = JSON.stringify(legacy)
    expect(migrate()).toEqual(legacy)
    // Dated, because without a record nothing else says when it expires.
    expect(JSON.parse(store[NEW])).toEqual({ ...legacy, record: null, migratedAt: expect.stringMatching(/^\d{4}-/) })
    expect(store[OLD]).toBeUndefined()
  })

  it('leaves both keys alone when there is already a new decision', () => {
    const current = JSON.stringify({ decided: true, preferences: { necessary: true, analytics: false }, record: null })
    store[OLD] = JSON.stringify(legacy)
    store[NEW] = current
    expect(migrate()).toBeNull()
    expect(store[NEW]).toBe(current)
    expect(store[OLD]).toBe(JSON.stringify(legacy))
  })

  it.each([
    ['malformed JSON', '{bad json'],
    ['another library\'s value', '{"status":"allow"}'],
    ['an undecided visitor', '{"decided":false,"preferences":{"necessary":true,"analytics":false}}'],
    ['a category we do not have', '{"decided":true,"preferences":{"necessary":true,"analytics":true,"ads":true}}'],
    ['no answer for one of our categories', '{"decided":true,"preferences":{"necessary":true}}'],
  ])('ignores and keeps an old key holding %s', (_, value) => {
    store[OLD] = value
    expect(migrate()).toBeNull()
    expect(store[OLD]).toBe(value)
    expect(store[NEW]).toBeUndefined()
  })

  it('keeps the old key when the decision cannot be saved', () => {
    store[OLD] = JSON.stringify(legacy)
    vi.stubGlobal('localStorage', { ...localStorageMock, setItem: () => { throw new Error('full') } })
    expect(migrate()).toBeNull()
    expect(store[OLD]).toBe(JSON.stringify(legacy))
  })
})
