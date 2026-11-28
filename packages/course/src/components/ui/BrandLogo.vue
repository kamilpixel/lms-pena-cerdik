<script setup lang="ts">
withDefaults(defineProps<{ size?: number; showText?: boolean; inverse?: boolean }>(), {
  size: 40,
  showText: true,
  inverse: false,
})
</script>

<template>
  <span class="logo" :class="{ 'logo--inverse': inverse }" role="img" aria-label="Pena Cerdik">
    <svg :width="size" :height="size" viewBox="0 0 64 64" aria-hidden="true" class="logo__mark">
      <rect width="64" height="64" rx="18" :fill="inverse ? '#FFFFFF' : '#1B9C6B'" />
      <g transform="rotate(-45 32 32)" class="logo__pencil">
        <rect x="12" y="26" width="30" height="12" rx="2" :fill="inverse ? '#1B9C6B' : '#FFFFFF'" />
        <rect x="12" y="26" width="30" height="4" :fill="inverse ? '#127A53' : '#E3F5EB'" />
        <rect x="8" y="26" width="6" height="12" rx="2.5" fill="#FF8A3D" />
        <path d="M42 26 L54 32 L42 38 Z" fill="#F6D7A7" />
        <path d="M50 30 L54 32 L50 34 Z" fill="#1F2D27" />
      </g>
      <path
        class="logo__spark logo__spark--a"
        d="M46 10 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"
        fill="#FFD166"
      />
      <circle class="logo__spark logo__spark--b" cx="54" cy="24" r="2" fill="#FFD166" />
    </svg>
    <span v-if="showText" class="logo__text" :style="{ fontSize: size * 0.55 + 'px' }">
      <span class="logo__pena">Pena</span> <span class="logo__cerdik">Cerdik</span>
    </span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  text-decoration: none;
}
.logo__mark { flex: none; display: block; }
.logo__text {
  font-family: var(--font-display);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.01em;
  padding-top: 0.12em;
  white-space: nowrap;
}
.logo__pena { color: var(--ink); }
.logo__cerdik { color: var(--green-500); }
.logo--inverse .logo__pena,
.logo--inverse .logo__cerdik { color: var(--white); }

.logo__spark { transform-box: fill-box; transform-origin: center; animation: twinkle 2.6s ease-in-out infinite; }
.logo__spark--b { animation-delay: 1.1s; }
@keyframes twinkle {
  0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
  50% { transform: scale(0.6) rotate(45deg); opacity: 0.6; }
}
</style>
