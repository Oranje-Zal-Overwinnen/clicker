import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import App from './App.vue'
import { STORAGE_KEY } from './types'

describe('App', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('klik op de knop verhoogt punten in de UI', async () => {
    const wrapper = mount(App)
    await wrapper.get('.clicker-button').trigger('click')
    await wrapper.get('.clicker-button').trigger('click')
    expect(wrapper.get('.clicker-button').text()).toContain('2')
    expect(wrapper.get('.stats').text()).toContain('2')
    wrapper.unmount()
  })

  it('koop via de shop verlaagt punten en verhoogt PPS', async () => {
    const wrapper = mount(App)
    for (let i = 0; i < 10; i += 1) await wrapper.get('.clicker-button').trigger('click')

    const buyButton = wrapper.findAll('.upgrade__buy')[0]
    expect(buyButton.attributes('disabled')).toBeUndefined()
    await buyButton.trigger('click')

    expect(wrapper.get('.clicker-button').text()).toContain('0')
    expect(wrapper.get('.stats').text()).toContain('0.2')
    wrapper.unmount()
  })

  it('reset vraagt bevestiging en wist alleen na bevestigen', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const wrapper = mount(App)

    await wrapper.get('.clicker-button').trigger('click')
    await wrapper.get('.app__reset').trigger('click')
    expect(wrapper.get('.clicker-button').text()).toContain('1')

    confirm.mockReturnValue(true)
    await wrapper.get('.app__reset').trigger('click')
    expect(wrapper.get('.clicker-button').text()).toContain('0')
    wrapper.unmount()
  })

  it('slaat state op bij pagehide', async () => {
    const wrapper = mount(App)
    await wrapper.get('.clicker-button').trigger('click')
    window.dispatchEvent(new Event('pagehide'))

    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    wrapper.unmount()
  })
})
