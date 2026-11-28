<script setup lang="ts">
import { t } from '../../i18n'
// Hooke's cork: hexagon-ish "small rooms" appearing one by one.
const hexes: { x: number; y: number; d: number }[] = []
for (let r = 0; r < 5; r++) {
  for (let c = 0; c < 6; c++) {
    hexes.push({ x: c * 34 + (r % 2) * 17, y: r * 30, d: (r * 6 + c) * 0.06 })
  }
}
const hexPath = 'M17 0 L34 9 L34 27 L17 36 L0 27 L0 9 Z'
</script>

<template>
  <svg viewBox="0 0 420 320" class="scene" role="img" :aria-label="t('sc.hookeAria')">
    <!-- simple compound microscope -->
    <g class="scope" transform="translate(30 40)">
      <rect x="20" y="236" width="120" height="16" rx="8" fill="#1F2D27" />
      <path d="M60 236 C60 180 70 150 100 130" stroke="#1F2D27" stroke-width="12" fill="none" stroke-linecap="round" />
      <rect x="30" y="170" width="70" height="10" rx="4" fill="#5B6B64" />
      <g transform="rotate(-25 90 90)">
        <rect x="74" y="10" width="34" height="120" rx="10" fill="#B4500E" />
        <rect x="70" y="0" width="42" height="18" rx="6" fill="#1F2D27" />
        <rect x="80" y="126" width="22" height="20" rx="4" fill="#1F2D27" />
        <rect x="74" y="50" width="34" height="8" fill="#FFD166" />
      </g>
      <circle cx="50" cy="210" r="10" fill="#FFD166" class="lamp" />
    </g>

    <!-- view: cork cells -->
    <g transform="translate(200 60)">
      <circle cx="100" cy="90" r="110" fill="#FFF4E0" stroke="#B4500E" stroke-width="6" />
      <clipPath id="h-clip"><circle cx="100" cy="90" r="104" /></clipPath>
      <g clip-path="url(#h-clip)" transform="translate(-10 -4)">
        <path
          v-for="(h, i) in hexes"
          :key="i"
          :d="hexPath"
          :transform="`translate(${h.x} ${h.y})`"
          :style="{ animationDelay: h.d + 's' }"
          class="hex"
          fill="#F4D3A1"
          stroke="#8A4A12"
          stroke-width="3"
        />
      </g>
    </g>

    <g class="tag">
      <rect x="211" y="262" width="180" height="40" rx="20" fill="#FF8A3D" />
      <text x="301" y="288" text-anchor="middle" class="year">{{ t('sc.hooke') }}</text>
    </g>
  </svg>
</template>

<style scoped>
.scene { width: 100%; height: auto; display: block; }
.hex { animation: hexIn 0.5s var(--ease-bounce) both; transform-box: fill-box; transform-origin: center; }
.lamp { animation: glow 2s ease-in-out infinite; }
.tag { animation: tagIn 0.6s 1.8s var(--ease-bounce) both; transform-origin: 301px 282px; }
.year { font: 800 17px var(--font-display); fill: var(--ink); }
@keyframes hexIn { from { opacity: 0; transform: scale(0.2); } }
@keyframes glow { 50% { opacity: 0.55; } }
@keyframes tagIn { from { opacity: 0; transform: scale(0.4); } }
</style>
