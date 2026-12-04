<script setup lang="ts">
import UpgradeItem from './UpgradeItem.vue'
import { formatNumber } from '../utils/format'
import type { UpgradeWithCost } from '../types'

defineProps<{
  upgrades: UpgradeWithCost[]
  points: number
}>()

const emit = defineEmits<{ buy: [id: string] }>()
</script>

<template>
  <section class="shop" aria-label="Upgrades">
    <header class="shop__header">
      <h2>Upgrades</h2>
      <span class="shop__balance">{{ formatNumber(points) }} punten</span>
    </header>
    <ul class="shop__list">
      <UpgradeItem
        v-for="upgrade in upgrades"
        :key="upgrade.id"
        :upgrade="upgrade"
        :cost="upgrade.cost"
        :affordable="upgrade.affordable"
        @buy="emit('buy', $event)"
      />
    </ul>
  </section>
</template>

<style scoped>
.shop {
  width: 100%;
}

.shop__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.shop__header h2 {
  font-size: 1.2rem;
}

.shop__balance {
  font-size: 0.85rem;
  color: var(--color-muted);
}

.shop__list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
