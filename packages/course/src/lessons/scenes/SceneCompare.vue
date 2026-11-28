<script setup lang="ts">
import { ref } from 'vue'
import CellAnimal from '../../components/cells/CellAnimal.vue'
import CellPlant from '../../components/cells/CellPlant.vue'
import type { PartKey } from '../../components/cells/parts'
import { t } from '../../i18n'


const mode = ref<'both' | 'plant-only'>('plant-only')
const PLANT_ONLY: PartKey[] = ['wall', 'chloroplast', 'vacuole']
const SHARED: PartKey[] = ['nucleus', 'membrane', 'cytoplasm', 'mitochondrion']
</script>

<template>
  <div class="compare">
    <div class="toggle" role="radiogroup" :aria-label="t('sc.highlight')">
      <button role="radio" :aria-checked="mode === 'both'" :class="{ on: mode === 'both' }" @click="mode = 'both'">{{ t('sc.both') }}</button>
      <button role="radio" :aria-checked="mode === 'plant-only'" :class="{ on: mode === 'plant-only' }" @click="mode = 'plant-only'">{{ t('sc.plantOnlyBtn') }}</button>
    </div>
    <div class="pair">
      <figure>
        <CellAnimal :highlight="mode === 'both' ? SHARED : []" :class="{ faded: mode === 'plant-only' }" />
        <figcaption>{{ t('sc.animal') }}<em lang="en">Animal cell</em></figcaption>
      </figure>
      <figure>
        <CellPlant :highlight="mode === 'both' ? SHARED : PLANT_ONLY" />
        <figcaption>{{ t('sc.plant') }}<em lang="en">Plant cell</em></figcaption>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.toggle { display: inline-flex; background: var(--green-100); border-radius: 999px; padding: 4px; margin-bottom: 1rem; }
.toggle button { border: 0; background: none; padding: 0.45rem 1rem; border-radius: 999px; font-weight: 800; cursor: pointer; color: var(--green-900); min-height: 40px; }
.toggle button.on { background: #fff; box-shadow: var(--shadow-sm); }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: end; }
figure { margin: 0; }
figcaption { text-align: center; font-family: var(--font-display); font-weight: 700; margin-top: 0.4rem; line-height: 1.2; }
figcaption em { display: block; font: italic 600 0.85rem var(--font-body); color: var(--ink-muted); }
.faded { opacity: 0.5; transition: opacity 0.3s; }
</style>
