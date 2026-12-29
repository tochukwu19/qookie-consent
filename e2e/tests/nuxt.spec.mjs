import { banner, blockStorage, button, expect, expectInsideViewport, modal, stored, test } from './helpers.mjs'
import { urls } from '../playwright.config.mjs'

test.use({ baseURL: urls.nuxt })

test.describe('first visit', () => {
  test('asks for consent without a hydration mismatch', async ({ page }) => {
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await expect(page.locator('#decided')).toHaveText('false')
  })

  test('contacts no other site before a choice', async ({ page }) => {
    const external = []
    page.on('request', r => !r.url().startsWith(urls.nuxt) && !r.url().startsWith('data:') && external.push(r.url()))
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect(external).toEqual([])
  })

  test('shows only the configured categories and stores only those', async ({ page }) => {
    await page.goto('/')
    await button(page, 'Manage').click()
    await expect(page.locator('.qookie-modal__label')).toHaveText(['Necessary', 'Analytics', 'Marketing'])
    await button(page, 'Close').click()
    await button(page, 'Accept all').click()
    expect((await stored(page)).preferences).toEqual({ necessary: true, analytics: true, marketing: true })
  })

  for (const width of [320, 375]) {
    test(`keeps every button on screen at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 })
      await page.goto('/')
      await expect(banner(page)).toBeVisible()
      await expectInsideViewport(page, page.locator('.qookie-banner__btn'))
    })
  }
})

test.describe('changing your mind', () => {
  test('the settings button reopens preferences after a decision', async ({ page }) => {
    await page.goto('/')
    await button(page, 'Accept all').click()
    await expect(banner(page)).toBeHidden()
    await page.locator('#settings').click()
    await expect(modal(page)).toBeVisible()
    await page.getByRole('switch', { name: 'Marketing' }).click()
    await button(page, 'Save preferences').click()
    await expect(modal(page)).toBeHidden()
    expect((await stored(page)).preferences).toEqual({ necessary: true, analytics: true, marketing: false })
  })

  test('a returning visitor sees the saved choice and can change it', async ({ page }) => {
    await page.goto('/')
    await button(page, 'Accept all').click()
    await page.reload()
    await expect(page.locator('#analytics')).toHaveText('true')
    await expect(banner(page)).toBeHidden()
    await page.locator('#settings').click()
    await expect(modal(page)).toBeVisible()
  })

  test('the README recipe follows accept, late accept and withdrawal', async ({ page }) => {
    const runs = () => page.evaluate(() => window.__analyticsRuns ?? 0)
    await page.goto('/')
    await button(page, 'Reject all').click()
    await expect(page.locator('#decided')).toHaveText('true')
    expect(await runs()).toBe(0)

    await page.locator('#settings').click()
    await page.getByRole('switch', { name: 'Analytics' }).click()
    await button(page, 'Save preferences').click()
    await expect.poll(runs).toBe(1)

    await page.locator('#settings').click()
    await button(page, 'Reject all').click()
    await expect.poll(runs).toBe(0)
    await expect(page.locator('#analytics')).toHaveText('false')
  })

  test('a partial saveConsent keeps required categories on', async ({ page }) => {
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await page.locator('#allow-marketing').click()
    await expect(page.locator('#marketing')).toHaveText('true')
    await expect(page.locator('#necessary')).toHaveText('true')
    expect((await stored(page)).preferences).toEqual({ necessary: true, analytics: false, marketing: true })
  })

  test('useCookieConsent works inside an event handler', async ({ page }) => {
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await page.locator('#in-handler').click()
    await expect(modal(page)).toBeVisible()
  })
})

test.describe('preferences dialog', () => {
  test('holds keyboard focus, closes on Escape and gives focus back', async ({ page }) => {
    await page.goto('/')
    await button(page, 'Manage').click()
    await expect(modal(page)).toBeVisible()
    for (let i = 0; i < 10; i++) {
      const place = await page.evaluate(() => {
        const el = document.activeElement
        // A native dialog lets Tab reach the browser's own controls, seen as body.
        return el === document.body || !!el.closest('.qookie-modal') ? 'inside' : el.outerHTML
      })
      expect(place).toBe('inside')
      await page.keyboard.press('Tab')
    }
    await page.keyboard.press('Escape')
    await expect(modal(page)).toBeHidden()
    await expect(button(page, 'Manage')).toBeFocused()
  })

  test('closes when the backdrop is clicked, not when its content is', async ({ page }) => {
    await page.goto('/')
    await button(page, 'Manage').click()
    await page.locator('.qookie-modal__title').click()
    await expect(modal(page)).toBeVisible()
    await page.mouse.click(5, 5)
    await expect(modal(page)).toBeHidden()
  })

  test('keeps the page still behind it', async ({ page }) => {
    await page.goto('/')
    await button(page, 'Manage').click()
    await expect(modal(page)).toBeVisible()
    await page.mouse.move(5, 5)
    await page.mouse.wheel(0, 600)
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
})

test.describe('privacy policy page', () => {
  test('hides the banner there and shows it again elsewhere', async ({ page }) => {
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await page.locator('#to-privacy').click()
    await expect(page.locator('h1')).toHaveText('Privacy policy')
    await expect(banner(page)).toBeHidden()
    await page.locator('#to-home').click()
    await expect(banner(page)).toBeVisible()
  })

  test('landing there first still asks on the next page', async ({ page }) => {
    await page.goto('/privacy-policy')
    await page.waitForLoadState('networkidle')
    await expect(banner(page)).toBeHidden()
    await page.locator('#to-home').click()
    await expect(banner(page)).toBeVisible()
  })

  test('a trailing slash makes no difference', async ({ page }) => {
    await page.goto('/privacy-policy/')
    await page.waitForLoadState('networkidle')
    await expect(banner(page)).toBeHidden()
  })

  test('the policy link and page check respect app.baseURL', async ({ page }) => {
    await page.goto(`${urls.nuxtBase}/shop/`)
    await expect(page.locator('.qookie-banner__link')).toHaveAttribute('href', '/shop/privacy-policy')
    await page.goto(`${urls.nuxtBase}/shop/privacy-policy`)
    await page.waitForLoadState('networkidle')
    await expect(banner(page)).toBeHidden()
  })
})

test.describe('unusual storage', () => {
  test('leaves another tool\'s cookieConsent key alone', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('cookieConsent', '{"status":"allow"}'))
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await page.reload()
    await expect(page.locator('h1')).toHaveText('Home')
    await expect(banner(page)).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('cookieConsent'))).toBe('{"status":"allow"}')
  })

  for (const [name, value] of Object.entries({
    'a record without preferences': '{"record":{"id":"x"}}',
    'a wrong shape': '{"decided":"yes","preferences":["analytics"]}',
    'text that is not JSON': 'allow',
    'null': 'null',
  })) {
    test(`asks again when the saved data is ${name}`, async ({ page }) => {
      await page.addInitScript(v => sessionStorage.seeded || (sessionStorage.seeded = localStorage.setItem('qookie:consent', v) ?? '1'), value)
      await page.goto('/')
      await expect(page.locator('h1')).toHaveText('Home')
      await expect(banner(page)).toBeVisible()
      await button(page, 'Reject all').click()
      await page.reload()
      await expect(page.locator('#decided')).toHaveText('true')
    })
  }

  test('still asks, and applies the choice, when storage is blocked', async ({ page }) => {
    await blockStorage(page)
    await page.goto('/')
    await button(page, 'Accept all').click()
    await expect(page.locator('#analytics')).toHaveText('true')
    await expect(banner(page)).toBeHidden()
  })

  test('applies the choice when storage is full', async ({ page }) => {
    await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') } })
    await page.goto('/')
    await button(page, 'Accept all').click()
    await expect(page.locator('#analytics')).toHaveText('true')
  })
})

test('is styled under a nonce-based Content-Security-Policy', async ({ page }) => {
  await page.route(`${urls.nuxt}/`, async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(/<(style|script)(?=[\s>])/g, '<$1 nonce="e2e"')
    await route.fulfill({
      response,
      body,
      headers: { ...response.headers(), 'content-security-policy': "style-src 'self' 'nonce-e2e'; script-src 'self' 'nonce-e2e'" },
    })
  })
  await page.goto('/')
  await expect(banner(page)).toHaveCSS('position', 'fixed')
})
