import { banner, blockStorage, button, expect, expectInsideViewport, modal, test } from './helpers.mjs'
import { urls } from '../playwright.config.mjs'

test.use({ baseURL: urls.astro })

const accept = page => button(page, 'Alle Cookies akzeptieren')

test('the settings island reopens preferences after a decision', async ({ page }) => {
  await page.goto('/')
  await accept(page).click()
  await expect(banner(page)).toBeHidden()
  await page.locator('#first .settings').click()
  await expect(modal(page)).toBeVisible()
})

test('a returning visitor sees the saved choice in every island', async ({ page }) => {
  await page.goto('/')
  await accept(page).click()
  await page.reload()
  await expect(page.locator('#first .analytics')).toHaveText('true')
  // This island hydrates only now, long after the saved choice was loaded.
  await page.locator('#late').scrollIntoViewIfNeeded()
  await expect(page.locator('#late .analytics')).toHaveText('true')
  await expect(banner(page)).toBeHidden()
})

test('the README recipe follows accept, a return visit and withdrawal', async ({ page }) => {
  const html = page.locator('html')
  await page.goto('/')
  await expect(banner(page)).toBeVisible()
  await expect(html).not.toHaveAttribute('data-analytics', 'loaded')
  await accept(page).click()
  await expect(html).toHaveAttribute('data-analytics', 'loaded')
  await page.reload()
  await expect(html).toHaveAttribute('data-analytics', 'loaded')
  await page.locator('#first .settings').click()
  await button(page, 'Alle ablehnen').click()
  await expect(html).not.toHaveAttribute('data-analytics', 'loaded')
  await expect(page.locator('#first .decided')).toHaveText('true')
})

test('a page without the banner still knows the saved choice', async ({ page }) => {
  await page.goto('/')
  await accept(page).click()
  await page.goto('/no-banner')
  await expect(page.locator('#first .decided')).toHaveText('true')
  await expect(page.locator('#first .analytics')).toHaveText('true')
})

test('stays styled after a ClientRouter navigation', async ({ page }) => {
  await page.goto('/')
  await expect(banner(page)).toHaveCSS('position', 'fixed')
  await page.locator('#to-about').click()
  await expect(page.locator('h1')).toHaveText('About')
  await expect(banner(page)).toBeVisible()
  await expect(banner(page)).toHaveCSS('position', 'fixed')
  await button(page, 'Einstellungen verwalten').click()
  await expect(modal(page)).toBeVisible()
})

test('hides the banner on the policy page, with and without a trailing slash', async ({ page }) => {
  for (const path of ['/privacy-policy', '/privacy-policy/']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expect(banner(page)).toBeHidden()
  }
  await page.locator('#to-about').click()
  await expect(banner(page)).toBeVisible()
})

test('preferences opened on the policy page show there, not on the next page', async ({ page }) => {
  await page.goto('/privacy-policy')
  await page.locator('#first .settings').click()
  await expect(modal(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('#to-about').click()
  await expect(banner(page)).toBeVisible()
  await expect(modal(page)).toBeHidden()
})

for (const width of [320, 375]) {
  test(`keeps long labels on screen at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await expectInsideViewport(page, page.locator('.qookie-banner__btn'))
    await button(page, 'Einstellungen verwalten').click()
    await expect(modal(page)).toBeVisible()
    await expectInsideViewport(page, page.locator('.qookie-modal__toggle, .qookie-modal__btn'))
    const dialog = await modal(page).boundingBox()
    for (const toggle of await page.locator('.qookie-modal__toggle').all()) {
      const box = await toggle.boundingBox()
      expect(box.x + box.width).toBeLessThanOrEqual(dialog.x + dialog.width - 16)
    }
  })
}

test('still asks when storage is blocked', async ({ page }) => {
  await blockStorage(page)
  await page.goto('/')
  await expect(banner(page)).toBeVisible()
})
