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

export const settingsButton = page => page.locator('.qookie-settings')

/** `position: fixed` proves nothing for a modal dialog: the browser sets it. */
export const expectStyled = page => expect(page.locator('.qookie-banner__text')).toHaveCSS('font-size', '14px')

export async function expectAcrossMiddle(page) {
  const box = await banner(page).boundingBox()
  const middle = page.viewportSize().height / 2
  expect(box.y, 'top edge').toBeLessThan(middle)
  expect(box.y + box.height, 'bottom edge').toBeGreaterThan(middle)
  return box
}

/** Changes the saved consent, as if it had been given at another time. */
export const editStored = (page, change) => page.evaluate((c) => {
  const saved = JSON.parse(localStorage.getItem('qookie:consent'))
  Object.assign(saved.record, c)
  localStorage.setItem('qookie:consent', JSON.stringify(saved))
}, change)

export const daysAgo = days => new Date(Date.now() - days * 86_400_000).toISOString()

/** Everything that makes one button look more important than another. */
export async function expectSameLook(first, second) {
  const look = locator => locator.evaluate((el) => {
    const s = getComputedStyle(el)
    const { width, height } = el.getBoundingClientRect()
    return {
      width: Math.round(width), height: Math.round(height),
      color: s.color, background: s.backgroundColor, border: s.border, opacity: s.opacity,
      font: `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, decoration: s.textDecorationLine, shadow: s.boxShadow,
    }
  })
  expect(await look(first)).toEqual(await look(second))
}

/** WCAG contrast between an element's background and that of the dialog behind it. */
export const contrast = (locator, behind) => locator.evaluate((el, selector) => {
  const luminance = (node) => {
    const [r, g, b] = getComputedStyle(node).backgroundColor.match(/[\d.]+/g).map((v) => {
      const c = v / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [a, b] = [luminance(el), luminance(document.querySelector(selector))].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}, behind)
