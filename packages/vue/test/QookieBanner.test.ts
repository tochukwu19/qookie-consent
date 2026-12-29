import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import { createQookie, defaultCategories } from '../src/createQookie'
import { _resetStore } from '../src/context'
import type { QookieOptions } from '../src/createQookie'
import type { ConsentStore } from '@qookie-consent/core'
import QookieBanner from '../src/components/QookieBanner.vue'

const modalStub = { template: '<div data-testid="modal-stub" />' }

function setupStore(opts: QookieOptions = {}): ConsentStore {
  _resetStore()
  localStorage.clear()
  const { store } = createQookie({ categories: defaultCategories, autoBootstrap: false, ...opts })
  store.showBanner.value = true
  store.showModal.value = false
  store.preferences.value = { necessary: true, analytics: false, functional: false, marketing: false }
  return store
}

const mountBanner = (mountOptions = {}) =>
  mount(QookieBanner, {
    props: { bootstrap: false },
    global: {
      stubs: { Teleport: true, Transition: false, QookieModal: modalStub },
    },
    ...mountOptions,
  })

let store: ConsentStore

beforeEach(() => {
  store = setupStore()
  vi.clearAllMocks()
})

describe('QookieBanner', () => {
  it('renders when showBanner is true', () => {
    expect(mountBanner().find('.qookie-banner').exists()).toBe(true)
  })

  it('does not render when showBanner is false', () => {
    store.showBanner.value = false
    expect(mountBanner().find('.qookie-banner').exists()).toBe(false)
  })

  it('has three action buttons', () => {
    expect(mountBanner().findAll('.qookie-banner__btn')).toHaveLength(3)
  })

  // Their computed styles and sizes are compared in a browser by e2e/.
  it('styles Reject all and Accept all with the same classes', () => {
    const [reject, accept] = mountBanner().findAll('.qookie-banner__btn')
    expect(reject.text()).toBe('Reject all')
    expect(accept.text()).toBe('Accept all')
    expect(reject.classes()).toEqual(accept.classes())
  })

  it('calls acceptAll when Accept all is clicked', async () => {
    const spy = vi.spyOn(store, 'acceptAll')
    const wrapper = mountBanner()
    await wrapper.findAll('.qookie-banner__btn').at(1)!.trigger('click')
    expect(spy).toHaveBeenCalledOnce()
  })

  it('calls rejectAll when Reject all is clicked', async () => {
    const spy = vi.spyOn(store, 'rejectAll')
    const wrapper = mountBanner()
    await wrapper.findAll('.qookie-banner__btn').at(0)!.trigger('click')
    expect(spy).toHaveBeenCalledOnce()
  })

  it('calls openModal when Manage is clicked', async () => {
    const spy = vi.spyOn(store, 'openModal')
    const wrapper = mountBanner()
    await wrapper.findAll('.qookie-banner__btn').at(2)!.trigger('click')
    expect(spy).toHaveBeenCalledOnce()
  })

  it('renders QookieModal when showModal is true', () => {
    store.showModal.value = true
    expect(mountBanner().find('[data-testid="modal-stub"]').exists()).toBe(true)
  })

  it('contains a link to the privacy policy', () => {
    const link = mountBanner().find('a.qookie-banner__link')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('/privacy-policy')
  })
})

describe('QookieBanner — default labels', () => {
  const text = () => mountBanner().find('.qookie-banner__text').text()

  it('says who is responsible, what the cookies are for and how to withdraw', () => {
    setupStore({ organization: 'Acme Ltd' })
    expect(text()).toContain('Acme Ltd uses cookies to run this site and, if you agree, for: Analytics, Functional, Marketing.')
    expect(text()).toContain('You can change or withdraw your choice at any time under “Cookie settings”.')
  })

  it('still reads well without an organisation or optional categories', () => {
    setupStore({ categories: defaultCategories.filter(c => c.required) })
    expect(text()).toContain('This site uses cookies to work. You can')
  })

  it('names the settings button as the site does', () => {
    setupStore({ labels: { modal: { title: 'Your cookies' } } })
    expect(text()).toContain('under “Your cookies”')
    setupStore({ labels: { modal: { title: 'Your cookies' }, settings: 'Privacy' } })
    expect(text()).toContain('under “Privacy”')
  })

  it('renders the default Learn more link text', () => {
    expect(mountBanner().find('a.qookie-banner__link').text()).toBe('Learn more')
  })

  it('renders the default button labels', () => {
    const [reject, accept, manage] = mountBanner().findAll('.qookie-banner__btn')
    expect(reject.text()).toBe('Reject all')
    expect(manage.text()).toBe('Manage')
    expect(accept.text()).toBe('Accept all')
  })
})

describe('QookieBanner — custom labels', () => {
  it('renders a custom banner message', () => {
    setupStore({ labels: { banner: { message: 'Nous utilisons des cookies.' } } })
    expect(mountBanner().text()).toContain('Nous utilisons des cookies.')
  })

  it('renders custom Learn more text', () => {
    setupStore({ labels: { banner: { learnMore: 'En savoir plus' } } })
    expect(mountBanner().find('a.qookie-banner__link').text()).toBe('En savoir plus')
  })

  it('renders custom button labels', () => {
    setupStore({ labels: { banner: { acceptAll: 'Tout accepter', rejectAll: 'Tout refuser', manage: 'Gérer' } } })
    const [reject, accept, manage] = mountBanner().findAll('.qookie-banner__btn')
    expect(reject.text()).toBe('Tout refuser')
    expect(manage.text()).toBe('Gérer')
    expect(accept.text()).toBe('Tout accepter')
  })
})

describe('QookieBanner — #message slot', () => {
  it('renders slot content instead of the default message', () => {
    const wrapper = mountBanner({ slots: { message: '<span data-testid="custom-msg">Custom message</span>' } })
    expect(wrapper.find('[data-testid="custom-msg"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="custom-msg"]').text()).toBe('Custom message')
  })

  it('slot content replaces the default message text', () => {
    const wrapper = mountBanner({ slots: { message: '<span>Wij gebruiken cookies.</span>' } })
    expect(wrapper.text()).not.toContain('uses cookies')
    expect(wrapper.text()).toContain('Wij gebruiken cookies.')
  })
})

describe('QookieBanner — privacy page', () => {
  it('hides the banner when currentPath matches the privacy policy path', () => {
    const wrapper = mountBanner({ props: { bootstrap: false, currentPath: '/privacy-policy' } })
    expect(wrapper.find('.qookie-banner').exists()).toBe(false)
  })

  it('ignores a trailing slash', () => {
    const wrapper = mountBanner({ props: { bootstrap: false, currentPath: '/privacy-policy/' } })
    expect(wrapper.find('.qookie-banner').exists()).toBe(false)
  })

  it('follows a router and links through it', async () => {
    const $route = reactive({ path: '/' })
    const $router = { resolve: (to: string) => ({ href: `/base${to}` }) }
    const wrapper = mountBanner({
      global: {
        stubs: { Transition: false, QookieModal: modalStub },
        config: { globalProperties: { $route, $router } },
      },
    })
    expect(wrapper.find('a.qookie-banner__link').attributes('href')).toBe('/base/privacy-policy')
    $route.path = '/privacy-policy'
    await nextTick()
    expect(wrapper.find('.qookie-banner').exists()).toBe(false)
  })

  it('leaves a policy on another site alone when there is a router', () => {
    setupStore({ privacyPolicyPath: 'https://example.com/privacy' })
    const wrapper = mountBanner({
      global: {
        stubs: { Transition: false, QookieModal: modalStub },
        config: { globalProperties: { $route: { path: '/' }, $router: { resolve: () => ({ href: '/wrong' }) } } },
      },
    })
    expect(wrapper.find('a.qookie-banner__link').attributes('href')).toBe('https://example.com/privacy')
  })
})

describe('QookieBanner — preferences dialog', () => {
  it('can open after a decision, when the banner itself is gone', async () => {
    const wrapper = mountBanner()
    store.acceptAll()
    store.openModal()
    await nextTick()
    expect(wrapper.find('.qookie-banner').exists()).toBe(false)
    expect(wrapper.find('[data-testid="modal-stub"]').exists()).toBe(true)
  })

  it('does not reopen with the next banner when this one is removed', () => {
    const wrapper = mountBanner()
    store.openModal()
    wrapper.unmount()
    expect(store.showModal.value).toBe(false)
  })
})

describe('QookieBanner — accessibility and attributes', () => {
  it('is a labelled region, not a modal dialog', () => {
    const banner = mountBanner({ attachTo: document.body }).find('.qookie-banner')
    expect(banner.attributes('role')).toBe('region')
    expect(document.getElementById(banner.attributes('aria-labelledby')!)?.textContent).toBe('Cookie consent')
    expect(banner.element.tagName).toBe('DIV')
  })

  it('takes a translated label', () => {
    setupStore({ labels: { banner: { title: 'Cookie-Einwilligung' } } })
    expect(mountBanner().find('.qookie-banner__title').text()).toBe('Cookie-Einwilligung')
  })

  it('passes class and other attributes to the banner', () => {
    const banner = mountBanner({ attrs: { class: 'mine', 'data-x': '1' } }).find('.qookie-banner')
    expect(banner.classes()).toContain('mine')
    expect(banner.attributes('data-x')).toBe('1')
  })

  it('warns when the stylesheet is missing', async () => {
    vi.mocked(console.warn).mockClear()
    mountBanner()
    await nextTick()
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('@qookie-consent/vue/style.css'))
  })

  it('asks a developer to name the organisation, unless the site wrote its own text', async () => {
    const warned = async (options: QookieOptions, mountOptions = {}) => {
      setupStore(options)
      vi.mocked(console.warn).mockClear()
      mountBanner(mountOptions)
      await nextTick()
      return vi.mocked(console.warn).mock.calls.some(([text]) => text.includes('organization'))
    }
    expect(await warned({ debug: true })).toBe(true)
    expect(await warned({})).toBe(false)
    expect(await warned({ debug: true, organization: 'Acme Ltd' })).toBe(false)
    expect(await warned({ debug: true, labels: { banner: { message: 'Hallo' } } })).toBe(false)
    expect(await warned({ debug: true }, { slots: { message: 'Hallo' } })).toBe(false)
  })
})

describe('QookieBanner — layouts', () => {
  it('sits on the right unless told otherwise', () => {
    expect(mountBanner().find('.qookie-banner').classes()).toContain('qookie-banner--right')
    setupStore({ layout: 'bottom' })
    expect(mountBanner().find('.qookie-banner').classes()).toContain('qookie-banner--bottom')
  })

  it('is an open modal dialog in the centre, and closing it is not an answer', async () => {
    store = setupStore({ layout: 'center' })
    const wrapper = mountBanner()
    await nextTick()
    const dialog = wrapper.find<HTMLDialogElement>('dialog.qookie-banner')
    expect(dialog.element.open).toBe(true)
    dialog.element.close()
    await nextTick()
    expect(wrapper.find('.qookie-banner').exists()).toBe(false)
    expect(store.decided.value).toBe(false)
    expect(wrapper.find('.qookie-settings').exists()).toBe(true)
  })

  it('shows the dialog again on return from the policy page', async () => {
    store = setupStore({ layout: 'center' })
    const wrapper = mountBanner({ props: { bootstrap: false, currentPath: '/' } })
    await wrapper.setProps({ currentPath: '/privacy-policy' })
    expect(wrapper.find('.qookie-banner').exists()).toBe(false)
    await wrapper.setProps({ currentPath: '/' })
    expect(wrapper.find('.qookie-banner').exists()).toBe(true)
  })
})

describe('QookieBanner — settings button', () => {
  const settings = (mountOptions = {}) => mountBanner(mountOptions).find('.qookie-settings')

  it('is there whenever the banner is not, once the saved choice is known', () => {
    expect(settings().exists()).toBe(false)
    expect(settings({ props: { bootstrap: false, currentPath: '/privacy-policy' } }).exists()).toBe(true)
    store.showBanner.value = false
    expect(settings().exists()).toBe(false)
    store.acceptAll()
    expect(settings().exists()).toBe(true)
  })

  it('opens preferences', async () => {
    store.acceptAll()
    await settings().trigger('click')
    expect(store.showModal.value).toBe(true)
  })

  it('can be turned off', () => {
    store = setupStore({ settingsButton: false })
    store.acceptAll()
    expect(settings().exists()).toBe(false)
  })
})
