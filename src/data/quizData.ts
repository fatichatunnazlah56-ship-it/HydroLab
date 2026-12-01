import type { MoleculeGraph } from '../types/chemistry';

export interface QuizQuestion {
  id: string;
  module: 'Modul 1: Kekhasan Karbon' | 'Modul 2: Penggolongan' | 'Modul 3: Tata Nama IUPAC';
  type: 'multiple-choice' | 'structure-id' | 'iupac-exercise';
  question: string;
  graph?: MoleculeGraph;
  highlightAtomId?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    module: 'Modul 1: Kekhasan Karbon',
    type: 'multiple-choice',
    question:
      'Mengapa atom karbon mampu membentuk empat ikatan kovalen dengan atom lain atau sesama atom karbon?',
    options: [
      'Karbon memiliki 4 elektron valensi pada kulit terluarnya sehingga membutuhkan 4 elektron lagi untuk mencapai kestabilan oktet.',
      'Karbon memiliki massa atom yang sangat besar dibanding unsur golongan lain.',
      'Karbon hanya dapat membentuk ikatan ionik dengan atom hidrogen.',
      'Karbon memiliki 6 elektron valensi yang semuanya tidak berpasangan.',
    ],
    correctIndex: 0,
    explanation:
      'Atom karbon (nomor atom 6) memiliki konfigurasi elektron 2, 4 sehingga mempunyai 4 elektron valensi. Untuk mencapai konfigurasi oktet (8 elektron), karbon membentuk 4 ikatan kovalen.',
  },
  {
    id: 'q2',
    module: 'Modul 1: Kekhasan Karbon',
    type: 'structure-id',
    question:
      'Perhatikan atom karbon yang ditandai (C3, warna ungu) pada struktur molekul berikut. Termasuk jenis atom karbon apakah C3 tersebut?',
    highlightAtomId: 'C3',
    graph: {
      atoms: [
        { id: 'C1', x: 80, y: 160 },
        { id: 'C2', x: 165, y: 160 },
        { id: 'C3', x: 250, y: 160 },
        { id: 'C4', x: 335, y: 160 },
        { id: 'C5', x: 250, y: 80 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C3', to: 'C5', order: 1 },
      ],
    },
    options: [
      'Karbon Primer (1°)',
      'Karbon Sekunder (2°)',
      'Karbon Tersier (3°)',
      'Karbon Kuartener (4°)',
    ],
    correctIndex: 2,
    explanation:
      'Atom C3 terikat langsung pada 3 atom karbon lainnya (C2, C4, dan C5) dan hanya mengikat 1 atom hidrogen, sehingga merupakan atom karbon tersier (3°).',
  },
  {
    id: 'q3',
    module: 'Modul 1: Kekhasan Karbon',
    type: 'structure-id',
    question:
      'Amati struktur 2,2-dimetilpropana di bawah ini. Atom karbon pusat (C2) yang tidak mengikat atom hidrogen sama sekali termasuk jenis karbon...',
    highlightAtomId: 'C2',
    graph: {
      atoms: [
        { id: 'C1', x: 110, y: 155 },
        { id: 'C2', x: 210, y: 155 },
        { id: 'C3', x: 310, y: 155 },
        { id: 'C4', x: 210, y: 70 },
        { id: 'C5', x: 210, y: 240 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C2', to: 'C4', order: 1 },
        { id: 'b4', from: 'C2', to: 'C5', order: 1 },
      ],
    },
    options: [
      'Karbon Sekunder (2°)',
      'Karbon Tersier (3°)',
      'Karbon Kuartener (4°)',
      'Karbon Primer (1°)',
    ],
    correctIndex: 2,
    explanation:
      'Atom karbon pusat C2 berikatan langsung dengan 4 atom karbon lain (C1, C3, C4, C5), sehingga keempat valensinya terpakai untuk ikatan C–C dan disebut karbon kuartener (4°).',
  },
  {
    id: 'q4',
    module: 'Modul 2: Penggolongan',
    type: 'multiple-choice',
    question:
      'Manakah pernyataan yang tepat untuk membedakan alkana, alkena, dan alkuna dengan jumlah atom karbon yang sama (misal 2 atom C)?',
    options: [
      'Etana (C2H6) jenuh berikatan tunggal, etena (C2H4) berikatan rangkap dua, dan etuna (C2H2) berikatan rangkap tiga.',
      'Ketiganya memiliki jumlah atom hidrogen yang sama karena sama-sama memiliki 2 atom karbon.',
      'Etana merupakan hidrokarbon tak jenuh, sedangkan etena dan etuna merupakan hidrokarbon jenuh.',
      'Etuna memiliki sudut ikatan 109,5° karena bentuknya tetrahedral.',
    ],
    correctIndex: 0,
    explanation:
      'Semakin tinggi orde ikatan C–C (tunggal → rangkap dua → rangkap tiga), semakin sedikit atom H yang dapat diikat karbon: Etana (C2H6), Etena (C2H4), Etuna (C2H2).',
  },
  {
    id: 'q5',
    module: 'Modul 2: Penggolongan',
    type: 'structure-id',
    question:
      'Perhatikan struktur molekul cincin berikut (rumus molekul C6H6). Berdasarkan bentuk rantai dan sistem ikatannya, molekul ini tergolong ke dalam...',
    graph: {
      isAromatic: true,
      atoms: [0, 1, 2, 3, 4, 5].map((i) => {
        const angle = -Math.PI / 2 + (i * Math.PI) / 3;
        return {
          id: `C${i + 1}`,
          x: Math.round(210 + 70 * Math.cos(angle)),
          y: Math.round(150 + 70 * Math.sin(angle)),
        };
      }),
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 'aromatic' },
        { id: 'b2', from: 'C2', to: 'C3', order: 'aromatic' },
        { id: 'b3', from: 'C3', to: 'C4', order: 'aromatic' },
        { id: 'b4', from: 'C4', to: 'C5', order: 'aromatic' },
        { id: 'b5', from: 'C5', to: 'C6', order: 'aromatic' },
        { id: 'b6', from: 'C6', to: 'C1', order: 'aromatic' },
      ],
    },
    options: [
      'Hidrokarbon Alifatik Lurus',
      'Hidrokarbon Alisiklik Jenuh (Sikloheksana)',
      'Hidrokarbon Aromatik (Benzena)',
      'Hidrokarbon Alkuna Siklik',
    ],
    correctIndex: 2,
    explanation:
      'Struktur ini adalah Benzena (C6H6), yaitu hidrokarbon aromatik dengan cincin segienam planar dan elektron terdelokalisasi (berbeda dari sikloheksana yang berumus C6H12 dan jenuh).',
  },
  {
    id: 'q6',
    module: 'Modul 2: Penggolongan',
    type: 'multiple-choice',
    question:
      'Senyawa isobutana (2-metilpropana) memiliki rantai terbuka yang bercabang. Berdasarkan bentuk rantai karbonnya, isobutana termasuk kelompok...',
    options: [
      'Aromatik',
      'Alisiklik',
      'Alifatik',
      'Heterosiklik',
    ],
    correctIndex: 2,
    explanation:
      'Hidrokarbon alifatik mencakup semua hidrokarbon berantai terbuka, baik yang berantai lurus (seperti butana) maupun bercabang (seperti isobutana).',
  },
  {
    id: 'q7',
    module: 'Modul 3: Tata Nama IUPAC',
    type: 'iupac-exercise',
    question: 'Tentukan nama IUPAC yang benar untuk struktur hidrokarbon berikut:',
    graph: {
      atoms: [
        { id: 'C1', x: 75, y: 170 },
        { id: 'C2', x: 160, y: 170 },
        { id: 'C3', x: 245, y: 170 },
        { id: 'C4', x: 330, y: 170 },
        { id: 'C5', x: 415, y: 170 },
        { id: 'C6', x: 160, y: 85 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C2', to: 'C6', order: 1 },
      ],
    },
    options: [
      '2-metilpentana',
      '4-metilpentana',
      '2-etilbutana',
      'heksana',
    ],
    correctIndex: 0,
    explanation:
      'Rantai terpanjang terdiri dari 5 atom C (pentana). Penomoran dimulai dari ujung kiri agar cabang metil mendapat nomor terkecil (C-2), bukan C-4 dari kanan. Nama IUPAC: 2-metilpentana.',
  },
  {
    id: 'q8',
    module: 'Modul 3: Tata Nama IUPAC',
    type: 'iupac-exercise',
    question:
      'Perhatikan struktur alkena bercabang berikut. Manakah nama IUPAC yang paling tepat?',
    graph: {
      atoms: [
        { id: 'C1', x: 85, y: 170 },
        { id: 'C2', x: 175, y: 170 },
        { id: 'C3', x: 265, y: 170 },
        { id: 'C4', x: 355, y: 170 },
        { id: 'C5', x: 175, y: 85 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 2 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C2', to: 'C5', order: 1 },
      ],
    },
    options: [
      '2-metil-1-butena',
      '3-metil-3-butena',
      '2-metilbutana',
      '3-metil-1-butena',
    ],
    correctIndex: 0,
    explanation:
      'Rantai utama yang mengandung C=C memiliki 4 atom C (butena). Penomoran dari kiri menempatkan ikatan rangkap dua pada C-1 dan cabang metil pada C-2: 2-metil-1-butena.',
  },
  {
    id: 'q9',
    module: 'Modul 3: Tata Nama IUPAC',
    type: 'multiple-choice',
    question:
      'Dalam tata nama IUPAC, jika pada suatu rantai alkana terdapat cabang etil (–C2H5) di nomor 3 dan cabang metil (–CH3) di nomor 2, bagaimana penulisan urutannya yang benar?',
    options: [
      '2-metil-3-etil... karena nomor 2 lebih kecil dari nomor 3.',
      '3-etil-2-metil... karena urutan abjad nama cabang: "etil" mendahului "metil".',
      '3,2-etilmetil... karena digabung menjadi satu kata.',
      '2,3-dimetil... karena keduanya dianggap cabang alkil yang sama.',
    ],
    correctIndex: 1,
    explanation:
      'Penulisan nama beberapa cabang yang berbeda selalu diurutkan berdasarkan abjad nama gugus alkilnya (etil sebelum metil), terlepas dari angka posisinya.',
  },
  {
    id: 'q10',
    module: 'Modul 3: Tata Nama IUPAC',
    type: 'iupac-exercise',
    question: 'Apa nama IUPAC untuk struktur alkuna berikut?',
    graph: {
      atoms: [
        { id: 'C1', x: 95, y: 165 },
        { id: 'C2', x: 185, y: 165 },
        { id: 'C3', x: 275, y: 165 },
        { id: 'C4', x: 365, y: 165 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 3 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
      ],
    },
    options: ['1-butuna', '2-butuna', '2-butena', '3-butuna'],
    correctIndex: 1,
    explanation:
      'Rantai lurus memiliki 4 atom C dengan satu ikatan rangkap tiga (–una) di antara C-2 dan C-3, baik dihitung dari kiri maupun kanan. Jadi namanya adalah 2-butuna.',
  },
];
