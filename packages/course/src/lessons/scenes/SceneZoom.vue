<script setup lang="ts">
import { t } from '../../i18n'
// Leaf → magnifier → cells. A looping "zoom in" story told in SVG + CSS.
const cells = Array.from({ length: 5 * 4 }, (_, i) => ({ x: (i % 5) * 44 + ((Math.floor(i / 5) % 2) * 22), y: Math.floor(i / 5) * 34 }))
</script>

<template>
  <svg viewBox="0 0 420 320" class="scene" role="img" :aria-label="t('sc.zoomAria')">
    <defs>
      <clipPath id="z-lens"><circle cx="270" cy="150" r="96" /></clipPath>
      <linearGradient id="z-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6FCF7F" />
        <stop offset="1" stop-color="#2E9E4F" />
      </linearGradient>
    </defs>

    <!-- leaf -->
    <g class="leaf">
      <path d="M40 250 C40 140 110 60 230 50 C220 170 160 250 40 250 Z" fill="url(#z-leaf)" />
      <path d="M40 250 C100 190 150 130 220 60" stroke="#1F7A3D" stroke-width="4" fill="none" stroke-linecap="round" />
      <path d="M90 200 l-14 -30 M120 170 l-10 -36 M150 140 l-6 -36 M110 190 l30 -6 M140 160 l32 -6 M170 128 l30 -8" stroke="#1F7A3D" stroke-width="2.5" stroke-linecap="round" opacity="0.7" />
    </g>

    <!-- magnified view -->
    <g class="lens">
      <circle cx="270" cy="150" r="96" fill="#E9F8EC" />
      <g clip-path="url(#z-lens)">
        <g class="zoomed">
          <g transform="translate(160 70)">
            <g v-for="(c, i) in cells" :key="i" :transform="`translate(${c.x} ${c.y})`">
              <rect width="40" height="30" rx="6" fill="#BFE8C6" stroke="#2E9E4F" stroke-width="3" />
              <ellipse cx="11" cy="9" rx="5" ry="3" fill="#3DB565" />
              <ellipse cx="29" cy="21" rx="5" ry="3" fill="#3DB565" />
              <circle cx="30" cy="9" r="4" fill="#8E6CEF" />
            </g>
          </g>
        </g>
      </g>
      <circle cx="270" cy="150" r="96" fill="none" stroke="#1F2D27" stroke-width="10" />
      <circle cx="270" cy="150" r="96" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.6" stroke-dasharray="60 400" transform="rotate(-140 270 150)" />
      <path d="M340 220 L392 288" stroke="#1F2D27" stroke-width="18" stroke-linecap="round" />
      <path d="M340 220 L392 288" stroke="#FF8A3D" stroke-width="10" stroke-linecap="round" />
    </g>

    <text x="270" y="300" text-anchor="middle" class="cap">× 400</text>
  </svg>
</template>

<style scoped>
.scene { width: 100%; height: auto; display: block; }
.lens { animation: lensIn 1s var(--ease-bounce) both; transform-origin: 270px 150px; }
.zoomed { animation: zoom 6s ease-in-out infinite; transform-origin: 270px 150px; }
.leaf { animation: sway 5s ease-in-out infinite; transform-origin: 40px 250px; }
.cap { font: 800 16px var(--font-display); fill: var(--orange-700); }
@keyframes lensIn { from { transform: scale(0.3); opacity: 0; } }
@keyframes zoom { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.35); } }
@keyframes sway { 50% { transform: rotate(-2deg); } }
</style>
