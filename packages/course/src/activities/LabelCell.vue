<script setup lang="ts">
import EmoLabel from '~icons/fluent-emoji-flat/label'
import EmoCheckMarkButton from '~icons/fluent-emoji-flat/check-mark-button'
import EmoCrossMark from '~icons/fluent-emoji-flat/cross-mark'
import EmoPartyPopper from '~icons/fluent-emoji-flat/party-popper'
import EmoLightBulb from '~icons/fluent-emoji-flat/light-bulb'
import IconArrowRight from '~icons/akar-icons/arrow-right'
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import PageShell from '../components/ui/PageShell.vue'
import VoiceButton from '../components/ui/VoiceButton.vue'
import ActivityResult from '../components/ui/ActivityResult.vue'
import CellPlant from '../components/cells/CellPlant.vue'
import Bi from '../components/ui/Bi.vue'
import QTags from '../components/ui/QTags.vue'
import { LABEL_MASTERY } from '../data/assessment'
import { PARTS, type PartKey } from '../components/cells/parts'
import { eyebrowFor, getItem, nextItem } from '../data/course'
import { t, ms } from '../i18n'
import { useLms } from '../composables/useLms'
import { scrollToTop } from '../utils/scroll'

/**
 * Drag-and-drop labelling with pointer events (mouse, touch and pen),
 * plus tap-to-place and full keyboard support: HTML5 drag-and-drop
 * does not work on touch screens, which most students use.
 */

interface Pin { n: number; part: PartKey; px: number; py: number; x: number; y: number }
// p = exact point on the structure, x/y = numbered pin outside the cell
const PINS: Pin[] = [
  { n: 1, part: 'chloroplast', px: 150, py: 54, x: 150, y: -22 },
  { n: 2, part: 'nucleus', px: 330, py: 100, x: 436, y: 64 },
  { n: 3, part: 'mitochondrion', px: 326, py: 172, x: 436, y: 150 },
  { n: 4, part: 'membrane', px: 366, py: 236, x: 436, y: 236 },
  { n: 5, part: 'cytoplasm', px: 190, py: 272, x: 190, y: 344 },
  { n: 6, part: 'wall', px: 24, py: 250, x: -36, y: 270 },
  { n: 7, part: 'vacuole', px: 200, py: 160, x: -36, y: 118 },
]

const meta = getItem('label-cell')!
const next = nextItem('label-cell')
const { saveActivityResult, recordAnswer, getItemProgress } = useLms()
const nm = (k: PartKey) => ms(PARTS[k].name)

// shuffled once per attempt
function shuffled(): PartKey[] {
  const a = PINS.map((p) => p.part)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const bankOrder = ref<PartKey[]>(shuffled())
const placed = reactive<Record<number, PartKey | undefined>>({}) // pin n → label
const selected = ref<PartKey | null>(null)
const checked = ref(false)
const finished = ref(false)
const lastScore = ref(0)
const announce = ref('')

const bank = computed(() => bankOrder.value.filter((k) => !Object.values(placed).includes(k)))
const allPlaced = computed(() => PINS.every((p) => placed[p.n]))
const isRight = (p: Pin) => placed[p.n] === p.part
const correctCount = computed(() => PINS.filter(isRight).length)

function place(label: PartKey, n: number) {
  if (checked.value) return
  // remove label from any slot it is in
  for (const k of Object.keys(placed)) if (placed[+k] === label) delete placed[+k]
  placed[n] = label // an existing label in this slot simply returns to the bank
  selected.value = null
  announce.value = t('lab.aPlaced', { label: nm(label), n })
}

function clearSlot(n: number) {
  if (checked.value || !placed[n]) return
  announce.value = t('lab.aReturned', { label: nm(placed[n]!) })
  delete placed[n]
}

function tapChip(label: PartKey) {
  if (checked.value) return
  selected.value = selected.value === label ? null : label
  if (selected.value) announce.value = t('lab.aSelected', { label: nm(label) })
}

function tapSlot(n: number) {
  if (selected.value) place(selected.value, n)
  else clearSlot(n)
}

// ---------- pointer drag ----------
const drag = reactive({ label: null as PartKey | null, x: 0, y: 0, active: false, over: null as number | null })
let startX = 0
let startY = 0

function slotAt(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y)?.closest('[data-slot]') as HTMLElement | null
  return el ? Number(el.dataset.slot) : null
}

function onDown(e: PointerEvent, label: PartKey) {
  if (checked.value || e.button !== 0) return
  drag.label = label
  drag.active = false
  startX = e.clientX
  startY = e.clientY
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onMove(e: PointerEvent) {
  if (!drag.label) return
  if (!drag.active && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) drag.active = true
  if (drag.active) {
    e.preventDefault()
    drag.x = e.clientX
    drag.y = e.clientY
    drag.over = slotAt(e.clientX, e.clientY)
  }
}
function onUp(e: PointerEvent) {
  if (!drag.label) return
  const label = drag.label
  if (drag.active) {
    const n = slotAt(e.clientX, e.clientY)
    if (n) place(label, n)
  } else {
    tapChip(label)
  }
  drag.label = null
  drag.active = false
  drag.over = null
}
onBeforeUnmount(() => (drag.label = null))

// ---------- check / retry ----------
function check() {
  checked.value = true
  lastScore.value = correctCount.value
  recordAnswer({
    id: 'label-plant-cell',
    type: 'matching',
    response: PINS.map((p) => `${p.n}.${placed[p.n] ?? ''}`).join(','),
    correct: PINS.map((p) => `${p.n}.${p.part}`).join(','),
    // counts as mastered (TP1) at ≥ 4/7: see data/assessment.ts
    result: lastScore.value >= LABEL_MASTERY ? 'correct' : 'wrong',
  })
  saveActivityResult('label-cell', lastScore.value)
  announce.value = t('lab.aScore', { n: lastScore.value, total: PINS.length })
}

function showResult() {
  finished.value = true
}

function retry() {
  scrollToTop()
  for (const k of Object.keys(placed)) delete placed[+k]
  bankOrder.value = shuffled()
  checked.value = false
  finished.value = false
  selected.value = null
}
</script>

<template>
  <PageShell :eyebrow="eyebrowFor(meta)" :title="meta.title">
    <template #meta>
      <span class="chip chip--orange">{{ t('act.points', { n: meta.maxScore! }) }}</span>
      <span v-if="getItemProgress('label-cell').attempts" class="chip">{{ t('act.best', { best: getItemProgress('label-cell').best ?? 0, max: meta.maxScore! }) }}</span>
    </template>

    <ActivityResult v-if="finished" :score="lastScore" :max="meta.maxScore!" :best="getItemProgress('label-cell').best ?? 0" :next="next" @retry="retry" />

    <template v-else>
      <QTags id="label-plant-cell" class="qtags" />
      <div class="feedback feedback--info intro">
        <EmoLabel />
        <div>
          <span v-html="t('lab.task')" />
          <div class="intro__vo"><VoiceButton clip="intro-label" /></div>
        </div>
      </div>

      <div class="wrap">
        <div class="card diagram">
          <div class="diagram__svg">
            <CellPlant :title="t('lab.diagram')" />
            <svg class="pins" viewBox="0 0 400 320" aria-hidden="true">
              <g v-for="p in PINS" :key="p.n" :class="{ ok: checked && isRight(p), bad: checked && !isRight(p), filled: placed[p.n] }">
                <line :x1="p.px" :y1="p.py" :x2="p.x" :y2="p.y" />
                <circle :cx="p.px" :cy="p.py" r="4.5" class="tip" />
                <circle :cx="p.x" :cy="p.y" r="18" class="num" />
                <text :x="p.x" :y="p.y + 6.5" text-anchor="middle">{{ p.n }}</text>
              </g>
            </svg>
          </div>
        </div>

        <div class="side">
          <section v-if="!checked" aria-labelledby="bank-h" class="bank card">
            <h2 id="bank-h" class="small-h">{{ t('lab.labels') }} <span class="chip chip--grey">{{ t('lab.left', { n: bank.length }) }}</span></h2>
            <div class="chips">
              <TransitionGroup name="pop">
                <button
                  v-for="k in bank"
                  :key="k"
                  class="lbl"
                  :class="{ sel: selected === k, ghosting: drag.active && drag.label === k }"
                  :aria-pressed="selected === k"
                  @pointerdown="onDown($event, k)"
                  @pointermove="onMove"
                  @pointerup="onUp"
                  @pointercancel="drag.label = null"
                  @keydown.enter.prevent="tapChip(k)"
                  @keydown.space.prevent="tapChip(k)"
                >
                  <Bi :t="PARTS[k].name" />
                </button>
              </TransitionGroup>
              <p v-if="!bank.length && !checked" class="done-msg">{{ t('lab.allPlaced') }}</p>
            </div>
          </section>

          <ol class="slots" :aria-label="t('lab.numbered')">
            <li v-for="p in [...PINS].sort((a, b) => a.n - b.n)" :key="p.n">
              <button
                class="slot"
                :data-slot="p.n"
                :class="{
                  over: drag.over === p.n,
                  target: !!selected,
                  ok: checked && isRight(p),
                  bad: checked && !isRight(p),
                }"
                :aria-label="t('lab.slotAria', { n: p.n, label: placed[p.n] ? nm(placed[p.n]!) : t('lab.empty') })"
                @click="tapSlot(p.n)"
              >
                <span class="slot__n">{{ p.n }}</span>
                <Bi v-if="placed[p.n]" class="slot__lbl" :t="PARTS[placed[p.n]!].name" />
                <span v-else class="slot__empty">{{ selected ? t('lab.placeHere') : t('lab.dropHere') }}</span>
                <span v-if="checked" class="slot__mark" aria-hidden="true"><EmoCheckMarkButton v-if="isRight(p)" /><EmoCrossMark v-else /></span>
              </button>
              <p v-if="checked && !isRight(p)" class="answer">{{ t('lab.answer') }} <strong>{{ nm(p.part) }}</strong> <em lang="en">({{ PARTS[p.part].name.en }})</em></p>
            </li>
          </ol>

          <div class="actions">
            <button v-if="!checked" class="btn btn--accent" :disabled="!allPlaced" @click="check">{{ t('lab.check') }}</button>
            <template v-else>
              <p class="feedback" :class="correctCount === PINS.length ? 'feedback--correct' : 'feedback--wrong'">
                <EmoPartyPopper v-if="correctCount === PINS.length" /><EmoLightBulb v-else />
                <span>
                  <strong>{{ t('lab.summary', { n: correctCount, total: PINS.length }) }}</strong>
                  {{ correctCount === PINS.length ? t('lab.allRight') : t('lab.someWrong') }}
                </span>
              </p>
              <button class="btn" @click="showResult">{{ t('lab.seeResult') }} <IconArrowRight /></button>
            </template>
          </div>
        </div>
      </div>
    </template>

    <div v-if="drag.active && drag.label" class="ghost" :style="{ transform: `translate(${drag.x}px, ${drag.y}px)` }" aria-hidden="true">
      {{ nm(drag.label) }}
    </div>
    <p class="sr-only" aria-live="assertive">{{ announce }}</p>
  </PageShell>
</template>

<style scoped>
.intro { margin-bottom: 1.25rem; }
.qtags { margin-bottom: 0.6rem; }
.lbl { display: inline-flex; flex-direction: column; align-items: flex-start; line-height: 1.15; text-align: left; padding-block: 0.4rem; }
.lbl :deep(.bi__en) { font-size: 0.78em; color: inherit; opacity: 0.75; }
.intro__vo { margin-top: 0.5rem; }
.wrap { display: grid; gap: 1.25rem; }
.diagram { padding: 3.25rem 3.25rem 3rem; }
.diagram__svg { position: relative; }
.pins { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.pins line { stroke: var(--ink); stroke-width: 2; }
.pins .tip { fill: var(--ink); }
.pins .num { fill: var(--orange-500); stroke: #fff; stroke-width: 3; transition: fill 0.2s; }
.pins text { font: 800 18px var(--font-display); fill: var(--ink); }
.pins .filled .num { fill: var(--yellow-400); }
.pins .ok .num { fill: var(--green-400); }
.pins .bad .num { fill: var(--red-500); }
.pins .bad text { fill: #fff; }
.side { display: grid; gap: 1rem; align-content: start; }
.small-h { font-size: 1.1rem; display: flex; gap: 0.5rem; align-items: center; }
.chips { display: flex; flex-wrap: wrap; gap: 0.5rem; min-height: 48px; }
.lbl {
  touch-action: none; user-select: none; -webkit-user-select: none;
  min-height: 44px; padding: 0.45rem 1rem; border-radius: 999px; border: 2px solid var(--green-500);
  background: var(--white); font-weight: 800; color: var(--green-900); cursor: grab; box-shadow: 0 3px 0 var(--green-200);
}
.lbl:active { cursor: grabbing; }
.lbl.sel { background: var(--orange-500); border-color: var(--orange-500); color: var(--ink); box-shadow: 0 3px 0 var(--orange-700); }
.lbl.ghosting { opacity: 0.35; }
.done-msg { margin: 0; color: var(--green-700); font-weight: 800; }
.slots { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
.slot {
  width: 100%; display: flex; align-items: center; gap: 0.75rem; min-height: 52px; padding: 0.35rem 0.75rem 0.35rem 0.35rem;
  border-radius: var(--radius); border: 2px dashed var(--green-200); background: var(--white); cursor: pointer; text-align: left;
  transition: border-color 0.15s, background 0.15s, transform 0.15s var(--ease-bounce);
}
.slot.target { border-color: var(--orange-500); }
.slot.over { border-style: solid; border-color: var(--orange-500); background: var(--orange-100); transform: scale(1.02); }
.slot.ok { border: 2px solid var(--green-500); background: var(--green-100); }
.slot.bad { border: 2px solid var(--red-500); background: var(--red-100); }
.slot__n { width: 36px; height: 36px; border-radius: 50%; background: var(--orange-500); display: grid; place-items: center; font-family: var(--font-display); font-weight: 800; flex: none; }
.slot__lbl { font-weight: 800; }
.slot__empty { color: var(--ink-muted); font-size: 0.9rem; }
.slot__mark { margin-left: auto; font-weight: 800; font-size: 1.2rem; }
.answer { margin: 0.2rem 0 0 3.2rem; font-size: 0.88rem; color: var(--red-700); }
.actions { display: grid; gap: 0.75rem; }
.ghost {
  position: fixed; left: 0; top: 0; z-index: 90; pointer-events: none; margin: -24px 0 0 -40px;
  padding: 0.45rem 1rem; border-radius: 999px; background: var(--orange-500); color: var(--ink); font-weight: 800;
  box-shadow: var(--shadow-pop); white-space: nowrap;
}
@media (min-width: 960px) {
  .wrap { grid-template-columns: 1.3fr 1fr; align-items: start; }
  .diagram { position: sticky; top: calc(var(--header-h) + 1rem); }
}
@media (max-width: 520px) {
  .diagram { padding: 2.25rem 2.25rem 2.25rem; }
}
</style>
