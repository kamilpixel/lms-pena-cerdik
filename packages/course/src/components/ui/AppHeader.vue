<script setup lang="ts">
import { computed } from 'vue'
import BrandLogo from './BrandLogo.vue'
import { useLms } from '../../composables/useLms'
import { COURSE } from '../../data/course'
import { t } from '../../i18n'

/*
 * Kept deliberately simple: inside an LMS, the LMS owns sign-in and exit,
 * so the course header only shows the brand, the module and the learner.
 */
const { learner } = useLms()

const initials = computed(() =>
  learner.value ? (learner.value.firstName[0] + (learner.value.lastName[0] ?? '')).toUpperCase() : '?',
)
</script>

<template>
  <header class="hdr">
    <div class="hdr__inner container">
      <RouterLink to="/" class="hdr__brand" :aria-label="`Pena Cerdik, ${t('course.home')}`">
        <BrandLogo :size="38" />
      </RouterLink>
      <div class="hdr__course">
        <span class="hdr__title">{{ COURSE.title.ms }}</span>
        <span class="hdr__title-en" lang="en">{{ COURSE.title.en }}</span>
      </div>

      <div v-if="learner" class="who">
        <span class="avatar" aria-hidden="true">{{ initials }}</span>
        <span class="who__name">{{ learner.firstName }}</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hdr {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.hdr__inner { display: flex; align-items: center; gap: 1rem; height: var(--header-h); }
.hdr__brand { display: flex; text-decoration: none; }
.hdr__course { display: flex; flex-direction: column; line-height: 1.2; padding-left: 1rem; border-left: 2px solid var(--line); min-width: 0; }
.hdr__title { font-family: var(--font-display); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hdr__title-en { font-style: italic; font-size: 0.82rem; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.who { margin-left: auto; display: flex; align-items: center; gap: 0.5rem; font-weight: 800; flex: none; }
.avatar { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--orange-500); color: var(--ink); font-family: var(--font-display); font-size: 0.95rem; }

@media (max-width: 560px) {
  .hdr__brand :deep(.logo__text) { display: none; }
  .hdr__course { padding-left: 0.75rem; }
  .hdr__title { font-size: 0.92rem; }
  .hdr__title-en { font-size: 0.75rem; }
  .who__name { display: none; }
}
</style>
