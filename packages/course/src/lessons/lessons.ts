import type { Component } from 'vue'
import type { Localized } from '../i18n'
import SceneHooke from './scenes/SceneHooke.vue'
import SceneUniMulti from './scenes/SceneUniMulti.vue'
import SceneHierarchy from './scenes/SceneHierarchy.vue'
import SceneReveal from './scenes/SceneReveal.vue'
import SceneCompare from './scenes/SceneCompare.vue'
import SceneExplorer from './scenes/SceneExplorer.vue'
import SceneSummary from './scenes/SceneSummary.vue'
import SceneVideo from './scenes/SceneVideo.vue'

export interface LessonStep {
  title: Localized
  /** Short on-screen text. Simple HTML allowed (<strong>, <em>). */
  body: Localized<string[]>
  keyIdea?: Localized
  vo: string // voiceover.json key (BM narration)
  scene: Component
  sceneProps?: Record<string, unknown>
  table?: Localized<{ head: string[]; rows: string[][] }>
}

export interface Lesson {
  id: string
  steps: LessonStep[]
}

export const LESSONS: Record<string, Lesson> = {
  'lesson-1': {
    id: 'lesson-1',
    steps: [
      {
        title: { ms: 'Benda hidup terdiri daripada sel', en: 'Living things are made of cells' },
        body: {
          ms: [
            'Tumbuhan, haiwan, malah diri anda sendiri, semuanya terdiri daripada unit kecil yang dipanggil <strong>sel</strong>.',
            'Sel ialah <strong>unit asas hidupan</strong>: bahagian terkecil benda hidup yang boleh menjalankan proses hidup.',
            'Kebanyakan sel terlalu kecil untuk dilihat dengan mata kasar, jadi kita menggunakan <strong>mikroskop</strong>.',
          ],
          en: [
            'Plants, animals, even you, are all made of tiny units called <strong>cells</strong>.',
            'A cell is the <strong>basic unit of life</strong>: the smallest unit that can carry out life processes.',
            'Most cells are too small to see with our eyes alone, so we use a <strong>microscope</strong>.',
          ],
        },
        keyIdea: { ms: 'Sel = unit asas hidupan.', en: 'Cell = the basic unit of life.' },
        vo: 'lesson-1-1',
        scene: SceneVideo,
        sceneProps: {
          src: './video/leaf-to-cells.mp4',
          poster: './video/leaf-to-cells-poster.jpg',
          label: {
            ms: 'Video zum dari sehelai daun ke sel-sel daun di bawah mikroskop',
            en: 'Video zooming from a leaf into its cells under a microscope',
          },
          title: { ms: 'Dari daun ke sel', en: 'From a leaf to its cells' },
          seconds: 12,
        },
      },
      {
        title: { ms: 'Robert Hooke menemui “sel”', en: 'Robert Hooke discovers “cells”' },
        body: {
          ms: [
            'Pada tahun <strong>1665</strong>, ahli sains Inggeris <strong>Robert Hooke</strong> memerhati sekeping gabus yang nipis di bawah mikroskopnya.',
            'Beliau melihat banyak ruang kecil seperti kotak, lalu menamakannya <em>sel</em>, daripada perkataan Latin <em>cella</em> yang bermaksud “bilik kecil”.',
          ],
          en: [
            'In <strong>1665</strong>, English scientist <strong>Robert Hooke</strong> looked at a thin slice of cork through his microscope.',
            'He saw many tiny box-like spaces and named them <em>cells</em>, from the Latin <em>cella</em>, which means “small room”.',
          ],
        },
        vo: 'lesson-1-2',
        scene: SceneHooke,
      },
      {
        title: { ms: 'Satu sel atau banyak?', en: 'One cell or many?' },
        body: {
          ms: [
            '<strong>Organisma unisel</strong> terdiri daripada satu sel sahaja, contohnya <em>Amoeba</em>, <em>Paramecium</em> dan yis.',
            '<strong>Organisma multisel</strong> terdiri daripada banyak sel yang bekerjasama, seperti manusia, kucing dan pokok mangga.',
          ],
          en: [
            '<strong>Unicellular</strong> organisms are made of just one cell, for example <em>Amoeba</em>, <em>Paramecium</em> and yeast.',
            '<strong>Multicellular</strong> organisms are made of many cells working together, like humans, cats and mango trees.',
          ],
        },
        keyIdea: { ms: 'Uni = satu, Multi = banyak', en: 'Uni = one, Multi = many' },
        vo: 'lesson-1-3',
        scene: SceneUniMulti,
      },
      {
        title: { ms: 'Urutan organisasi sel', en: 'How cells are organised' },
        body: {
          ms: [
            'Dalam organisma multisel, sel disusun mengikut tahap:',
            '<strong>sel → tisu → organ → sistem → organisma</strong>',
            'Sel yang sama jenis membentuk <strong>tisu</strong>. Tisu membentuk <strong>organ</strong> (seperti jantung). Organ-organ bekerjasama sebagai <strong>sistem</strong>, dan sistem-sistem membentuk <strong>organisma</strong> yang lengkap.',
          ],
          en: [
            'In multicellular organisms, cells are organised in levels:',
            '<strong>cell → tissue → organ → system → organism</strong>',
            'Similar cells form a <strong>tissue</strong>. Tissues form an <strong>organ</strong> (like the heart). Organs work together as a <strong>system</strong>, and systems make up the whole <strong>organism</strong>.',
          ],
        },
        keyIdea: {
          ms: 'Seterusnya: gunakan mikroskop maya untuk melihat sel sebenar.',
          en: 'Next up: use a virtual microscope to see real cells.',
        },
        vo: 'lesson-1-4',
        scene: SceneHierarchy,
      },
    ],
  },
  'lesson-2': {
    id: 'lesson-2',
    steps: [
      {
        title: { ms: 'Sel haiwan', en: 'The animal cell' },
        body: {
          ms: [
            'Sel haiwan mempunyai <strong>membran sel</strong>, <strong>sitoplasma</strong>, <strong>nukleus</strong> dan <strong>mitokondria</strong>.',
            'Sel haiwan <strong>tiada dinding sel</strong>, jadi bentuknya <strong>tidak tetap</strong>.',
          ],
          en: [
            'An animal cell has a <strong>cell membrane</strong>, <strong>cytoplasm</strong>, a <strong>nucleus</strong> and <strong>mitochondria</strong>.',
            'It has <strong>no cell wall</strong>, so its shape is <strong>irregular</strong>.',
          ],
        },
        vo: 'lesson-2-1',
        scene: SceneReveal,
        sceneProps: { cell: 'animal' },
      },
      {
        title: { ms: 'Sel tumbuhan', en: 'The plant cell' },
        body: {
          ms: [
            'Sel tumbuhan mempunyai semua struktur sel haiwan, <strong>serta tiga struktur tambahan</strong>:',
            '<strong>dinding sel</strong>, <strong>kloroplas</strong> dan satu <strong>vakuol yang besar</strong> di tengah.',
            'Dinding sel memberikan sel tumbuhan <strong>bentuk yang tetap</strong>.',
          ],
          en: [
            'A plant cell has everything an animal cell has, <strong>plus three extra structures</strong>:',
            'a <strong>cell wall</strong>, <strong>chloroplasts</strong> and one <strong>large central vacuole</strong>.',
            'The cell wall gives plant cells a <strong>fixed, regular shape</strong>.',
          ],
        },
        vo: 'lesson-2-2',
        scene: SceneReveal,
        sceneProps: { cell: 'plant' },
      },
      {
        title: { ms: 'Zum masuk ke dalam sel tumbuhan', en: 'Zoom into a plant cell' },
        body: {
          ms: [
            'Tonton video ini untuk melihat sel tumbuhan dengan lebih dekat.',
            'Perhatikan label yang muncul: <strong>dinding sel</strong>, <strong>nukleus</strong>, <strong>kloroplas</strong>, <strong>sitoplasma</strong> dan <strong>vakuol</strong>.',
          ],
          en: [
            'Watch this video to see a plant cell up close.',
            'Look out for the labels: <strong>cell wall</strong>, <strong>nucleus</strong>, <strong>chloroplast</strong>, <strong>cytoplasm</strong> and <strong>vacuole</strong>.',
          ],
        },
        keyIdea: {
          ms: 'Vakuol yang besar menolak nukleus ke tepi sel.',
          en: 'The large vacuole pushes the nucleus to the side of the cell.',
        },
        vo: 'lesson-2-3',
        scene: SceneVideo,
        sceneProps: {
          src: './video/plant-cell-zoom.mp4',
          poster: './video/plant-cell-zoom-poster.jpg',
          label: {
            ms: 'Video sel tumbuhan berlabel: dinding sel, nukleus, kloroplas, sitoplasma dan vakuol',
            en: 'Labelled plant cell video: cell wall, nucleus, chloroplast, cytoplasm and vacuole',
          },
          title: { ms: 'Bahagian sel tumbuhan', en: 'Parts of a plant cell' },
          seconds: 10,
        },
      },
      {
        title: { ms: 'Cari perbezaannya', en: 'Spot the difference' },
        body: {
          ms: ['Gunakan butang togol untuk menyerlahkan struktur yang dikongsi dan struktur yang hanya ada pada sel tumbuhan.'],
          en: ['Use the toggle to highlight what the cells share and what only plant cells have.'],
        },
        keyIdea: {
          ms: 'Nampak dinding sel atau kloroplas? Itu sel tumbuhan!',
          en: 'See a cell wall or chloroplasts? It’s a plant cell!',
        },
        vo: 'lesson-2-4',
        scene: SceneCompare,
        table: {
          ms: {
            head: ['Struktur', 'Sel haiwan', 'Sel tumbuhan'],
            rows: [
              ['Nukleus, sitoplasma, membran sel, mitokondria', '✓', '✓'],
              ['Dinding sel', '✗', '✓'],
              ['Kloroplas', '✗', '✓'],
              ['Vakuol', 'kecil atau tiada', 'satu, besar, di tengah'],
              ['Bentuk', 'tidak tetap', 'tetap'],
            ],
          },
          en: {
            head: ['Structure', 'Animal cell', 'Plant cell'],
            rows: [
              ['Nucleus, cytoplasm, cell membrane, mitochondria', '✓', '✓'],
              ['Cell wall', '✗', '✓'],
              ['Chloroplast', '✗', '✓'],
              ['Vacuole', 'small or none', 'one large, central'],
              ['Shape', 'irregular', 'fixed, regular'],
            ],
          },
        },
      },
    ],
  },
  'lesson-3': {
    id: 'lesson-3',
    steps: [
      {
        title: { ms: 'Setiap bahagian ada tugasnya', en: 'Every part has a job' },
        body: {
          ms: [
            'Ketik setiap struktur untuk mengetahui fungsinya.',
            'Tukar antara sel tumbuhan dan sel haiwan. Bolehkah anda temui kesemua <strong>7</strong> bahagian?',
          ],
          en: [
            'Tap each structure to discover what it does.',
            'Switch between the plant cell and the animal cell. Can you find all <strong>7</strong> parts?',
          ],
        },
        vo: 'lesson-3-1',
        scene: SceneExplorer,
      },
      {
        title: { ms: 'Rumusan ringkas', en: 'Quick recap' },
        body: {
          ms: ['Inilah fungsi setiap struktur sel. Baca sekali lagi, kemudian cuba kuiz bab ini!'],
          en: ['Here are the jobs of each cell structure. Read them once more, then try the chapter quiz!'],
        },
        keyIdea: {
          ms: 'Ingat: mitokondrion = tenaga, kloroplas = makanan (fotosintesis).',
          en: 'Remember: mitochondria = energy, chloroplast = food (photosynthesis).',
        },
        vo: 'lesson-3-2',
        scene: SceneSummary,
      },
    ],
  },
}
