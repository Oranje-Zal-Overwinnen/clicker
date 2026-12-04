import { computed, reactive } from 'vue'
import { createDefaultState, type GameState } from '../types'

/** State, computed PPS en klik-actie. Latere fases voegen buy, tijd en opslaan toe. */
export function createGameState() {
  const state = reactive<GameState>(createDefaultState())

  const pps = computed(() => state.upgrades.reduce((total, upgrade) => total + upgrade.owned * upgrade.pps, 0))

  function click(): void {
    state.points += 1
  }

  return { state, pps, click }
}

export type GameStateApi = ReturnType<typeof createGameState>

export function useGameState(): GameStateApi {
  return createGameState()
}
