import { formatTimespan, parseTimespan } from './connection'
import type { Scorm12API } from './types'

/**
 * MockLms: a small in-browser implementation of the SCORM 1.2 runtime.
 *
 * It lets the very same course build run outside an LMS (Netlify, Cloudflare
 * Pages, local dev) while still going through the real SCORM call sequence.
 * Data is kept in sessionStorage, so it disappears when the tab closes or
 * the learner logs out: exactly what a portfolio demo needs, no database.
 *
 * Only the parts of the data model this course uses are validated strictly;
 * it is a teaching/demo runtime, not a conformance-certified LMS.
 */

const ERRORS: Record<string, string> = {
  '0': 'No error',
  '101': 'General exception',
  '201': 'Invalid argument error',
  '301': 'Not initialized',
  '401': 'Not implemented error',
  '403': 'Element is read only',
  '404': 'Element is write only',
  '405': 'Incorrect data type',
}

const READ_ONLY = new Set([
  'cmi.core.student_id',
  'cmi.core.student_name',
  'cmi.core.credit',
  'cmi.core.entry',
  'cmi.core.total_time',
  'cmi.core.lesson_mode',
  'cmi.launch_data',
  'cmi.interactions._count',
  'cmi.core._children',
])

const WRITE_ONLY = [/^cmi\.core\.exit$/, /^cmi\.core\.session_time$/, /^cmi\.interactions\.\d+\./]

const STATUSES = ['passed', 'completed', 'failed', 'incomplete', 'browsed', 'not attempted']

export interface MockLearner {
  id: string
  name: string // SCORM 1.2 convention: "Last, First"
}

export class MockLms implements Scorm12API {
  private data: Record<string, string> = {}
  private state: 'idle' | 'running' | 'finished' = 'idle'
  private lastError = '0'
  private readonly storageKey: string

  constructor(learner: MockLearner, private storage: Storage = sessionStorage) {
    this.storageKey = `pena-cerdik:mock-lms:${learner.id}`
    const saved = this.storage.getItem(this.storageKey)
    if (saved) {
      try {
        this.data = JSON.parse(saved)
      } catch {
        this.data = {}
      }
    }
    const isNew = !saved
    this.data['cmi.core.student_id'] = learner.id
    this.data['cmi.core.student_name'] = learner.name
    this.data['cmi.core.credit'] = 'credit'
    this.data['cmi.core.lesson_mode'] = 'normal'
    this.data['cmi.launch_data'] = ''
    this.data['cmi.core._children'] =
      'student_id,student_name,lesson_location,credit,lesson_status,entry,score,total_time,lesson_mode,exit,session_time'
    if (isNew) {
      this.data['cmi.core.lesson_status'] = 'not attempted'
      this.data['cmi.core.total_time'] = '0000:00:00.00'
      this.data['cmi.core.lesson_location'] = ''
      this.data['cmi.suspend_data'] = ''
      this.data['cmi.interactions._count'] = '0'
    }
    // "resume" when the learner left with exit=suspend last time.
    this.data['cmi.core.entry'] = this.data['__last_exit'] === 'suspend' ? 'resume' : isNew ? 'ab-initio' : ''
  }

  private ok(): string {
    this.lastError = '0'
    return 'true'
  }

  private fail(code: string): string {
    this.lastError = code
    return 'false'
  }

  private persist(): void {
    this.storage.setItem(this.storageKey, JSON.stringify(this.data))
  }

  LMSInitialize(param: ''): string {
    if (param !== '') return this.fail('201')
    if (this.state === 'running') return this.fail('101')
    this.state = 'running'
    if (this.data['cmi.core.lesson_status'] === 'not attempted') {
      this.data['cmi.core.lesson_status'] = 'incomplete'
    }
    return this.ok()
  }

  LMSFinish(param: ''): string {
    if (param !== '') return this.fail('201')
    if (this.state !== 'running') return this.fail('301')
    this.rollUpSession()
    this.state = 'finished'
    this.persist()
    return this.ok()
  }

  LMSGetValue(element: string): string {
    if (this.state !== 'running') {
      this.fail('301')
      return ''
    }
    if (WRITE_ONLY.some((re) => re.test(element))) {
      this.fail('404')
      return ''
    }
    if (element === 'cmi.interactions._children') {
      this.ok()
      return 'id,objectives,time,type,correct_responses,weighting,student_response,result,latency'
    }
    if (!element.startsWith('cmi.')) {
      this.fail('201')
      return ''
    }
    this.ok()
    return this.data[element] ?? ''
  }

  LMSSetValue(element: string, value: string): string {
    if (this.state !== 'running') return this.fail('301')
    if (READ_ONLY.has(element)) return this.fail('403')
    if (!element.startsWith('cmi.')) return this.fail('201')
    const v = String(value)

    if (element === 'cmi.core.lesson_status' && !STATUSES.slice(0, 5).includes(v)) return this.fail('405')
    if (/^cmi\.(core|objectives\.\d+)\.score\.(raw|min|max)$/.test(element) && v !== '' && !(Number(v) >= 0 && Number(v) <= 100)) {
      return this.fail('405')
    }
    if (element === 'cmi.suspend_data' && v.length > 4096) return this.fail('405')
    if (element === 'cmi.core.session_time' && !/^\d{2,4}:\d{2}:\d{2}(\.\d{1,2})?$/.test(v)) return this.fail('405')

    const interaction = /^cmi\.interactions\.(\d+)\./.exec(element)
    if (interaction) {
      const index = Number(interaction[1])
      const count = Number(this.data['cmi.interactions._count'] || 0)
      if (index > count) return this.fail('201')
      if (index === count) this.data['cmi.interactions._count'] = String(count + 1)
    }

    this.data[element] = v
    return this.ok()
  }

  LMSCommit(param: ''): string {
    if (param !== '') return this.fail('201')
    if (this.state !== 'running') return this.fail('301')
    this.persist()
    return this.ok()
  }

  LMSGetLastError(): string {
    return this.lastError
  }

  LMSGetErrorString(code: string): string {
    return ERRORS[code] ?? 'Unknown error'
  }

  LMSGetDiagnostic(code: string): string {
    return `MockLms: ${this.LMSGetErrorString(code || this.lastError)}`
  }

  /** What an LMS does on finish: add session_time to total_time. */
  private rollUpSession(): void {
    const session = parseTimespan(this.data['cmi.core.session_time'] || '')
    const total = parseTimespan(this.data['cmi.core.total_time'] || '') + session
    this.data['cmi.core.total_time'] = formatTimespan(total)
    this.data['__last_exit'] = this.data['cmi.core.exit'] || ''
    delete this.data['cmi.core.session_time']
    delete this.data['cmi.core.exit']
  }

  /** Read-only snapshot for the demo "LMS view" (what a teacher's report would show). */
  snapshot(): Record<string, string> {
    return Object.fromEntries(Object.entries(this.data).filter(([k]) => !k.startsWith('__')))
  }

  static clear(learnerId: string, storage: Storage = sessionStorage): void {
    storage.removeItem(`pena-cerdik:mock-lms:${learnerId}`)
  }
}
