<script setup lang="ts">
import EmoOpenBook from '~icons/fluent-emoji-flat/open-book'
import EmoMicroscope from '~icons/fluent-emoji-flat/microscope'
import EmoCheckMarkButton from '~icons/fluent-emoji-flat/check-mark-button'
import EmoStopwatch from '~icons/fluent-emoji-flat/stopwatch'
import EmoSportsMedal from '~icons/fluent-emoji-flat/sports-medal'
import IconArrowRight from '~icons/akar-icons/arrow-right'
import { computed, type Component } from 'vue'
import ProgressRing from '../components/ui/ProgressRing.vue'
import Bi from '../components/ui/Bi.vue'
import { TP_INFO, type TpLevelResult } from '../data/assessment'
import { useLms } from '../composables/useLms'
import { COURSE, ITEMS, type CourseItem } from '../data/course'
import { t, ms } from '../i18n'
import type { MessageKey } from '../i18n/messages'


const lms = useLms()
const { learner, scorePercent, completionPercent, totalSeconds, status, recommendedNext, doneCount, earned, getItemProgress, mastery } = lms
const tpLabel = (l: TpLevelResult) =>
  l.total === 0 ? t('tp.noItems') : l.answered === 0 ? t('tp.notTried') : l.mastered ? t('tp.mastered') : t('tp.notYet')

const units = computed(() =>
  [1, 2, 3].map((u) => ({ unit: u, items: ITEMS.filter((i) => i.unit === u) })),
)
const activities = computed(() => ITEMS.filter((i) => i.kind === 'activity'))
const maxTotal = computed(() => activities.value.reduce((s, i) => s + (i.maxScore ?? 0), 0))

function fmtTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m >= 60 ? t('time.fmtH', { h: Math.floor(m / 60), m: m % 60 }) : t('time.fmt', { m, s: String(sec).padStart(2, '0') })
}

const STATUS_LABEL: Record<string, MessageKey> = {
  'not attempted': 'dash.status.notStarted',
  incomplete: 'dash.status.inProgress',
  passed: 'dash.status.passed',
  failed: 'dash.status.failed',
  completed: 'dash.status.completed',
}
const statusText = computed(() => t(STATUS_LABEL[status.value] ?? 'dash.status.inProgress'))

function itemState(i: CourseItem) {
  const p = getItemProgress(i.id)
  if (p.done) return 'done'
  if ((p.step ?? 0) > 0) return 'started'
  return recommendedNext.value?.id === i.id ? 'next' : 'todo'
}

const greeting = computed(() => {
  const h = new Date().getHours()
  return h < 12 ? t('dash.morning') : h < 19 ? t('dash.afternoon') : t('dash.evening')
})

const subline = computed(() => {
  if (doneCount.value === 0) return t('dash.sub.new')
  if (status.value === 'passed') return t('dash.sub.passed')
  if (status.value === 'failed') return t('dash.sub.failed')
  return t('dash.sub.progress')
})

const phaseLabel = (p: string) => t(`phase.${p}` as MessageKey)

const PHASE_ICON: Record<string, Component> = { Learn: EmoOpenBook, Try: EmoMicroscope, Check: EmoCheckMarkButton }
</script>

<template>
  <div class="dash container">
    <section class="welcome">
      <div>
        <p class="eyebrow">{{ t('course.subject') }}, {{ t('course.chapter') }}</p>
        <h1>{{ greeting }}, {{ learner?.firstName }}!</h1>
        <p class="muted">
          {{ subline }}
        </p>
      </div>
      <RouterLink v-if="recommendedNext" :to="recommendedNext.route" class="btn btn--accent continue">
        {{ doneCount === 0 ? t('dash.start') : t('dash.continue') }}: {{ ms(recommendedNext.title) }} <IconArrowRight />
      </RouterLink>
    </section>

    <section class="stats" :aria-label="t('dash.progress')">
      <div class="card stat stat--ring">
        <ProgressRing :value="completionPercent" :label="t('dash.ringDone')" />
        <div>
          <h2 class="stat__h">{{ t('dash.progress') }}</h2>
          <p class="muted">{{ t('dash.stepsDone', { done: doneCount, total: ITEMS.length }) }}</p>
        </div>
      </div>
      <div class="card stat stat--ring">
        <ProgressRing :value="scorePercent" :label="t('dash.ringScore')" colour="#FF8A3D" />
        <div>
          <h2 class="stat__h">{{ t('dash.score') }}</h2>
          <p class="muted">{{ t('dash.points', { earned, max: maxTotal, pass: COURSE.masteryScore }) }}</p>
        </div>
      </div>
      <div class="card stat stat--mini">
        <span class="stat__icon" aria-hidden="true"><EmoStopwatch /></span>
        <div>
          <h2 class="stat__h">{{ fmtTime(totalSeconds) }}</h2>
          <p class="muted">{{ t('dash.time') }}</p>
        </div>
      </div>
      <div class="card stat stat--mini">
        <span class="stat__icon" aria-hidden="true"><EmoSportsMedal /></span>
        <div>
          <h2 class="stat__h">{{ statusText }}</h2>
          <p class="muted">{{ t('dash.lmsStatus') }} <code class="st">{{ status }}</code></p>
        </div>
      </div>
    </section>

    <section class="card tp" aria-labelledby="tp-h">
      <div class="tp__now">
        <h2 id="tp-h">{{ t('tp.title') }}</h2>
        <p class="muted">{{ t('tp.sub') }}</p>
        <div class="tp__badge" :class="{ 'tp__badge--none': !mastery.tp }">
          <span class="tp__badge-l">{{ t('tp.current') }}</span>
          <strong>{{ mastery.tp ? `TP${mastery.tp}` : t('tp.none') }}</strong>
        </div>
        <Bi v-if="mastery.tp" tag="p" class="tp__desc" :t="TP_INFO[mastery.tp]" />
        <p v-else class="tp__desc">{{ t('tp.noneDesc') }}</p>
        <p class="muted small">{{ t('tp.maxNote', { n: mastery.maxAvailable }) }}</p>
      </div>
      <ol class="tp__ladder">
        <li
          v-for="lv in [...mastery.levels].reverse()"
          :key="lv.tp"
          :class="{ on: lv.tp <= mastery.tp && lv.total > 0, na: lv.total === 0, cur: lv.tp === mastery.tp }"
        >
          <span class="tp__n">TP{{ lv.tp }}</span>
          <span class="tp__bar" :style="{ '--w': lv.total ? (lv.correct / lv.total) * 100 + '%' : '0%' }" />
          <span class="tp__meta">
            <span class="tp__state"><EmoCheckMarkButton v-if="lv.total > 0 && lv.answered > 0 && lv.mastered" /> {{ tpLabel(lv) }}</span>
            <small v-if="lv.total">{{ t('tp.items', { correct: lv.correct, total: lv.total }) }}</small>
          </span>
        </li>
      </ol>
      <p class="muted small tp__rule">{{ t('tp.rule') }}</p>
    </section>

    <section class="path" aria-labelledby="path-h">
      <div class="path__head">
        <h2 id="path-h">{{ t('dash.path') }}</h2>
        <p class="muted" v-html="t('dash.pathDesc')" />
      </div>

      <ol class="units">
        <li v-for="u in units" :key="u.unit" class="unit">
          <span class="unit__num" aria-hidden="true">{{ u.unit }}</span>
          <div class="unit__items">
            <RouterLink
              v-for="i in u.items"
              :key="i.id"
              :to="i.route"
              class="item card"
              :class="`item--${itemState(i)}`"
            >
              <span class="item__phase">
                <component :is="PHASE_ICON[i.phase]" /> {{ phaseLabel(i.phase) }}
                <span class="item__min">({{ t('dash.min', { n: i.minutes }) }})</span>
              </span>
              <h3><Bi :t="i.title" /></h3>
              <p>{{ ms(i.summary) }}</p>
              <span class="item__foot">
                <template v-if="itemState(i) === 'done'">
                  <span class="chip"><EmoCheckMarkButton /> {{ t('dash.done') }}</span>
                  <span v-if="i.maxScore" class="item__score">{{ getItemProgress(i.id).best }}/{{ i.maxScore }}</span>
                </template>
                <span v-else-if="itemState(i) === 'next'" class="chip chip--orange">{{ t('dash.upNext') }}</span>
                <span v-else-if="itemState(i) === 'started'" class="chip chip--orange">{{ t('dash.started') }}</span>
                <span v-else class="chip chip--grey">{{ t('dash.notStarted') }}</span>
              </span>
            </RouterLink>
          </div>
        </li>
      </ol>
    </section>

    <section class="card results" aria-labelledby="res-h">
      <h2 id="res-h">{{ t('dash.results') }}</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th scope="col">{{ t('dash.col.activity') }}</th><th scope="col">{{ t('dash.col.attempts') }}</th><th scope="col">{{ t('dash.col.last') }}</th><th scope="col">{{ t('dash.col.best') }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="a in activities" :key="a.id">
              <th scope="row"><RouterLink :to="a.route"><Bi :t="a.title" /></RouterLink></th>
              <td>{{ getItemProgress(a.id).attempts ?? 0 }}</td>
              <td>{{ getItemProgress(a.id).attempts ? `${getItemProgress(a.id).last}/${a.maxScore}` : '-' }}</td>
              <td>
                <template v-if="getItemProgress(a.id).attempts">
                  <span class="bar" :style="{ '--w': ((getItemProgress(a.id).best ?? 0) / (a.maxScore ?? 1)) * 100 + '%' }" />
                  {{ getItemProgress(a.id).best }}/{{ a.maxScore }}
                </template>
                <template v-else>-</template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="muted small">
        {{ t('dash.footnote') }}
      </p>
    </section>
  </div>
</template>

<style scoped>
.dash { padding: 1.5rem 0 3rem; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
.muted { color: var(--ink-muted); margin: 0; }
.small { font-size: 0.85rem; margin-top: 0.75rem; }
.welcome { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; }
.welcome h1 { margin-bottom: 0.2rem; }
.continue { max-width: 100%; white-space: normal; text-align: center; }

.stats { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
.stat { display: flex; align-items: center; gap: 1rem; }
.stat__h { font-size: 1.25rem; margin: 0 0 0.15rem; }
.stat--mini { padding-block: 1rem; }
.st { white-space: nowrap; font-size: 0.8rem; background: #eef2f0; padding: 0 0.35em; border-radius: 6px; }
.stat__icon { font-size: 1.8rem; width: 56px; height: 56px; display: grid; place-items: center; border-radius: 18px; background: var(--green-100); flex: none; }

.path__head { margin-bottom: 1rem; }
.path__head h2 { margin-bottom: 0.15rem; }
.units { list-style: none; padding: 0; margin: 0; display: grid; gap: 1rem; }
.unit { display: grid; grid-template-columns: 44px 1fr; gap: 0.75rem; position: relative; }
.unit:not(:last-child)::before { content: ''; position: absolute; left: 21px; top: 48px; bottom: -1rem; width: 3px; background: repeating-linear-gradient(to bottom, var(--green-200) 0 8px, transparent 8px 14px); }
.unit__num { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: var(--green-500); color: #fff; font-family: var(--font-display); font-weight: 800; font-size: 1.2rem; box-shadow: 0 0 0 5px var(--green-100); }
.unit__items { display: grid; gap: 0.75rem; }
.item {
  display: flex; flex-direction: column; gap: 0.25rem; text-decoration: none; color: inherit; font-weight: 400;
  border: 2px solid transparent; transition: transform 0.2s var(--ease-bounce), border-color 0.2s, box-shadow 0.2s;
}
.item:hover { transform: translateY(-3px); box-shadow: var(--shadow-pop); }
.item h3 { margin: 0.1rem 0 0; }
.item p { margin: 0; color: var(--ink-muted); font-size: 0.95rem; }
.item__phase { font-size: 0.8rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--green-700); }
.item__min { color: var(--ink-muted); text-transform: none; letter-spacing: 0; font-weight: 600; }
.item__foot { display: flex; align-items: center; gap: 0.6rem; margin-top: 0.5rem; }
.item__score { font-family: var(--font-display); font-weight: 800; color: var(--orange-700); }
.item--next { border-color: var(--orange-500); }
.item--done { background: linear-gradient(0deg, var(--green-50), #fff); }

.results h2 { font-size: 1.35rem; }
.tp { display: grid; gap: 1.25rem; }
.tp h2 { font-size: 1.35rem; margin-bottom: 0.1rem; }
.tp__badge { display: inline-flex; flex-direction: column; margin: 0.9rem 0 0.6rem; padding: 0.6rem 1.1rem; border-radius: var(--radius); background: var(--ink); color: #fff; line-height: 1.1; }
.tp__badge strong { font-family: var(--font-display); font-size: 2.2rem; color: var(--yellow-400); }
.tp__badge-l { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.8; }
.tp__badge--none { background: #eef2f0; color: var(--ink-muted); }
.tp__badge--none strong { color: var(--ink-muted); font-size: 1.6rem; }
.tp__desc { margin: 0 0 0.5rem; font-weight: 700; }
.tp__ladder { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.45rem; align-content: start; }
.tp__ladder li { display: grid; grid-template-columns: 48px 1fr minmax(120px, auto); gap: 0.75rem; align-items: center; padding: 0.4rem 0.6rem; border-radius: var(--radius-sm); }
.tp__ladder li.cur { background: var(--green-50); box-shadow: inset 0 0 0 2px var(--green-400); }
.tp__n { font-family: var(--font-display); font-weight: 800; text-align: center; border-radius: 8px; padding: 0.15rem 0; background: #eef2f0; color: var(--ink-muted); }
li.on .tp__n { background: var(--green-500); color: #fff; }
.tp__bar { height: 10px; border-radius: 99px; background: var(--green-100); position: relative; overflow: hidden; }
.tp__bar::after { content: ''; position: absolute; inset: 0; width: var(--w); background: var(--green-500); border-radius: inherit; transition: width 0.6s var(--ease-bounce); }
.tp__meta { display: flex; flex-direction: column; line-height: 1.2; }
.tp__state { font-weight: 800; font-size: 0.88rem; }
li.on .tp__state { color: var(--green-700); }
.tp__meta small { color: var(--ink-muted); }
li.na { opacity: 0.5; }
li.na .tp__bar { background: repeating-linear-gradient(90deg, #eef2f0 0 6px, transparent 6px 10px); }
.tp__rule { grid-column: 1 / -1; margin: 0; }
@media (min-width: 860px) { .tp { grid-template-columns: 1fr 1.3fr; } }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 420px; }
th, td { padding: 0.65rem 0.5rem; text-align: left; border-bottom: 1px solid var(--line); }
thead th { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-muted); }
tbody th a { color: var(--ink); text-decoration: none; }
.bar { display: inline-block; width: 70px; height: 8px; border-radius: 99px; background: var(--green-100); margin-right: 0.5rem; position: relative; overflow: hidden; vertical-align: middle; }
.bar::after { content: ''; position: absolute; inset: 0; width: var(--w); background: var(--green-500); border-radius: inherit; }

@media (min-width: 720px) {
  .stats { grid-template-columns: repeat(2, 1fr); }
  .unit__items { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 1080px) {
  .stats { grid-template-columns: 1.25fr 1.25fr 0.9fr 0.9fr; }
}
</style>
