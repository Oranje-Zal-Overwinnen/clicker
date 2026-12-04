<script setup lang="ts">
import ClickerButton from './components/ClickerButton.vue'
import StatsPanel from './components/StatsPanel.vue'
import UpgradeShop from './components/UpgradeShop.vue'
import { useGameState } from './composables/useGameState'

const { state, pps, upgradesWithCost, click, buy, reset } = useGameState()

function onReset(): void {
  if (window.confirm('Alle punten en upgrades wissen?')) reset()
}
</script>

<template>
  <main class="app">
    <header class="app__header">
      <h1>Clicker</h1>
      <button class="app__reset" type="button" aria-label="Reset spel" @click="onReset">Reset</button>
    </header>

    <div class="app__play">
      <ClickerButton :points="state.points" @click="click" />
      <StatsPanel :points="state.points" :pps="pps" />
    </div>

    <UpgradeShop :upgrades="upgradesWithCost" :points="state.points" @buy="buy" />
  </main>
</template>

<style scoped>
.app {
  width: min(100%, 640px);
  margin: 0 auto;
  padding: 2rem 1.25rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.app__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.app__header h1 {
  font-size: 2rem;
}

.app__reset {
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: transparent;
  color: var(--color-muted);
  cursor: pointer;
}

.app__reset:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.app__play {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

@media (max-width: 420px) {
  .app {
    padding: 1.25rem 0.9rem 2rem;
    gap: 1.5rem;
  }
}
</style>
