import { describe, expect, it } from 'vitest'
import { createGameState } from './useGameState'

describe('useGameState (fase 1)', () => {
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
