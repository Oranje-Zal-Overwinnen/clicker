import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import App from './App.vue'
import { STORAGE_KEY } from './types'

/**
 * Automatische tegenhanger van de handmatige smoke test:
 * klikken, kopen, reloaden en offline winst in één vloeiende flow.
 */
describe('fase 6 - smoke test', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('klikken -> kopen -> reload -> offline winst', async () => {
    const first = mount(App)

    for (let i = 0; i < 10; i += 1) await first.get('.clicker-button').trigger('click')
    expect(first.get('.clicker-button').text()).toContain('10')

    await first.findAll('.upgrade__buy')[0].trigger('click')
    expect(first.get('.clicker-button').text()).toContain('0')
    expect(first.get('.stats').text()).toContain('0.2')

    window.dispatchEvent(new Event('pagehide'))
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.points).toBe(0)
    expect(stored.upgrades[0]).toMatchObject({ id: 'cursor', owned: 1 })
    first.unmount()

    stored.lastSaved = Date.now() - 10_000
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))

    const reloaded = mount(App)
    await nextTick()
    expect(reloaded.get('.clicker-button').text()).toContain('2') // 0.2 PPS * 10s
    reloaded.unmount()
  })
})
