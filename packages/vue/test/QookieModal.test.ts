import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createQookie, defaultCategories } from '../src/createQookie'
import { _resetStore } from '../src/context'
import type { QookieOptions } from '../src/createQookie'
import type { ConsentStore } from '@qookie-consent/core'
import QookieModal from '../src/components/QookieModal.vue'

function setupStore(opts: QookieOptions = {}): ConsentStore {
  _resetStore()
  localStorage.clear()
  const { store } = createQookie({ categories: defaultCategories, ...opts })
  store.showModal.value = true
  store.preferences.value = { necessary: true, analytics: false, functional: false, marketing: false }
  return store
}

const mountModal = () =>
  mount(QookieModal, {
    global: { stubs: { Teleport: true } },
    attachTo: document.body,
  })

let store: ConsentStore

beforeEach(() => {
  store = setupStore()
})

describe('QookieModal', () => {
  it('renders a row for each category', () => {
    expect(mountModal().findAll('.qookie-modal__row')).toHaveLength(defaultCategories.length)
  })

  it('the necessary category toggle is disabled', () => {
    expect(mountModal().findAll('.qookie-modal__toggle').at(0)!.attributes('disabled')).toBeDefined()
  })

  it('non-required toggles are not disabled', () => {
    const toggles = mountModal().findAll('.qookie-modal__toggle')
    for (let i = 1; i < toggles.length; i++) {
      expect(toggles.at(i)!.attributes('disabled')).toBeUndefined()
    }
  })

  it('clicking a non-required toggle flips its visual state', async () => {
    const wrapper = mountModal()
    const toggle = () => wrapper.findAll('.qookie-modal__toggle').at(1)!
    expect(toggle().classes()).not.toContain('qookie-modal__toggle--on')
    await toggle().trigger('click')
    await flushPromises()
    expect(toggle().classes()).toContain('qookie-modal__toggle--on')
  })

  it('clicking a required toggle does not change its state', async () => {
    const wrapper = mountModal()
    const necessaryToggle = wrapper.findAll('.qookie-modal__toggle').at(0)!
    const before = necessaryToggle.classes().includes('qookie-modal__toggle--on')
    await necessaryToggle.trigger('click')
    expect(necessaryToggle.classes().includes('qookie-modal__toggle--on')).toBe(before)
  })

  it('Save preferences calls saveConsent with the draft', async () => {
    const spy = vi.spyOn(store, 'saveConsent')
    const wrapper = mountModal()
    await wrapper.findAll('.qookie-modal__toggle').at(1)!.trigger('click')
    await wrapper.findAll('.qookie-modal__btn').at(1)!.trigger('click')
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ analytics: true }))
  })

  it('Reject all calls rejectAll', async () => {
    const spy = vi.spyOn(store, 'rejectAll')
    const wrapper = mountModal()
    await wrapper.findAll('.qookie-modal__btn').at(0)!.trigger('click')
    expect(spy).toHaveBeenCalledOnce()
  })

  it('close button emits the close event', async () => {
    const wrapper = mountModal()
    await wrapper.find('.qookie-modal__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('opens as a modal dialog named by its title', () => {
    const dialog = mountModal().find('dialog')
    expect(dialog.attributes('open')).toBeDefined()
    expect(document.getElementById(dialog.attributes('aria-labelledby')!)!.textContent).toBe('Cookie Preferences')
  })

  // For browsers without `closedby`, which includes jsdom. Its layout boxes are
  // all empty at 0,0, so any other point is outside the dialog.
  it.each([
    ['closes on a press that starts and ends outside', [9, 9], [9, 9], true],
    ['stays open when a drag from inside ends outside', [0, 0], [9, 9], false],
    ['stays open on a press inside', [0, 0], [0, 0], false],
  ])('%s', (_, down, up, closes) => {
    const wrapper = mountModal()
    const dialog = wrapper.find('dialog').element
    dialog.dispatchEvent(new MouseEvent('pointerdown', { clientX: down[0], clientY: down[1] }))
    dialog.dispatchEvent(new MouseEvent('pointerup', { clientX: up[0], clientY: up[1] }))
    expect(!!wrapper.emitted('close')).toBe(closes)
  })

  it('each toggle is a switch named by its category, in the site\'s language', () => {
    mountModal().findAll('.qookie-modal__toggle').forEach((toggle, i) => {
      expect(toggle.attributes('role')).toBe('switch')
      expect(toggle.attributes('aria-checked')).toBe(String(!!defaultCategories[i].required))
      expect(document.getElementById(toggle.attributes('aria-labelledby')!)!.textContent).toBe(defaultCategories[i].label)
      expect(toggle.attributes('aria-label')).toBeUndefined()
    })
  })
})

describe('QookieModal — default labels', () => {
  it('renders the default modal title', () => {
    expect(mountModal().find('.qookie-modal__title').text()).toBe('Cookie Preferences')
  })

  it('renders the default Save preferences label', () => {
    expect(mountModal().findAll('.qookie-modal__btn').at(1)!.text()).toBe('Save preferences')
  })

  it('renders the default Reject all label', () => {
    expect(mountModal().findAll('.qookie-modal__btn').at(0)!.text()).toBe('Reject all')
  })

  it('close button has the default aria-label', () => {
    expect(mountModal().find('.qookie-modal__close').attributes('aria-label')).toBe('Close')
  })
})

describe('QookieModal — custom labels', () => {
  it('renders a custom modal title', () => {
    setupStore({ labels: { modal: { title: 'Préférences de cookies' } } })
    expect(mountModal().find('.qookie-modal__title').text()).toBe('Préférences de cookies')
  })

  it('renders a custom Save preferences label', () => {
    setupStore({ labels: { modal: { savePreferences: 'Sauvegarder' } } })
    expect(mountModal().findAll('.qookie-modal__btn').at(1)!.text()).toBe('Sauvegarder')
  })

  it('renders a custom Reject all label', () => {
    setupStore({ labels: { modal: { rejectAll: 'Tout refuser' } } })
    expect(mountModal().findAll('.qookie-modal__btn').at(0)!.text()).toBe('Tout refuser')
  })

  it('renders a custom close aria-label', () => {
    setupStore({ labels: { modal: { close: 'Fermer' } } })
    expect(mountModal().find('.qookie-modal__close').attributes('aria-label')).toBe('Fermer')
  })
})
