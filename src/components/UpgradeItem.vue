<script setup lang="ts">
import type { Upgrade } from '../types'
import { formatNumber } from '../utils/format'

const props = defineProps<{
  upgrade: Upgrade
  cost: number
  affordable: boolean
}>()

const emit = defineEmits<{ buy: [id: string] }>()
</script>

<template>
  <li
    class="upgrade"
    :class="props.affordable ? 'upgrade--affordable' : 'upgrade--unaffordable'"
  >
    <div class="upgrade__info">
      <span class="upgrade__name">{{ props.upgrade.name }}</span>
      <span class="upgrade__meta">{{ props.upgrade.owned }} bezit · {{ formatNumber(props.upgrade.pps) }} PPS</span>
    </div>
    <button
      class="upgrade__buy"
      type="button"
      :disabled="!props.affordable"
      :aria-label="`Koop ${props.upgrade.name} voor ${props.cost} punten`"
      @click="emit('buy', props.upgrade.id)"
    >
      {{ formatNumber(props.cost) }}
    </button>
  </li>
</template>

<style scoped>
.upgrade {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-surface);
}

.upgrade--affordable {
  border-color: var(--color-accent);
}

.upgrade--unaffordable {
  opacity: 0.75;
}

.upgrade__info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.upgrade__name {
  font-weight: 600;
}

.upgrade__meta {
  font-size: 0.8rem;
  color: var(--color-muted);
}

.upgrade__buy {
  min-width: 4.5rem;
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: 8px;
  background: var(--color-accent);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.upgrade__buy:disabled {
  background: var(--color-border);
  color: var(--color-muted);
  cursor: not-allowed;
}

.upgrade__buy:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}
</style>
