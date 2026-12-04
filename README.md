# Clicker

Een Vue 3 + TypeScript clicker game. Klik voor punten, koop upgrades die automatisch
punten per seconde (PPS) genereren en maximaliseer je opbrengst met exponentiële
cost scaling. Voortgang wordt bewaard in `localStorage`.

## Status

Alle zes fases (`Fase 0` t/m `Fase 6`) zijn afgerond; de 29 taken uit `tasks.md` zijn
gesloten. CI draait op elke push en pull request naar `master`.

## Vereisten

- **Node.js 24** (aanbevolen; Vitest 5 en jsdom 31 vereisen minimaal Node 22.12/24.15)
- npm

## Aan de slag

```bash
npm install
npm run dev
```

Open de URL die Vite toont (meestal `http://localhost:5173`).

### Scripts

| Script | Doel |
| --- | --- |
| `npm run dev` | Start de ontwikkelserver |
| `npm run build` | Typecheck (`vue-tsc --noEmit`) + productie-build naar `dist/` |
| `npm run preview` | Serveer de productie-build lokaal |
| `npm run test` | Vitest in watch-modus |
| `npm run test:run` | Voer alle tests eenmalig uit |
| `npm run typecheck` | Alleen `vue-tsc --noEmit` |

## Spelregels

- Klikken levert **+1 punt** op.
- Upgrades kosten `Math.ceil(baseCost * costMultiplier ^ owned)`; elke aankoop verhoogt
  `owned` met 1 en dus ook de prijs van de volgende aankoop.
- PPS is de som van `owned * pps` over alle upgrades; punten worden continu bijgeschreven
  op basis van de verstreken tijd.
- Offline winst wordt bij het laden berekend als `pps * (nu - lastSaved) / 1000`,
  gemaximeerd op **8 uur**.
- State (`points`, `upgrades`, `lastSaved`) wordt 500 ms na de laatste wijziging
  weggeschreven, plus direct bij `pagehide`. Corrupte data valt terug op defaults.
- De reset-knop wist state en `localStorage` na bevestiging.

## Architectuur

```text
src/
  App.vue                     root; layout en event-wiring, geen game-logica
  main.ts                     mount
  types.ts                    Upgrade, GameState, UpgradeWithCost, defaults, constants
  style.css                   reset en kleurtokens
  composables/
    useGameState.ts           state, computed, acties, tijd, load/save, reset
  components/
    ClickerButton.vue         toont punten, emit click
    StatsPanel.vue            props points/pps
    UpgradeItem.vue           props upgrade/cost/affordable, emit buy(id)
    UpgradeShop.vue           props upgrades/points, geeft buy door
  utils/format.ts             getallen opmaken (1.23k, 1.5M, 2B)
```

Data stroomt omlaag via props, events omhoog. Alle game-logica zit in
`useGameState.ts`; componenten zijn presentatielaag.

## Tests

Vitest met jsdom en `@vue/test-utils`. De specs dekken:

- startwaarden, klikken en PPS-berekening
- cost scaling, `buy()`, affordable-grenzen
- game loop, timer-cleanup en offline winst (met fake timers)
- schema-validatie, save/load, debounce, `pagehide` en reset
- component-events, number formatting, aria en de shop-flow
- een smoke test: klikken → kopen → reload → offline winst

```bash
npm run test:run
```

## CI

`.github/workflows/test.yml` draait bij push en pull request op `master`:

1. `npm ci`
2. `npm run test:run`
3. `npm run typecheck`
4. `npm run build`

## Handmatige smoke test

In `npm run dev`: klikken (punten omhoog), kopen (punten omlag, PPS omhoog),
reloaden (state behouden) en na een wacht heropenen (offline winst, max 8 uur).
