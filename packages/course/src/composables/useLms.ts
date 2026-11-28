import { computed, reactive, ref } from 'vue'
import {
  findScormApi,
  formatTimespan,
  MockLms,
  parseTimespan,
  ScormConnection,
  type LessonStatus,
  type LmsMode,
} from '@pena-cerdik/scorm-kit'
import { ACTIVITY_MAX_TOTAL, COURSE, DEMO_LEARNER, ITEMS } from '../data/course'
import { ASSESSED_ITEMS, computeMastery } from '../data/assessment'

/**
 * useLms: the single bridge between the course UI and the LMS.
 *
 *  - Inside Moodle (or any SCORM 1.2 LMS): talks to the LMS-provided window.API.
 *    The LMS owns identity and navigation, so the course has no login or exit.
 *  - Anywhere else (demo site): starts MockLms for a demo learner, kept in
 *    sessionStorage, and goes through the exact same SCORM calls.
 *
 * Components never know which one they are using.
 */

export interface Learner {
  id: string
  firstName: string
  lastName: string
  className?: string
}

interface ItemProgress {
  done?: boolean
  step?: number // lessons: furthest step reached (0-based)
  best?: number // activities: best raw score
  last?: number
  attempts?: number
}

interface Progress {
  v: 1
  items: Record<string, ItemProgress>
  /** per assessed item: 1 = answered correctly at least once, 0 = attempted, never correct */
  q: Record<string, 0 | 1>
}

// ---- module-level singleton state ----
const mode = ref<LmsMode | null>(null)
const learner = ref<Learner | null>(null)
const progress = reactive<Progress>({ v: 1, items: {}, q: {} })
const priorSeconds = ref(0)
const sessionStart = ref(Date.now())
const now = ref(Date.now())
const booted = ref(false)

let conn: ScormConnection | null = null
let ticker: number | undefined

function resetProgress() {
  for (const k of Object.keys(progress.items)) delete progress.items[k]
  for (const k of Object.keys(progress.q)) delete progress.q[k]
}

function loadFromLms(c: ScormConnection) {
  resetProgress()
  const raw = c.get('cmi.suspend_data')
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Progress
      if (parsed && parsed.v === 1) {
        Object.assign(progress.items, parsed.items)
        Object.assign(progress.q, parsed.q ?? {})
      }
    } catch {
      /* corrupt suspend_data: start fresh */
    }
  }
  priorSeconds.value = parseTimespan(c.get('cmi.core.total_time'))
  sessionStart.value = Date.now()
}

/** "Rahman, Aisyah" → { first: Aisyah, last: Rahman } */
function parseStudentName(name: string): { first: string; last: string } {
  if (name.includes(',')) {
    const [last, first] = name.split(',').map((s) => s.trim())
    return { first: first || last, last }
  }
  const parts = name.trim().split(/\s+/)
  return { first: parts[0] || 'Learner', last: parts.slice(1).join(' ') }
}

// ---- derived state ----
const sessionSeconds = computed(() => Math.max(0, Math.round((now.value - sessionStart.value) / 1000)))
const totalSeconds = computed(() => priorSeconds.value + sessionSeconds.value)

const earned = computed(() =>
  ITEMS.filter((i) => i.kind === 'activity').reduce((sum, i) => sum + (progress.items[i.id]?.best ?? 0), 0),
)
const scorePercent = computed(() => Math.round((earned.value / ACTIVITY_MAX_TOTAL) * 100))
const doneCount = computed(() => ITEMS.filter((i) => progress.items[i.id]?.done).length)
const completionPercent = computed(() => Math.round((doneCount.value / ITEMS.length) * 100))
const allDone = computed(() => doneCount.value === ITEMS.length)

const status = computed<LessonStatus>(() => {
  if (!allDone.value) return doneCount.value > 0 ? 'incomplete' : 'not attempted'
  return scorePercent.value >= COURSE.masteryScore ? 'passed' : 'failed'
})

/** KSSM Tahap Penguasaan from per-item results */
const mastery = computed(() => computeMastery(progress.q))

const recommendedNext = computed(() => ITEMS.find((i) => !progress.items[i.id]?.done) ?? null)

// ---- sync to LMS ----
function sync() {
  if (!conn?.isActive) return
  const anyActivity = ITEMS.some((i) => i.kind === 'activity' && progress.items[i.id]?.attempts)
  if (anyActivity) conn.setScore(scorePercent.value, 0, 100)
  conn.setStatus(status.value === 'not attempted' ? 'incomplete' : status.value)
  // One SCORM objective per TP level used in this module (TP1…TP4)
  mastery.value.levels
    .filter((l) => l.total > 0)
    .forEach((l, i) =>
      conn!.setObjective(i, {
        id: `TP${l.tp}`,
        raw: l.answered ? (l.correct / l.total) * 100 : undefined,
        status:
          l.answered === 0 ? 'not attempted' : l.mastered ? 'passed' : l.answered < l.total ? 'incomplete' : 'failed',
      }),
    )
  conn.set('cmi.suspend_data', JSON.stringify(progress))
  conn.set('cmi.core.session_time', formatTimespan(sessionSeconds.value))
  conn.commit()
}

function setLocation(route: string) {
  if (!conn?.isActive) return
  conn.set('cmi.core.lesson_location', route)
}

// ---- lifecycle ----
function start(api: ConstructorParameters<typeof ScormConnection>[0]) {
  conn = new ScormConnection(api)
  conn.initialize()
  const { first, last } = parseStudentName(conn.get('cmi.core.student_name'))
  learner.value = { id: conn.get('cmi.core.student_id'), firstName: first, lastName: last }
  loadFromLms(conn)
  sync()
  window.clearInterval(ticker)
  ticker = window.setInterval(() => (now.value = Date.now()), 1000)
}

function boot() {
  if (booted.value) return
  booted.value = true

  const api = findScormApi(window)
  if (api) {
    mode.value = 'scorm'
    start(api)
  } else {
    // Demo site: a stand-in LMS, exposed on window.API like a real one would be.
    mode.value = 'demo'
    const mock = new MockLms(DEMO_LEARNER)
    ;(window as any).API = mock
    start(mock)
  }

  // Progress is committed after every step; this closes the session cleanly
  // when the learner leaves (Moodle's "Exit activity", closing the tab, etc.).
  window.addEventListener('pagehide', () => {
    if (!conn?.isActive) return
    sync()
    conn.set('cmi.core.exit', allDone.value ? '' : 'suspend')
    conn.finish()
  })
}

// ---- progress API used by lessons & activities ----
function item(id: string): ItemProgress {
  if (!progress.items[id]) progress.items[id] = {}
  return progress.items[id]
}

function markLessonStep(id: string, stepIndex: number, stepCount: number) {
  const p = item(id)
  p.step = Math.max(p.step ?? 0, stepIndex)
  if (stepIndex >= stepCount - 1) p.done = true
  setLocation(`#/lesson/${id}`)
  sync()
}

function saveActivityResult(id: string, raw: number) {
  const p = item(id)
  p.attempts = (p.attempts ?? 0) + 1
  p.last = raw
  p.best = Math.max(p.best ?? 0, raw)
  p.done = true
  setLocation(`#/activity/${id}`)
  sync()
}

/**
 * Record one assessed answer: updates TP mastery data and sends a SCORM
 * interaction tagged with its TP objective (e.g. "TP3").
 */
function recordAnswer(i: Omit<Parameters<ScormConnection['recordInteraction']>[0], 'objective'>) {
  const correct = i.result === 'correct'
  progress.q[i.id] = progress.q[i.id] === 1 || correct ? 1 : 0
  const meta = ASSESSED_ITEMS[i.id]
  if (!conn?.isActive) return
  conn.recordInteraction({ ...i, objective: meta ? `TP${meta.tp}` : undefined })
}

function getItemProgress(id: string): ItemProgress {
  return progress.items[id] ?? {}
}

export function useLms() {
  return {
    // state
    mode,
    learner,
    progress,
    // derived
    sessionSeconds,
    totalSeconds,
    earned,
    scorePercent,
    completionPercent,
    doneCount,
    allDone,
    status,
    recommendedNext,
    mastery,
    // actions
    boot,
    markLessonStep,
    saveActivityResult,
    recordAnswer,
    getItemProgress,
  }
}
