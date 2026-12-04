<script setup lang="ts">
import { formatNumber } from '../utils/format'

defineProps<{ points: number }>()
const emit = defineEmits<{ click: [] }>()
</script>

<template>
  <button class="clicker-button" type="button" aria-label="Klik voor een punt" @click="emit('click')">
    <span class="clicker-button__points">{{ formatNumber(points) }}</span>
    <span class="clicker-button__caption">punten</span>
  </button>
</template>

<style scoped>
.clicker-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 220px;
  height: 220px;
  max-width: 80vw;
  max-height: 80vw;
  border: 4px solid var(--color-accent);
  border-radius: 50%;
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  box-shadow: 0 10px 0 var(--color-accent-dark);
  transition: transform 0.08s ease, box-shadow 0.08s ease;
}

.clicker-button:active {
  transform: translateY(6px);
  box-shadow: 0 4px 0 var(--color-accent-dark);
}

.clicker-button:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 4px;
}

.clicker-button__points {
  font-size: clamp(2rem, 8vw, 2.75rem);
  font-weight: 700;
  line-height: 1;
}

.clicker-button__caption {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--color-muted);
}
</style>
