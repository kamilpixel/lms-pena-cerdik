import { beforeEach, describe, expect, it } from 'vitest'
import { MockLms } from '../src/mock-lms'
import { ScormConnection, formatTimespan, parseTimespan } from '../src/connection'
import { findScormApi } from '../src/find-api'

class MemoryStorage implements Storage {
  private m = new Map<string, string>()
  get length() { return this.m.size }
  clear() { this.m.clear() }
  getItem(k: string) { return this.m.get(k) ?? null }
  key(i: number) { return [...this.m.keys()][i] ?? null }
  removeItem(k: string) { this.m.delete(k) }
  setItem(k: string, v: string) { this.m.set(k, String(v)) }
}

const learner = { id: 'stu-1', name: 'Rahman, Aisyah' }
let store: MemoryStorage

beforeEach(() => {
  store = new MemoryStorage()
})

describe('MockLms (SCORM 1.2 runtime)', () => {
  it('requires LMSInitialize before use (error 301)', () => {
    const lms = new MockLms(learner, store)
    expect(lms.LMSGetValue('cmi.core.student_name')).toBe('')
    expect(lms.LMSGetLastError()).toBe('301')
  })

  it('exposes learner data and moves status to incomplete on first launch', () => {
    const lms = new MockLms(learner, store)
    expect(lms.LMSInitialize('')).toBe('true')
    expect(lms.LMSGetValue('cmi.core.student_name')).toBe('Rahman, Aisyah')
    expect(lms.LMSGetValue('cmi.core.lesson_status')).toBe('incomplete')
    expect(lms.LMSGetValue('cmi.core.entry')).toBe('ab-initio')
  })

  it('rejects read-only writes (403), bad vocab (405) and write-only reads (404)', () => {
    const lms = new MockLms(learner, store)
    lms.LMSInitialize('')
    expect(lms.LMSSetValue('cmi.core.student_name', 'x')).toBe('false')
    expect(lms.LMSGetLastError()).toBe('403')
    expect(lms.LMSSetValue('cmi.core.lesson_status', 'done')).toBe('false')
    expect(lms.LMSGetLastError()).toBe('405')
    expect(lms.LMSSetValue('cmi.core.score.raw', '120')).toBe('false')
    lms.LMSGetValue('cmi.core.session_time')
    expect(lms.LMSGetLastError()).toBe('404')
  })

  it('enforces the 4096-char suspend_data limit', () => {
    const lms = new MockLms(learner, store)
    lms.LMSInitialize('')
    expect(lms.LMSSetValue('cmi.suspend_data', 'x'.repeat(4097))).toBe('false')
    expect(lms.LMSSetValue('cmi.suspend_data', 'x'.repeat(4096))).toBe('true')
  })

  it('persists on commit, rolls session_time into total_time, and resumes after suspend', () => {
    const a = new MockLms(learner, store)
    a.LMSInitialize('')
    a.LMSSetValue('cmi.suspend_data', '{"v":1}')
    a.LMSSetValue('cmi.core.session_time', '0000:02:30.00')
    a.LMSSetValue('cmi.core.exit', 'suspend')
    a.LMSCommit('')
    a.LMSFinish('')

    const b = new MockLms(learner, store)
    b.LMSInitialize('')
    expect(b.LMSGetValue('cmi.suspend_data')).toBe('{"v":1}')
    expect(b.LMSGetValue('cmi.core.total_time')).toBe('0000:02:30.00')
    expect(b.LMSGetValue('cmi.core.entry')).toBe('resume')
  })

  it('appends interactions and keeps _count in step', () => {
    const conn = new ScormConnection(new MockLms(learner, store))
    conn.initialize()
    conn.recordInteraction({ id: 'q1', type: 'choice', response: 'b', correct: 'b', result: 'correct' })
    conn.recordInteraction({ id: 'q2', type: 'choice', response: 'a', correct: 'c', result: 'wrong' })
    expect(conn.get('cmi.interactions._count')).toBe('2')
  })

  it('stores objectives (TP levels) and interaction objectives', () => {
    const lms = new MockLms(learner, store)
    const conn = new ScormConnection(lms)
    conn.initialize()
    conn.setObjective(0, { id: 'TP1', raw: 100, status: 'passed' })
    conn.recordInteraction({ id: 'q1', type: 'choice', response: 'a', correct: 'a', result: 'correct', objective: 'TP1' })
    const snap = lms.snapshot()
    expect(snap['cmi.objectives.0.id']).toBe('TP1')
    expect(snap['cmi.objectives.0.status']).toBe('passed')
    expect(snap['cmi.interactions.0.objectives.0.id']).toBe('TP1')
    expect(conn.set('cmi.objectives.0.score.raw', 150)).toBe(false)
  })

  it('clear() wipes a learner (demo logout)', () => {
    const lms = new MockLms(learner, store)
    lms.LMSInitialize('')
    lms.LMSCommit('')
    MockLms.clear('stu-1', store)
    expect(store.length).toBe(0)
  })
})

describe('ScormConnection', () => {
  it('logs every call, including errors', () => {
    const conn = new ScormConnection(new MockLms(learner, store))
    const seen: string[] = []
    conn.onLog((e) => seen.push(`${e.method}:${e.result}${e.error ? ':' + e.error.split(' ')[0] : ''}`))
    conn.initialize()
    conn.set('cmi.core.student_id', 'hack')
    expect(seen).toEqual(['LMSInitialize:true', 'LMSSetValue:false:403'])
  })
})

describe('timespans', () => {
  it('formats and parses SCORM 1.2 CMITimespan', () => {
    expect(formatTimespan(3725.5)).toBe('0001:02:05.50')
    expect(parseTimespan('0001:02:05.50')).toBeCloseTo(3725.5)
    expect(parseTimespan('garbage')).toBe(0)
  })
})

describe('findScormApi', () => {
  it('walks up parent frames to find window.API', () => {
    const api = new MockLms(learner, store)
    const top: any = { API: api }
    top.parent = top
    const child: any = { parent: top }
    expect(findScormApi(child)).toBe(api)
  })

  it('returns null when there is no LMS', () => {
    const lone: any = {}
    lone.parent = lone
    expect(findScormApi(lone)).toBeNull()
  })
})
