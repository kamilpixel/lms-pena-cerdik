<script setup lang="ts">
import EmoMicroscope from '~icons/fluent-emoji-flat/microscope'
import EmoCheckMarkButton from '~icons/fluent-emoji-flat/check-mark-button'
import EmoLightBulb from '~icons/fluent-emoji-flat/light-bulb'
import IconArrowCycle from '~icons/akar-icons/arrow-cycle'
import IconArrowRight from '~icons/akar-icons/arrow-right'
import IconLockOn from '~icons/akar-icons/lock-on'
import { computed, reactive, ref } from 'vue'
import PageShell from '../components/ui/PageShell.vue'
import VoiceButton from '../components/ui/VoiceButton.vue'
import ActivityResult from '../components/ui/ActivityResult.vue'
import Bi from '../components/ui/Bi.vue'
import QTags from '../components/ui/QTags.vue'
import { eyebrowFor, getItem, nextItem } from '../data/course'
import { t, ms, type Localized } from '../i18n'
import { useLms } from '../composables/useLms'
import { scrollToEl, scrollToTop } from '../utils/scroll'

type SlideId = 'onion' | 'cheek'
type Objective = 4 | 10 | 40

interface Question {
  id: string
  prompt: Localized
  options: Localized<string[]>
  answer: number
  explain: Localized
}

interface Slide {
  id: SlideId
  name: Localized
  stain: Localized
  target: number // focus value where the image is sharp
  questions: Question[]
}

const SLIDES: Slide[] = [
  {
    id: 'onion',
    name: { ms: 'Slaid A: Sel epidermis bawang', en: 'Slide A: Onion skin' },
    stain: { ms: 'diwarnakan dengan larutan iodin', en: 'stained with iodine solution' },
    target: 66,
    questions: [
      {
        id: 'microscope-onion-type',
        prompt: { ms: 'Adakah ini sel tumbuhan atau sel haiwan?', en: 'Is this a plant cell or an animal cell?' },
        options: { ms: ['Sel tumbuhan', 'Sel haiwan'], en: ['Plant cell', 'Animal cell'] },
        answer: 0,
        explain: {
          ms: 'Kulit bawang datang daripada tumbuhan. Sel-selnya tersusun rapi dengan bentuk yang tetap.',
          en: 'Onion skin comes from a plant. The cells are neatly packed in a regular shape.',
        },
      },
      {
        id: 'microscope-onion-shape',
        prompt: {
          ms: 'Struktur manakah yang memberikan bentuk yang tetap seperti kotak kepada sel-sel ini?',
          en: 'Which structure gives these cells their fixed, box-like shape?',
        },
        options: { ms: ['Nukleus', 'Dinding sel', 'Sitoplasma'], en: ['Nucleus', 'Cell wall', 'Cytoplasm'] },
        answer: 1,
        explain: {
          ms: 'Dinding sel ialah lapisan luar yang kuat yang memberikan bentuk yang tetap kepada sel tumbuhan.',
          en: 'The cell wall is a tough outer layer that gives plant cells a fixed, regular shape.',
        },
      },
    ],
  },
  {
    id: 'cheek',
    name: { ms: 'Slaid B: Sel pipi', en: 'Slide B: Cheek cells' },
    stain: { ms: 'diwarnakan dengan metilena biru', en: 'stained with methylene blue' },
    target: 34,
    questions: [
      {
        id: 'microscope-cheek-type',
        prompt: { ms: 'Adakah ini sel tumbuhan atau sel haiwan?', en: 'Is this a plant cell or an animal cell?' },
        options: { ms: ['Sel tumbuhan', 'Sel haiwan'], en: ['Plant cell', 'Animal cell'] },
        answer: 1,
        explain: {
          ms: 'Sel pipi diambil dari bahagian dalam mulut manusia. Bentuknya tidak tetap kerana tiada dinding sel.',
          en: 'Cheek cells come from the inside of a human mouth. Their shape is irregular because there is no cell wall.',
        },
      },
      {
        id: 'microscope-cheek-dot',
        prompt: { ms: 'Apakah titik bulat yang gelap di dalam setiap sel?', en: 'What is the dark, round dot inside each cell?' },
        options: { ms: ['Kloroplas', 'Vakuol', 'Nukleus'], en: ['Chloroplast', 'Vacuole', 'Nucleus'] },
        answer: 2,
        explain: {
          ms: 'Nukleus menyerap pewarna dengan banyak, jadi ia kelihatan seperti titik gelap. Nukleus mengawal sel.',
          en: 'The nucleus takes up the stain strongly, so it looks like a dark dot. It controls the cell.',
        },
      },
    ],
  },
]

const meta = getItem('microscope')!
const next = nextItem('microscope')
const { saveActivityResult, recordAnswer, getItemProgress } = useLms()

const slideId = ref<SlideId>('onion')
const objective = ref<Objective>(4)
const focus = reactive<Record<SlideId, number>>({ onion: 20, cheek: 80 })
const answers = reactive<Record<string, number | undefined>>({})
const finished = ref(false)
const lastScore = ref(0)

const slide = computed(() => SLIDES.find((s) => s.id === slideId.value)!)
const distance = computed(() => Math.abs(focus[slideId.value] - slide.value.target))
const sharp = computed(() => distance.value <= 4)
const blur = computed(() => Math.min(9, distance.value * 0.32))
const scale = computed(() => ({ 4: 0.38, 10: 0.9, 40: 2.3 })[objective.value])
const unlocked = computed(() => sharp.value && objective.value === 40)

/*
 * Focus lock: once the image is sharp at 40×, the knob and lens buttons lock.
 * On phones, students scroll past the slider to read the questions and would
 * otherwise drag it by accident. "Laras semula" unlocks it again.
 */
const locked = reactive<Record<SlideId, boolean>>({ onion: false, cheek: false })
const isLocked = computed(() => locked[slideId.value])
const benchEl = ref<HTMLElement | null>(null)
const qsEl = ref<HTMLElement | null>(null)
const isNarrow = () => window.matchMedia('(max-width: 899px)').matches

function tryLock() {
  if (!unlocked.value || isLocked.value) return
  locked[slideId.value] = true
  // On phones, bring the questions into view once the image is ready.
  if (isNarrow()) window.setTimeout(() => scrollToEl(qsEl.value), 350)
}

function setObjective(o: Objective) {
  if (isLocked.value) return
  objective.value = o
  tryLock()
}

function relock() {
  locked[slideId.value] = false
}
const allAnswered = computed(() => SLIDES.every((s) => s.questions.every((q) => answers[q.id] !== undefined)))
const slideDone = (s: Slide) => s.questions.every((q) => answers[q.id] !== undefined)

const statusMsg = computed(() => {
  if (isLocked.value) return t('mic.s.lockedOk')
  if (objective.value !== 40 && sharp.value) return t('mic.s.sharpLow')
  if (objective.value !== 40) return t('mic.s.start')
  if (!sharp.value) return focus[slideId.value] < slide.value.target ? t('mic.s.up') : t('mic.s.down')
  return t('mic.s.ok')
})

function answer(q: Question, i: number) {
  if (answers[q.id] !== undefined) return
  answers[q.id] = i
  recordAnswer({
    id: q.id,
    type: 'choice',
    // language-neutral answer codes (a, b, c) so reports read the same in BM and EN
    response: String.fromCharCode(97 + i),
    correct: String.fromCharCode(97 + q.answer),
    result: i === q.answer ? 'correct' : 'wrong',
  })
  if (allAnswered.value) complete()
}

function complete() {
  lastScore.value = SLIDES.flatMap((s) => s.questions).filter((q) => answers[q.id] === q.answer).length
  saveActivityResult('microscope', lastScore.value)
  window.setTimeout(() => (finished.value = true), 900)
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

function retry() {
  scrollToTop()
  locked.onion = false
  locked.cheek = false
  for (const k of Object.keys(answers)) delete answers[k]
  focus.onion = 20
  focus.cheek = 80
  objective.value = 4
  slideId.value = 'onion'
  finished.value = false
}

function pickSlide(id: SlideId, scroll = false) {
  slideId.value = id
  objective.value = locked[id] ? 40 : 4
  if (scroll && isNarrow()) scrollToEl(benchEl.value)
}

// ---- deterministic specimen drawings ----
function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}
const onionCells = (() => {
  const r = rng(11)
  const out: { x: number; y: number; w: number; h: number; nx: number; ny: number; rot: number }[] = []
  for (let row = -8; row < 8; row++) {
    const offset = (row % 2) * 40
    for (let col = -6; col < 6; col++) {
      const w = 74 + r() * 12
      out.push({ x: col * 84 + offset, y: row * 30, w, h: 28, nx: 18 + r() * (w - 36), ny: 9 + r() * 10, rot: (r() - 0.5) * 3 })
    }
  }
  return out
})()
const cheekCells = (() => {
  // Jittered grid so there are always cells near the centre at 40×
  const r = rng(29)
  const out: { d: string; nx: number; ny: number }[] = []
  for (let gy = -4; gy <= 4; gy++) {
    for (let gx = -4; gx <= 4; gx++) {
      if (r() < 0.18) continue // a few gaps, like a real smear
      const cx = gx * 58 + (r() - 0.5) * 26
      const cy = gy * 58 + (r() - 0.5) * 26
      const pts = 9
      const base = 24 + r() * 8
      const d =
        Array.from({ length: pts }, (_, k) => {
          const a = (k / pts) * Math.PI * 2
          const rad = base * (0.78 + r() * 0.42)
          return `${k === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad * 0.85).toFixed(1)}`
        }).join(' ') + ' Z'
      out.push({ d, nx: cx + (r() - 0.5) * 8, ny: cy + (r() - 0.5) * 8 })
    }
  }
  return out
})()
</script>

<template>
  <PageShell :eyebrow="eyebrowFor(meta)" :title="meta.title">
    <template #meta>
      <span class="chip chip--orange">{{ t('act.points', { n: meta.maxScore! }) }}</span>
      <span v-if="getItemProgress('microscope').attempts" class="chip">{{ t('act.best', { best: getItemProgress('microscope').best ?? 0, max: meta.maxScore! }) }}</span>
    </template>

    <ActivityResult v-if="finished" :score="lastScore" :max="meta.maxScore!" :best="getItemProgress('microscope').best ?? 0" :next="next" @retry="retry" />

    <template v-else>
      <div class="intro feedback feedback--info">
        <EmoMicroscope />
        <div>
          <span v-html="t('mic.task')" />
          <div class="intro__vo"><VoiceButton clip="intro-microscope" /></div>
        </div>
      </div>

      <div class="lab">
        <div ref="benchEl" class="card bench">
          <div class="slides" role="tablist" :aria-label="t('mic.choose')">
            <button
              v-for="s in SLIDES"
              :key="s.id"
              role="tab"
              :aria-selected="slideId === s.id"
              :class="{ on: slideId === s.id }"
              @click="pickSlide(s.id)"
            >
              <span class="slides__swatch" :class="`sw--${s.id}`" aria-hidden="true" />
              <Bi :t="s.name" />
              <span v-if="slideDone(s)" class="tick" :aria-label="t('mic.answered')"><EmoCheckMarkButton /></span>
            </button>
          </div>

          <div class="eyepiece" :class="{ sharp: unlocked }">
            <svg viewBox="-150 -150 300 300" role="img" :aria-label="t('mic.view', { slide: ms(slide.name), stain: ms(slide.stain), mag: objective, state: sharp ? t('mic.viewIn') : t('mic.viewOut') })">
              <defs>
                <clipPath id="eye"><circle r="146" /></clipPath>
                <radialGradient id="vignette" r="1">
                  <stop offset="0.72" stop-color="#000" stop-opacity="0" />
                  <stop offset="1" stop-color="#000" stop-opacity="0.75" />
                </radialGradient>
                <filter id="blur" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur :stdDeviation="blur" />
                </filter>
              </defs>
              <g clip-path="url(#eye)">
                <circle r="150" :fill="slideId === 'onion' ? '#FBF3DA' : '#EEF6FD'" />
                <g :filter="blur > 0.2 ? 'url(#blur)' : undefined">
                  <g class="specimen" :style="{ transform: `scale(${scale})` }">
                    <template v-if="slideId === 'onion'">
                      <g v-for="(c, i) in onionCells" :key="i" :transform="`translate(${c.x} ${c.y}) rotate(${c.rot})`">
                        <rect :width="c.w" :height="c.h" rx="3" fill="#F2DB9B" stroke="#A87B2B" stroke-width="3" />
                        <ellipse :cx="c.nx" :cy="c.ny" rx="5" ry="4" fill="#7A5418" />
                      </g>
                    </template>
                    <template v-else>
                      <g v-for="(c, i) in cheekCells" :key="i">
                        <path :d="c.d" fill="#C9DFF5" fill-opacity="0.85" stroke="#4D86C6" stroke-width="1.6" stroke-linejoin="round" />
                        <circle :cx="c.nx" :cy="c.ny" r="4.5" fill="#24518F" />
                      </g>
                    </template>
                  </g>
                </g>
                <circle r="150" fill="url(#vignette)" />
              </g>
              <circle r="146" fill="none" stroke="#1F2D27" stroke-width="8" />
            </svg>
            <span class="mag">{{ objective }}×</span>
          </div>

          <p class="status" :class="{ ok: unlocked }" aria-live="polite">{{ statusMsg }}</p>

          <div class="controls" :class="{ 'controls--locked': isLocked }">
            <div class="obj" role="radiogroup" :aria-label="t('mic.lens')">
              <span class="ctl-label">{{ t('mic.lens') }}</span>
              <button v-for="o in [4, 10, 40] as Objective[]" :key="o" role="radio" :aria-checked="objective === o" :class="{ on: objective === o }" :disabled="isLocked" @click="setObjective(o)">
                {{ o }}×
              </button>
            </div>
            <label class="knob">
              <span class="ctl-label">{{ t('mic.focus') }}</span>
              <input
                v-model.number="focus[slideId]"
                type="range"
                min="0"
                max="100"
                step="1"
                :disabled="isLocked"
                :aria-valuetext="sharp ? t('mic.inFocus') : t('mic.blurry')"
                @change="tryLock"
                @pointerup="tryLock"
              />
            </label>
            <div v-if="isLocked" class="lockbar">
              <span class="lockbar__label"><IconLockOn /> {{ t('mic.lockedLabel') }}</span>
              <button type="button" class="btn btn--ghost btn--sm" @click="relock"><IconArrowCycle /> {{ t('mic.relock') }}</button>
            </div>
          </div>
        </div>

        <div ref="qsEl" class="qs">
          <h2><Bi :t="slide.name" /></h2>
          <Bi tag="p" class="muted stain" :t="{ ms: cap(slide.stain.ms) + '.', en: cap(slide.stain.en) + '.' }" />
          <div v-if="!unlocked && !slideDone(slide)" class="locked">
            <IconLockOn /> {{ t('mic.locked') }}
          </div>
          <fieldset v-for="(q, qi) in slide.questions" :key="q.id" class="q" :disabled="!unlocked && answers[q.id] === undefined">
            <legend>
              <QTags :id="q.id" class="qtags" />
              <span class="qrow"><span class="qn">{{ qi + 1 }}.</span><Bi :t="q.prompt" /></span>
            </legend>
            <div class="opts">
              <button
                v-for="(o, i) in q.options.ms"
                :key="o"
                class="opt"
                :class="{
                  picked: answers[q.id] === i,
                  right: answers[q.id] !== undefined && i === q.answer,
                  wrong: answers[q.id] === i && i !== q.answer,
                }"
                :disabled="answers[q.id] !== undefined"
                @click="answer(q, i)"
              >
                <Bi :t="{ ms: o, en: q.options.en[i] }" />
              </button>
            </div>
            <Transition name="pop">
              <p v-if="answers[q.id] !== undefined" class="feedback" :class="answers[q.id] === q.answer ? 'feedback--correct' : 'feedback--wrong'">
                <EmoCheckMarkButton v-if="answers[q.id] === q.answer" /><EmoLightBulb v-else />
                <span><strong>{{ answers[q.id] === q.answer ? t('act.correct') : t('act.notQuite') }}</strong> <Bi :t="q.explain" /></span>
              </p>
            </Transition>
          </fieldset>
          <button v-if="slideDone(slide) && !allAnswered" class="btn btn--accent" @click="pickSlide(slideId === 'onion' ? 'cheek' : 'onion', true)">
            {{ t('mic.nextSlide') }} <IconArrowRight />
          </button>
        </div>
      </div>
    </template>
  </PageShell>
</template>

<style scoped>
.intro { margin-bottom: 1.25rem; }
.intro__vo { margin-top: 0.5rem; }
.lab { display: grid; gap: 1.25rem; }
.bench { display: grid; gap: 1rem; justify-items: center; }
.slides { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; }
.slides button { display: flex; align-items: center; gap: 0.5rem; border: 2px solid var(--line); background: #fff; border-radius: 999px; padding: 0.45rem 0.9rem; font-weight: 800; cursor: pointer; min-height: 44px; }
.slides button.on { border-color: var(--green-500); background: var(--green-50); }
.slides__swatch { width: 16px; height: 16px; border-radius: 4px; }
.sw--onion { background: #f2db9b; border: 2px solid #a87b2b; }
.sw--cheek { background: #c9dff5; border: 2px solid #4d86c6; }
.tick { color: var(--green-700); }
.eyepiece { position: relative; width: min(340px, 100%); aspect-ratio: 1; border-radius: 50%; background: #1f2d27; padding: 10px; box-shadow: 0 0 0 10px #e8efe9, var(--shadow-pop); transition: box-shadow 0.4s; }
.eyepiece.sharp { box-shadow: 0 0 0 10px var(--green-200), 0 0 40px rgba(27, 156, 107, 0.45); }
.eyepiece svg { width: 100%; height: 100%; display: block; }
.specimen { transition: transform 0.6s var(--ease-bounce); }
.mag { position: absolute; right: 6%; bottom: 6%; background: var(--orange-500); color: var(--ink); font-family: var(--font-display); font-weight: 800; padding: 0.1rem 0.6rem; border-radius: 999px; }
.status { margin: 0; font-weight: 800; color: var(--orange-700); text-align: center; min-height: 1.6em; }
.status.ok { color: var(--green-700); }
.controls { width: 100%; display: grid; gap: 1rem; }
.ctl-label { display: block; font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-muted); margin-bottom: 0.3rem; }
.obj { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
.obj .ctl-label { width: 100%; }
.obj button { flex: 1; min-height: 48px; border-radius: var(--radius); border: 2px solid var(--line); background: #fff; font-family: var(--font-display); font-weight: 800; font-size: 1.1rem; cursor: pointer; }
.obj button.on { background: var(--green-700); border-color: var(--green-700); color: #fff; }
.knob input { width: 100%; height: 44px; accent-color: var(--orange-500); cursor: grab; }
.knob input:disabled { cursor: not-allowed; filter: grayscale(1); opacity: 0.55; }
.obj button:disabled { cursor: not-allowed; opacity: 0.55; }
.obj button.on:disabled { opacity: 1; }
.lockbar { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; padding: 0.5rem 0.5rem 0.5rem 0.9rem; border-radius: var(--radius); background: var(--green-100); color: var(--green-900); font-weight: 800; font-size: 0.92rem; }
.knob input::-webkit-slider-runnable-track { height: 14px; border-radius: 99px; background: repeating-linear-gradient(90deg, #d9e9e0 0 6px, #c3e9d4 6px 12px); }
.knob input::-webkit-slider-thumb { -webkit-appearance: none; width: 34px; height: 34px; margin-top: -10px; border-radius: 50%; background: var(--orange-500); border: 4px solid #fff; box-shadow: var(--shadow); }
.knob input { -webkit-appearance: none; appearance: none; background: transparent; }
.knob input::-moz-range-track { height: 14px; border-radius: 99px; background: #c3e9d4; }
.knob input::-moz-range-thumb { width: 28px; height: 28px; border-radius: 50%; background: var(--orange-500); border: 4px solid #fff; }

.qs h2 { margin-bottom: 0; }
.muted { color: var(--ink-muted); }
/* icon + label */
.lockbar__label { display: inline-flex; align-items: center; gap: 0.4em; }
.locked { background: #eef2f0; border-radius: var(--radius); padding: 0.8rem 1rem; font-weight: 700; color: var(--ink-muted); margin-bottom: 1rem; }
.q { border: 0; padding: 0; margin: 0 0 1.25rem; }
.q:disabled { opacity: 0.45; }
.q legend { font-weight: 800; margin-bottom: 0.6rem; font-size: 1.05rem; display: grid; gap: 0.35rem; }
.qrow { display: flex; gap: 0.4rem; }
.qn { flex: none; }
.stain { margin-bottom: 0.75rem; }
.opt { text-align: left; }
.slides button :deep(.bi__en) { font-size: 0.78em; }
.opts { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.6rem; }
.opt { min-height: 48px; padding: 0.5rem 1.2rem; border-radius: var(--radius); border: 2px solid var(--line); background: #fff; font-weight: 800; cursor: pointer; transition: transform 0.15s var(--ease-bounce), border-color 0.15s; }
.opt:hover:not(:disabled) { border-color: var(--green-500); transform: translateY(-2px); }
.opt:disabled { cursor: default; }
.opt.right { border-color: var(--green-500); background: var(--green-100); color: var(--green-900); }
.opt.wrong { border-color: var(--red-500); background: var(--red-100); color: #7a1f22; }
@media (min-width: 900px) {
  .lab { grid-template-columns: 1fr 1fr; align-items: start; }
}
</style>
