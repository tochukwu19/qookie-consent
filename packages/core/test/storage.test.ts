import { describe, it, expect, beforeEach, vi } from 'vitest'
import { readConsent, writeConsent, clearConsent } from '../src/storage'
import type { ConsentRecord, StoredConsent } from '../src/types'

const store: Record<string, string> = {}
const localStorageMock = {
  getItem: (key: string) => store[key] ?? null,
  setItem: (key: string, value: string) => { store[key] = value },
  removeItem: (key: string) => { delete store[key] },
}

beforeEach(() => {
  Object.keys(store).forEach(k => delete store[k])
  vi.stubGlobal('localStorage', localStorageMock)
})

const makeRecord = (): StoredConsent & { record: ConsentRecord } => ({
  decided: true,
  preferences: { necessary: true, analytics: false },
  record: {
    id: 'test-id',
    timestamp: '2026-01-01T00:00:00.000Z',
    configHash: 'abc123',
    bannerVersion: '0.1.0',
    preferences: { necessary: true, analytics: false },
  },
})

describe('readConsent', () => {
  it('returns null when key is absent', () => {
    expect(readConsent('qookie:consent')).toBeNull()
  })

  it('parses and returns stored data', () => {
    const data = makeRecord()
    store['qookie:consent'] = JSON.stringify(data)
    expect(readConsent('qookie:consent')).toEqual(data)
  })

  it('returns null on malformed JSON', () => {
    store['qookie:consent'] = '{bad json'
    expect(readConsent('qookie:consent')).toBeNull()
  })

  it('reads a migrated decision, which has no record', () => {
    const data = { ...makeRecord(), record: null }
    store['qookie:consent'] = JSON.stringify(data)
    expect(readConsent('qookie:consent')).toEqual(data)
  })

  it.each([
    ['null', 'null'],
    ['a string', '"allow"'],
    ['an array', '[]'],
    ['no preferences', '{"decided":true,"record":null}'],
    ['a list of preferences', '{"decided":true,"preferences":["analytics"],"record":null}'],
    ['preferences that are not booleans', '{"decided":true,"preferences":{"analytics":"yes"},"record":null}'],
    ['a decision that is not a boolean', '{"decided":"yes","preferences":{},"record":null}'],
    ['a broken record', '{"decided":true,"preferences":{},"record":{"id":"x"}}'],
  ])('returns null for %s', (_, value) => {
    store['qookie:consent'] = value
    expect(readConsent('qookie:consent')).toBeNull()
  })
})

describe('writeConsent', () => {
  it('serialises and stores the record', () => {
    const data = makeRecord()
    expect(writeConsent('qookie:consent', data)).toBe(true)
    expect(JSON.parse(store['qookie:consent'])).toEqual(data)
  })
})

describe('clearConsent', () => {
  it('removes the key from storage', () => {
    store['qookie:consent'] = '{}'
    clearConsent('qookie:consent')
    expect(store['qookie:consent']).toBeUndefined()
  })
})

describe('when the browser refuses storage', () => {
  it('survives localStorage itself throwing', () => {
    vi.stubGlobal('localStorage', new Proxy({}, { get() { throw new Error('denied') } }))
    expect(readConsent('qookie:consent')).toBeNull()
    expect(writeConsent('qookie:consent', makeRecord())).toBe(false)
    expect(() => clearConsent('qookie:consent')).not.toThrow()
  })

  it('reports a write that failed because storage is full, and drops the older decision', () => {
    store['qookie:consent'] = JSON.stringify(makeRecord())
    vi.stubGlobal('localStorage', { ...localStorageMock, setItem: () => { throw new Error('full') } })
    expect(writeConsent('qookie:consent', makeRecord())).toBe(false)
    expect(store['qookie:consent']).toBeUndefined()
  })
})
