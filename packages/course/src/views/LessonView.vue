<script setup lang="ts">
import EmoStar from '~icons/fluent-emoji-flat/star'
import EmoCheckMarkButton from '~icons/fluent-emoji-flat/check-mark-button'
import EmoCrossMark from '~icons/fluent-emoji-flat/cross-mark'
import IconArrowLeft from '~icons/akar-icons/arrow-left'
import IconArrowRight from '~icons/akar-icons/arrow-right'
import IconTextAlignLeft from '~icons/akar-icons/text-align-left'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import VoiceButton from '../components/ui/VoiceButton.vue'
import Bi from '../components/ui/Bi.vue'
import ActivityShell from '../components/ui/PageShell.vue'
import { LESSONS } from '../lessons/lessons'
import { eyebrowFor, getItem, nextItem } from '../data/course'
import { t, ms } from '../i18n'
import { useLms } from '../composables/useLms'
import { useConfetti } from '../composables/useConfetti'
import { scrollToTop } from '../utils/scroll'
import vo from '../data/voiceover.json'

const props = defineProps<{ id: string }>()
const router = useRouter()
const { markLessonStep, getItemProgress } = useLms()

const lesson = computed(() => LESSONS[props.id])
const meta = computed(() => getItem(props.id))
const next = computed(() => nextItem(props.id))

const start = Math.min(getItemProgress(props.id).done ? 0 : (getItemProgress(props.id).step ?? 0), (lesson.value?.steps.length ?? 1) - 1)
const index = ref(start)
const step = computed(() => lesson.value?.steps[index.value])
const total = computed(() => lesson.value?.steps.length ?? 0)
const isLast = computed(() => index.value === total.value - 1)
const showTranscript = ref(false)
const transcript = computed(() => (step.value ? (vo.clips as Record<string, { text: string }>)[step.value.vo]?.text : ''))

if (!lesson.value) router.replace('/')

watch(
  index,
  (i) => {
    if (lesson.value) markLessonStep(props.id, i, total.value)
    showTranscript.value = false
  },
  { immediate: true },
)
// New step → back to the top, so the learner starts reading from the heading (mobile).
watch(index, () => scrollToTop())

const { fire } = useConfetti()

function go(d: number) {
  const n = index.value + d
  if (n >= 0 && n < total.value) index.value = n
}
function finish() {
  fire() // lesson complete
  router.push(next.value?.route ?? '/')
}
</script>

<template>
  <ActivityShell v-if="lesson && step && meta" :eyebrow="eyebrowFor(meta)" :title="meta.title">
    <template #meta>
      <span class="chip chip--grey">{{ t('lesson.step', { n: index + 1, total }) }}</span>
    </template>

    <div class="lesson">
      <Transition name="slide" mode="out-in">
        <div :key="index" class="lesson__grid">
          <div class="card lesson__scene">
            <component :is="step.scene" v-bind="step.sceneProps" />
          </div>

          <div class="lesson__text">
            <h2><Bi :t="step.title" /></h2>
            <Bi v-for="(p, i) in step.body.ms" :key="i" tag="p" html :t="{ ms: p, en: step.body.en[i] }" class="para" />

            <p v-if="step.keyIdea" class="key">
              <EmoStar />
              <Bi :t="step.keyIdea" />
            </p>

            <table v-if="step.table" class="cmp">
              <thead>
                <tr>
                  <th v-for="(h, j) in step.table.ms.head" :key="h" scope="col"><Bi :t="{ ms: h, en: step.table.en.head[j] }" /></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(r, i) in step.table.ms.rows" :key="i">
                  <th scope="row"><Bi :t="{ ms: r[0], en: step.table.en.rows[i][0] }" /></th>
                  <td v-for="(c, j) in r.slice(1)" :key="j" :class="{ yes: c === '✓', no: c === '✗' }">
                    <template v-if="c === '✓' || c === '✗'">
                      <EmoCheckMarkButton v-if="c === '✓'" />
                      <EmoCrossMark v-else />
                      <span class="sr-only">{{ c === '✓' ? 'Ada' : 'Tiada' }}</span>
                    </template>
                    <Bi v-else :t="{ ms: c, en: step.table.en.rows[i][j + 1] }" />
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Narration (BM) -->
            <div class="narr">
              <div class="audio">
                <VoiceButton :clip="step.vo" />
                <button class="linkbtn" :aria-expanded="showTranscript" @click="showTranscript = !showTranscript">
                  <IconTextAlignLeft />
                  {{ showTranscript ? t('vo.hide') : t('vo.show') }}
                </button>
              </div>
              <Transition name="fade">
                <p v-if="showTranscript" class="transcript" lang="ms">{{ transcript }}</p>
              </Transition>
            </div>
          </div>
        </div>
      </Transition>

      <nav class="pager" :aria-label="t('lesson.nav')">
        <button class="btn btn--ghost" :disabled="index === 0" @click="go(-1)"><IconArrowLeft /> {{ t('lesson.back') }}</button>
        <ol class="dots">
          <li v-for="n in total" :key="n">
            <button :class="{ on: n - 1 === index, seen: n - 1 < index }" :aria-label="t('lesson.stepAria', { n })" :aria-current="n - 1 === index ? 'step' : undefined" @click="index = n - 1" />
          </li>
        </ol>
        <button v-if="!isLast" class="btn" @click="go(1)">{{ t('lesson.next') }} <IconArrowRight /></button>
        <button v-else class="btn btn--accent" @click="finish">
          {{ next ? (next.kind === 'activity' ? t('lesson.tryIt', { title: ms(next.title) }) : t('lesson.nextLesson')) : t('lesson.home') }}
          <IconArrowRight />
        </button>
      </nav>
    </div>
  </ActivityShell>
</template>

<style scoped>
.lesson__grid { display: grid; gap: 1.25rem; align-items: start; }
.lesson__scene { padding: 1rem; }
.lesson__text h2 { margin-top: 0.25rem; }
.lesson__text :deep(strong) { color: var(--green-700); }
.key { background: var(--orange-100); border-radius: var(--radius); padding: 0.7rem 1rem; font-weight: 800; display: flex; gap: 0.5rem; align-items: flex-start; }
.para { margin: 0 0 1em; }
.lesson__text :deep(.bi__en strong) { color: inherit; }
.audio { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-top: 0.5rem; }
.linkbtn { display: inline-flex; align-items: center; gap: 0.4em; background: none; border: 0; color: var(--green-700); font-weight: 800; text-decoration: underline; cursor: pointer; padding: 0.5rem 0; }
.transcript { margin-top: 0.75rem; padding: 0.8rem 1rem; border-radius: var(--radius); background: var(--white); border: 1px dashed var(--line); font-size: 0.95rem; color: var(--ink-muted); }
.cmp { width: 100%; border-collapse: collapse; margin: 0.5rem 0 1rem; font-size: 0.92rem; background: var(--white); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-sm); }
.cmp th, .cmp td { padding: 0.5rem 0.7rem; border-bottom: 1px solid var(--line); text-align: left; }
.cmp thead th { background: var(--green-100); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; }
.cmp td.yes { color: var(--green-700); font-weight: 800; }
.cmp td.no { color: var(--red-700); font-weight: 800; }
.pager { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; margin-top: 1.5rem; padding-top: 1rem; border-top: 2px dashed var(--line); }
.dots { list-style: none; display: flex; gap: 0.4rem; padding: 0; margin: 0; }
.dots button { width: 12px; height: 12px; border-radius: 99px; border: 0; background: var(--line); cursor: pointer; padding: 0; transition: width 0.25s var(--ease-bounce), background 0.2s; }
.dots button.seen { background: var(--green-400); }
.dots button.on { width: 30px; background: var(--orange-500); }
@media (max-width: 520px) {
  .pager .btn { padding-inline: 1rem; font-size: 0.92rem; }
}
@media (min-width: 900px) {
  .lesson__grid { grid-template-columns: 1.15fr 1fr; gap: 2rem; }
  .lesson__scene { position: sticky; top: calc(var(--header-h) + 1rem); padding: 1.5rem; }
}
</style>
