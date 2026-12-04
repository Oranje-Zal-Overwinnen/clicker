import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ClickerButton from './ClickerButton.vue'
import StatsPanel from './StatsPanel.vue'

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
