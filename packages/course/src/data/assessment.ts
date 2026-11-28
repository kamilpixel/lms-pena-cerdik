import type { Localized } from '../i18n'

/**
 * KSSM assessment metadata, in the style of Malaysian workbooks:
 *   TP (Tahap Penguasaan) 1–6, Aras kesukaran (Rendah / Sederhana / Tinggi), KBAT
 *
 * Generic TP descriptors follow the KSSM Sains pattern:
 *   TP1 mengingat kembali, TP2 memahami, TP3 mengaplikasikan, TP4 menganalisis
 *   TP5 menilai, TP6 mereka cipta
 */

export type Tp = 1 | 2 | 3 | 4 | 5 | 6
export type Kbat = 'Mengaplikasi' | 'Menganalisis' | 'Menilai' | 'Mencipta'
export type Aras = 'Rendah' | 'Sederhana' | 'Tinggi'

export interface ItemMeta {
  tp: Tp
  kbat?: Kbat
}

/** Difficulty band from TP: 1–2 Rendah, 3–4 Sederhana, 5–6 Tinggi */
export function arasFor(tp: Tp): Aras {
  return tp <= 2 ? 'Rendah' : tp <= 4 ? 'Sederhana' : 'Tinggi'
}

export const TP_INFO: Record<Tp, Localized> = {
  1: {
    ms: 'Mengingat kembali pengetahuan dan kemahiran sains tentang sel.',
    en: 'Recall knowledge and science skills about cells.',
  },
  2: {
    ms: 'Memahami struktur dan fungsi sel serta dapat menjelaskannya.',
    en: 'Understand cell structures and functions and explain them.',
  },
  3: {
    ms: 'Mengaplikasikan pengetahuan tentang sel untuk melaksanakan tugasan mudah.',
    en: 'Apply knowledge of cells to carry out simple tasks.',
  },
  4: {
    ms: 'Menganalisis pengetahuan tentang sel dalam konteks penyelesaian masalah.',
    en: 'Analyse knowledge of cells to solve problems.',
  },
  5: {
    ms: 'Menilai untuk membuat pertimbangan tentang sel.',
    en: 'Evaluate to make judgements about cells.',
  },
  6: {
    ms: 'Mereka cipta menggunakan pengetahuan tentang sel secara kreatif dan inovatif.',
    en: 'Create using knowledge of cells in a creative and innovative way.',
  },
}

/**
 * Every assessed item in the module, with its TP.
 * The labelling activity counts as one TP1 item, mastered at ≥ 4/7 correct.
 */
export const ASSESSED_ITEMS: Record<string, ItemMeta> = {
  'microscope-onion-type': { tp: 3, kbat: 'Mengaplikasi' },
  'microscope-onion-shape': { tp: 2 },
  'microscope-cheek-type': { tp: 3, kbat: 'Mengaplikasi' },
  'microscope-cheek-dot': { tp: 2 },
  'label-plant-cell': { tp: 1 },
  'quiz-q1-basic-unit': { tp: 1 },
  'quiz-q2-root-cell': { tp: 4, kbat: 'Menganalisis' },
  'quiz-q3-energy': { tp: 3, kbat: 'Mengaplikasi' },
  'quiz-q4-unicellular': { tp: 2 },
  'quiz-q5-organisation': { tp: 2 },
}

export const LABEL_MASTERY = 4 // of 7

export interface TpLevelResult {
  tp: Tp
  total: number // items at this level
  answered: number
  correct: number
  mastered: boolean // ≥ 50% of this level's items correct
}

/**
 * Tahap Penguasaan = the highest level reached by climbing from TP1 upwards,
 * where each level that has items needs at least half of them correct.
 * Levels with no items in this module are skipped, not failed.
 */
export function computeMastery(results: Record<string, 0 | 1 | undefined>): {
  levels: TpLevelResult[]
  tp: Tp | 0
  maxAvailable: Tp
} {
  const levels: TpLevelResult[] = ([1, 2, 3, 4, 5, 6] as Tp[]).map((tp) => {
    const ids = Object.entries(ASSESSED_ITEMS).filter(([, m]) => m.tp === tp).map(([id]) => id)
    const answered = ids.filter((id) => results[id] !== undefined).length
    const correct = ids.filter((id) => results[id] === 1).length
    return { tp, total: ids.length, answered, correct, mastered: ids.length > 0 && correct / ids.length >= 0.5 }
  })
  let tp: Tp | 0 = 0
  for (const l of levels) {
    if (l.total === 0) continue
    if (!l.mastered) break
    tp = l.tp
  }
  const maxAvailable = Math.max(...levels.filter((l) => l.total > 0).map((l) => l.tp)) as Tp
  return { levels, tp, maxAvailable }
}
