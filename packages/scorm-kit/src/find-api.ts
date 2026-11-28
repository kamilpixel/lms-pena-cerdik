import type { Scorm12API } from './types'

const MAX_DEPTH = 10

function hasApi(win: Window | null | undefined): win is Window & { API: Scorm12API } {
  try {
    return !!win && typeof (win as any).API?.LMSInitialize === 'function'
  } catch {
    // Cross-origin frames throw on property access: treat as "no API here".
    return false
  }
}

function searchParents(start: Window): Scorm12API | null {
  let win: Window = start
  for (let depth = 0; depth <= MAX_DEPTH; depth++) {
    if (hasApi(win)) return win.API
    if (!win.parent || win.parent === win) break
    win = win.parent
  }
  return null
}

/**
 * Standard SCORM 1.2 API discovery (ADL algorithm): walk up the frame
 * hierarchy, then try the window that opened us (LMS "new window" mode).
 */
export function findScormApi(start: Window = window): Scorm12API | null {
  const fromParents = searchParents(start)
  if (fromParents) return fromParents
  try {
    if (start.opener && !start.opener.closed) return searchParents(start.opener)
  } catch {
    /* opener is cross-origin */
  }
  return null
}
