import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ClickerButton from './ClickerButton.vue'
import StatsPanel from './StatsPanel.vue'
import UpgradeItem from './UpgradeItem.vue'
import UpgradeShop from './UpgradeShop.vue'
import { createDefaultUpgrades, type Upgrade, type UpgradeWithCost } from '../types'

const upgrade: Upgrade = { id: 'cursor', name: 'Cursor', baseCost: 10, costMultiplier: 1.15, pps: 0.2, owned: 0 }

function shopUpgrade(overrides: Partial<UpgradeWithCost> = {}): UpgradeWithCost {
  return { ...upgrade, cost: 10, affordable: false, ...overrides }
}

describe('ClickerButton', () => {
  it('toont punten en emit één click', async () => {
    const wrapper = mount(ClickerButton, { props: { points: 3 } })
    expect(wrapper.text()).toContain('3')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('formatteert grote aantallen', () => {
    const wrapper = mount(ClickerButton, { props: { points: 1234 } })
    expect(wrapper.text()).toContain('1.23k')
  })
})

describe('StatsPanel', () => {
  it('rendert vaste props-correcte waarden', () => {
    const wrapper = mount(StatsPanel, { props: { points: 12, pps: 4 } })
    expect(wrapper.text()).toContain('12')
    expect(wrapper.text()).toContain('4')
  })

  it('formatteert grote waarden en is toegankelijk', () => {
    const wrapper = mount(StatsPanel, { props: { points: 1_500_000, pps: 2000 } })
    expect(wrapper.text()).toContain('1.5M')
    expect(wrapper.text()).toContain('2k')
    expect(wrapper.get('.stats').attributes('aria-live')).toBe('polite')
  })
})

describe('UpgradeItem', () => {
  it('is disabled als niet affordable en emit de juiste id', async () => {
    const wrapper = mount(UpgradeItem, { props: { upgrade, cost: 10, affordable: false } })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    expect(wrapper.get('li').classes()).toContain('upgrade--unaffordable')

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('buy')).toBeUndefined()

    await wrapper.setProps({ affordable: true })
    expect(wrapper.get('li').classes()).toContain('upgrade--affordable')
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('buy')).toEqual([['cursor']])
  })

  it('formatteert de prijs van een dure upgrade', () => {
    const wrapper = mount(UpgradeItem, { props: { upgrade, cost: 1234, affordable: false } })
    expect(wrapper.get('button').text()).toContain('1.23k')
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
  })
})

describe('UpgradeShop', () => {
  it('rendert alle upgrades en geeft buy door aan de ouder', async () => {
    const upgrades = [shopUpgrade(), shopUpgrade({ id: 'helper', name: 'Helper', affordable: true })]
    const wrapper = mount(UpgradeShop, { props: { upgrades, points: 10 } })

    expect(wrapper.findAll('li')).toHaveLength(2)
    expect(wrapper.text()).toContain('Cursor')
    expect(wrapper.text()).toContain('Helper')

    await wrapper.findAll('button')[1].trigger('click')
    expect(wrapper.emitted('buy')).toEqual([['helper']])
  })

  it('toont alle standaard upgrades', () => {
    const upgrades = createDefaultUpgrades().map((item, index) => shopUpgrade({ ...item, cost: 10 * (index + 1) }))
    const wrapper = mount(UpgradeShop, { props: { upgrades, points: 0 } })
    expect(wrapper.findAll('li')).toHaveLength(4)
  })
})
