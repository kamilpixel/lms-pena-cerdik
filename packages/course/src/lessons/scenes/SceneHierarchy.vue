<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '../../i18n'


const LEVELS = [
  { ms: 'Sel', en: 'Cell', dms: 'unit asas hidupan', den: 'the basic unit of life' },
  { ms: 'Tisu', en: 'Tissue', dms: 'sekumpulan sel yang sama jenis', den: 'a group of similar cells' },
  { ms: 'Organ', en: 'Organ', dms: 'beberapa tisu yang bekerjasama', den: 'different tissues working together' },
  { ms: 'Sistem', en: 'System', dms: 'beberapa organ yang bekerjasama', den: 'organs working together' },
  { ms: 'Organisma', en: 'Organism', dms: 'benda hidup yang lengkap', den: 'a complete living thing' },
]
const active = ref(0)
let timer: number | undefined
onMounted(() => {
  timer = window.setInterval(() => (active.value = (active.value + 1) % 5), 1600)
})
onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <div class="hier" role="img" :aria-label="t('sc.hierAria')">
    <svg viewBox="0 0 420 320" class="scene" aria-hidden="true">
      <!-- 5 stations on a gentle arc -->
      <g v-for="(lv, i) in LEVELS" :key="lv.ms" :transform="`translate(${42 + i * 84} ${170 - Math.sin((i / 4) * Math.PI) * 50})`" class="st" :class="{ on: active === i, past: active > i }">
        <circle r="36" class="bg" />
        <!-- icons -->
        <g v-if="i === 0"><circle r="15" fill="#FFD7BF" stroke="#E0702A" stroke-width="3" /><circle r="6" fill="#8E6CEF" /></g>
        <g v-if="i === 1">
          <rect v-for="k in 9" :key="k" :x="((k - 1) % 3) * 13 - 19" :y="Math.floor((k - 1) / 3) * 13 - 19" width="12" height="12" rx="3" fill="#FFD7BF" stroke="#E0702A" stroke-width="2" />
        </g>
        <g v-if="i === 2"><path d="M0 18 C-30 -2 -22 -26 -8 -22 C-2 -20 0 -14 0 -12 C0 -14 2 -20 8 -22 C22 -26 30 -2 0 18 Z" fill="#E5484D" /></g>
        <g v-if="i === 3">
          <path d="M0 10 C-18 -2 -13 -16 -5 -14 C-1 -13 0 -9 0 -8 C0 -9 1 -13 5 -14 C13 -16 18 -2 0 10 Z" fill="#E5484D" />
          <path d="M-22 -6 C-30 10 -20 24 -6 26 M22 -6 C30 10 20 24 6 26" stroke="#6BB6E8" stroke-width="3" fill="none" stroke-linecap="round" />
        </g>
        <g v-if="i === 4" fill="#1B9C6B">
          <circle cy="-17" r="7" />
          <rect x="-8" y="-9" width="16" height="20" rx="6" />
          <rect x="-8" y="10" width="6" height="14" rx="3" />
          <rect x="2" y="10" width="6" height="14" rx="3" />
          <rect x="-16" y="-8" width="6" height="16" rx="3" />
          <rect x="10" y="-8" width="6" height="16" rx="3" />
        </g>
        <text y="56" text-anchor="middle" class="lbl">{{ lv.ms }}</text>
        <text y="72" text-anchor="middle" class="lbl-en">{{ lv.en }}</text>
      </g>
      <!-- arrows -->
      <g v-for="i in 4" :key="'a' + i" :transform="`translate(${42 + (i - 0.5) * 84} ${170 - Math.sin(((i - 0.5) / 4) * Math.PI) * 50 - 2})`">
        <path d="M-6 -5 L4 0 L-6 5" stroke="#5B6B64" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </svg>
    <p class="now" aria-live="polite">
      <strong>{{ LEVELS[active].ms }}</strong>
      <span>{{ LEVELS[active].dms }}</span>
      <em class="now__en" lang="en">{{ LEVELS[active].en }}: {{ LEVELS[active].den }}</em>
    </p>
  </div>
</template>

<style scoped>
.scene { width: 100%; height: auto; display: block; }
.st { transition: transform 0.4s var(--ease-bounce); }
.bg { fill: #fff; stroke: var(--line); stroke-width: 3; transition: all 0.3s; }
.st.on .bg { fill: var(--orange-100); stroke: var(--orange-500); stroke-width: 5; }
.st.past .bg { stroke: var(--green-400); }
.st.on { transform-box: fill-box; }
.lbl { font: 800 15px var(--font-display); fill: var(--ink); }
.lbl-en { font: italic 600 12px var(--font-body); fill: var(--ink-muted); }
.now { text-align: center; margin: -1rem 0 0; font-size: 1rem; }
.now__en { display: block; color: var(--ink-muted); font-size: 0.88rem; }
.now strong { font-family: var(--font-display); color: var(--orange-700); margin-right: 0.35rem; font-size: 1.15rem; }
</style>
