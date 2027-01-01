// Takes the README images from the Nuxt playground: `pnpm screenshots`.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url))
const url = 'http://127.0.0.1:4310/demo'
const desktop = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }
const phone = { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }

const server = spawn('node', ['playgrounds/nuxt/.output/server/index.mjs'], {
  cwd: root, stdio: 'inherit', env: { ...process.env, HOST: '127.0.0.1', PORT: '4310' },
})
const browser = await chromium.launch({ channel: 'chrome' })

/** Opens a first visit, runs `act`, and saves what is on screen. */
async function shoot(name, screen, act = async () => {}) {
  // Less motion, so that nothing is caught half way through sliding in.
  const page = await browser.newPage({ ...screen, reducedMotion: 'reduce' })
  await page.goto(url)
  await page.locator('.qookie-banner').waitFor()
  await page.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('.demo img').decode()]))
  await act(page)
  // In full colour the photo makes these about twice the size, and looks the same.
  await sharp(await page.screenshot()).png({ palette: true, quality: 100, effort: 10 }).toFile(`${root}docs/images/${name}.png`)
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
