<script setup lang="ts">
import { t } from '../../i18n'
// Left: a single Amoeba changing shape (SMIL path morph). Right: many cells forming a body.
const grid: { x: number; y: number; d: number }[] = []
for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) grid.push({ x: c * 30, y: r * 30, d: (r + c) * 0.08 })
</script>

<template>
  <svg viewBox="0 0 420 320" class="scene" role="img" :aria-label="t('sc.uniAria')">
    <!-- Unicellular -->
    <g transform="translate(20 40)">
      <rect width="180" height="210" rx="24" fill="#FFF0E5" />
      <g transform="translate(90 85)">
        <path fill="#FFD7BF" stroke="#E0702A" stroke-width="4">
          <animate
            attributeName="d"
            dur="5s"
            repeatCount="indefinite"
            values="M-50 -10 C-60 -50 -10 -60 10 -45 C40 -60 70 -20 55 5 C75 35 30 60 0 45 C-30 65 -70 30 -50 -10 Z;
                    M-60 0 C-55 -40 -20 -50 15 -55 C35 -40 50 -30 70 -10 C60 25 40 40 10 55 C-25 50 -55 40 -60 0 Z;
                    M-45 -20 C-30 -55 0 -40 20 -60 C45 -45 55 -10 50 15 C55 45 20 50 -5 60 C-40 55 -75 15 -45 -20 Z;
                    M-50 -10 C-60 -50 -10 -60 10 -45 C40 -60 70 -20 55 5 C75 35 30 60 0 45 C-30 65 -70 30 -50 -10 Z"
          />
        </path>
        <circle r="13" fill="#8E6CEF" cx="4" cy="-2" />
        <circle r="6" fill="#FFFFFF" opacity="0.7" cx="-25" cy="15" />
        <circle r="4" fill="#E0702A" opacity="0.6" cx="25" cy="18" />
      </g>
      <text x="90" y="174" text-anchor="middle" class="h">{{ t('sc.uni') }}</text>
      <text x="90" y="190" text-anchor="middle" class="e">Unicellular</text>
      <text x="90" y="206" text-anchor="middle" class="s">{{ t('sc.uniSub') }}</text>
    </g>

    <!-- Multicellular -->
    <g transform="translate(220 40)">
      <rect width="180" height="210" rx="24" fill="#E3F5EB" />
      <g transform="translate(16 10)">
        <rect
          v-for="(g, i) in grid"
          :key="i"
          :x="g.x"
          :y="g.y"
          width="26"
          height="26"
          rx="7"
          fill="#BFE8C6"
          stroke="#1B9C6B"
          stroke-width="2.5"
          class="mc"
          :style="{ animationDelay: g.d + 's' }"
        />
      </g>
      <text x="90" y="174" text-anchor="middle" class="h">{{ t('sc.multi') }}</text>
      <text x="90" y="190" text-anchor="middle" class="e">Multicellular</text>
      <text x="90" y="206" text-anchor="middle" class="s">{{ t('sc.multiSub') }}</text>
    </g>
  </svg>
</template>

<style scoped>
.scene { width: 100%; height: auto; display: block; }
.h { font: 800 18px var(--font-display); fill: var(--ink); }
.s { font: 700 13px var(--font-body); fill: var(--ink-muted); }
.e { font: italic 600 12px var(--font-body); fill: var(--ink-muted); }
.mc { animation: pop 2.8s var(--ease-bounce) infinite; transform-box: fill-box; transform-origin: center; }
@keyframes pop { 0% { transform: scale(0); opacity: 0; } 20%, 85% { transform: scale(1); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
</style>
