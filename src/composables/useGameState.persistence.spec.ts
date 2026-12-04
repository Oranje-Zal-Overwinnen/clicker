import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createGameState, isValidState, type GameStorage } from './useGameState'
import { createDefaultState, STORAGE_KEY } from '../types'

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

  setRaw(value: string): void {
    this.data.set(STORAGE_KEY, value)
  }
}

const created: Array<{ dispose: () => void }> = []

function makeGame(options: Parameters<typeof createGameState>[0] = {}) {
  const game = createGameState({ storage: null, ...options })
  created.push(game)
  return game
}

const savedState = (overrides: Record<string, unknown> = {}) =>
  JSON.stringify({
    points: 0,
    upgrades: createDefaultState().upgrades.map((upgrade) => (upgrade.id === 'helper' ? { ...upgrade, owned: 5 } : upgrade)),
    lastSaved: Date.now(),
    ...overrides,
  })

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
})

afterEach(() => {
  created.splice(0).forEach((game) => game.dispose())
  vi.useRealTimers()
})

describe('fase 4 - load/save, debounce en reset', () => {
  it('valideert het schema', () => {
    expect(isValidState(createDefaultState())).toBe(true)
    expect(isValidState({ points: -1, upgrades: [], lastSaved: 0 })).toBe(false)
    expect(isValidState({ points: 0, upgrades: [{}], lastSaved: 0 })).toBe(false)
    expect(isValidState(null)).toBe(false)
  })

  it('valt terug op defaults bij corrupte JSON of ongeldig schema', () => {
    const storage = new MemoryStorage()
    storage.setRaw('{geen json')
    const corrupt = makeGame({ storage })
    expect(corrupt.loadState()).toBe(false)
    expect(corrupt.state.points).toBe(0)

    storage.setRaw(JSON.stringify({ points: 'tien', upgrades: [], lastSaved: 0 }))
    const invalid = makeGame({ storage })
    expect(invalid.loadState()).toBe(false)
    expect(invalid.state.upgrades.every((upgrade) => upgrade.owned === 0)).toBe(true)
  })

  it('herstelt geldige state en crediteert offline winst maar één keer', () => {
    const storage = new MemoryStorage()
    storage.setRaw(savedState({ points: 42, lastSaved: Date.now() - 10_000 }))

    const first = makeGame({ storage })
    expect(first.loadState()).toBe(true)
    expect(first.state.points).toBeCloseTo(92) // 42 + 5 PPS * 10s

    const persisted = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}')
    expect(persisted.points).toBeCloseTo(92)
    expect(persisted.lastSaved).toBe(Date.now())

    const second = makeGame({ storage })
    expect(second.loadState()).toBe(true)
    expect(second.state.points).toBeCloseTo(92) // geen dubbele winst
  })

  it('schrijft de juiste payload', () => {
    const storage = new MemoryStorage()
    const game = makeGame({ storage })
    game.state.points = 7
    game.state.upgrades[0].owned = 1
    game.saveState()

    const payload = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}')
    expect(payload.points).toBe(7)
    expect(payload.upgrades[0]).toMatchObject({ id: 'cursor', owned: 1 })
    expect(typeof payload.lastSaved).toBe('number')
  })

  it('gooit niet bij een storage-fout', () => {
    const storage: GameStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota exceeded')
      },
      removeItem: () => undefined,
    }
    const game = makeGame({ storage })
    expect(() => game.saveState()).not.toThrow()
  })

  it('slaat precies één keer op na 500 ms', async () => {
    const storage = { getItem: vi.fn(() => null), setItem: vi.fn(), removeItem: vi.fn() }
    const game = makeGame({ storage, saveDelay: 500 })

    game.state.points = 3
    await nextTick()

    vi.advanceTimersByTime(499)
    expect(storage.setItem).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(storage.setItem).toHaveBeenCalledTimes(1)
    await nextTick()

    vi.advanceTimersByTime(2000)
    expect(storage.setItem).toHaveBeenCalledTimes(1)
  })

  it('reset wist storage en herstelt defaults', async () => {
    const storage = new MemoryStorage()
    const game = makeGame({ storage })
    game.click()
    game.state.upgrades[0].owned = 1
    game.saveState()

    game.reset()
    await nextTick()

    expect(game.state.points).toBe(0)
    expect(game.state.upgrades.every((upgrade) => upgrade.owned === 0)).toBe(true)
    expect(storage.getItem(STORAGE_KEY)).toBeNull()
  })
})
