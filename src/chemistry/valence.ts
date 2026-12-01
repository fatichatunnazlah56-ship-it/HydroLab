import type {
  AtomValidationInfo,
  BondOrder,
  CarbonDegree,
  ChainShape,
  HydrocarbonFamily,
  MoleculeGraph,
  MoleculeValidation,
} from '../types/chemistry';

export const DEGREE_PASTEL_COLORS: Record<
  CarbonDegree,
  { fill: string; border: string; label: string; text: string }
> = {
  metana: { fill: '#E9DDF8', border: '#B9A3DD', label: '0°', text: '#343348' },
  primer: { fill: '#D9F0E4', border: '#7BB696', label: '1°', text: '#244A37' },
  sekunder: { fill: '#DCEBFA', border: '#7FB2E6', label: '2°', text: '#234469' },
  tersier: { fill: '#FFF2C9', border: '#E4BD5A', label: '3°', text: '#5C4612' },
  kuartener: { fill: '#FFE2D2', border: '#E69A73', label: '4°', text: '#632E18' },
};

export function getBondOrderNumeric(order: BondOrder): number {
  return order === 'aromatic' ? 1.5 : order;
}

export function getCarbonDegreeLabel(degree: CarbonDegree): string {
  switch (degree) {
    case 'metana':
      return 'C Tunggal (0°)';
    case 'primer':
      return 'C Primer (1°)';
    case 'sekunder':
      return 'C Sekunder (2°)';
    case 'tersier':
      return 'C Tersier (3°)';
    case 'kuartener':
      return 'C Kuartener (4°)';
  }
}

export function getDegreeDescription(degree: CarbonDegree, neighborCount: number, hCount: number): string {
  switch (degree) {
    case 'metana':
      return `Atom karbon ini belum berikatan dengan atom karbon lain (0 atom C tetangga) dan mengikat ${hCount} atom hidrogen.`;
    case 'primer':
      return `Atom karbon ini mengikat langsung 1 atom karbon lainnya dan memiliki ${hCount} atom hidrogen (C primer).`;
    case 'sekunder':
      return `Atom karbon ini mengikat langsung 2 atom karbon lainnya dan memiliki ${hCount} atom hidrogen (C sekunder).`;
    case 'tersier':
      return `Atom karbon ini mengikat langsung 3 atom karbon lainnya dan memiliki ${hCount} atom hidrogen (C tersier).`;
    case 'kuartener':
      return `Atom karbon ini mengikat langsung ${neighborCount} atom karbon lainnya tanpa atom hidrogen tersisa (C kuartener).`;
  }
}

export function classifyCarbonDegree(neighborCount: number): CarbonDegree {
  if (neighborCount <= 0) return 'metana';
  if (neighborCount === 1) return 'primer';
  if (neighborCount === 2) return 'sekunder';
  if (neighborCount === 3) return 'tersier';
  return 'kuartener';
}

export function getNeighborsMap(graph: MoleculeGraph): Record<string, { neighborId: string; bondId: string; order: BondOrder }[]> {
  const map: Record<string, { neighborId: string; bondId: string; order: BondOrder }[]> = {};
  for (const atom of graph.atoms) {
    map[atom.id] = [];
  }
  for (const bond of graph.bonds) {
    if (map[bond.from] && map[bond.to]) {
      map[bond.from].push({ neighborId: bond.to, bondId: bond.id, order: bond.order });
      map[bond.to].push({ neighborId: bond.from, bondId: bond.id, order: bond.order });
    }
  }
  return map;
}

export function getCarbonBondOrderSum(graph: MoleculeGraph, atomId: string): number {
  let sum = 0;
  for (const bond of graph.bonds) {
    if (bond.from === atomId || bond.to === atomId) {
      sum += getBondOrderNumeric(bond.order);
    }
  }
  return sum;
}

export function getRemainingValence(graph: MoleculeGraph, atomId: string): number {
  return Math.max(0, 4 - getCarbonBondOrderSum(graph, atomId));
}

export function checkIsConnected(graph: MoleculeGraph): boolean {
  if (graph.atoms.length <= 1) return true;
  const neighbors = getNeighborsMap(graph);
  const visited = new Set<string>();
  const queue: string[] = [graph.atoms[0].id];
  visited.add(graph.atoms[0].id);

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const edge of neighbors[current] ?? []) {
      if (!visited.has(edge.neighborId)) {
        visited.add(edge.neighborId);
        queue.push(edge.neighborId);
      }
    }
  }
  return visited.size === graph.atoms.length;
}

export function checkHasCycle(graph: MoleculeGraph): boolean {
  if (graph.atoms.length < 3) return false;
  const neighbors = getNeighborsMap(graph);
  const visited = new Set<string>();

  function dfs(node: string, parent: string | null): boolean {
    visited.add(node);
    for (const edge of neighbors[node] ?? []) {
      if (!visited.has(edge.neighborId)) {
        if (dfs(edge.neighborId, node)) return true;
      } else if (edge.neighborId !== parent) {
        return true;
      }
    }
    return false;
  }

  for (const atom of graph.atoms) {
    if (!visited.has(atom.id)) {
      if (dfs(atom.id, null)) return true;
    }
  }
  return false;
}

export function formatFormula(carbonCount: number, hydrogenCount: number): string {
  if (carbonCount === 0) return '-';
  const cPart = carbonCount === 1 ? 'C' : `C${carbonCount}`;
  if (hydrogenCount === 0) return cPart;
  const hPart = hydrogenCount === 1 ? 'H' : `H${hydrogenCount}`;
  return `${cPart}${hPart}`;
}

export function validateMolecule(graph: MoleculeGraph): MoleculeValidation {
  const errors: string[] = [];
  const atomsInfo: Record<string, AtomValidationInfo> = {};
  const degreeCounts: Record<CarbonDegree, number> = {
    metana: 0,
    primer: 0,
    sekunder: 0,
    tersier: 0,
    kuartener: 0,
  };

  if (graph.atoms.length === 0) {
    return {
      isValid: false,
      isConnected: true,
      errors: ['Belum ada atom karbon pada kanvas.'],
      carbonCount: 0,
      hydrogenCount: 0,
      formula: '-',
      hasDoubleBond: false,
      hasTripleBond: false,
      hasCycle: false,
      isAromatic: false,
      family: 'Alkana',
      chainShape: 'Atom Tunggal',
      atomsInfo,
      degreeCounts,
    };
  }

  const neighborsMap = getNeighborsMap(graph);
  const seenPairs = new Set<string>();

  for (const bond of graph.bonds) {
    if (bond.from === bond.to) {
      errors.push('Atom karbon tidak dapat berikatan dengan dirinya sendiri.');
    }
    const pairKey = bond.from < bond.to ? `${bond.from}-${bond.to}` : `${bond.to}-${bond.from}`;
    if (seenPairs.has(pairKey)) {
      errors.push('Terdapat ikatan ganda duplikat antar dua atom yang sama.');
    }
    seenPairs.add(pairKey);
  }

  let hydrogenCount = 0;
  let allAtomsValid = true;

  for (const atom of graph.atoms) {
    const edges = neighborsMap[atom.id] ?? [];
    const bondOrderSum = edges.reduce((acc, e) => acc + getBondOrderNumeric(e.order), 0);
    const uniqueNeighbors = Array.from(new Set(edges.map((e) => e.neighborId)));
    const remaining = 4 - bondOrderSum;
    const isAtomValid = remaining >= -1e-9 && Math.abs(remaining - Math.round(remaining)) < 1e-6;
    const implicitHydrogens = isAtomValid ? Math.max(0, Math.round(remaining)) : 0;

    if (!isAtomValid) {
      allAtomsValid = false;
      errors.push(`Atom ${atom.id} melebihi valensi maksimum karbon (4 ikatan).`);
    }

    const degree = classifyCarbonDegree(uniqueNeighbors.length);
    degreeCounts[degree] += 1;
    hydrogenCount += implicitHydrogens;

    atomsInfo[atom.id] = {
      atomId: atom.id,
      bondOrderSum,
      remainingValence: Math.max(0, remaining),
      implicitHydrogens,
      carbonNeighbors: uniqueNeighbors,
      degree,
      isValid: isAtomValid,
    };
  }

  const isConnected = checkIsConnected(graph);
  if (!isConnected) {
    errors.push('Struktur molekul terpisah. Hubungkan semua atom karbon menjadi satu molekul.');
  }

  const hasDoubleBond = graph.bonds.some((b) => b.order === 2);
  const hasTripleBond = graph.bonds.some((b) => b.order === 3);
  const isAromatic = Boolean(graph.isAromatic) || graph.bonds.some((b) => b.order === 'aromatic');
  const hasCycle = checkHasCycle(graph);

  let family: HydrocarbonFamily = 'Alkana';
  if (isAromatic) {
    family = 'Aromatik';
  } else if (hasDoubleBond && hasTripleBond) {
    family = 'Campuran';
  } else if (hasTripleBond) {
    family = 'Alkuna';
  } else if (hasDoubleBond) {
    family = 'Alkena';
  }

  let chainShape: ChainShape = 'Alifatik (Lurus)';
  if (graph.atoms.length === 1) {
    chainShape = 'Atom Tunggal';
  } else if (isAromatic) {
    chainShape = 'Aromatik';
  } else if (hasCycle) {
    chainShape = 'Alisiklik';
  } else {
    const hasBranch = Object.values(atomsInfo).some((info) => info.carbonNeighbors.length >= 3);
    chainShape = hasBranch ? 'Alifatik (Bercabang)' : 'Alifatik (Lurus)';
  }

  const carbonCount = graph.atoms.length;
  const formula = formatFormula(carbonCount, hydrogenCount);

  return {
    isValid: allAtomsValid && isConnected && errors.length === 0,
    isConnected,
    errors,
    carbonCount,
    hydrogenCount,
    formula,
    hasDoubleBond,
    hasTripleBond,
    hasCycle,
    isAromatic,
    family,
    chainShape,
    atomsInfo,
    degreeCounts,
  };
}

export function canAddCarbonTo(
  graph: MoleculeGraph,
  parentAtomId: string,
  bondOrder: 1 | 2 | 3
): { ok: boolean; reason?: string } {
  const remaining = getRemainingValence(graph, parentAtomId);
  if (remaining < bondOrder) {
    return {
      ok: false,
      reason: `Valensi atom ${parentAtomId} tersisa ${remaining}, tidak cukup untuk ikatan rangkap ${bondOrder}. (Maksimum valensi C = 4)`,
    };
  }
  return { ok: true };
}

export function canConnectExistingAtoms(
  graph: MoleculeGraph,
  fromId: string,
  toId: string,
  bondOrder: 1 | 2 | 3
): { ok: boolean; reason?: string } {
  if (fromId === toId) {
    return { ok: false, reason: 'Tidak dapat menghubungkan atom ke dirinya sendiri.' };
  }
  const existing = graph.bonds.find(
    (b) => (b.from === fromId && b.to === toId) || (b.from === toId && b.to === fromId)
  );
  if (existing) {
    return { ok: false, reason: 'Kedua atom ini sudah berikatan. Ubah orde ikatannya secara langsung.' };
  }
  const remFrom = getRemainingValence(graph, fromId);
  const remTo = getRemainingValence(graph, toId);
  if (remFrom < bondOrder) {
    return {
      ok: false,
      reason: `Valensi atom ${fromId} tersisa ${remFrom}, tidak cukup untuk ikatan orde ${bondOrder}.`,
    };
  }
  if (remTo < bondOrder) {
    return {
      ok: false,
      reason: `Valensi atom ${toId} tersisa ${remTo}, tidak cukup untuk ikatan orde ${bondOrder}.`,
    };
  }
  return { ok: true };
}

export function canChangeBondOrder(
  graph: MoleculeGraph,
  bondId: string,
  newOrder: 1 | 2 | 3
): { ok: boolean; reason?: string } {
  const bond = graph.bonds.find((b) => b.id === bondId);
  if (!bond) return { ok: false, reason: 'Ikatan tidak ditemukan.' };
  if (bond.order === 'aromatic') {
    return { ok: false, reason: 'Ikatan aromatik terdelokalisasi tidak dapat diubah.' };
  }
  const delta = newOrder - bond.order;
  if (delta <= 0) return { ok: true };
  const remFrom = getRemainingValence(graph, bond.from);
  const remTo = getRemainingValence(graph, bond.to);
  if (remFrom < delta || remTo < delta) {
    return {
      ok: false,
      reason: `Valensi atom karbon melebihi batas maksimum 4 jika orde ikatan dinaikkan menjadi ${newOrder}.`,
    };
  }
  return { ok: true };
}
