import type { Localized } from '../../i18n'

export type PartKey =
  | 'nucleus'
  | 'membrane'
  | 'cytoplasm'
  | 'mitochondrion'
  | 'wall'
  | 'chloroplast'
  | 'vacuole'

export interface PartInfo {
  key: PartKey
  name: Localized
  plantOnly?: boolean
  fn: Localized // function, at KSSM Form 1 level
  tip: Localized // memory hook
  colour: string
}

// BM terms follow KSSM Sains Tingkatan 1, Bab 2.
export const PARTS: Record<PartKey, PartInfo> = {
  nucleus: {
    key: 'nucleus',
    name: { ms: 'Nukleus', en: 'Nucleus' },
    fn: {
      ms: 'Mengawal semua aktiviti sel dan mengandungi bahan genetik (kromosom).',
      en: 'Controls all the activities of the cell and contains genetic material (chromosomes).',
    },
    tip: { ms: 'Anggap ia sebagai “otak” atau pusat kawalan sel.', en: 'Think of it as the cell’s “brain” or control centre.' },
    colour: '#8E6CEF',
  },
  membrane: {
    key: 'membrane',
    name: { ms: 'Membran sel', en: 'Cell membrane' },
    fn: {
      ms: 'Lapisan nipis yang mengawal pergerakan bahan ke dalam dan ke luar sel.',
      en: 'A thin layer that controls the movement of substances into and out of the cell.',
    },
    tip: { ms: 'Macam pengawal pintu pagar sekolah yang menentukan siapa masuk dan keluar.', en: 'Like a school gate guard who decides who comes in and out.' },
    colour: '#E0702A',
  },
  cytoplasm: {
    key: 'cytoplasm',
    name: { ms: 'Sitoplasma', en: 'Cytoplasm' },
    fn: {
      ms: 'Bahan seperti jeli, tempat kebanyakan tindak balas kimia dalam sel berlaku.',
      en: 'A jelly-like substance where most chemical reactions in the cell take place.',
    },
    tip: { ms: '“Lantai kilang” yang sibuk. Di sinilah kerja dilakukan.', en: 'The busy “factory floor” where the work happens.' },
    colour: '#F2A97E',
  },
  mitochondrion: {
    key: 'mitochondrion',
    name: { ms: 'Mitokondrion', en: 'Mitochondrion' },
    fn: {
      ms: 'Menjalankan respirasi sel untuk membebaskan tenaga bagi sel.',
      en: 'Carries out cellular respiration to release energy for the cell.',
    },
    tip: { ms: '“Stesen janakuasa” sel. Bentuk jamak: mitokondria.', en: 'The “power station” of the cell. Plural: mitochondria.' },
    colour: '#FF8A3D',
  },
  wall: {
    key: 'wall',
    name: { ms: 'Dinding sel', en: 'Cell wall' },
    plantOnly: true,
    fn: {
      ms: 'Lapisan luar yang kuat; memberikan bentuk yang tetap, sokongan dan perlindungan kepada sel tumbuhan.',
      en: 'A tough outer layer that gives the plant cell a fixed shape, support and protection.',
    },
    tip: { ms: 'Macam tembok bata di sekeliling rumah.', en: 'Like the brick wall around a house.' },
    colour: '#5DA04A',
  },
  chloroplast: {
    key: 'chloroplast',
    name: { ms: 'Kloroplas', en: 'Chloroplast' },
    plantOnly: true,
    fn: {
      ms: 'Mengandungi klorofil yang menyerap cahaya matahari untuk fotosintesis bagi menghasilkan makanan.',
      en: 'Contains chlorophyll, which absorbs sunlight for photosynthesis to make food.',
    },
    tip: { ms: '“Panel solar” sel. Sebab itulah daun berwarna hijau.', en: 'The “solar panels” of the cell. That’s why leaves are green.' },
    colour: '#2E9E4F',
  },
  vacuole: {
    key: 'vacuole',
    name: { ms: 'Vakuol', en: 'Vacuole' },
    plantOnly: true,
    fn: {
      ms: 'Menyimpan air dan bahan terlarut (sap sel) serta memastikan sel tumbuhan sentiasa segah.',
      en: 'Stores water and dissolved substances (cell sap) and keeps the plant cell firm.',
    },
    tip: {
      ms: 'Macam tangki air. Sel tumbuhan ada satu vakuol yang besar; sel haiwan hanya ada vakuol kecil, atau tiada langsung.',
      en: 'A water tank. Plant cells have one large vacuole; animal cells only have small ones, if any.',
    },
    colour: '#6BB6E8',
  },
}

export const ANIMAL_PARTS: PartKey[] = ['membrane', 'cytoplasm', 'nucleus', 'mitochondrion']
export const PLANT_PARTS: PartKey[] = ['wall', 'membrane', 'cytoplasm', 'vacuole', 'nucleus', 'chloroplast', 'mitochondrion']
