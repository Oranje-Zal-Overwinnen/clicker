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
})

describe('StatsPanel', () => {
  it('rendert vaste props-correcte waarden', () => {
    const wrapper = mount(StatsPanel, { props: { points: 12, pps: 4 } })
    expect(wrapper.text()).toContain('12')
    expect(wrapper.text()).toContain('4')
  })
})

describe('UpgradeItem', () => {
  it('is disabled als niet affordable en emit de juiste id', async () => {
    const wrapper = mount(UpgradeItem, { props: { upgrade, cost: 10, affordable: false } })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('buy')).toBeUndefined()

    await wrapper.setProps({ affordable: true })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('buy')).toEqual([['cursor']])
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
