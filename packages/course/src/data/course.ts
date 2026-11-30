import { t, type Localized } from '../i18n'
import type { MessageKey } from '../i18n/messages'

/**
 * Course structure: KSSM Sains Tingkatan 1 / Science Form 1 (BM + DLP English)
 * Bab 2: Sel sebagai Unit Asas Hidupan / Chapter 2: Cell as the Basic Unit of Life.
 *
 * Learning design: each unit follows Learn → Try → Check.
 * Content is fictional sample material written for this portfolio demo.
 */

export type ItemKind = 'lesson' | 'activity'

export interface CourseItem {
  id: string
  kind: ItemKind
  unit: number
  title: Localized
  summary: Localized
  route: string
  /** activities only: max raw points */
  maxScore?: number
  stepCount?: number
  minutes: number
  phase: 'Learn' | 'Try' | 'Check'
}

export const COURSE = {
  id: 'pena-cerdik-sci-f1-cell',
  publisher: 'Pena Cerdik',
  title: { ms: 'Sel sebagai Unit Asas Hidupan', en: 'Cell as the Basic Unit of Life' } as Localized,
  version: '1.0.0',
  masteryScore: 60,
}

export const ITEMS: CourseItem[] = [
  {
    id: 'lesson-1',
    kind: 'lesson',
    unit: 1,
    phase: 'Learn',
    title: { ms: 'Apakah itu sel?', en: 'What is a cell?' },
    summary: { ms: 'Kenali unit binaan kecil bagi setiap benda hidup.', en: 'Meet the tiny building blocks of every living thing.' },
    route: '/lesson/lesson-1',
    stepCount: 4,
    minutes: 4,
  },
  {
    id: 'microscope',
    kind: 'activity',
    unit: 1,
    phase: 'Try',
    title: { ms: 'Makmal mikroskop', en: 'Microscope lab' },
    summary: { ms: 'Fokuskan mikroskop maya dan kenal pasti sampel sel.', en: 'Focus a virtual microscope and identify real cell samples.' },
    route: '/activity/microscope',
    maxScore: 4,
    minutes: 4,
  },
  {
    id: 'lesson-2',
    kind: 'lesson',
    unit: 2,
    phase: 'Learn',
    title: { ms: 'Sel haiwan dan sel tumbuhan', en: 'Animal cell vs plant cell' },
    summary: { ms: 'Kenal pasti persamaan dan apa yang hanya ada pada tumbuhan.', en: 'Spot what they share and what only plants have.' },
    route: '/lesson/lesson-2',
    stepCount: 4,
    minutes: 5,
  },
  {
    id: 'label-cell',
    kind: 'activity',
    unit: 2,
    phase: 'Try',
    title: { ms: 'Labelkan sel tumbuhan', en: 'Label the plant cell' },
    summary: { ms: 'Seret setiap label ke bahagian sel yang betul.', en: 'Drag each label to the correct part of the cell.' },
    route: '/activity/label-cell',
    maxScore: 7,
    minutes: 3,
  },
  {
    id: 'lesson-3',
    kind: 'lesson',
    unit: 3,
    phase: 'Learn',
    title: { ms: 'Apakah fungsi setiap bahagian?', en: 'What does each part do?' },
    summary: { ms: 'Ketik bahagian sel untuk mengetahui fungsi setiap struktur.', en: 'Tap around a cell to discover the job of every structure.' },
    route: '/lesson/lesson-3',
    stepCount: 2,
    minutes: 4,
  },
  {
    id: 'quiz',
    kind: 'activity',
    unit: 3,
    phase: 'Check',
    title: { ms: 'Kuiz semakan bab', en: 'Chapter check quiz' },
    summary: { ms: '5 soalan dengan maklum balas segera.', en: '5 questions with instant feedback.' },
    route: '/activity/quiz',
    maxScore: 5,
    minutes: 4,
  },
]

export const ACTIVITY_MAX_TOTAL = ITEMS.reduce((sum, i) => sum + (i.maxScore ?? 0), 0)

export function getItem(id: string): CourseItem | undefined {
  return ITEMS.find((i) => i.id === id)
}

export function nextItem(id: string): CourseItem | undefined {
  const idx = ITEMS.findIndex((i) => i.id === id)
  return idx >= 0 ? ITEMS[idx + 1] : undefined
}

/** Learner used on the demo site (outside an LMS). In Moodle, the real learner name is used. */
export const DEMO_LEARNER = { id: 'demo-learner', name: 'Pelajar' }

/** "Unit 2: Try" / "Unit 2: Cuba" */
export function eyebrowFor(item: CourseItem): string {
  return t('shell.eyebrow', { unit: item.unit, phase: t(`phase.${item.phase}` as MessageKey) })
}
