<script setup lang="ts">
import { computed } from 'vue'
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

// Deterministic cytoplasm granules
const granules = computed(() => {
  const out: { x: number; y: number; r: number; d: number }[] = []
  let s = 7
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < 26; i++) {
    const ang = rnd() * Math.PI * 2
    const rad = 40 + rnd() * 80
    out.push({ x: 200 + Math.cos(ang) * rad * 1.15, y: 160 + Math.sin(ang) * rad * 0.85, r: 1.6 + rnd() * 2, d: rnd() * 6 })
  }
  return out
})

const LABELS: { part: PartKey; x: number; y: number; ax: number; ay: number }[] = [
  { part: 'nucleus', x: 232, y: 36, ax: 222, ay: 128 },
  { part: 'mitochondrion', x: 300, y: 300, ax: 268, ay: 222 },
  { part: 'cytoplasm', x: 40, y: 300, ax: 130, ay: 210 },
  { part: 'membrane', x: 18, y: 40, ax: 78, ay: 100 },
]
</script>

<template>
  <svg viewBox="0 0 400 320" class="cell" :aria-label="title ?? t('sc.animal')" role="img">
    <title>{{ title ?? t('sc.animal') }}</title>
    <defs>
      <radialGradient id="a-cyto" cx="45%" cy="40%" r="70%">
        <stop offset="0%" stop-color="#FFF4EC" />
        <stop offset="100%" stop-color="#FFDCC8" />
      </radialGradient>
      <radialGradient id="a-nuc" cx="40%" cy="35%" r="70%">
        <stop offset="0%" stop-color="#C9B6FF" />
        <stop offset="100%" stop-color="#8E6CEF" />
      </radialGradient>
      <filter id="a-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="5" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>

    <!-- Cytoplasm (fill of the membrane shape) -->
    <g :class="cls('cytoplasm')" v-bind="a11y('cytoplasm')" @click="pick('cytoplasm')" @keydown="key($event, 'cytoplasm')">
      <path
        class="blob"
        d="M196 24 C258 12 332 40 362 94 C392 148 372 206 340 248 C302 296 232 306 172 292 C110 280 48 252 32 190 C16 128 56 74 108 46 C136 32 164 30 196 24 Z"
        fill="url(#a-cyto)"
      />
      <circle
        v-for="(g, i) in granules"
        :key="i"
        class="granule"
        :style="{ animationDelay: `-${g.d}s` }"
        :cx="g.x"
        :cy="g.y"
        :r="g.r"
        fill="#F2A97E"
        opacity="0.7"
      />
    </g>

    <!-- Cell membrane (outline) -->
    <g :class="cls('membrane')" v-bind="a11y('membrane')" @click="pick('membrane')" @keydown="key($event, 'membrane')">
      <path
        class="blob"
        d="M196 24 C258 12 332 40 362 94 C392 148 372 206 340 248 C302 296 232 306 172 292 C110 280 48 252 32 190 C16 128 56 74 108 46 C136 32 164 30 196 24 Z"
        fill="none"
        stroke="#E0702A"
        stroke-width="6"
      />
      <!-- wide invisible hit area -->
      <path
        class="blob"
        d="M196 24 C258 12 332 40 362 94 C392 148 372 206 340 248 C302 296 232 306 172 292 C110 280 48 252 32 190 C16 128 56 74 108 46 C136 32 164 30 196 24 Z"
        fill="none"
        stroke="transparent"
        stroke-width="22"
      />
    </g>

    <!-- Mitochondria -->
    <g :class="cls('mitochondrion')" v-bind="a11y('mitochondrion')" @click="pick('mitochondrion')" @keydown="key($event, 'mitochondrion')">
      <g v-for="(m, i) in [{ x: 268, y: 222, r: -20 }, { x: 110, y: 120, r: 35 }, { x: 150, y: 238, r: 10 }]" :key="i" :transform="`translate(${m.x} ${m.y}) rotate(${m.r})`">
        <g class="wobble" :style="{ animationDelay: `-${i * 1.3}s` }">
          <ellipse rx="26" ry="13" fill="#FFB380" stroke="#E0702A" stroke-width="3" />
          <path d="M-18 0 q4 -9 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#E0702A" stroke-width="2.2" stroke-linecap="round" />
        </g>
      </g>
    </g>

    <!-- Nucleus -->
    <g :class="cls('nucleus')" v-bind="a11y('nucleus')" @click="pick('nucleus')" @keydown="key($event, 'nucleus')">
      <circle cx="222" cy="150" r="44" fill="url(#a-nuc)" stroke="#6D4AFF" stroke-width="3" />
      <circle cx="232" cy="142" r="13" fill="#6D4AFF" opacity="0.85" />
      <path d="M196 160 q10 -8 20 0 M206 176 q12 -6 22 2" stroke="#6D4AFF" stroke-width="2" fill="none" opacity="0.5" />
    </g>

    <!-- Labels -->
    <g v-if="labels" class="labels" aria-hidden="true">
      <g v-for="l in LABELS" :key="l.part" :class="{ 'part--hidden': !shown(l.part), 'part--dim': dimmed(l.part) }" class="label">
        <line :x1="l.x + 40" :y1="l.y - 6" :x2="l.ax" :y2="l.ay" stroke="#1F2D27" stroke-width="1.5" stroke-dasharray="3 3" />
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
.part--hl { filter: url(#a-glow); animation: pulse 1.8s ease-in-out infinite; }
.part--interactive { cursor: pointer; }
.part:focus { outline: none; }
.part--interactive.part--dim { opacity: 0.55; }
.part--interactive:hover:not(.part--hl) { filter: brightness(1.08) drop-shadow(0 0 6px rgba(255, 138, 61, 0.6)); }
.part--interactive:focus-visible { outline: none; filter: drop-shadow(0 0 0 #ff8a3d) drop-shadow(0 0 8px #ff8a3d); }
.blob { animation: breathe 7s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.granule { animation: drift 6s ease-in-out infinite alternate; }
.wobble { animation: wobble 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.label { transition: opacity 0.4s; }
.label-text { font: 800 14px var(--font-body); fill: var(--ink); }
.label-en { font: italic 600 12px var(--font-body); fill: var(--ink-muted); }
@keyframes breathe { 50% { transform: scale(1.012, 0.99); } }
@keyframes drift { to { transform: translate(6px, -5px); } }
@keyframes wobble { 50% { transform: rotate(6deg) scale(1.04); } }
@keyframes pulse { 50% { transform: scale(1.04); } }
</style>
