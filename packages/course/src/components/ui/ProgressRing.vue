<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ value: number; size?: number; stroke?: number; colour?: string; label?: string }>(), {
  size: 120,
  stroke: 12,
  colour: '#1B9C6B',
  label: '',
})
const r = computed(() => (props.size - props.stroke) / 2)
const c = computed(() => 2 * Math.PI * r.value)
const offset = computed(() => c.value * (1 - Math.min(100, Math.max(0, props.value)) / 100))
</script>

<template>
  <div class="ring" :style="{ width: size + 'px', height: size + 'px' }" role="img" :aria-label="`${label} ${value}%`">
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" aria-hidden="true">
      <circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" stroke="#E3F5EB" :stroke-width="stroke" />
      <circle
        :cx="size / 2"
        :cy="size / 2"
        :r="r"
        fill="none"
        :stroke="colour"
        :stroke-width="stroke"
        stroke-linecap="round"
        :stroke-dasharray="c"
        :stroke-dashoffset="offset"
        :transform="`rotate(-90 ${size / 2} ${size / 2})`"
        class="arc"
      />
    </svg>
    <div class="ring__txt">
      <strong>{{ value }}<small>%</small></strong>
      <span v-if="label">{{ label }}</span>
    </div>
  </div>
</template>

<style scoped>
.ring { position: relative; flex: none; }
.arc { transition: stroke-dashoffset 0.9s var(--ease-bounce); }
.ring__txt { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; line-height: 1; }
.ring__txt strong { font-family: var(--font-display); font-size: 1.9rem; }
.ring__txt small { font-size: 0.9rem; }
.ring__txt span { font-size: 0.72rem; font-weight: 800; color: var(--ink-muted); text-transform: uppercase; letter-spacing: 0.06em; margin-top: 0.2rem; }
</style>
