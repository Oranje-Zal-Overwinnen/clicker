<script setup lang="ts">
import ClickerButton from './components/ClickerButton.vue'
import StatsPanel from './components/StatsPanel.vue'
import UpgradeShop from './components/UpgradeShop.vue'
import { useGameState } from './composables/useGameState'

const { state, pps, upgradesWithCost, click, buy } = useGameState()
</script>

<template>
  <main class="app">
    <header class="app__header">
      <h1>Clicker</h1>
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

.app__header h1 {
  font-size: 2rem;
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
