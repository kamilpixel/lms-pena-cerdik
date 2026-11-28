/**
 * SCORM 1.2 Run-Time Environment API, as exposed by an LMS on `window.API`.
 * All values cross the boundary as strings ("true"/"false" for booleans).
 */
export interface Scorm12API {
  LMSInitialize(param: ''): string
  LMSFinish(param: ''): string
  LMSGetValue(element: string): string
  LMSSetValue(element: string, value: string): string
  LMSCommit(param: ''): string
  LMSGetLastError(): string
  LMSGetErrorString(errorCode: string): string
  LMSGetDiagnostic(errorCode: string): string
}

export type LessonStatus =
  | 'passed'
  | 'completed'
  | 'failed'
  | 'incomplete'
  | 'browsed'
  | 'not attempted'

export type LmsMode = 'scorm' | 'demo'

export interface LogEntry {
  id: number
  time: number
  method: string
  args: string[]
  result: string
  error?: string
}

export type LogListener = (entry: LogEntry) => void
