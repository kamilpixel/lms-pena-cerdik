<script setup lang="ts">
import { watchEffect } from 'vue'
import AppHeader from './components/ui/AppHeader.vue'
import ConfettiLayer from './components/ui/ConfettiLayer.vue'
import { t, ms } from './i18n'
import { COURSE } from './data/course'

watchEffect(() => {
  document.title = `${ms(COURSE.title)} | Pena Cerdik`
})
</script>

<template>
  <a class="skip" href="#main">{{ t('course.skip') }}</a>
  <AppHeader />
  <main id="main" tabindex="-1">
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" :key="$route.fullPath" />
      </Transition>
    </RouterView>
  </main>
  <footer class="site-foot">
    Designed by <a href="https://kamilpixel.com" target="_blank" rel="noopener">KamilPixel</a>
  </footer>
  <ConfettiLayer />
</template>

<style>
.skip {
  position: absolute;
  left: 1rem;
  top: -60px;
  z-index: 100;
  background: var(--ink);
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-sm);
}
.skip:focus { top: 1rem; }
main:focus { outline: none; }
.site-foot {
  padding: 1.5rem 1rem 2rem;
  text-align: center;
  font-size: 0.8rem;
  color: var(--ink-muted);
}
.site-foot a { color: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 2px; }
.site-foot a:hover { color: var(--green-700); }
</style>
