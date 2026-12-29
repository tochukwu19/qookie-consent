import { banner, button, expect, expectAcrossMiddle, expectInsideViewport, expectSameLook, modal, settingsButton, stored, test } from './helpers.mjs'
import { urls } from '../playwright.config.mjs'

const layouts = {
  right: `${urls.nuxt}/`,
  left: `${urls.astro}/`,
  center: `${urls.nuxtBase}/shop/`,
  bottom: `${urls.nuxtBottom}/`,
}

// GAID 2025, Article 7(l): across the middle, left or right, not at the bottom.
for (const layout of ['right', 'left', 'center']) {
  for (const width of [1280, 375]) {
    test(`${layout} lies across the middle of a ${width}px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 720 })
      await page.goto(layouts[layout])
      await expect(banner(page)).toBeVisible()
      await page.waitForTimeout(400) // the slide
      const box = await expectAcrossMiddle(page)
      if (width < 400) return expect(box.width).toBeGreaterThan(width * 0.85)
      const [left, right] = [box.x, width - box.x - box.width]
      if (layout === 'left') expect(left).toBeLessThan(40)
      if (layout === 'right') expect(right).toBeLessThan(40)
      if (layout === 'center') expect(Math.abs(left - right)).toBeLessThan(2)
    })
  }
}

for (const [layout, url] of Object.entries(layouts)) {
  for (const [width, height] of [[320, 568], [667, 375], [1280, 720]]) {
    test(`${layout} shows both answers without scrolling at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(url)
      await expect(banner(page)).toBeVisible()
      await page.waitForTimeout(400)
      const buttons = page.locator('.qookie-banner__btn')
      await expectInsideViewport(page, buttons)
      const card = await banner(page).boundingBox()
      for (const item of await buttons.all()) {
        const box = await item.boundingBox()
        expect(box.y).toBeGreaterThanOrEqual(card.y)
        expect(box.y + box.height).toBeLessThanOrEqual(Math.min(height, card.y + card.height))
      }
      await expectSameLook(buttons.nth(0), buttons.nth(1))
      expect(await page.locator('.qookie-banner__text').evaluate(el => el.clientHeight)).toBeGreaterThan(20)
    })
  }
}

test('side cards leave the page usable', async ({ page }) => {
  await page.goto(layouts.right)
  await expect(banner(page)).toBeVisible()
  await page.locator('#allow-marketing').click()
  await expect(banner(page)).toBeHidden()
})

test.describe('center', () => {
  test('is a modal dialog that takes focus, named and described by its text', async ({ page }) => {
    await page.goto(layouts.center)
    const dialog = page.getByRole('dialog', { name: 'Cookie consent' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toBeFocused()
    await expect(dialog).toHaveAccessibleDescription(/Acme Ltd/)
    expect(await dialog.evaluate(el => el.matches(':modal'))).toBe(true)
  })

  test('Escape closes it without recording a choice, and it asks again next time', async ({ page }) => {
    await page.goto(layouts.center)
    await expect(banner(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(banner(page)).toBeHidden()
    expect(await stored(page)).toBeNull()
    await expect(settingsButton(page)).toBeVisible()
    await page.locator('#settings').click() // the page is usable again
    await expect(modal(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await page.reload()
    await expect(banner(page)).toBeVisible()
  })

  test('preferences open over it, and closing them returns to it', async ({ page }) => {
    await page.goto(layouts.center)
    await button(page, 'Manage').click()
    await expect(modal(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(modal(page)).toBeHidden()
    await expect(banner(page)).toBeVisible()
    await expect(button(page, 'Manage')).toBeFocused()
    await button(page, 'Manage').click()
    await button(page, 'Save preferences').click()
    await expect(banner(page)).toBeHidden()
    await page.locator('#settings').click()
    await expect(modal(page)).toBeVisible()
  })

  test('its policy link leads to a page without it', async ({ page }) => {
    await page.goto(layouts.center)
    await page.locator('.qookie-banner__link').click()
    await expect(page.locator('h1')).toHaveText('Privacy policy')
    await expect(settingsButton(page)).toBeVisible()
    await expect(banner(page)).toBeHidden()
    await page.locator('#to-home').click()
    await expect(banner(page)).toBeVisible()
  })
})

test('the settings button can be turned off', async ({ page }) => {
  await page.goto(layouts.bottom)
  await button(page, 'Accept all').click()
  await expect(banner(page)).toBeHidden()
  await expect(settingsButton(page)).toHaveCount(0)
  await page.locator('#settings').click()
  await expect(modal(page)).toBeVisible()
})

test('nothing slides for visitors who ask for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(layouts.right)
  await expect(banner(page)).toBeVisible()
  expect(await banner(page).evaluate(el => el.getAnimations().length)).toBe(0)
})
