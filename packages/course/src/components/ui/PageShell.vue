<script setup lang="ts">
import IconArrowLeft from '~icons/akar-icons/arrow-left'
import { t, type Localized } from '../../i18n'
import Bi from './Bi.vue'
defineProps<{ eyebrow: string; title: Localized }>()
</script>

<template>
  <div class="shell container">
    <div class="shell__top">
      <RouterLink to="/" class="back"><IconArrowLeft /> {{ t('course.home') }}</RouterLink>
    </div>
    <header class="shell__head">
      <div>
        <p class="eyebrow">{{ eyebrow }}</p>
        <h1><Bi :t="title" /></h1>
      </div>
      <div class="shell__meta"><slot name="meta" /></div>
    </header>
    <slot />
  </div>
</template>

<style scoped>
.shell { padding: 1rem 0 3rem; }
.shell__top { margin-bottom: 0.5rem; }
.back { text-decoration: none; font-size: 0.92rem; display: inline-flex; align-items: center; gap: 0.4em; padding: 0.4rem 0; }
.shell__head { display: flex; justify-content: space-between; align-items: flex-end; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
.shell__head h1 { margin: 0; font-size: clamp(1.6rem, 3.5vw, 2.2rem); }
.shell__meta { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
</style>
