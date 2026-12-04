import { computed, nextTick, onMounted, onUnmounted, reactive, watch } from 'vue'
import {
  createDefaultState,
  DEFAULT_UPGRADES,
  MAX_OFFLINE_SECONDS,
  STORAGE_KEY,
  type GameState,
  type Upgrade,
  type UpgradeWithCost,
} from '../types'

export interface GameStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface GameStateOptions {
  storage?: GameStorage | null
  now?: () => number
  tickMs?: number
  saveDelay?: number
}

type Debounced<T extends unknown[]> = ((...args: T) => void) & { cancel: () => void }

/** Trailing debounce met een maximale wachttijd, zodat doorlopende ticks niet eeuwig uitstellen. */
function debounce<T extends unknown[]>(fn: (...args: T) => void, wait: number, maxWait: number): Debounced<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  let firstCall = 0
  let lastArgs: T | undefined

  const invoke = () => {
    timer = undefined
    firstCall = 0
    if (lastArgs) fn(...lastArgs)
    lastArgs = undefined
  }

  const debounced = ((...args: T) => {
    lastArgs = args
    const current = Date.now()
    if (firstCall === 0) firstCall = current
    if (timer !== undefined) clearTimeout(timer)
    const remaining = maxWait - (current - firstCall)
    timer = setTimeout(invoke, Math.min(wait, Math.max(0, remaining)))
  }) as Debounced<T>

  debounced.cancel = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
    firstCall = 0
    lastArgs = undefined
  }

  return debounced
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isValidUpgrade(value: unknown): value is Upgrade {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.name === 'string' &&
    isFiniteNumber(value.baseCost) &&
    value.baseCost > 0 &&
    isFiniteNumber(value.costMultiplier) &&
    value.costMultiplier >= 1 &&
    isFiniteNumber(value.pps) &&
    value.pps >= 0 &&
    Number.isInteger(value.owned) &&
    (value.owned as number) >= 0
  )
}

export function isValidState(value: unknown): value is GameState {
  if (!isRecord(value)) return false
  return (
    isFiniteNumber(value.points) &&
    value.points >= 0 &&
    isFiniteNumber(value.lastSaved) &&
    value.lastSaved >= 0 &&
    Array.isArray(value.upgrades) &&
    value.upgrades.every(isValidUpgrade)
  )
}

function defaultStorage(): GameStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** Cost stijgt exponentieel met het aantal reeds gekochte upgrades. */
export function costOf(upgrade: Upgrade): number {
  return Math.ceil(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.owned))
}

/** Volledige game-state: acties, tijd, load/save, debounced watch en reset. */
export function createGameState(options: GameStateOptions = {}) {
  const storage = options.storage === undefined ? defaultStorage() : options.storage
  const now = options.now ?? (() => Date.now())
  const tickMs = options.tickMs ?? 100
  const saveDelay = options.saveDelay ?? 500

  const state = reactive<GameState>(createDefaultState())
  let suppressSave = false

  const pps = computed(() => state.upgrades.reduce((total, upgrade) => total + upgrade.owned * upgrade.pps, 0))

  const upgradesWithCost = computed<UpgradeWithCost[]>(() =>
    state.upgrades.map((upgrade) => {
      const cost = costOf(upgrade)
      return { ...upgrade, cost, affordable: state.points >= cost }
    }),
  )

  function saveState(): void {
    if (!storage) return
    suppressSave = true
    state.lastSaved = now()
    const payload: GameState = {
      points: state.points,
      upgrades: state.upgrades.map((upgrade) => ({ ...upgrade })),
      lastSaved: state.lastSaved,
    }
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Quota- of privacyfouten mogen de game niet breken.
    }
    nextTick(() => {
      suppressSave = false
    })
  }

  const scheduleSave = debounce(() => saveState(), saveDelay, saveDelay * 4)

  const stopWatching = watch(
    state,
    () => {
      if (!suppressSave) scheduleSave()
    },
    { deep: true },
  )

  function applyOfflineGain(lastSaved: number): void {
    const elapsed = Math.max(0, (now() - lastSaved) / 1000)
    state.points += pps.value * Math.min(elapsed, MAX_OFFLINE_SECONDS)
  }

  function loadState(): boolean {
    if (!storage) return false
    let raw: string | null
    try {
      raw = storage.getItem(STORAGE_KEY)
    } catch {
      return false
    }
    if (!raw) return false

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      return false
    }
    if (!isValidState(parsed)) return false

    scheduleSave.cancel()
    Object.assign(state, {
      points: parsed.points,
      lastSaved: parsed.lastSaved,
      upgrades: DEFAULT_UPGRADES.map((definition) => {
        const saved = parsed.upgrades.find((upgrade) => upgrade.id === definition.id)
        return saved ? { ...definition, owned: saved.owned } : { ...definition }
      }),
    })

    applyOfflineGain(parsed.lastSaved)
    saveState()
    return true
  }

  function click(): void {
    state.points += 1
  }

  function buy(id: string): boolean {
    const upgrade = state.upgrades.find((item) => item.id === id)
    if (!upgrade) return false
    const cost = costOf(upgrade)
    if (state.points < cost) return false
    state.points -= cost
    upgrade.owned += 1
    return true
  }

  function reset(): void {
    stop()
    scheduleSave.cancel()
    if (storage) {
      try {
        storage.removeItem(STORAGE_KEY)
      } catch {
        // Storage is mogelijk niet beschrijfbaar.
      }
    }
    suppressSave = true
    Object.assign(state, createDefaultState())
    nextTick(() => {
      suppressSave = false
    })
  }

  let interval: ReturnType<typeof setInterval> | undefined
  let lastTick = 0

  function tick(): void {
    const current = now()
    const delta = Math.max(0, (current - lastTick) / 1000)
    lastTick = current
    state.points += pps.value * delta
  }

  function start(): void {
    if (interval !== undefined) return
    lastTick = now()
    interval = setInterval(tick, tickMs)
  }

  function stop(): void {
    if (interval !== undefined) clearInterval(interval)
    interval = undefined
  }

  function dispose(): void {
    stop()
    scheduleSave.cancel()
    stopWatching()
  }

  return {
    state,
    pps,
    upgradesWithCost,
    click,
    buy,
    loadState,
    saveState,
    reset,
    applyOfflineGain,
    start,
    stop,
    dispose,
  }
}

export type GameStateApi = ReturnType<typeof createGameState>

export function useGameState(options: GameStateOptions = {}): GameStateApi {
  const game = createGameState(options)
  const onPageHide = () => game.saveState()

  onMounted(() => {
    game.loadState()
    game.start()
    window.addEventListener('pagehide', onPageHide)
  })

  onUnmounted(() => {
    window.removeEventListener('pagehide', onPageHide)
    game.dispose()
  })

  return game
}
