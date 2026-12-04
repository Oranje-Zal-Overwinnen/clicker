# AGENTS.md

## Goal

Een Vue 3 + TypeScript clicker game: klik voor +1 punt, koop upgrades die
automatisch punten per seconde (PPS) genereren. Doel: maximaliseer punten/PPS
via exponentiële cost scaling; voortgang blijft bewaard in localStorage.

## Component architectuur

- `App.vue` – root; monteert `useGameState` en de layout. `ClickerButton.vue` –
  toont punten; emit `click`.
- `UpgradeShop.vue` – props: `upgrades`, `points`; emit `buy(id)`.
  `UpgradeItem.vue` – props: `upgrade`, `affordable`; emit `buy`.
- `StatsPanel.vue` – props: `points`, `pps`. `useGameState.ts` – alle state,
  computed, acties, persistence. Data omlaag via props, events omhoog;
  components bevatten géén game-logica.

## TypeScript interfaces

```ts
interface Upgrade {
  id: string;
  name: string;
  baseCost: number;
  costMultiplier: number;
  pps: number;
  owned: number;
}

interface GameState {
  points: number;
  upgrades: Upgrade[];
  lastSaved: number;
}
```

## Vue 3 best practices

- `<script setup lang="ts">` en Composition API; `ref`/`reactive` voor state,
  `computed` voor PPS/costs/affordable.
- `watch` op state → debounced save (500 ms); `onMounted` (load + offline
  winst + interval), `onUnmounted` (cleanup).
- Composables single-responsibility; exporteer refs en acties.

## Key Rules

- Cost: `Math.ceil(baseCost * Math.pow(costMultiplier, owned))`; koop bij
  `points >= cost`, `points -= cost`, `owned++`.
- Auto-click `setInterval` in `onMounted`, `clearInterval` in `onUnmounted`;
  punten via `pps * deltaTime` (timestamp).
- Offline winst: `points += pps * (Date.now() - lastSaved) / 1000`, gemaximeerd.
- `reset()` met bevestiging wist state + localStorage; try/catch +
  schema-validatie bij load/save, fallback naar defaults.

## Implementatie taken (volgorde)

1. Definieer TypeScript types (`Upgrade`, `GameState`) in `src/types.ts` – vóór
   alles anders.
2. Fase 1 – `useGameState`: state setup + click logic (+1); `ClickerButton.vue`,
   `StatsPanel.vue`.
3. Test: klik verhoogt punten met 1 en PPS-computed klopt.
4. Fase 2 – `useGameState`: buy logic (cost scaling, `owned++`);
   `UpgradeShop.vue`, `UpgradeItem.vue`.
5. Test: koop bij voldoende punten, cost stijgt exponentieel, PPS stijgt.
6. Fase 3 – persistence: load/save, debounced `watch`, offline winst, `reset()`.
7. Test: reload behoudt state, offline winst, corrupt data → defaults.
8. `App.vue` – layout + event-wiring; bouw en typecheck (`vue-tsc`).
