// Dev servers bundle dependencies differently from a production build. That once
// gave Astro two copies of the store, which no production test could see.
import { banner, expect, modal, test } from './helpers.mjs'
import { urls } from '../playwright.config.mjs'

for (const [name, url, settings] of [
  ['Nuxt', urls.nuxtDev, '#settings'],
  ['Astro', urls.astroDev, '#first .settings'],
]) {
  test(`${name} dev: the banner and a separate button share one store`, async ({ page }) => {
    test.setTimeout(60_000)
    // The first visit may trigger a dependency re-bundle and a reload.
    await page.goto(url)
    await expect(banner(page)).toBeVisible({ timeout: 30_000 })
    await page.waitForLoadState('networkidle')
    await expect(banner(page)).toHaveCSS('position', 'fixed')
    await page.locator('.qookie-banner__btn').first().click()
    await expect(banner(page)).toBeHidden()
    await page.locator(settings).click()
    await expect(modal(page)).toBeVisible()
  })
}
