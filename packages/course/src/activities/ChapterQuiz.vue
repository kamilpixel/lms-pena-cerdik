<script setup lang="ts">
import EmoCheckMarkButton from '~icons/fluent-emoji-flat/check-mark-button'
import EmoCrossMark from '~icons/fluent-emoji-flat/cross-mark'
import EmoPartyPopper from '~icons/fluent-emoji-flat/party-popper'
import EmoLightBulb from '~icons/fluent-emoji-flat/light-bulb'
import IconArrowRight from '~icons/akar-icons/arrow-right'
import { computed, nextTick, ref } from 'vue'
import PageShell from '../components/ui/PageShell.vue'
import VoiceButton from '../components/ui/VoiceButton.vue'
import ActivityResult from '../components/ui/ActivityResult.vue'
import Bi from '../components/ui/Bi.vue'
import QTags from '../components/ui/QTags.vue'
import { eyebrowFor, getItem, nextItem } from '../data/course'
import { t, ms, type Localized } from '../i18n'
import { useLms } from '../composables/useLms'
import { scrollToTop } from '../utils/scroll'

interface Q {
  id: string
  prompt: Localized
  options: Localized<string[]>
  answer: number
  explain: Localized
}

const QUESTIONS: Q[] = [
  {
    id: 'quiz-q1-basic-unit',
    prompt: { ms: 'Apakah unit asas hidupan?', en: 'What is the basic unit of life?' },
    options: { ms: ['Tisu', 'Sel', 'Organ', 'Organisma'], en: ['Tissue', 'Cell', 'Organ', 'Organism'] },
    answer: 1,
    explain: {
      ms: 'Sel ialah unit terkecil yang boleh menjalankan proses hidup, jadi sel ialah unit asas hidupan.',
      en: 'The cell is the smallest unit that can carry out life processes, so it is the basic unit of life.',
    },
  },
  {
    id: 'quiz-q2-root-cell',
    prompt: {
      ms: 'Sel X mempunyai dinding sel dan vakuol yang besar, tetapi tiada kloroplas. Sel X paling mungkin diambil daripada',
      en: 'Cell X has a cell wall and a large vacuole, but no chloroplasts. Cell X is most likely taken from',
    },
    options: {
      ms: ['pipi manusia', 'akar tumbuhan', 'daun tumbuhan', 'Amoeba'],
      en: ['a human cheek', 'a plant root', 'a plant leaf', 'an Amoeba'],
    },
    answer: 1,
    explain: {
      ms: 'Dinding sel dan vakuol yang besar menunjukkan sel tumbuhan. Tiada kloroplas kerana akar berada di dalam tanah dan tidak menjalankan fotosintesis.',
      en: 'A cell wall and a large vacuole mean a plant cell. There are no chloroplasts because roots grow underground and do not carry out photosynthesis.',
    },
  },
  {
    id: 'quiz-q3-energy',
    prompt: {
      ms: 'Aiman berasa letih selepas berlari. Bahagian manakah dalam sel-selnya yang membebaskan tenaga melalui respirasi sel?',
      en: 'Aiman feels tired after running. Which part of his cells releases energy through cellular respiration?',
    },
    options: {
      ms: ['Mitokondrion', 'Vakuol', 'Dinding sel', 'Kloroplas'],
      en: ['Mitochondrion', 'Vacuole', 'Cell wall', 'Chloroplast'],
    },
    answer: 0,
    explain: {
      ms: 'Mitokondria menjalankan respirasi sel untuk membebaskan tenaga. Ia ialah “stesen janakuasa” sel.',
      en: 'Mitochondria carry out cellular respiration to release energy. They are the cell’s power station.',
    },
  },
  {
    id: 'quiz-q4-unicellular',
    prompt: {
      ms: 'Amoeba terdiri daripada satu sel sahaja. Apakah jenis organisma ini?',
      en: 'An Amoeba is made of only one cell. What type of organism is it?',
    },
    options: {
      ms: ['Multisel', 'Unisel', 'Tisu', 'Tumbuhan'],
      en: ['Multicellular', 'Unicellular', 'A tissue', 'A plant'],
    },
    answer: 1,
    explain: {
      ms: 'Organisma yang terdiri daripada satu sel ialah organisma unisel. Amoeba, Paramecium dan yis ialah contohnya.',
      en: 'Organisms made of one cell are unicellular. Amoeba, Paramecium and yeast are examples.',
    },
  },
  {
    id: 'quiz-q5-organisation',
    prompt: {
      ms: 'Yang manakah urutan organisasi sel yang betul, daripada paling ringkas kepada paling kompleks?',
      en: 'Which shows the correct order of cell organisation, from simplest to most complex?',
    },
    options: {
      ms: [
        'Sel → Organ → Tisu → Sistem → Organisma',
        'Tisu → Sel → Organ → Sistem → Organisma',
        'Sel → Tisu → Organ → Sistem → Organisma',
        'Sel → Tisu → Sistem → Organ → Organisma',
      ],
      en: [
        'Cell → Organ → Tissue → System → Organism',
        'Tissue → Cell → Organ → System → Organism',
        'Cell → Tissue → Organ → System → Organism',
        'Cell → Tissue → System → Organ → Organism',
      ],
    },
    answer: 2,
    explain: {
      ms: 'Sel membentuk tisu, tisu membentuk organ, organ membentuk sistem, dan sistem membentuk organisma.',
      en: 'Cells form tissues, tissues form organs, organs form systems, and systems make up an organism.',
    },
  },
]

const meta = getItem('quiz')!
const next = nextItem('quiz')
const { saveActivityResult, recordAnswer, getItemProgress } = useLms()

const index = ref(0)
const choices = ref<(number | undefined)[]>([])
const finished = ref(false)
const lastScore = ref(0)
const heading = ref<HTMLElement | null>(null)

const q = computed(() => QUESTIONS[index.value])
const chosen = computed(() => choices.value[index.value])
const answered = computed(() => chosen.value !== undefined)
const correct = computed(() => chosen.value === q.value.answer)
const runningScore = computed(() => choices.value.filter((c, i) => c === QUESTIONS[i].answer).length)

function choose(i: number) {
  if (answered.value) return
  choices.value[index.value] = i
  recordAnswer({
    id: q.value.id,
    type: 'choice',
    response: String.fromCharCode(97 + i),
    correct: String.fromCharCode(97 + q.value.answer),
    result: i === q.value.answer ? 'correct' : 'wrong',
  })
}

async function advance() {
  if (index.value < QUESTIONS.length - 1) {
    index.value++
    scrollToTop()
    await nextTick()
    heading.value?.focus({ preventScroll: true })
  } else {
    lastScore.value = runningScore.value
    saveActivityResult('quiz', lastScore.value)
    finished.value = true
  }
}

function retry() {
  scrollToTop()
  choices.value = []
  index.value = 0
  finished.value = false
}
</script>

<template>
  <PageShell :eyebrow="eyebrowFor(meta)" :title="meta.title">
    <template #meta>
      <span class="chip chip--orange">{{ t('act.points', { n: meta.maxScore! }) }}</span>
      <span v-if="getItemProgress('quiz').attempts" class="chip">{{ t('act.best', { best: getItemProgress('quiz').best ?? 0, max: meta.maxScore! }) }}</span>
    </template>

    <template v-if="finished">
      <ActivityResult :score="lastScore" :max="meta.maxScore!" :best="getItemProgress('quiz').best ?? 0" :next="next" @retry="retry" />
      <section class="card review">
        <h2>{{ t('quiz.review') }}</h2>
        <ol>
          <li v-for="(qq, i) in QUESTIONS" :key="qq.id" :class="choices[i] === qq.answer ? 'ok' : 'bad'">
            <span class="mark" aria-hidden="true"><EmoCheckMarkButton v-if="choices[i] === qq.answer" /><EmoCrossMark v-else /></span>
            <div>
              <QTags :id="qq.id" />
              <strong class="rv-q"><Bi :t="qq.prompt" /></strong>
              <p>
                {{ t('quiz.your') }} {{ qq.options.ms[choices[i]!] }}
                <template v-if="choices[i] !== qq.answer">. {{ t('quiz.correctIs') }} <strong>{{ qq.options.ms[qq.answer] }}</strong></template>
              </p>
            </div>
          </li>
        </ol>
      </section>
    </template>

    <div v-else class="quiz">
      <div class="feedback feedback--info intro" v-if="index === 0 && !answered">
        <EmoCheckMarkButton />
        <div>
          {{ t('quiz.intro') }}
          <div class="intro__vo"><VoiceButton clip="intro-quiz" /></div>
        </div>
      </div>

      <div class="track" role="progressbar" :aria-valuenow="index + 1" aria-valuemin="1" :aria-valuemax="QUESTIONS.length" :aria-label="t('quiz.q', { n: index + 1, total: QUESTIONS.length })">
        <span v-for="(qq, i) in QUESTIONS" :key="qq.id" :class="{ now: i === index, ok: choices[i] !== undefined && choices[i] === qq.answer, bad: choices[i] !== undefined && choices[i] !== qq.answer }" />
      </div>

      <Transition name="slide" mode="out-in">
        <section :key="index" class="card qcard">
          <div class="qhead">
            <p class="eyebrow">{{ t('quiz.q', { n: index + 1, total: QUESTIONS.length }) }}</p>
            <QTags :id="q.id" />
          </div>
          <h2 ref="heading" tabindex="-1"><Bi :t="q.prompt" /></h2>
          <div class="opts" role="group" :aria-label="ms(q.prompt)">
            <button
              v-for="(o, i) in q.options.ms"
              :key="o"
              class="opt"
              :class="{ right: answered && i === q.answer, wrong: chosen === i && i !== q.answer, dim: answered && i !== q.answer && chosen !== i }"
              :disabled="answered"
              @click="choose(i)"
            >
              <span class="opt__k">{{ String.fromCharCode(65 + i) }}</span>
              <Bi :t="{ ms: o, en: q.options.en[i] }" />
              <span v-if="answered && i === q.answer" class="opt__m" aria-hidden="true"><EmoCheckMarkButton /></span>
              <span v-else-if="chosen === i" class="opt__m" aria-hidden="true"><EmoCrossMark /></span>
            </button>
          </div>

          <Transition name="pop">
            <div v-if="answered" class="after">
              <p class="feedback" :class="correct ? 'feedback--correct' : 'feedback--wrong'" role="status">
                <EmoPartyPopper v-if="correct" /><EmoLightBulb v-else />
                <span><strong>{{ correct ? t('act.correct') : t('act.notQuite') }}</strong> <Bi :t="q.explain" /></span>
              </p>
              <button class="btn btn--accent" @click="advance">
                {{ index < QUESTIONS.length - 1 ? t('quiz.next') : t('quiz.finish') }} <IconArrowRight />
              </button>
            </div>
          </Transition>
        </section>
      </Transition>
    </div>
  </PageShell>
</template>

<style scoped>
.quiz { max-width: 760px; }
.intro { margin-bottom: 1rem; }
.intro__vo { margin-top: 0.5rem; }
.track { display: flex; gap: 6px; margin-bottom: 1rem; }
.track span { flex: 1; height: 10px; border-radius: 99px; background: var(--line); transition: background 0.3s; }
.track .now { background: var(--orange-500); }
.track .ok { background: var(--green-400); }
.track .bad { background: var(--red-500); }
.qcard h2 { font-size: clamp(1.25rem, 2.6vw, 1.6rem); outline: none; }
.qhead { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; }
.qhead .eyebrow { margin: 0; }
.rv-q { display: block; margin-top: 0.3rem; }
.opts { display: grid; gap: 0.6rem; margin: 1rem 0; }
.opt {
  display: flex; align-items: center; gap: 0.8rem; width: 100%; text-align: left; min-height: 56px; padding: 0.5rem 1rem 0.5rem 0.5rem;
  border-radius: var(--radius); border: 2px solid var(--line); background: var(--white); font-weight: 700; cursor: pointer;
  transition: transform 0.15s var(--ease-bounce), border-color 0.15s, opacity 0.2s;
}
.opt:hover:not(:disabled) { border-color: var(--green-500); transform: translateX(4px); }
.opt:disabled { cursor: default; }
.opt__k { width: 38px; height: 38px; flex: none; border-radius: 12px; display: grid; place-items: center; background: var(--green-100); font-family: var(--font-display); font-weight: 800; }
.opt__m { margin-left: auto; font-weight: 800; font-size: 1.2rem; }
.opt.right { border-color: var(--green-500); background: var(--green-100); }
.opt.right .opt__k { background: var(--green-500); color: #fff; }
.opt.wrong { border-color: var(--red-500); background: var(--red-100); animation: shake 0.4s; }
.opt.wrong .opt__k { background: var(--red-500); color: #fff; }
.opt.dim { opacity: 0.5; }
.after { display: grid; gap: 0.75rem; justify-items: start; }
.review { margin-top: 1.25rem; }
.review ol { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; }
.review li { display: flex; gap: 0.75rem; align-items: flex-start; padding: 0.75rem; border-radius: var(--radius); }
.review li.ok { background: var(--green-50); }
.review li.bad { background: var(--red-100); }
.review p { margin: 0.2rem 0 0; font-size: 0.92rem; }
.mark { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; flex: none; background: #fff; }
@keyframes shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
</style>
