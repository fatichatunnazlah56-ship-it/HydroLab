import type {
  IupacResult,
  IupacStep,
  MoleculeGraph,
  SubstituentInfo,
} from '../types/chemistry';
import { getNeighborsMap, validateMolecule } from './valence';

const CHAIN_ROOTS: Record<number, string> = {
  1: 'met',
  2: 'et',
  3: 'prop',
  4: 'but',
  5: 'pent',
  6: 'heks',
  7: 'hept',
  8: 'okt',
  9: 'non',
  10: 'dek',
  11: 'undek',
  12: 'dodek',
};

const MULTIPLIER_PREFIXES: Record<number, string> = {
  1: '',
  2: 'di',
  3: 'tri',
  4: 'tetra',
  5: 'penta',
  6: 'heksa',
  7: 'hepta',
  8: 'okta',
};

interface BranchClassification {
  supported: boolean;
  name: string;
  atomIds: string[];
  reason?: string;
}

function classifySubstituentBranch(
  graph: MoleculeGraph,
  rootNeighborId: string,
  parentAtomId: string
): BranchClassification {
  const neighborsMap = getNeighborsMap(graph);
  const branchAtoms: string[] = [];
  const adjWithinBranch: Record<string, string[]> = {};
  const queue = [rootNeighborId];
  const visited = new Set<string>([parentAtomId, rootNeighborId]);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    branchAtoms.push(curr);
    adjWithinBranch[curr] = [];

    for (const edge of neighborsMap[curr] ?? []) {
      if (edge.neighborId === parentAtomId) continue;
      if (edge.order !== 1) {
        return {
          supported: false,
          name: 'cabang tak jenuh',
          atomIds: branchAtoms,
          reason: 'Cabang yang mengandung ikatan rangkap tidak didukung pada simulator dasar ini.',
        };
      }
      adjWithinBranch[curr].push(edge.neighborId);
      if (!visited.has(edge.neighborId)) {
        visited.add(edge.neighborId);
        queue.push(edge.neighborId);
      }
    }
  }

  const count = branchAtoms.length;
  if (count === 1) {
    return { supported: true, name: 'metil', atomIds: branchAtoms };
  }
  if (count === 2) {
    return { supported: true, name: 'etil', atomIds: branchAtoms };
  }
  if (count === 3) {
    const rootDeg = adjWithinBranch[rootNeighborId]?.length ?? 0;
    if (rootDeg === 1) {
      return { supported: true, name: 'propil', atomIds: branchAtoms };
    }
    if (rootDeg === 2) {
      return { supported: true, name: 'isopropil', atomIds: branchAtoms };
    }
  }
  if (count === 4) {
    // Check linear chain from rootNeighborId: degrees should be root=1, next=2, next=2, end=1 (Wait: inside branch, root=1, mid1=2, mid2=2, tail=1? Let's trace!)
    // In a 4-carbon linear butyl attached to parent:
    // C_root has 1 neighbor inside branch; C2 has 2; C3 has 2; C4 has 1.
    const rootDeg = adjWithinBranch[rootNeighborId]?.length ?? 0;
    const degCounts = branchAtoms.map((id) => adjWithinBranch[id]?.length ?? 0);
    const maxDeg = Math.max(...degCounts);
    if (rootDeg === 1 && maxDeg <= 2) {
      return { supported: true, name: 'butil', atomIds: branchAtoms };
    }
    return {
      supported: false,
      name: 'butil bercabang',
      atomIds: branchAtoms,
      reason:
        'Cabang alkil C4 bercabang (seperti sec-butil, isobutil, tert-butil) berada di luar cakupan gugus alkil dasar SMA (metil, etil, propil, butil).',
    };
  }

  return {
    supported: false,
    name: `alkil C${count}`,
    atomIds: branchAtoms,
    reason: `Cabang alkil dengan ${count} atom C berada di luar cakupan alkil dasar (metil, etil, propil, butil).`,
  };
}

function findAllSimplePaths(graph: MoleculeGraph): string[][] {
  const neighborsMap = getNeighborsMap(graph);
  const paths: string[][] = [];

  if (graph.atoms.length === 1) {
    return [[graph.atoms[0].id]];
  }

  const leaves = graph.atoms
    .filter((a) => (neighborsMap[a.id]?.length ?? 0) === 1)
    .map((a) => a.id);

  function dfs(current: string, target: string, visited: Set<string>, currentPath: string[]) {
    if (current === target) {
      paths.push([...currentPath]);
      return;
    }
    for (const edge of neighborsMap[current] ?? []) {
      if (!visited.has(edge.neighborId)) {
        visited.add(edge.neighborId);
        currentPath.push(edge.neighborId);
        dfs(edge.neighborId, target, visited, currentPath);
        currentPath.pop();
        visited.delete(edge.neighborId);
      }
    }
  }

  for (let i = 0; i < leaves.length; i++) {
    for (let j = i + 1; j < leaves.length; j++) {
      const start = leaves[i];
      const end = leaves[j];
      const visited = new Set<string>([start]);
      dfs(start, end, visited, [start]);
    }
  }

  return paths;
}

function compareNumberArraysLex(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

interface EvaluatedDirection {
  orderedPath: string[];
  numberingMap: Record<string, number>;
  multipleBondLocant?: number;
  substituents: SubstituentInfo[];
  sortedLocants: number[];
  alphaLocantPairs: { name: string; locant: number }[];
  unsupportedReason?: string;
}

function evaluateChainDirection(
  graph: MoleculeGraph,
  orderedPath: string[],
  multipleBond?: { from: string; to: string; order: 2 | 3 }
): EvaluatedDirection {
  const neighborsMap = getNeighborsMap(graph);
  const parentSet = new Set(orderedPath);
  const numberingMap: Record<string, number> = {};
  orderedPath.forEach((id, idx) => {
    numberingMap[id] = idx + 1;
  });

  let multipleBondLocant: number | undefined;
  if (multipleBond) {
    for (let i = 0; i < orderedPath.length - 1; i++) {
      const u = orderedPath[i];
      const v = orderedPath[i + 1];
      if (
        (u === multipleBond.from && v === multipleBond.to) ||
        (u === multipleBond.to && v === multipleBond.from)
      ) {
        multipleBondLocant = i + 1;
        break;
      }
    }
  }

  const substituents: SubstituentInfo[] = [];
  let unsupportedReason: string | undefined;

  for (let i = 0; i < orderedPath.length; i++) {
    const atomId = orderedPath[i];
    const locant = i + 1;
    for (const edge of neighborsMap[atomId] ?? []) {
      if (!parentSet.has(edge.neighborId)) {
        if (edge.order !== 1) {
          unsupportedReason = 'Ikatan rangkap harus berada pada rantai utama.';
          continue;
        }
        const branch = classifySubstituentBranch(graph, edge.neighborId, atomId);
        if (!branch.supported) {
          unsupportedReason = branch.reason;
        }
        substituents.push({
          name: branch.name,
          locant,
          atomIds: branch.atomIds,
          attachedToAtomId: atomId,
        });
      }
    }
  }

  const sortedLocants = substituents.map((s) => s.locant).sort((a, b) => a - b);
  const alphaLocantPairs = [...substituents]
    .sort((a, b) => a.name.localeCompare(b.name) || a.locant - b.locant)
    .map((s) => ({ name: s.name, locant: s.locant }));

  return {
    orderedPath,
    numberingMap,
    multipleBondLocant,
    substituents,
    sortedLocants,
    alphaLocantPairs,
    unsupportedReason,
  };
}

function compareDirections(a: EvaluatedDirection, b: EvaluatedDirection): number {
  // 1. Lowest multiple bond locant
  if (a.multipleBondLocant !== undefined && b.multipleBondLocant !== undefined) {
    if (a.multipleBondLocant !== b.multipleBondLocant) {
      return a.multipleBondLocant - b.multipleBondLocant;
    }
  }

  // 2. First point of difference for substituent locants
  const locCmp = compareNumberArraysLex(a.sortedLocants, b.sortedLocants);
  if (locCmp !== 0) return locCmp;

  // 3. Alphabetical substituent priority gets lower locant
  const len = Math.min(a.alphaLocantPairs.length, b.alphaLocantPairs.length);
  for (let i = 0; i < len; i++) {
    const nameCmp = a.alphaLocantPairs[i].name.localeCompare(b.alphaLocantPairs[i].name);
    if (nameCmp !== 0) return nameCmp;
    if (a.alphaLocantPairs[i].locant !== b.alphaLocantPairs[i].locant) {
      return a.alphaLocantPairs[i].locant - b.alphaLocantPairs[i].locant;
    }
  }
  return 0;
}

export function generateIupacName(graph: MoleculeGraph): IupacResult {
  const validation = validateMolecule(graph);

  if (!validation.isValid) {
    return {
      supported: false,
      reason: validation.errors[0] ?? 'Struktur molekul belum valid.',
      parentChainIds: [],
      numberingMap: {},
      substituents: [],
      steps: [],
    };
  }

  if (validation.isAromatic || validation.hasCycle) {
    return {
      supported: false,
      reason:
        'Struktur siklik atau aromatik menggunakan awalan siklo- atau nama khusus seperti benzena. Simulator IUPAC ini difokuskan pada hidrokarbon alifatik (rantai terbuka).',
      parentChainIds: [],
      numberingMap: {},
      substituents: [],
      steps: [],
    };
  }

  if (graph.atoms.length > 12) {
    return {
      supported: false,
      reason: 'Simulator mendukung penamaan hingga 12 atom karbon.',
      parentChainIds: [],
      numberingMap: {},
      substituents: [],
      steps: [],
    };
  }

  const multipleBonds = graph.bonds.filter((b) => b.order === 2 || b.order === 3);
  if (multipleBonds.length > 1) {
    return {
      supported: false,
      reason:
        'Struktur memiliki lebih dari satu ikatan rangkap (alkadiena/alkadiuna/alkenuna). Simulator ini mendukung alkana, mono-alkena (1 ikatan rangkap dua), dan mono-alkuna (1 ikatan rangkap tiga).',
      parentChainIds: [],
      numberingMap: {},
      substituents: [],
      steps: [],
    };
  }

  const mb =
    multipleBonds.length === 1
      ? {
          from: multipleBonds[0].from,
          to: multipleBonds[0].to,
          order: multipleBonds[0].order as 2 | 3,
        }
      : undefined;

  let candidatePaths = findAllSimplePaths(graph);

  if (mb) {
    candidatePaths = candidatePaths.filter((path) => {
      for (let i = 0; i < path.length - 1; i++) {
        if (
          (path[i] === mb.from && path[i + 1] === mb.to) ||
          (path[i] === mb.to && path[i + 1] === mb.from)
        ) {
          return true;
        }
      }
      return false;
    });
  }

  if (candidatePaths.length === 0) {
    return {
      supported: false,
      reason: 'Tidak ditemukan rantai utama yang valid untuk struktur ini.',
      parentChainIds: [],
      numberingMap: {},
      substituents: [],
      steps: [],
    };
  }

  // Pick longest paths
  const maxLen = Math.max(...candidatePaths.map((p) => p.length));
  if (maxLen > 12 || !CHAIN_ROOTS[maxLen]) {
    return {
      supported: false,
      reason: `Panjang rantai utama (${maxLen} karbon) melebihi batas simulator (maks. 12 karbon).`,
      parentChainIds: [],
      numberingMap: {},
      substituents: [],
      steps: [],
    };
  }

  let bestPaths = candidatePaths.filter((p) => p.length === maxLen);

  // Tie-break: most substituents attached to main chain
  const evaluatedCandidates: EvaluatedDirection[] = [];
  let maxSubstituents = -1;

  for (const path of bestPaths) {
    const fwd = evaluateChainDirection(graph, path, mb);
    const rev = evaluateChainDirection(graph, [...path].reverse(), mb);
    const bestDir = compareDirections(fwd, rev) <= 0 ? fwd : rev;
    if (bestDir.substituents.length > maxSubstituents) {
      maxSubstituents = bestDir.substituents.length;
    }
    evaluatedCandidates.push(bestDir);
  }

  const filteredBySubCount = evaluatedCandidates.filter(
    (c) => c.substituents.length === maxSubstituents
  );

  filteredBySubCount.sort(compareDirections);
  const chosen = filteredBySubCount[0];

  if (chosen.unsupportedReason) {
    return {
      supported: false,
      reason: chosen.unsupportedReason,
      parentChainIds: chosen.orderedPath,
      numberingMap: chosen.numberingMap,
      substituents: chosen.substituents,
      steps: [],
    };
  }

  const family: 'Alkana' | 'Alkena' | 'Alkuna' =
    mb?.order === 3 ? 'Alkuna' : mb?.order === 2 ? 'Alkena' : 'Alkana';
  const suffix = family === 'Alkuna' ? 'una' : family === 'Alkena' ? 'ena' : 'ana';
  const root = CHAIN_ROOTS[maxLen];

  // Group substituents by name
  const grouped: Record<string, number[]> = {};
  for (const sub of chosen.substituents) {
    if (!grouped[sub.name]) grouped[sub.name] = [];
    grouped[sub.name].push(sub.locant);
  }

  const sortedBaseNames = Object.keys(grouped).sort((a, b) => a.localeCompare(b));
  const substituentParts: string[] = [];

  for (const baseName of sortedBaseNames) {
    const locs = grouped[baseName].sort((x, y) => x - y);
    const multiplier = MULTIPLIER_PREFIXES[locs.length] ?? `${locs.length}-`;
    substituentParts.push(`${locs.join(',')}-${multiplier}${baseName}`);
  }

  const substituentPrefix = substituentParts.join('-');
  const needsBondLocant = family !== 'Alkana' && maxLen >= 4 && chosen.multipleBondLocant !== undefined;

  let parentPart = `${root}${suffix}`;
  let modernParentPart = `${root}${suffix}`;
  if (needsBondLocant) {
    parentPart = `${chosen.multipleBondLocant}-${root}${suffix}`;
    modernParentPart = `${root}-${chosen.multipleBondLocant}-${suffix}`;
  }

  let iupacName = parentPart;
  let modernIupacName = modernParentPart;
  if (substituentPrefix) {
    if (needsBondLocant) {
      iupacName = `${substituentPrefix}-${parentPart}`;
      modernIupacName = `${substituentPrefix}${modernParentPart}`;
    } else {
      iupacName = `${substituentPrefix}${parentPart}`;
      modernIupacName = `${substituentPrefix}${modernParentPart}`;
    }
  }

  // Build pedagogical step-by-step breakdown in Bahasa Indonesia
  const steps: IupacStep[] = [];
  steps.push({
    title: '1. Menentukan Golongan & Rantai Utama Terpanjang',
    description:
      mb !== undefined
        ? `Molekul termasuk golongan ${family} (memiliki ${mb.order === 2 ? 'ikatan rangkap dua C=C' : 'ikatan rangkap tiga C≡C'}). Rantai karbon terpanjang yang wajib memuat ikatan rangkap terdiri dari ${maxLen} atom C sehingga induknya adalah "${root}${suffix}".`
        : `Semua ikatan karbon adalah ikatan tunggal sehingga termasuk golongan Alkana. Rantai karbon terpanjang terdiri dari ${maxLen} atom C sehingga induknya adalah "${root}${suffix}".`,
    highlight: `Rantai induk: ${maxLen} C (${root}${suffix})`,
  });

  steps.push({
    title: '2. Menentukan Arah Penomoran Rantai Utama',
    description:
      mb !== undefined
        ? `Penomoran dimulai dari ujung yang memberikan nomor terkecil pada ikatan rangkap (${chosen.multipleBondLocant}). ${chosen.substituents.length > 0 ? 'Jika posisi ikatan rangkap sama dari kedua ujung, penomoran dipilih agar nomor cabang sekecil mungkin.' : ''}`
        : chosen.substituents.length > 0
          ? `Penomoran dimulai dari ujung terdekat dengan cabang agar menghasilkan himpunan nomor cabang terkecil (${chosen.sortedLocants.join(', ')}).`
          : `Karena tidak terdapat cabang maupun ikatan rangkap, penomoran dapat dimulai dari ujung mana saja (1 sampai ${maxLen}).`,
    highlight:
      mb !== undefined
        ? `Posisi ikatan rangkap: C-${chosen.multipleBondLocant}`
        : chosen.substituents.length > 0
          ? `Nomor cabang: ${chosen.sortedLocants.join(', ')}`
          : 'Tidak ada cabang',
  });

  steps.push({
    title: '3. Mengidentifikasi Gugus Alkil (Cabang)',
    description:
      chosen.substituents.length > 0
        ? `Ditemukan ${chosen.substituents.length} cabang pada rantai utama: ${chosen.substituents
            .map((s) => `${s.name} di C-${s.locant}`)
            .join(', ')}.${sortedBaseNames.some((n) => grouped[n].length > 1) ? ' Cabang sejenis digabungkan dengan awalan di-/tri-/tetra-.' : ''}`
        : 'Tidak ada gugus alkil yang terikat sebagai cabang pada rantai utama.',
    highlight: substituentPrefix ? `Cabang: ${substituentPrefix}` : 'Tanpa cabang',
  });

  steps.push({
    title: '4. Menyusun Nama IUPAC Sesuai Urutan Alfabet',
    description:
      sortedBaseNames.length > 1
        ? `Cabang diurutkan berdasarkan abjad nama dasar gugus alkil (${sortedBaseNames.join(' → ')}), mengabaikan awalan jumlah (di-, tri-), lalu digabung dengan nama rantai induk.`
        : `Gabungkan posisi dan nama cabang (jika ada) di depan posisi ikatan rangkap dan nama rantai induk untuk membentuk nama sistematis IUPAC.`,
    highlight: iupacName,
  });

  return {
    supported: true,
    iupacName,
    modernIupacName,
    family,
    parentChainIds: chosen.orderedPath,
    numberingMap: chosen.numberingMap,
    multipleBondLocant: chosen.multipleBondLocant,
    multipleBondType: mb?.order,
    substituents: chosen.substituents,
    steps,
  };
}

export interface LiveMoleculeNameInfo {
  name: string;
  formula: string;
  family: string;
  isExactIupac: boolean;
  note?: string;
}

/**
 * Returns a human-friendly, chemically accurate live name whenever a student
 * builds a molecule (covering acyclic IUPAC hydrocarbons, simple cycloalkanes/cycloalkenes, and benzene).
 */
export function getLiveMoleculeName(graph: MoleculeGraph): LiveMoleculeNameInfo {
  const validation = validateMolecule(graph);

  if (!validation.isValid) {
    return {
      name: 'Struktur belum valid',
      formula: validation.formula,
      family: validation.family,
      isExactIupac: false,
      note: validation.errors[0],
    };
  }

  if (validation.isAromatic && graph.atoms.length === 6 && validation.hasCycle) {
    return {
      name: 'Benzena',
      formula: validation.formula,
      family: 'Aromatik',
      isExactIupac: true,
    };
  }

  if (validation.hasCycle && !validation.isAromatic) {
    const n = graph.atoms.length;
    const root = CHAIN_ROOTS[n];
    const neighbors = getNeighborsMap(graph);
    const isSimpleSingleRing =
      n >= 3 &&
      n <= 10 &&
      graph.bonds.length === n &&
      graph.atoms.every((a) => (neighbors[a.id]?.length ?? 0) === 2);

    const multipleBonds = graph.bonds.filter((b) => b.order === 2 || b.order === 3);

    if (isSimpleSingleRing && root && multipleBonds.length === 0) {
      return {
        name: `Siklo${root}ana`,
        formula: validation.formula,
        family: 'Alisiklik',
        isExactIupac: true,
      };
    }

    if (
      isSimpleSingleRing &&
      root &&
      multipleBonds.length === 1 &&
      multipleBonds[0].order === 2
    ) {
      return {
        name: `Siklo${root}ena`,
        formula: validation.formula,
        family: 'Alisiklik (Tak Jenuh)',
        isExactIupac: true,
      };
    }

    return {
      name: `Hidrokarbon Siklik (${validation.formula})`,
      formula: validation.formula,
      family: validation.family,
      isExactIupac: false,
      note: 'Struktur cincin kompleks/bercabang terdeteksi. Tata nama siklik bercabang berada di luar cakupan dasar.',
    };
  }

  const iupac = generateIupacName(graph);
  if (iupac.supported && iupac.iupacName) {
    const capName = iupac.iupacName.charAt(0).toUpperCase() + iupac.iupacName.slice(1);
    return {
      name: capName,
      formula: validation.formula,
      family: iupac.family ?? validation.family,
      isExactIupac: true,
    };
  }

  return {
    name: `Hidrokarbon ${validation.family} (${validation.formula})`,
    formula: validation.formula,
    family: validation.family,
    isExactIupac: false,
    note: iupac.reason,
  };
}

