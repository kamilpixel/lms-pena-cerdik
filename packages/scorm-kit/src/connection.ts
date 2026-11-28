import type { LessonStatus, LogEntry, LogListener, Scorm12API } from './types'

/**
 * A thin, logging wrapper around any SCORM 1.2 API: the real one an LMS
 * provides (Moodle) or the in-browser MockLms. Course code talks only to this.
 */
export class ScormConnection {
  private api: Scorm12API
  private listeners = new Set<LogListener>()
  private nextId = 1
  private initialized = false
  private finished = false
  readonly history: LogEntry[] = []

  constructor(api: Scorm12API) {
    this.api = api
  }

  onLog(fn: LogListener): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private call(method: keyof Scorm12API, args: string[], run: () => string): string {
    let result = ''
    let error: string | undefined
    try {
      result = String(run())
    } catch (e) {
      error = (e as Error).message
    }
    if (!error && result === 'false') {
      const code = this.api.LMSGetLastError()
      if (code && code !== '0') error = `${code} ${this.api.LMSGetErrorString(code)}`
    }
    const entry: LogEntry = { id: this.nextId++, time: Date.now(), method, args, result, error }
    this.history.push(entry)
    if (this.history.length > 300) this.history.shift()
    this.listeners.forEach((fn) => fn(entry))
    return result
  }

  initialize(): boolean {
    if (this.initialized) return true
    this.initialized = this.call('LMSInitialize', [''], () => this.api.LMSInitialize('')) === 'true'
    return this.initialized
  }

  get(element: string): string {
    return this.call('LMSGetValue', [element], () => this.api.LMSGetValue(element))
  }

  set(element: string, value: string | number): boolean {
    const v = String(value)
    return this.call('LMSSetValue', [element, v], () => this.api.LMSSetValue(element, v)) === 'true'
  }

  commit(): boolean {
    return this.call('LMSCommit', [''], () => this.api.LMSCommit('')) === 'true'
  }

  finish(): boolean {
    if (!this.initialized || this.finished) return true
    this.finished = true
    return this.call('LMSFinish', [''], () => this.api.LMSFinish('')) === 'true'
  }

  get isActive(): boolean {
    return this.initialized && !this.finished
  }

  // ---- Convenience helpers on top of the raw data model ----

  setScore(raw: number, min = 0, max = 100): void {
    this.set('cmi.core.score.min', min)
    this.set('cmi.core.score.max', max)
    this.set('cmi.core.score.raw', Math.round(raw))
  }

  setStatus(status: LessonStatus): void {
    this.set('cmi.core.lesson_status', status)
  }

  /** SCORM 1.2 cmi.objectives.n, used here for KSSM Tahap Penguasaan (TP) levels. */
  setObjective(index: number, o: { id: string; raw?: number; status: LessonStatus }): void {
    const p = `cmi.objectives.${index}`
    this.set(`${p}.id`, o.id)
    if (o.raw !== undefined) {
      this.set(`${p}.score.min`, 0)
      this.set(`${p}.score.max`, 100)
      this.set(`${p}.score.raw`, Math.round(o.raw))
    }
    this.set(`${p}.status`, o.status)
  }

  /** SCORM 1.2 interactions are write-only; we append at index = _count. */
  recordInteraction(i: {
    id: string
    type: 'true-false' | 'choice' | 'fill-in' | 'matching' | 'performance' | 'sequencing' | 'likert' | 'numeric'
    response: string
    correct: string
    result: 'correct' | 'wrong' | 'unanticipated' | 'neutral'
    /** optional learning objective this item assesses, e.g. "TP3" */
    objective?: string
  }): void {
    const n = Number(this.get('cmi.interactions._count')) || 0
    const p = `cmi.interactions.${n}`
    this.set(`${p}.id`, i.id)
    if (i.objective) this.set(`${p}.objectives.0.id`, i.objective)
    this.set(`${p}.type`, i.type)
    this.set(`${p}.student_response`, i.response)
    this.set(`${p}.correct_responses.0.pattern`, i.correct)
    this.set(`${p}.result`, i.result)
    this.set(`${p}.time`, formatTime12(new Date()))
  }
}

/** SCORM 1.2 CMITimespan: HHHH:MM:SS.SS */
export function formatTimespan(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = (s % 60).toFixed(2).padStart(5, '0')
  return `${String(h).padStart(4, '0')}:${String(m).padStart(2, '0')}:${sec}`
}

/** Parse HHHH:MM:SS(.SS) back to seconds. */
export function parseTimespan(value: string): number {
  const match = /^(\d{2,4}):(\d{2}):(\d{2}(?:\.\d{1,2})?)$/.exec(value || '')
  if (!match) return 0
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
}

/** SCORM 1.2 CMITime: HH:MM:SS */
function formatTime12(d: Date): string {
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':')
}
