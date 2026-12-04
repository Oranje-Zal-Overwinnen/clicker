import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createGameState, type GameStorage } from './useGameState'
import { createDefaultState, MAX_OFFLINE_SECONDS, STORAGE_KEY } from '../types'

class MemoryStorage implements GameStorage {
  private data = new Map<string, string>()

  getItem(key: string): string | null {
    return this.data.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value)
  }

  removeItem(key: string): void {
    this.data.delete(key)
  }
}

const upgradesWithHelper = (owned: number) =>
  createDefaultState().upgrades.map((upgrade) => (upgrade.id === 'helper' ? { ...upgrade, owned } : upgrade))

const created: Array<{ stop: () => void }> = []

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
})

afterEach(() => {
  created.splice(0).forEach((game) => game.stop())
  vi.useRealTimers()
})

describe('fase 3 - auto-clickers, tijd en offline winst', () => {
  it('telt PPS over de tijd en stopt de timer bij stop()', () => {
    const game = createGameState({ storage: null, tickMs: 100 })
    created.push(game)
    game.state.upgrades[1].owned = 5 // helper: 5 PPS
    expect(game.pps.value).toBe(5)

    game.start()
    vi.advanceTimersByTime(2000)
    expect(game.state.points).toBeCloseTo(10)

    game.stop()
    vi.advanceTimersByTime(1000)
    expect(game.state.points).toBeCloseTo(10)
  })

  it('start niet twee timers tegelijk', () => {
    const game = createGameState({ storage: null, tickMs: 100 })
    created.push(game)
    game.state.upgrades[1].owned = 5

    game.start()
    game.start()
    vi.advanceTimersByTime(1000)
    expect(game.state.points).toBeCloseTo(5)
  })

  it('past offline winst toe bij load en capped op 8 uur', () => {
    const storage = new MemoryStorage()
    storage.setItem(STORAGE_KEY, JSON.stringify({ points: 0, upgrades: upgradesWithHelper(5), lastSaved: Date.now() - 10_000 }))
    const short = createGameState({ storage })
    created.push(short)
    expect(short.loadState()).toBe(true)
    expect(short.state.points).toBeCloseTo(50)

    storage.setItem(STORAGE_KEY, JSON.stringify({ points: 0, upgrades: upgradesWithHelper(5), lastSaved: Date.now() - 24 * 60 * 60 * 1000 }))
    const capped = createGameState({ storage })
    created.push(capped)
    expect(capped.loadState()).toBe(true)
    expect(capped.state.points).toBeCloseTo(5 * MAX_OFFLINE_SECONDS)
  })
})
