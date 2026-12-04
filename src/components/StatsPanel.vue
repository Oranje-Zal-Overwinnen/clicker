<script setup lang="ts">
defineProps<{ points: number; pps: number }>()
</script>

<template>
  <section class="stats" aria-label="Statistieken">
    <div class="stats__item">
      <span class="stats__value">{{ points }}</span>
      <span class="stats__label">punten</span>
    </div>
    <div class="stats__item">
      <span class="stats__value">{{ pps }}</span>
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
