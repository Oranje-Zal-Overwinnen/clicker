import { computed, onMounted, onUnmounted, reactive } from 'vue'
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
}

export interface GameStateOptions {
  storage?: GameStorage | null
  now?: () => number
  tickMs?: number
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

/** State, computed PPS/costs, acties, game loop en offline winst. Opslaan volgt in fase 4. */
export function createGameState(options: GameStateOptions = {}) {
  const storage = options.storage === undefined ? defaultStorage() : options.storage
  const now = options.now ?? (() => Date.now())
  const tickMs = options.tickMs ?? 100

  const state = reactive<GameState>(createDefaultState())

  const pps = computed(() => state.upgrades.reduce((total, upgrade) => total + upgrade.owned * upgrade.pps, 0))

  const upgradesWithCost = computed<UpgradeWithCost[]>(() =>
    state.upgrades.map((upgrade) => {
      const cost = costOf(upgrade)
      return { ...upgrade, cost, affordable: state.points >= cost }
    }),
  )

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

  /** Punten verdiend terwijl de game niet liep, gemaximeerd op 8 uur. */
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
    if (typeof parsed !== 'object' || parsed === null) return false

    const saved = parsed as Partial<GameState>
    if (typeof saved.lastSaved !== 'number') return false

    if (typeof saved.points === 'number') state.points = saved.points
    if (Array.isArray(saved.upgrades)) {
      state.upgrades = DEFAULT_UPGRADES.map((definition) => {
        const found = saved.upgrades?.find((upgrade) => upgrade?.id === definition.id)
        return found && typeof found.owned === 'number' ? { ...definition, owned: found.owned } : { ...definition }
      })
    }

    applyOfflineGain(saved.lastSaved)
    return true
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

  return { state, pps, upgradesWithCost, click, buy, loadState, applyOfflineGain, start, stop }
}

export type GameStateApi = ReturnType<typeof createGameState>

export function useGameState(options: GameStateOptions = {}): GameStateApi {
  const game = createGameState(options)

  onMounted(() => {
    game.loadState()
    game.start()
  })

  onUnmounted(() => game.stop())

  return game
}
