import { defineConfig } from '@playwright/test'
import { join } from 'node:path'
import { appsDir } from './paths.mjs'

const nuxt = join(appsDir, 'nuxt')
const nuxt3 = join(appsDir, 'nuxt3')
const astro = join(appsDir, 'astro')
const host = '127.0.0.1'

export const urls = {
  nuxt: `http://${host}:4301`,
  nuxtBase: `http://${host}:4302`,
  astro: `http://${host}:4303`,
  nuxtDev: `http://${host}:4304`,
  astroDev: `http://${host}:4305`,
  nuxtBottom: `http://${host}:4306`,
  nuxt3: `http://${host}:4307`,
}

const server = (command, cwd, url, env = {}) => ({
  command,
  cwd,
  url,
  env: { NUXT_TELEMETRY_DISABLED: '1', ASTRO_TELEMETRY_DISABLED: '1', ...env },
  timeout: 60_000,
  reuseExistingServer: false,
})

export default defineConfig({
  testDir: './tests',
  outputDir: join(appsDir, '..', 'results'),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  timeout: 20_000,
  expect: { timeout: 4_000 },
  reporter: [['list']],
  use: { channel: 'chrome', actionTimeout: 4_000 },
  webServer: [
    server('node .output/server/index.mjs', nuxt, urls.nuxt, { PORT: '4301', HOST: host }),
    server('node .output/server/index.mjs', nuxt, `${urls.nuxtBase}/shop/`, {
      PORT: '4302', HOST: host, NUXT_APP_BASE_URL: '/shop/', NUXT_PUBLIC_QOOKIE_LAYOUT: 'center',
    }),
    server('node .output/server/index.mjs', nuxt, urls.nuxtBottom, {
      PORT: '4306', HOST: host, NUXT_PUBLIC_QOOKIE_LAYOUT: 'bottom', NUXT_PUBLIC_QOOKIE_SETTINGS_BUTTON: 'false',
    }),
    server('node .output/server/index.mjs', nuxt3, urls.nuxt3, { PORT: '4307', HOST: host }),
    server(`pnpm exec astro preview --port 4303 --host ${host}`, astro, urls.astro),
    server(`pnpm exec nuxt dev --port 4304 --host ${host}`, nuxt, urls.nuxtDev),
    server(`pnpm exec astro dev --port 4305 --host ${host}`, astro, urls.astroDev),
  ],
})
