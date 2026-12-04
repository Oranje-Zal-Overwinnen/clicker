<script setup lang="ts">
import { formatNumber } from '../utils/format'

defineProps<{ points: number; pps: number }>()
</script>

<template>
  <section class="stats" aria-label="Statistieken" aria-live="polite">
    <div class="stats__item">
      <span class="stats__value">{{ formatNumber(points) }}</span>
      <span class="stats__label">punten</span>
    </div>
    <div class="stats__item">
      <span class="stats__value">{{ formatNumber(pps) }}</span>
      <span class="stats__label">punten / seconde</span>
    </div>
  </section>
</template>

<style scoped>
.stats {
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;
}

.stats__item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stats__value {
  font-size: 1.75rem;
  font-weight: 700;
}

.stats__label {
  font-size: 0.8rem;
  color: var(--color-muted);
}
</style>
