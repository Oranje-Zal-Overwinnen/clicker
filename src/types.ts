export interface Upgrade {
  id: string
  name: string
  baseCost: number
  costMultiplier: number
  pps: number
  owned: number
}

export interface GameState {
  points: number
  upgrades: Upgrade[]
  lastSaved: number
}

export interface UpgradeWithCost extends Upgrade {
  cost: number
  affordable: boolean
}

export const STORAGE_KEY = 'clicker-game-state-v1'

/** Offline winst is gemaximeerd op 8 uur. */
export const MAX_OFFLINE_SECONDS = 8 * 60 * 60

export const DEFAULT_UPGRADES: readonly Upgrade[] = [
  { id: 'cursor', name: 'Cursor', baseCost: 10, costMultiplier: 1.15, pps: 0.2, owned: 0 },
  { id: 'helper', name: 'Helper', baseCost: 100, costMultiplier: 1.15, pps: 1, owned: 0 },
  { id: 'farm', name: 'Farm', baseCost: 1100, costMultiplier: 1.15, pps: 8, owned: 0 },
  { id: 'factory', name: 'Factory', baseCost: 12000, costMultiplier: 1.15, pps: 47, owned: 0 },
]

export function createDefaultUpgrades(): Upgrade[] {
  return DEFAULT_UPGRADES.map((upgrade) => ({ ...upgrade }))
}

export function createDefaultState(): GameState {
  return {
    points: 0,
    upgrades: createDefaultUpgrades(),
    lastSaved: 0,
  }
}
