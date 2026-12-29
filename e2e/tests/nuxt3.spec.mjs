import { banner, button, expect, expectStyled, modal, settingsButton, stored, test } from './helpers.mjs'
import { urls } from '../playwright.config.mjs'

test.use({ baseURL: urls.nuxt3 })

// The rest of the Nuxt tests run on Nuxt 4. This only shows that the module still
// installs, renders on the server and keeps a choice on the oldest Nuxt 3 it names.
test('asks, saves the choice and lets a returning visitor withdraw it', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => window.useNuxtApp)
  expect(await page.evaluate(() => window.useNuxtApp().versions.nuxt)).toBe('3.13.0')
  await expect(banner(page)).toBeVisible()
  await expectStyled(page)
  await button(page, 'Accept all').click()
  await expect(banner(page)).toBeHidden()
  await expect.poll(() => page.evaluate(() => window.__analyticsRuns)).toBe(1)

  await page.reload()
  await expect(page.locator('#analytics')).toHaveText('true')
  await settingsButton(page).click()
  await expect(modal(page)).toBeVisible()
  await modal(page).getByRole('button', { name: 'Reject all' }).click()
  await expect(page.locator('#analytics')).toHaveText('false')
  expect((await stored(page)).preferences).toEqual({ necessary: true, analytics: false, marketing: false })
  expect(await page.evaluate(() => document.cookie)).not.toContain('_analytics')
})
