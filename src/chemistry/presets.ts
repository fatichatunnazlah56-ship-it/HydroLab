import type { MoleculeGraph } from '../types/chemistry';

export interface MoleculePreset {
  key: string;
  title: string;
  formula: string;
  subtitle: string;
  graph: MoleculeGraph;
}

export const MODULE2_BOND_PRESETS: Record<'alkana' | 'alkena' | 'alkuna', {
  key: 'alkana' | 'alkena' | 'alkuna';
  category: string;
  name: string;
  iupac: string;
  formula: string;
  generalFormula: string;
  saturation: string;
  bondType: string;
  geometry: string;
  bondAngle: string;
  description: string;
  graph: MoleculeGraph;
}> = {
  alkana: {
    key: 'alkana',
    category: 'Alkana',
    name: 'Etana',
    iupac: 'Etana',
    formula: 'C2H6',
    generalFormula: 'CnH2n+2',
    saturation: 'Hidrokarbon Jenuh',
    bondType: 'Ikatan Tunggal (C–C)',
    geometry: 'Tetrahedral (sp³)',
    bondAngle: '109,5°',
    description:
      'Alkana adalah hidrokarbon jenuh karena seluruh ikatan antar atom karbonnya berupa ikatan kovalen tunggal. Setiap atom C berikatan dengan 4 atom lain.',
    graph: {
      id: 'etana',
      name: 'Etana',
      atoms: [
        { id: 'C1', x: 140, y: 150 },
        { id: 'C2', x: 260, y: 150 },
      ],
      bonds: [{ id: 'b1', from: 'C1', to: 'C2', order: 1 }],
    },
  },
  alkena: {
    key: 'alkena',
    category: 'Alkena',
    name: 'Etena (Etilena)',
    iupac: 'Etena',
    formula: 'C2H4',
    generalFormula: 'CnH2n',
    saturation: 'Hidrokarbon Tak Jenuh',
    bondType: 'Ikatan Rangkap Dua (C=C)',
    geometry: 'Trigonal Planar (sp²)',
    bondAngle: '120°',
    description:
      'Alkena adalah hidrokarbon tak jenuh yang memiliki minimal satu ikatan rangkap dua (C=C). Karena menggunakan 2 pasang elektron antar C, jumlah H berkurang dibanding alkana.',
    graph: {
      id: 'etena',
      name: 'Etena',
      atoms: [
        { id: 'C1', x: 140, y: 150 },
        { id: 'C2', x: 260, y: 150 },
      ],
      bonds: [{ id: 'b1', from: 'C1', to: 'C2', order: 2 }],
    },
  },
  alkuna: {
    key: 'alkuna',
    category: 'Alkuna',
    name: 'Etuna (Asetilena)',
    iupac: 'Etuna',
    formula: 'C2H2',
    generalFormula: 'CnH2n-2',
    saturation: 'Hidrokarbon Tak Jenuh',
    bondType: 'Ikatan Rangkap Tiga (C≡C)',
    geometry: 'Linear (sp)',
    bondAngle: '180°',
    description:
      'Alkuna adalah hidrokarbon tak jenuh dengan minimal satu ikatan rangkap tiga (C≡C). Molekul etuna berbentuk garis lurus (linear) dengan sudut ikatan 180°.',
    graph: {
      id: 'etuna',
      name: 'Etuna',
      atoms: [
        { id: 'C1', x: 140, y: 150 },
        { id: 'C2', x: 260, y: 150 },
      ],
      bonds: [{ id: 'b1', from: 'C1', to: 'C2', order: 3 }],
    },
  },
};

export const MODULE2_SHAPE_PRESETS: {
  key: 'butana' | 'isobutana' | 'sikloheksana' | 'benzena';
  category: 'Alifatik' | 'Alisiklik' | 'Aromatik';
  subCategory: string;
  name: string;
  iupac: string;
  formula: string;
  ringStatus: string;
  characteristics: string[];
  description: string;
  graph: MoleculeGraph;
}[] = [
  {
    key: 'butana',
    category: 'Alifatik',
    subCategory: 'Rantai Terbuka Lurus',
    name: 'Butana (n-Butana)',
    iupac: 'Butana',
    formula: 'C4H10',
    ringStatus: 'Rantai Terbuka',
    characteristics: [
      'Keempat atom karbon tersusun memanjang tanpa cabang',
      'Semua ikatan C–C adalah ikatan tunggal jenuh',
      'Rumus molekul C4H10 dengan 2 atom C primer dan 2 atom C sekunder',
    ],
    description:
      'Butana merupakan hidrokarbon alifatik berantai terbuka lurus. Kedua ujung rantai tidak saling terhubung membentuk cincin.',
    graph: {
      id: 'butana',
      name: 'Butana',
      atoms: [
        { id: 'C1', x: 85, y: 170 },
        { id: 'C2', x: 165, y: 120 },
        { id: 'C3', x: 245, y: 170 },
        { id: 'C4', x: 325, y: 120 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
      ],
    },
  },
  {
    key: 'isobutana',
    category: 'Alifatik',
    subCategory: 'Rantai Terbuka Bercabang',
    name: 'Isobutana (2-metilpropana)',
    iupac: '2-metilpropana',
    formula: 'C4H10',
    ringStatus: 'Rantai Terbuka Bercabang',
    characteristics: [
      'Memiliki 1 cabang metil (–CH3) pada atom karbon tengah',
      'Berisomer struktur dengan n-butana (sama-sama C4H10)',
      'Memiliki 1 atom C tersier dan 3 atom C primer',
    ],
    description:
      'Isobutana adalah hidrokarbon alifatik bercabang. Walaupun rumus molekulnya sama dengan butana (C4H10), susunan kerangka karbonnya berbeda.',
    graph: {
      id: 'isobutana',
      name: '2-metilpropana',
      atoms: [
        { id: 'C1', x: 110, y: 175 },
        { id: 'C2', x: 205, y: 175 },
        { id: 'C3', x: 300, y: 175 },
        { id: 'C4', x: 205, y: 85 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C2', to: 'C4', order: 1 },
      ],
    },
  },
  {
    key: 'sikloheksana',
    category: 'Alisiklik',
    subCategory: 'Rantai Tertutup Jenuh',
    name: 'Sikloheksana',
    iupac: 'Sikloheksana',
    formula: 'C6H12',
    ringStatus: 'Cincin Tertutup Non-Aromatik',
    characteristics: [
      'Membentuk cincin tertutup beranggota 6 atom karbon',
      'Semua ikatan C–C adalah ikatan tunggal (jenuh), bukan cincin aromatik',
      'Setiap karbon mengikat 2 atom H sehingga seluruh C bersifat sekunder',
      'Dalam ruang 3D berbentuk konformasi kursi (tidak datar/planar)',
    ],
    description:
      'Sikloheksana adalah senyawa alisiklik: rantainya tertutup membentuk cincin, namun sifat ikatannya tetap jenuh (ikatan tunggal) seperti alkana.',
    graph: {
      id: 'sikloheksana',
      name: 'Sikloheksana',
      atoms: createHexagonAtoms(205, 150, 74),
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C5', to: 'C6', order: 1 },
        { id: 'b6', from: 'C6', to: 'C1', order: 1 },
      ],
    },
  },
  {
    key: 'benzena',
    category: 'Aromatik',
    subCategory: 'Sistem Cincin Aromatik',
    name: 'Benzena',
    iupac: 'Benzena',
    formula: 'C6H6',
    ringStatus: 'Cincin Aromatik Terkonjugasi',
    characteristics: [
      'Cincin heksagonal datar (planar) dengan 6 atom karbon sp²',
      'Elektron π terdelokalisasi merata di seluruh cincin (bukan sikloalkana biasa)',
      'Setiap atom karbon hanya mengikat 1 atom hidrogen (C6H6)',
      'Memiliki kestabilan aromatik yang khas',
    ],
    description:
      'Benzena adalah hidrokarbon aromatik. Berbeda tegas dari sikloheksana (C6H12), benzena berbentuk datar dengan elektron terdelokalisasi (orde ikatan 1,5) dan hanya mengikat 1 H per karbon.',
    graph: {
      id: 'benzena',
      name: 'Benzena',
      isAromatic: true,
      atoms: createHexagonAtoms(205, 150, 74),
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 'aromatic' },
        { id: 'b2', from: 'C2', to: 'C3', order: 'aromatic' },
        { id: 'b3', from: 'C3', to: 'C4', order: 'aromatic' },
        { id: 'b4', from: 'C4', to: 'C5', order: 'aromatic' },
        { id: 'b5', from: 'C5', to: 'C6', order: 'aromatic' },
        { id: 'b6', from: 'C6', to: 'C1', order: 'aromatic' },
      ],
    },
  },
];

function createHexagonAtoms(cx: number, cy: number, r: number) {
  return [0, 1, 2, 3, 4, 5].map((i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;
    return {
      id: `C${i + 1}`,
      x: Math.round(cx + r * Math.cos(angle)),
      y: Math.round(cy + r * Math.sin(angle)),
    };
  });
}

export const MODULE1_PRESETS: MoleculePreset[] = [
  {
    key: 'lurus-butana',
    title: 'Rantai Lurus (Butana)',
    formula: 'C4H10',
    subtitle: '2 C primer & 2 C sekunder',
    graph: MODULE2_SHAPE_PRESETS[0].graph,
  },
  {
    key: 'isooktana-mini',
    title: 'Rantai Bercabang Lengkap',
    formula: 'C8H18',
    subtitle: 'Mengandung C 1°, 2°, 3°, dan 4°',
    graph: {
      id: '224-trimetilpentana',
      name: '2,2,4-trimetilpentana',
      atoms: [
        { id: 'C1', x: 70, y: 165 },
        { id: 'C2', x: 155, y: 165 },
        { id: 'C3', x: 240, y: 165 },
        { id: 'C4', x: 325, y: 165 },
        { id: 'C5', x: 410, y: 165 },
        { id: 'C6', x: 155, y: 80 },
        { id: 'C7', x: 155, y: 245 },
        { id: 'C8', x: 325, y: 80 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C2', to: 'C6', order: 1 },
        { id: 'b6', from: 'C2', to: 'C7', order: 1 },
        { id: 'b7', from: 'C4', to: 'C8', order: 1 },
      ],
    },
  },
  {
    key: 'rangkap-propena',
    title: 'Ikatan Rangkap Dua (Propena)',
    formula: 'C3H6',
    subtitle: 'Contoh ikatan C=C',
    graph: {
      id: 'propena',
      name: 'Propena',
      atoms: [
        { id: 'C1', x: 110, y: 160 },
        { id: 'C2', x: 205, y: 160 },
        { id: 'C3', x: 295, y: 115 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 2 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
      ],
    },
  },
  {
    key: 'siklik-siklopentana',
    title: 'Rantai Tertutup (Siklopentana)',
    formula: 'C5H10',
    subtitle: 'Cincin 5 karbon (semua C 2°)',
    graph: {
      id: 'siklopentana',
      name: 'Siklopentana',
      atoms: [0, 1, 2, 3, 4].map((i) => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        return {
          id: `C${i + 1}`,
          x: Math.round(215 + 72 * Math.cos(ang)),
          y: Math.round(155 + 72 * Math.sin(ang)),
        };
      }),
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C5', to: 'C1', order: 1 },
      ],
    },
  },
];

export const MODULE3_PRESETS: MoleculePreset[] = [
  {
    key: '2-metilbutana',
    title: '2-metilbutana',
    formula: 'C5H12',
    subtitle: 'Alkana bercabang sederhana',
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
  },
  {
    key: '3-etil-2-metilpentana',
    title: '3-etil-2-metilpentana',
    formula: 'C8H18',
    subtitle: 'Dua jenis cabang (etil & metil)',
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
  },
  {
    key: '3-metil-1-butena',
    title: '3-metil-1-butena',
    formula: 'C5H10',
    subtitle: 'Alkena dengan prioritas ikatan rangkap',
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
  },
  {
    key: '4-metil-2-pentuna',
    title: '4-metil-2-pentuna',
    formula: 'C6H10',
    subtitle: 'Alkuna dengan cabang metil',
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
  },
];
