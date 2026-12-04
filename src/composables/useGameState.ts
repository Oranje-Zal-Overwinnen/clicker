import { computed, reactive } from 'vue'
import { createDefaultState, type GameState, type Upgrade, type UpgradeWithCost } from '../types'

/** Cost stijgt exponentieel met het aantal reeds gekochte upgrades. */
export function costOf(upgrade: Upgrade): number {
  return Math.ceil(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.owned))
}

/** State, computed PPS/costs en klik- en koopacties. Latere fases voegen tijd en opslaan toe. */
export function createGameState() {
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

  return { state, pps, upgradesWithCost, click, buy }
}

export type GameStateApi = ReturnType<typeof createGameState>

export function useGameState(): GameStateApi {
  return createGameState()
}
