<script setup lang="ts">
import { computed } from 'vue'
import { ASSESSED_ITEMS, arasFor } from '../../data/assessment'

/** Workbook-style item tags: [TP3] [Sederhana] [KBAT Mengaplikasi] */
const props = defineProps<{ id: string }>()
const meta = computed(() => ASSESSED_ITEMS[props.id])
const aras = computed(() => (meta.value ? arasFor(meta.value.tp) : null))
</script>

<template>
  <span v-if="meta" class="tags">
    <span class="tp" :title="`Tahap Penguasaan ${meta.tp}`">
      <span class="tp__l">TP</span><span class="tp__n">{{ meta.tp }}</span>
    </span>
    <span class="aras" :class="`aras--${aras!.toLowerCase()}`">{{ aras }}</span>
    <span v-if="meta.kbat" class="kbat"><b>KBAT</b> {{ meta.kbat }}</span>
  </span>
</template>

<style scoped>
.tags { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; vertical-align: middle; }
.tp { display: inline-flex; align-items: center; border-radius: 6px; overflow: hidden; font-size: 0.72rem; font-weight: 800; line-height: 1; border: 1.5px solid var(--ink); }
.tp__l { background: var(--ink); color: #fff; padding: 0.22rem 0.3rem; }
.tp__n { background: #fff; color: var(--ink); padding: 0.22rem 0.38rem; }
.aras { font-size: 0.72rem; font-weight: 800; font-style: italic; padding: 0.18rem 0.55rem; border-radius: 999px; line-height: 1.1; }
.aras--rendah { background: var(--green-100); color: var(--green-900); }
.aras--sederhana { background: var(--orange-100); color: var(--orange-700); }
.aras--tinggi { background: var(--red-100); color: var(--red-700); }
.kbat { font-size: 0.72rem; font-weight: 700; padding: 0.18rem 0.55rem; border-radius: 999px; background: var(--ink); color: #fff; line-height: 1.1; }
.kbat b { color: var(--yellow-400); font-weight: 900; margin-right: 0.15rem; }
</style>
