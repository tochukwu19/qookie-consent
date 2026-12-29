import { test as base, expect } from '@playwright/test'

/** Fails a test on uncaught errors and on Vue hydration mismatches. */
export const test = base.extend({
  problems: [async ({ page }, use) => {
    const problems = []
    page.on('pageerror', error => problems.push(`uncaught: ${error.message}`))
    page.on('console', (message) => {
      if (/hydration/i.test(message.text())) problems.push(message.text())
    })
    await use(problems)
    expect(problems).toEqual([])
  }, { auto: true }],
})

export { expect }

export const banner = page => page.locator('.qookie-banner')
export const modal = page => page.locator('.qookie-modal')
export const button = (page, name) => page.getByRole('button', { name, exact: true })
export const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('qookie:consent')))

export async function expectInsideViewport(page, locator) {
  const width = page.viewportSize().width
  for (const item of await locator.all()) {
    const box = await item.boundingBox()
    expect(box.x, 'left edge').toBeGreaterThanOrEqual(0)
    expect(box.x + box.width, 'right edge').toBeLessThanOrEqual(width)
  }
}

export const blockStorage = page => page.addInitScript(() => {
  Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError') } })
})
