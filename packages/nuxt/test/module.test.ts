import { readFileSync } from 'node:fs'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import pkg from '../package.json'

// Mock @nuxt/kit so defineNuxtModule returns the definition verbatim and the
// registration helpers become spies we can assert on.
const addPlugin = vi.fn()
const addComponent = vi.fn()
const addImports = vi.fn()

vi.mock('@nuxt/kit', () => ({
  defineNuxtModule: (def: unknown) => def,
  createResolver: () => ({ resolve: (p: string) => p }),
  addPlugin,
  addComponent,
  addImports,
}))

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mod = (await import('../src/module')).default as any

interface NuxtStub {
  options: {
    app: { head: { style?: unknown[]; link?: unknown[] } }
    runtimeConfig: { public: Record<string, unknown> }
    build: { transpile: string[] }
    css: string[]
  }
}

function makeNuxt(): NuxtStub {
  return {
    options: {
      app: { head: {} },
      runtimeConfig: { public: {} },
      build: { transpile: [] },
      css: ['site.css'],
    },
  }
}

function runSetup(overrides: Record<string, unknown> = {}) {
  const nuxt = makeNuxt()
  mod.setup({ ...mod.defaults, ...overrides }, nuxt)
  return nuxt
}

beforeEach(() => {
  addPlugin.mockClear()
  addComponent.mockClear()
  addImports.mockClear()
})

describe('module meta + defaults', () => {
  it('uses the qookie config key', () => {
    expect(mod.meta.configKey).toBe('qookie')
  })

  it('gives Nuxt the same name and version range as npm', () => {
    expect(mod.meta.name).toBe(pkg.name)
    expect(mod.meta.compatibility.nuxt).toBe(pkg.peerDependencies.nuxt)
  })

  it('has no categories in its defaults, which Nuxt would add to the site\'s own', () => {
    expect(mod.defaults.categories).toBeUndefined()
  })
})

describe('categories', () => {
  const keys = (overrides = {}) => {
    const cfg = runSetup(overrides).options.runtimeConfig.public.qookie as { categories: { key: string }[] }
    return cfg.categories.map(c => c.key)
  }

  it('falls back to the four default categories', () => {
    expect(keys()).toEqual(['necessary', 'analytics', 'functional', 'marketing'])
    expect(keys({ categories: [] })).toHaveLength(4)
  })

  it('uses only the site\'s categories when it lists any', () => {
    expect(keys({ categories: [{ key: 'necessary' }, { key: 'ads' }] })).toEqual(['necessary', 'ads'])
  })

  it('keeps the first of two categories with the same key', () => {
    expect(keys({ categories: [{ key: 'ads' }, { key: 'necessary' }, { key: 'ads' }] })).toEqual(['ads', 'necessary'])
  })
})

describe('stylesheet', () => {
  it('is added before the site\'s own CSS', () => {
    const { css } = runSetup().options
    expect(css[0]).toMatch(/style\.css$/)
    expect(css[1]).toBe('site.css')
  })
})

describe('runtime config', () => {
  it('writes public.qookie with moduleVersion and default labels', () => {
    const nuxt = runSetup()
    const cfg = nuxt.options.runtimeConfig.public.qookie as Record<string, unknown>
    expect(cfg.storageKey).toBe('qookie:consent')
    expect(cfg.moduleVersion).toBeTruthy()
    expect(cfg.labels).toEqual({})
  })

  // Nuxt replaces a runtime value from the environment only if the key exists.
  it.each(['organization', 'policyVersion', 'layout', 'settingsButton', 'expiresAfterDays'])('always defines %s', (key) => {
    const cfg = runSetup().options.runtimeConfig.public.qookie as Record<string, unknown>
    expect(cfg[key]).toBeDefined()
  })

  // The plugin copies options to the store by hand, so a new one is easily lost.
  it('has a line in the plugin for every runtime option', () => {
    const plugin = readFileSync(new URL('../src/runtime/plugins/cookie.ts', import.meta.url), 'utf8')
    const { loadPoppins: _, ...options } = mod.defaults
    for (const key of [...Object.keys(options), 'legacyStorageKey', 'categories', 'labels', 'moduleVersion']) {
      expect(plugin).toContain(`${key}: config.${key}`)
    }
  })

  it('does not leak the build-only font options into runtime config', () => {
    const nuxt = runSetup()
    const cfg = nuxt.options.runtimeConfig.public.qookie as Record<string, unknown>
    expect(cfg.fontFamily).toBeUndefined()
    expect(cfg.loadPoppins).toBeUndefined()
  })
})

describe('font head injection', () => {
  it('adds nothing by default', () => {
    expect(runSetup().options.app.head).toEqual({})
  })

  it('sets --qookie-font without loading anything when given a font', () => {
    const { head } = runSetup({ fontFamily: 'Inter' }).options.app
    expect(head.style).toEqual([{ innerHTML: ':root { --qookie-font: Inter; }' }])
    expect(head.link).toBeUndefined()
  })

  it('loads and uses Poppins only when asked', () => {
    const { head } = runSetup({ loadPoppins: true }).options.app
    expect(head.style).toEqual([{ innerHTML: ":root { --qookie-font: 'Poppins', sans-serif; }" }])
    expect(head.link?.length).toBeGreaterThan(0)
  })
})

describe('registration wires to @qookie-consent/vue', () => {
  it('transpiles the framework-agnostic packages', () => {
    const nuxt = runSetup()
    expect(nuxt.options.build.transpile).toContain('@qookie-consent/vue')
    expect(nuxt.options.build.transpile).toContain('@qookie-consent/core')
  })

  it('registers the universal plugin', () => {
    runSetup()
    expect(addPlugin).toHaveBeenCalledOnce()
    expect(addPlugin.mock.calls[0][0]).toContain('runtime/plugins/cookie')
  })

  it('registers the components from @qookie-consent/vue', () => {
    runSetup()
    const names = addComponent.mock.calls.map(c => c[0])
    expect(names).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'QookieBanner', filePath: '@qookie-consent/vue', export: 'QookieBanner' }),
        expect.objectContaining({ name: 'QookieModal', filePath: '@qookie-consent/vue', export: 'QookieModal' }),
      ]),
    )
  })

  it('auto-imports useCookieConsent from @qookie-consent/vue', () => {
    runSetup()
    expect(addImports).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'useCookieConsent', from: '@qookie-consent/vue' }),
    )
  })
})
