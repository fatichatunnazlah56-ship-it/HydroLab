import type { MoleculeGraph } from '../types/chemistry';

export interface NamingChallengeItem {
  id: string;
  level: 'Pemula' | 'Menengah' | 'Mahir';
  title: string;
  hint: string;
  graph: MoleculeGraph;
  chainOptions: string[];
  correctChain: string;
  directionOptions: string[];
  correctDirection: string;
  substituentOptions: string[];
  correctSubstituent: string;
  nameOptions: string[];
  correctName: string;
  explanation: string;
}

export const NAMING_CHALLENGES: NamingChallengeItem[] = [
  {
    id: 'nc-1',
    level: 'Pemula',
    title: 'Tantangan 1: Alkana Bercabang Satu',
    hint: 'Cari rantai terpanjang terlebih dahulu, lalu beri nomor dari ujung terdekat dengan cabang.',
    graph: {
      atoms: [
        { id: 'C1', x: 85, y: 170 },
        { id: 'C2', x: 175, y: 170 },
        { id: 'C3', x: 265, y: 170 },
        { id: 'C4', x: 355, y: 170 },
        { id: 'C5', x: 175, y: 85 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C2', to: 'C5', order: 1 },
      ],
    },
    chainOptions: ['3 karbon (propana)', '4 karbon (butana)', '5 karbon (pentana)'],
    correctChain: '4 karbon (butana)',
    directionOptions: ['Dari kiri ke kanan', 'Dari kanan ke kiri'],
    correctDirection: 'Dari kiri ke kanan',
    substituentOptions: ['Tidak ada cabang', '1 gugus metil (–CH3)', '1 gugus etil (–C2H5)'],
    correctSubstituent: '1 gugus metil (–CH3)',
    nameOptions: ['2-metilbutana', '3-metilbutana', '2-etilpropana', 'pentana'],
    correctName: '2-metilbutana',
    explanation:
      'Rantai terpanjang terdiri dari 4 atom karbon (butana). Penomoran dari kiri menempatkan cabang metil pada C-2 (lebih kecil dibanding C-3 dari kanan), sehingga namanya adalah 2-metilbutana.',
  },
  {
    id: 'nc-2',
    level: 'Pemula',
    title: 'Tantangan 2: Dua Cabang Sejenis',
    hint: 'Jika ada dua cabang metil pada rantai utama, gunakan awalan di- (dimetil).',
    graph: {
      atoms: [
        { id: 'C1', x: 75, y: 170 },
        { id: 'C2', x: 160, y: 170 },
        { id: 'C3', x: 245, y: 170 },
        { id: 'C4', x: 330, y: 170 },
        { id: 'C5', x: 415, y: 170 },
        { id: 'C6', x: 160, y: 85 },
        { id: 'C7', x: 245, y: 85 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C2', to: 'C6', order: 1 },
        { id: 'b6', from: 'C3', to: 'C7', order: 1 },
      ],
    },
    chainOptions: ['4 karbon (butana)', '5 karbon (pentana)', '6 karbon (heksana)'],
    correctChain: '5 karbon (pentana)',
    directionOptions: ['Dari kiri ke kanan', 'Dari kanan ke kiri'],
    correctDirection: 'Dari kiri ke kanan',
    substituentOptions: [
      '1 gugus etil (–C2H5)',
      '2 gugus metil (–CH3)',
      '1 metil dan 1 etil',
    ],
    correctSubstituent: '2 gugus metil (–CH3)',
    nameOptions: [
      '2,3-dimetilpentana',
      '3,4-dimetilpentana',
      '2-metil-3-metilpentana',
      '2,3-dietilpentana',
    ],
    correctName: '2,3-dimetilpentana',
    explanation:
      'Rantai terpanjang memiliki 5 atom C (pentana). Penomoran dari kiri memberi nomor cabang 2 dan 3 (lebih kecil dari 3 dan 4). Dua cabang metil digabungkan menjadi 2,3-dimetilpentana.',
  },
  {
    id: 'nc-3',
    level: 'Menengah',
    title: 'Tantangan 3: Prioritas Ikatan Rangkap Dua',
    hint: 'Pada alkena, penomoran selalu memprioritaskan nomor ikatan rangkap (C=C) sekecil mungkin.',
    graph: {
      atoms: [
        { id: 'C1', x: 85, y: 170 },
        { id: 'C2', x: 175, y: 170 },
        { id: 'C3', x: 265, y: 170 },
        { id: 'C4', x: 355, y: 170 },
        { id: 'C5', x: 265, y: 85 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 2 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C3', to: 'C5', order: 1 },
      ],
    },
    chainOptions: ['4 karbon (butana)', '4 karbon (butena)', '5 karbon (pentena)'],
    correctChain: '4 karbon (butena)',
    directionOptions: ['Dari kiri ke kanan (dekat C=C)', 'Dari kanan ke kiri (dekat cabang)'],
    correctDirection: 'Dari kiri ke kanan (dekat C=C)',
    substituentOptions: ['1 gugus metil (–CH3)', '1 gugus etil (–C2H5)', '2 gugus metil (–CH3)'],
    correctSubstituent: '1 gugus metil (–CH3)',
    nameOptions: ['3-metil-1-butena', '2-metil-3-butena', '3-metilbutana', '2-metil-1-butena'],
    correctName: '3-metil-1-butena',
    explanation:
      'Ikatan rangkap dua mendapat prioritas penomoran lebih tinggi daripada cabang alkil. Dari kiri, ikatan C=C berada di posisi 1 dan metil di C-3, menghasilkan nama 3-metil-1-butena.',
  },
  {
    id: 'nc-4',
    level: 'Menengah',
    title: 'Tantangan 4: Urutan Alfabet Cabang Berbeda',
    hint: 'Jika terdapat cabang metil dan etil, urutkan berdasarkan abjad: etil sebelum metil.',
    graph: {
      atoms: [
        { id: 'C1', x: 65, y: 165 },
        { id: 'C2', x: 145, y: 165 },
        { id: 'C3', x: 225, y: 165 },
        { id: 'C4', x: 305, y: 165 },
        { id: 'C5', x: 385, y: 165 },
        { id: 'C6', x: 145, y: 85 },
        { id: 'C7', x: 225, y: 245 },
        { id: 'C8', x: 305, y: 245 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C2', to: 'C6', order: 1 },
        { id: 'b6', from: 'C3', to: 'C7', order: 1 },
        { id: 'b7', from: 'C7', to: 'C8', order: 1 },
      ],
    },
    chainOptions: ['5 karbon (pentana)', '6 karbon (heksana)', '4 karbon (butana)'],
    correctChain: '5 karbon (pentana)',
    directionOptions: ['Dari kiri ke kanan', 'Dari kanan ke kiri'],
    correctDirection: 'Dari kiri ke kanan',
    substituentOptions: [
      '1 metil dan 1 etil',
      '3 gugus metil (–CH3)',
      '1 metil dan 1 propil',
    ],
    correctSubstituent: '1 metil dan 1 etil',
    nameOptions: [
      '3-etil-2-metilpentana',
      '2-metil-3-etilpentana',
      '3-etil-4-metilpentana',
      '2,3-dimetilheksana',
    ],
    correctName: '3-etil-2-metilpentana',
    explanation:
      'Rantai utama terpanjang 5 karbon (pentana). Penomoran dari kiri memberi nomor cabang {2, 3} lebih kecil dari {3, 4}. Dalam penulisan nama, etil ditulis sebelum metil sesuai urutan abjad: 3-etil-2-metilpentana.',
  },
  {
    id: 'nc-5',
    level: 'Mahir',
    title: 'Tantangan 5: Alkuna Bercabang',
    hint: 'Ikatan rangkap tiga (C≡C) diutamakan mendapat nomor kecil, dengan akhiran -una.',
    graph: {
      atoms: [
        { id: 'C1', x: 65, y: 170 },
        { id: 'C2', x: 150, y: 170 },
        { id: 'C3', x: 235, y: 170 },
        { id: 'C4', x: 320, y: 170 },
        { id: 'C5', x: 405, y: 170 },
        { id: 'C6', x: 320, y: 85 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 3 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C4', to: 'C6', order: 1 },
      ],
    },
    chainOptions: ['5 karbon (pentuna)', '5 karbon (pentena)', '6 karbon (heksuna)'],
    correctChain: '5 karbon (pentuna)',
    directionOptions: ['Dari kiri ke kanan (C≡C di nomor 2)', 'Dari kanan ke kiri (cabang di nomor 2)'],
    correctDirection: 'Dari kiri ke kanan (C≡C di nomor 2)',
    substituentOptions: ['1 gugus metil (–CH3)', '1 gugus etil (–C2H5)', 'Tidak ada cabang'],
    correctSubstituent: '1 gugus metil (–CH3)',
    nameOptions: [
      '4-metil-2-pentuna',
      '2-metil-3-pentuna',
      '4-metil-2-pentena',
      '2-metil-4-pentuna',
    ],
    correctName: '4-metil-2-pentuna',
    explanation:
      'Ikatan rangkap tiga (C≡C) lebih diprioritaskan daripada cabang metil. Dari kiri, C≡C berada pada C-2 (lebih kecil dari C-3 bila dari kanan), dan metil berada pada C-4: 4-metil-2-pentuna.',
  },
];
