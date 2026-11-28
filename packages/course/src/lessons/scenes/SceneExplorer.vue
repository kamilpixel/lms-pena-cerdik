<script setup lang="ts">
import EmoHerb from '~icons/fluent-emoji-flat/herb'
import EmoPawPrints from '~icons/fluent-emoji-flat/paw-prints'
import EmoLightBulb from '~icons/fluent-emoji-flat/light-bulb'
import EmoBackhandIndexPointingUp from '~icons/fluent-emoji-flat/backhand-index-pointing-up'
import { computed, ref } from 'vue'
import CellAnimal from '../../components/cells/CellAnimal.vue'
import CellPlant from '../../components/cells/CellPlant.vue'
import Bi from '../../components/ui/Bi.vue'
import { PARTS, type PartKey } from '../../components/cells/parts'
import { t, both } from '../../i18n'


const emit = defineEmits<{ progress: [found: number, total: number] }>()
const cell = ref<'animal' | 'plant'>('plant')
const selected = ref<PartKey | null>(null)
const found = ref<PartKey[]>([])
const total = Object.keys(PARTS).length

function select(p: PartKey) {
  selected.value = p
  if (!found.value.includes(p)) {
    found.value = [...found.value, p]
    emit('progress', found.value.length, total)
  }
}
const info = computed(() => (selected.value ? PARTS[selected.value] : null))
</script>

<template>
  <div class="ex">
    <div class="ex__top">
      <div class="toggle" role="radiogroup" :aria-label="t('sc.chooseCell')">
        <button role="radio" :aria-checked="cell === 'plant'" :class="{ on: cell === 'plant' }" @click="cell = 'plant'"><EmoHerb /> {{ t('sc.plant') }}</button>
        <button role="radio" :aria-checked="cell === 'animal'" :class="{ on: cell === 'animal' }" @click="cell = 'animal'"><EmoPawPrints /> {{ t('sc.animal') }}</button>
      </div>
      <span class="chip" :class="found.length === total ? '' : 'chip--orange'">{{ t('sc.discovered', { n: found.length, total }) }}</span>
    </div>

    <CellPlant v-if="cell === 'plant'" interactive :highlight="selected ? [selected] : []" :found="found" @select="select" />
    <CellAnimal v-else interactive :highlight="selected ? [selected] : []" :found="found" @select="select" />

    <div class="info" aria-live="polite">
      <Transition name="pop" mode="out-in">
        <div v-if="info" :key="info.key" class="info__card" :style="{ '--c': info.colour }">
          <h3>
            <Bi :t="info.name" />
            <span v-if="info.plantOnly" class="chip chip--orange">{{ t('sc.plantOnly') }}</span>
          </h3>
          <Bi tag="p" class="fn" :t="info.fn" />
          <p class="tip"><EmoLightBulb /> {{ info.tip.ms }}</p>
        </div>
        <p v-else class="hint"><EmoBackhandIndexPointingUp /> {{ t('sc.tapHint') }}</p>
      </Transition>
    </div>

    <ul class="dots" :aria-label="t('sc.partsFound')">
      <li v-for="p in Object.values(PARTS)" :key="p.key" :class="{ got: found.includes(p.key) }" :title="both(p.name)">
        <span :style="{ background: found.includes(p.key) ? p.colour : undefined }" />{{ p.name.ms }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ex__top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
.toggle { display: inline-flex; background: var(--green-100); border-radius: 999px; padding: 4px; }
.toggle button { border: 0; background: none; padding: 0.4rem 0.9rem; border-radius: 999px; font-weight: 800; cursor: pointer; color: var(--green-900); min-height: 40px; }
.toggle button.on { background: #fff; box-shadow: var(--shadow-sm); }
.info { min-height: 132px; margin-top: 0.75rem; }
.info__card { border-left: 6px solid var(--c); background: var(--green-50); border-radius: var(--radius); padding: 0.8rem 1rem; }
.info__card h3 { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.25rem; }
.info__card p { margin: 0 0 0.35rem; }
.info__card .fn { margin-bottom: 0.5rem; }
.tip { color: var(--ink-muted); font-size: 0.95rem; }
.hint { text-align: center; color: var(--ink-muted); font-weight: 700; padding-top: 1.5rem; }
.dots { list-style: none; padding: 0; margin: 0.5rem 0 0; display: flex; flex-wrap: wrap; gap: 0.35rem 0.9rem; font-size: 0.8rem; color: var(--ink-muted); font-weight: 700; }
.dots li { display: flex; align-items: center; gap: 0.3rem; }
.dots span { width: 10px; height: 10px; border-radius: 50%; background: var(--line); }
.dots li.got { color: var(--ink); }
</style>
