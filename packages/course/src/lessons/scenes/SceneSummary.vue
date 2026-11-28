<script setup lang="ts">
import { PARTS } from '../../components/cells/parts'
import Bi from '../../components/ui/Bi.vue'
import { t } from '../../i18n'
</script>

<template>
  <ul class="sum">
    <li v-for="(p, i) in Object.values(PARTS)" :key="p.key" :style="{ '--c': p.colour, animationDelay: i * 0.08 + 's' }">
      <strong><Bi :t="p.name" /> <span v-if="p.plantOnly" class="chip chip--orange">{{ t('sc.plantChip') }}</span></strong>
      <Bi :t="p.fn" />
    </li>
  </ul>
</template>

<style scoped>
.sum { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.6rem; }
li { border-left: 6px solid var(--c); background: var(--white); border-radius: var(--radius-sm); padding: 0.55rem 0.8rem; box-shadow: var(--shadow-sm); display: grid; gap: 0.1rem; animation: up 0.4s var(--ease-bounce) both; font-size: 0.92rem; }
strong { font-family: var(--font-display); font-size: 1.02rem; display: flex; gap: 0.6rem; align-items: flex-start; justify-content: space-between; }
@keyframes up { from { opacity: 0; transform: translateY(10px); } }
</style>
