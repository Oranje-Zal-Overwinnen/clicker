# Tasks – Vue 3 Clicker Game

Volgorde volgens `AGENTS.md`. Elke taak is 1–4 uur en eindigt met een concrete
test. **Done** = code geschreven + test groen + `npx vue-tsc --noEmit` zonder
fouten.

Geschatte totale tijd: ~35 uur.

## Fase 0 – Projectbasis (~4u)

- [ ] **0.1 Types definiëren** (1u) – `src/types.ts` met `Upgrade`, `GameState`
      en `DEFAULT_UPGRADES`. **Test:** types importeerbaar; `vue-tsc` slaagt.
- [ ] **0.2 Project scaffolden** (1u) – Vite + Vue 3 + TS via
      `npm create vue@latest` (TS aan, router/Pinia uit, Vitest aan). **Test:**
      `npm run dev` start en `npm run build` slaagt.
- [ ] **0.3 Testtooling configureren** (1u) – Vitest + `@vue/test-utils` + jsdom
      in `vite.config.ts`, script `npm run test`. **Test:** smoke test groen.
- [ ] **0.4 Basisstyling** (1u) – `src/style.css` met reset, kleurtokens en
      lettertypen. **Test:** app rendert zonder browser-defaultmarges.

## Fase 1 – State & klikmechaniek (~5u)

- [ ] **1.1 State setup in `useGameState`** (2u) – `points`, `upgrades`,
      `lastSaved`, computed `pps`; exporteer refs + acties. **Test:** unit test
      startwaarden (`points = 0`, `pps = 0`).
- [ ] **1.2 Click logic** (1u) – `click()` verhoogt `points` met 1. **Test:** 3
      clicks → `points = 3`.
- [ ] **1.3 `ClickerButton.vue`** (1u) – toont punten en emit `click`; geen
      eigen logica. **Test:** mount → klik levert één emitted event op.
- [ ] **1.4 `StatsPanel.vue`** (1u) – props `points`, `pps`; toont beide
      waarden. **Test:** render met vaste props → correcte DOM-uitvoer.

## Fase 2 – Upgrades & shop (~6u)

- [ ] **2.1 Cost helper** (1u) –
      `costOf(upgrade) = Math.ceil(baseCost * Math.pow(costMultiplier, owned))`.
      **Test:** base 10, mult 1.15 → owned 0/1/2 = 10/12/14.
- [ ] **2.2 Buy logic** (2u) – `buy(id)`: alleen bij `points >= cost`,
      `points -= cost`, `owned++`, retourneert boolean. **Test:** te weinig
      punten → `false` en state ongewijzigd; genoeg → `true`.
- [ ] **2.3 Upgrade computed** (1u) – `upgradesWithCost` met `cost` en
      `affordable` per upgrade. **Test:** `affordable` wisselt op de cost-grens.
- [ ] **2.4 `UpgradeItem.vue`** (1u) – props `upgrade`, `cost`, `affordable`;
      emit `buy(id)`. **Test:** disabled als niet affordable; klik emit correcte
      id.
- [ ] **2.5 `UpgradeShop.vue`** (1u) – props `upgrades`, `points`; render items
      en geef `buy(id)` door. **Test:** alle upgrades zichtbaar; event bereikt
      de ouder.

## Fase 3 – Auto-clickers & tijd (~5u)

- [ ] **3.1 PPS berekening** (1u) – computed `pps` sommeert
      `owned * upgrade.pps`. **Test:** owned 2 en 1 → verwachte som.
- [ ] **3.2 Game loop** (2u) – `setInterval` in `onMounted`,
      `points += pps * deltaTime` via timestamp; `clearInterval` in
      `onUnmounted`. **Test:** fake timers, 2s bij pps 5 → +10; timer gestopt na
      unmount.
- [ ] **3.3 Offline winst** (1u) – bij load
      `pps * (Date.now() - lastSaved) / 1000`, gemaximeerd op uren. **Test:**
      gemockte klok → verwachte winst én cap.
- [ ] **3.4 Test fase 3** (1u) – auto-click, cleanup en offline winst in één
      spec. **Test:** `npm run test` groen.

## Fase 4 – Persistence (~5u)

- [ ] **4.1 `loadState()`** (2u) – try/catch, `JSON.parse`, schema-validatie,
      fallback naar defaults. **Test:** corrupte JSON → defaults; geldige JSON →
      hersteld.
- [ ] **4.2 `saveState()`** (1u) – try/catch, schrijf `points`, `upgrades`,
      `lastSaved` naar localStorage. **Test:** correcte payload; quota-error
      gooit niet.
- [ ] **4.3 Debounced watch** (1u) – `watch` op state met 500 ms debounce + save
      bij `pagehide`. **Test:** fake timers → precies één save na 500 ms.
- [ ] **4.4 `reset()`** (1u) – met bevestiging; wist localStorage en herstelt
      defaults. **Test:** state en storage terug naar beginwaarden.
- [ ] **4.5 Test fase 4** (1u) – reload, offline winst en corrupt data in één
      spec. **Test:** `npm run test` groen.

## Fase 5 – Integratie & UX (~4u)

- [ ] **5.1 `App.vue`** (1u) – layout, props-down/events-up; geen game-logica.
      **Test:** klik op knop verhoogt punten in de UI.
- [ ] **5.2 Number formatting** (1u) – `1.23k`, `1.5M`, `2B` voor grote
      getallen; affordable-stijl. **Test:** 1234 → `1.23k`; dure upgrade heeft
      disabled-klasse.
- [ ] **5.3 Responsive & toegankelijk** (1u) – layout op 375px, aria-labels en
      focus states. **Test:** DOM-asserties + visuele check op mobiel formaat.
- [ ] **5.4 Reset-knop** (1u) – confirmatie-dialog, gebruikt `reset()`.
      **Test:** annuleren behoudt state; bevestigen wist state.

## Fase 6 – Verificatie & oplevering (~3u)

- [ ] **6.1 Volledige test suite** (1u) – alle specs van fase 1–5 samen.
      **Test:** `npm run test` volledig groen.
- [ ] **6.2 Typecheck & build** (1u) – `vue-tsc --noEmit` en `npm run build`.
      **Test:** geen fouten, productie-bundle in `dist/`.
- [ ] **6.3 Handmatige smoke test** (1u) – klikken, kopen, reloaden, offline
      winst controleren in de browser. **Test:** alle vier scenario's bevestigd.
