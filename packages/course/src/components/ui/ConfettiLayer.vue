<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useConfetti } from '../../composables/useConfetti'

/**
 * Lightweight canvas confetti (no library): ~160 pieces in brand colours,
 * launched from both bottom corners, with gravity, drag and spin.
 * Skipped entirely when the learner prefers reduced motion.
 */
const { bursts } = useConfetti()
const canvas = ref<HTMLCanvasElement | null>(null)
const active = ref(false)

const COLOURS = ['#1B9C6B', '#4CC38A', '#FF8A3D', '#FFD166', '#6BB6E8', '#8E6CEF', '#E5484D']

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rot: number
  vr: number
  colour: string
  shape: 0 | 1 // 0 = paper strip, 1 = dot
  wobble: number
}

let pieces: Piece[] = []
let raf = 0
let last = 0

function reducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function spawn(width: number, height: number) {
  const out: Piece[] = []
  const count = width < 600 ? 110 : 170
  for (let i = 0; i < count; i++) {
    const fromLeft = i % 2 === 0
    const angle = ((fromLeft ? -60 : -120) + (Math.random() - 0.5) * 40) * (Math.PI / 180)
    const speed = (width < 600 ? 11 : 15) + Math.random() * 8
    out.push({
      x: fromLeft ? -10 : width + 10,
      y: height * (0.75 + Math.random() * 0.15),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: 6 + Math.random() * 6,
      h: 9 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      colour: COLOURS[i % COLOURS.length],
      shape: Math.random() < 0.25 ? 1 : 0,
      wobble: Math.random() * Math.PI * 2,
    })
  }
  return out
}

function frame(t: number) {
  const c = canvas.value
  if (!c) return
  const ctx = c.getContext('2d')
  if (!ctx) return
  const dt = Math.min(2, (t - last) / 16.67 || 1)
  last = t
  ctx.clearRect(0, 0, c.width, c.height)
  const dpr = window.devicePixelRatio || 1
  for (const p of pieces) {
    p.vy += 0.32 * dt
    p.vx *= 0.985
    p.vy *= 0.985
    p.wobble += 0.12 * dt
    p.x += (p.vx + Math.sin(p.wobble) * 0.8) * dt
    p.y += p.vy * dt
    p.rot += p.vr * dt
    ctx.save()
    ctx.translate(p.x * dpr, p.y * dpr)
    ctx.rotate(p.rot)
    ctx.fillStyle = p.colour
    if (p.shape === 1) {
      ctx.beginPath()
      ctx.arc(0, 0, (p.w / 2) * dpr, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // squash on one axis to fake a 3D flip
      const flip = Math.abs(Math.cos(p.wobble))
      ctx.fillRect((-p.w / 2) * dpr, (-p.h / 2) * dpr * flip, p.w * dpr, p.h * dpr * flip)
    }
    ctx.restore()
  }
  pieces = pieces.filter((p) => p.y < c.height / dpr + 40)
  if (pieces.length) raf = requestAnimationFrame(frame)
  else active.value = false
}

function launch() {
  if (reducedMotion()) return
  const c = canvas.value
  if (!c) return
  const dpr = window.devicePixelRatio || 1
  c.width = window.innerWidth * dpr
  c.height = window.innerHeight * dpr
  pieces = pieces.concat(spawn(window.innerWidth, window.innerHeight))
  active.value = true
  cancelAnimationFrame(raf)
  last = performance.now()
  raf = requestAnimationFrame(frame)
}

watch(bursts, launch)
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <canvas ref="canvas" class="confetti" :class="{ on: active }" aria-hidden="true" />
</template>

<style scoped>
.confetti { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 120; display: none; }
.confetti.on { display: block; }
</style>
