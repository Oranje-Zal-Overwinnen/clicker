import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import App from './App.vue'

describe('App (fase 1)', () => {
  it('klik op de knop verhoogt punten in de UI', async () => {
    const wrapper = mount(App)
    await wrapper.get('.clicker-button').trigger('click')
    await wrapper.get('.clicker-button').trigger('click')
    expect(wrapper.get('.clicker-button').text()).toContain('2')
    expect(wrapper.get('.stats').text()).toContain('2')
    wrapper.unmount()
  })
})
