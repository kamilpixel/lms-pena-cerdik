import { messages, type MessageKey } from './messages'

/**
 * Bilingual presentation, Pelangi-book style:
 *  - Content (titles, lesson text, questions, options, part names) is shown in
 *    BM with the English version in italics underneath: see <Bi>.
 *  - UI chrome (buttons, navigation, status) is in BM only: t('key').
 *
 * Content lives next to its data as { ms, en } pairs.
 */

export type Localized<T = string> = { ms: T; en: T }

/** UI string (BM). */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
  let s: string = messages[key] ?? key
  if (params) for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v))
  return s
}

/** BM text of a content pair, for places that take a single string (aria-label, document title, LMS). */
export function ms<T>(v: Localized<T>): T {
  return v.ms
}

/** "Nukleus / Nucleus": single-line bilingual string, e.g. for aria-labels. */
export function both(v: Localized): string {
  return v.ms === v.en ? v.ms : `${v.ms} / ${v.en}`
}
