// Takes the README images from the Nuxt playground: `pnpm screenshots`.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('..', import.meta.url))
const url = 'http://127.0.0.1:4310/demo'
const desktop = { width: 1280, height: 720 }
const phone = { width: 390, height: 844 }

const server = spawn('node', ['playgrounds/nuxt/.output/server/index.mjs'], {
  cwd: root, stdio: 'inherit', env: { ...process.env, HOST: '127.0.0.1', PORT: '4310' },
})
const browser = await chromium.launch({ channel: 'chrome' })

/** Opens a first visit, runs `act`, and saves what is on screen. */
async function shoot(name, viewport, act = async () => {}) {
  // Less motion, so that nothing is caught half way through sliding in.
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  await page.goto(url)
  await page.locator('.qookie-banner').waitFor()
  await act(page)
  await page.screenshot({ path: `${root}docs/images/${name}.png` })
  await page.close()
}

try {
  for (let i = 0; i < 50 && !(await fetch(url).catch(() => null))?.ok; i++) await new Promise(r => setTimeout(r, 100))
  await shoot('banner', desktop)
  await shoot('preferences', desktop, page => page.getByRole('button', { name: 'Manage' }).click())
  await shoot('phone', phone)
} finally {
  await browser.close()
  server.kill()
}
