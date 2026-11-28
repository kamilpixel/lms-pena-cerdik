<script setup lang="ts">
import type { PartKey } from './parts'
import { PARTS } from './parts'
import { both, t } from '../../i18n'

const props = withDefaults(
  defineProps<{
    highlight?: PartKey[]
    reveal?: PartKey[] | 'all'
    interactive?: boolean
    labels?: boolean
    found?: PartKey[]
    title?: string
  }>(),
  { highlight: () => [], reveal: 'all', interactive: false, labels: false, found: () => [] },
)
const emit = defineEmits<{ select: [part: PartKey] }>()

const shown = (p: PartKey) => props.reveal === 'all' || props.reveal.includes(p)
const dimmed = (p: PartKey) => props.highlight.length > 0 && !props.highlight.includes(p)
const cls = (p: PartKey) => ({
  part: true,
  'part--hidden': !shown(p),
  'part--dim': dimmed(p),
  'part--hl': props.highlight.includes(p),
  'part--found': props.found.includes(p),
  'part--interactive': props.interactive,
})
function pick(p: PartKey) {
  if (props.interactive) emit('select', p)
}
function key(e: KeyboardEvent, p: PartKey) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    pick(p)
  }
}
/** label pill width: longest of the BM / EN names */
const lw = (p: PartKey) => Math.max(PARTS[p].name.ms.length * 8.4, PARTS[p].name.en.length * 6.6) + 6
const a11y = (p: PartKey) =>
  props.interactive ? { role: 'button', tabindex: 0, 'aria-label': both(PARTS[p].name) } : { 'aria-hidden': 'true' as const }

// Chloroplast layout: between membrane and the large central vacuole
const CHLOROPLASTS = [
  { x: 68, y: 92, r: 90 },
  { x: 68, y: 165, r: 90 },
  { x: 68, y: 238, r: 90 },
  { x: 150, y: 54, r: 0 },
  { x: 238, y: 54, r: 0 },
  { x: 140, y: 266, r: 0 },
  { x: 240, y: 266, r: 0 },
  { x: 326, y: 238, r: 90 },
]
const MITO = [
  { x: 326, y: 172, r: 90 },
  { x: 106, y: 50, r: -25 },
]

const LABELS: { part: PartKey; x: number; y: number; ax: number; ay: number }[] = [
  { part: 'wall', x: -96, y: 30, ax: 27, ay: 60 },
  { part: 'chloroplast', x: -110, y: 170, ax: 60, ay: 165 },
  { part: 'cytoplasm', x: -100, y: 300, ax: 190, ay: 270 },
  { part: 'nucleus', x: 410, y: 70, ax: 340, ay: 98 },
  { part: 'mitochondrion', x: 410, y: 170, ax: 338, ay: 172 },
  { part: 'membrane', x: 410, y: 250, ax: 366, ay: 205 },
  { part: 'vacuole', x: 160, y: 168, ax: 195, ay: 160 },
]
</script>

<template>
  <svg :viewBox="labels ? '-120 0 640 320' : '0 0 400 320'" class="cell" :aria-label="title ?? t('sc.plant')" role="img">
    <title>{{ title ?? t('sc.plant') }}</title>
    <defs>
      <linearGradient id="p-wall" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#B9E39C" />
        <stop offset="100%" stop-color="#8CCB6E" />
      </linearGradient>
      <radialGradient id="p-vac" cx="40%" cy="35%" r="75%">
        <stop offset="0%" stop-color="#EAF7FF" />
        <stop offset="100%" stop-color="#BFE3F8" />
      </radialGradient>
      <radialGradient id="p-nuc" cx="40%" cy="35%" r="70%">
        <stop offset="0%" stop-color="#C9B6FF" />
        <stop offset="100%" stop-color="#8E6CEF" />
      </radialGradient>
      <filter id="p-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="5" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>

    <!-- Cell wall -->
    <g :class="cls('wall')" v-bind="a11y('wall')" @click="pick('wall')" @keydown="key($event, 'wall')">
      <rect x="18" y="18" width="364" height="284" rx="30" fill="url(#p-wall)" stroke="#5DA04A" stroke-width="3" />
      <path d="M30 60 l6 -4 M30 120 l6 -3 M30 200 l6 -4 M30 260 l6 3 M370 80 l-6 4 M370 150 l-6 -3 M370 240 l-6 4 M110 26 l3 6 M200 26 l-3 6 M290 26 l3 6 M120 294 l-3 -6 M220 294 l3 -6 M310 294 l-3 -6" stroke="#5DA04A" stroke-width="2" stroke-linecap="round" opacity="0.6" />
    </g>

    <!-- Cytoplasm -->
    <g :class="cls('cytoplasm')" v-bind="a11y('cytoplasm')" @click="pick('cytoplasm')" @keydown="key($event, 'cytoplasm')">
      <rect x="34" y="34" width="332" height="252" rx="20" fill="#F3FBEA" />
    </g>

    <!-- Large central vacuole -->
    <g :class="cls('vacuole')" v-bind="a11y('vacuole')" @click="pick('vacuole')" @keydown="key($event, 'vacuole')">
      <path
        class="vac"
        d="M120 76 C170 68 240 70 272 80 C292 88 294 130 290 170 C287 214 284 240 258 246 C212 254 150 252 120 244 C100 238 100 200 102 160 C104 118 100 82 120 76 Z"
        fill="url(#p-vac)"
        stroke="#6BB6E8"
        stroke-width="3"
      />
      <path d="M140 100 q20 -10 40 0" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.8" />
    </g>

    <!-- Cell membrane (just inside the wall) -->
    <g :class="cls('membrane')" v-bind="a11y('membrane')" @click="pick('membrane')" @keydown="key($event, 'membrane')">
      <rect x="34" y="34" width="332" height="252" rx="20" fill="none" stroke="#E0702A" stroke-width="3.5" />
      <rect x="34" y="34" width="332" height="252" rx="20" fill="none" stroke="transparent" stroke-width="14" />
    </g>

    <!-- Chloroplasts stream around the vacuole (cytoplasmic streaming) -->
    <g :class="cls('chloroplast')" v-bind="a11y('chloroplast')" @click="pick('chloroplast')" @keydown="key($event, 'chloroplast')">
      <g v-for="(c, i) in CHLOROPLASTS" :key="i" :transform="`translate(${c.x} ${c.y}) rotate(${c.r})`">
        <g class="stream" :style="{ animationDelay: `-${i * 0.7}s` }">
          <ellipse rx="22" ry="11" fill="#3DB565" stroke="#1F7A3D" stroke-width="2.5" />
          <g fill="#1F7A3D">
            <rect x="-13" y="-4" width="5" height="8" rx="1.5" />
            <rect x="-4" y="-5" width="5" height="10" rx="1.5" />
            <rect x="5" y="-4" width="5" height="8" rx="1.5" />
          </g>
        </g>
      </g>
    </g>

    <!-- Mitochondria -->
    <g :class="cls('mitochondrion')" v-bind="a11y('mitochondrion')" @click="pick('mitochondrion')" @keydown="key($event, 'mitochondrion')">
      <g v-for="(m, i) in MITO" :key="i" :transform="`translate(${m.x} ${m.y}) rotate(${m.r})`">
        <g class="wobble" :style="{ animationDelay: `-${i * 1.5}s` }">
          <ellipse rx="16" ry="8.5" fill="#FFB380" stroke="#E0702A" stroke-width="2.2" />
          <path d="M-11 0 q2.5 -6 5 0 t5 0 t5 0 t5 0" fill="none" stroke="#E0702A" stroke-width="1.6" stroke-linecap="round" />
        </g>
      </g>
    </g>

    <!-- Nucleus (pushed to the side by the vacuole) -->
    <g :class="cls('nucleus')" v-bind="a11y('nucleus')" @click="pick('nucleus')" @keydown="key($event, 'nucleus')">
      <circle cx="328" cy="100" r="26" fill="url(#p-nuc)" stroke="#6D4AFF" stroke-width="2.5" />
      <circle cx="334" cy="95" r="8" fill="#6D4AFF" opacity="0.85" />
    </g>

    <!-- Labels -->
    <g v-if="labels" aria-hidden="true">
      <g v-for="l in LABELS" :key="l.part" class="label" :class="{ 'part--hidden': !shown(l.part), 'part--dim': dimmed(l.part) }">
        <line :x1="l.x < 0 ? l.x + lw(l.part) + 2 : l.x - 6" :y1="l.y - 9" :x2="l.ax" :y2="l.ay" stroke="#1F2D27" stroke-width="1.5" stroke-dasharray="3 3" />
        <circle :cx="l.ax" :cy="l.ay" r="4" fill="#1F2D27" />
        <rect :x="l.x - 6" :y="l.y - 30" :width="lw(l.part) + 8" height="40" rx="12" fill="#fff" stroke="#1F2D27" stroke-width="1.5" />
        <text :x="l.x + 1" :y="l.y - 12" class="label-text">{{ PARTS[l.part].name.ms }}</text>
        <text :x="l.x + 1" :y="l.y + 4" class="label-en">{{ PARTS[l.part].name.en }}</text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.cell { width: 100%; height: auto; display: block; overflow: visible; }
.part { transition: opacity 0.4s ease, transform 0.5s var(--ease-bounce); transform-box: fill-box; transform-origin: center; }
.part--hidden { opacity: 0 !important; transform: scale(0.6); pointer-events: none; }
.part--dim { opacity: 0.22; }
.part--hl { filter: url(#p-glow); animation: pulse 1.8s ease-in-out infinite; }
.part--interactive { cursor: pointer; }
.part:focus { outline: none; }
.part--interactive.part--dim { opacity: 0.55; }
.part--interactive:hover:not(.part--hl) { filter: brightness(1.08) drop-shadow(0 0 6px rgba(255, 138, 61, 0.6)); }
.part--interactive:focus-visible { outline: none; filter: drop-shadow(0 0 8px #ff8a3d); }
.stream { animation: stream 5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.wobble { animation: wobble 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.vac { animation: breathe 8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.label { transition: opacity 0.4s; }
.label-text { font: 800 14px var(--font-body); fill: var(--ink); }
.label-en { font: italic 600 12px var(--font-body); fill: var(--ink-muted); }
@keyframes stream { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(5px, 2px) rotate(4deg); } }
@keyframes wobble { 50% { transform: rotate(6deg) scale(1.05); } }
@keyframes breathe { 50% { transform: scale(1.015); } }
@keyframes pulse { 50% { transform: scale(1.03); } }
</style>
