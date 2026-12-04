import { describe, expect, it } from 'vitest'
import { costOf, createGameState } from './useGameState'
import type { Upgrade } from '../types'

const cursor = (owned = 0): Upgrade => ({ id: 'cursor', name: 'Cursor', baseCost: 10, costMultiplier: 1.15, pps: 0.2, owned })

describe('useGameState - fase 1', () => {
  it('start met 0 punten en 0 PPS', () => {
    const game = createGameState()
    expect(game.state.points).toBe(0)
    expect(game.pps.value).toBe(0)
  })

  it('verhoogt punten met 1 per klik', () => {
    const game = createGameState()
    game.click()
    game.click()
    game.click()
    expect(game.state.points).toBe(3)
  })

  it('berekent PPS uit owned * upgrade.pps', () => {
    const game = createGameState()
    game.state.upgrades[0].owned = 1 // cursor: 0.2
    game.state.upgrades[1].owned = 2 // helper: 1
    expect(game.pps.value).toBeCloseTo(2.2)
  })
})

describe('useGameState - fase 2', () => {
  it('cost stijgt exponentieel met Math.ceil', () => {
    expect(costOf(cursor(0))).toBe(10)
    expect(costOf(cursor(1))).toBe(12)
    expect(costOf(cursor(2))).toBe(14)
  })

  it('koopt niet bij onvoldoende punten', () => {
    const game = createGameState()
    game.state.points = 9
    expect(game.buy('cursor')).toBe(false)
    expect(game.state.points).toBe(9)
    expect(game.state.upgrades[0].owned).toBe(0)
  })

  it('trekt kosten af, verhoogt owned en PPS', () => {
    const game = createGameState()
    game.state.points = 10
    expect(game.buy('cursor')).toBe(true)
    expect(game.state.points).toBe(0)
    expect(game.state.upgrades[0].owned).toBe(1)
    expect(game.pps.value).toBeCloseTo(0.2)
  })

  it('geeft false voor een onbekende upgrade', () => {
    expect(createGameState().buy('bestaat-niet')).toBe(false)
  })

  it('wisselt affordable op de cost-grens', () => {
    const game = createGameState()
    expect(game.upgradesWithCost.value[0].cost).toBe(10)
    expect(game.upgradesWithCost.value[0].affordable).toBe(false)
    game.state.points = 10
    expect(game.upgradesWithCost.value[0].affordable).toBe(true)
  })
})
