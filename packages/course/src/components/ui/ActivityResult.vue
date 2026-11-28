<script setup lang="ts">
import IconArrowCycle from '~icons/akar-icons/arrow-cycle'
import IconArrowRight from '~icons/akar-icons/arrow-right'
import { computed, onMounted } from 'vue'
import { useConfetti } from '../../composables/useConfetti'
import { scrollToTop } from '../../utils/scroll'
import ProgressRing from './ProgressRing.vue'
import VoiceButton from './VoiceButton.vue'
import type { CourseItem } from '../../data/course'
import { t, ms } from '../../i18n'

const props = defineProps<{ score: number; max: number; best: number; next?: CourseItem }>()
defineEmits<{ retry: [] }>()

const pct = computed(() => Math.round((props.score / props.max) * 100))
const great = computed(() => pct.value >= 80)

// Every finished activity is celebrated, and the result is brought into view.
const { fire } = useConfetti()
onMounted(() => {
  scrollToTop()
  window.setTimeout(fire, 250)
})
const heading = computed(() =>
  pct.value === 100 ? t('res.perfect') : great.value ? t('res.great') : pct.value >= 50 ? t('res.good') : t('res.keep'),
)
</script>

<template>
  <section class="res card" aria-live="polite">
    <ProgressRing :value="pct" :size="140" :colour="great ? '#1B9C6B' : '#FF8A3D'" :label="t('dash.ringScore')" />
    <div class="res__txt">
      <h2>{{ heading }}</h2>
      <p>
        <span v-html="t('res.scored', { score, max })" />
        <template v-if="best > score"> {{ t('res.best', { best, max }) }}</template>
      </p>
      <p class="muted">{{ t('res.sent') }}</p>
      <VoiceButton :clip="great ? 'feedback-great' : 'feedback-try'" />
      <div class="res__btns">
        <button class="btn btn--ghost" @click="$emit('retry')"><IconArrowCycle /> {{ t('res.retry') }}</button>
        <RouterLink v-if="next" :to="next.route" class="btn btn--accent">{{ t('res.next', { title: ms(next.title) }) }} <IconArrowRight /></RouterLink>
        <RouterLink v-else to="/" class="btn btn--accent">{{ t('res.results') }} <IconArrowRight /></RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.res { display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap; position: relative; overflow: hidden; }
.res__txt { flex: 1; min-width: 240px; }
.res__txt h2 { margin-bottom: 0.25rem; }
.muted { color: var(--ink-muted); font-size: 0.9rem; }
.res__btns { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1rem; }
</style>
