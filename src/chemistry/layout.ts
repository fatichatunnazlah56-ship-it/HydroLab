import type { BondOrder, CarbonAtom, MoleculeGraph } from '../types/chemistry';
import { getNeighborsMap, validateMolecule } from './valence';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Atom3D {
  id: string;
  element: 'C' | 'H';
  position: Vec3;
  parentCarbonId?: string;
}

export interface Bond3D {
  id: string;
  from: string;
  to: string;
  order: BondOrder;
  isCH?: boolean;
}

export interface Molecule3DData {
  atoms: Atom3D[];
  bonds: Bond3D[];
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-8) return { x: 1, y: 0, z: 0 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function scale(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function orthogonalBasis(dir: Vec3): { u: Vec3; v: Vec3 } {
  const d = normalize(dir);
  const ref: Vec3 = Math.abs(d.z) < 0.85 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 1, z: 0 };
  const u = normalize(cross(d, ref));
  const v = normalize(cross(d, u));
  return { u, v };
}

function rotateAroundAxis(vec: Vec3, axis: Vec3, angleRad: number): Vec3 {
  const k = normalize(axis);
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const kCrossV = cross(k, vec);
  const kDotV = dot(k, vec);
  return {
    x: vec.x * cos + kCrossV.x * sin + k.x * kDotV * (1 - cos),
    y: vec.y * cos + kCrossV.y * sin + k.y * kDotV * (1 - cos),
    z: vec.z * cos + kCrossV.z * sin + k.z * kDotV * (1 - cos),
  };
}

/**
 * Generates tetrahedral / trigonal / linear completion directions around a carbon
 * given already-occupied unit direction vectors `existingDirs` from this carbon.
 */
function completeDirections(existingDirs: Vec3[], totalNeeded: number, hybridization: 'sp3' | 'sp2' | 'sp'): Vec3[] {
  const dirs = existingDirs.map(normalize);

  if (hybridization === 'sp') {
    if (dirs.length === 0) {
      return [
        { x: 1, y: 0, z: 0 },
        { x: -1, y: 0, z: 0 },
      ].slice(0, totalNeeded);
    }
    if (dirs.length === 1 && totalNeeded >= 2) {
      return [dirs[0], scale(dirs[0], -1)];
    }
    return dirs;
  }

  if (hybridization === 'sp2') {
    // 3 trigonal planar directions (120 deg apart)
    if (dirs.length === 0) {
      return [0, 1, 2].slice(0, totalNeeded).map((i) => ({
        x: Math.cos((i * 2 * Math.PI) / 3),
        y: Math.sin((i * 2 * Math.PI) / 3),
        z: 0,
      }));
    }
    if (dirs.length === 1) {
      const d0 = dirs[0];
      // Prefer lying in XY plane if d0 is mostly in XY
      const normal: Vec3 = Math.abs(d0.z) < 0.5 ? { x: 0, y: 0, z: 1 } : orthogonalBasis(d0).u;
      const d1 = normalize(rotateAroundAxis(d0, normal, (2 * Math.PI) / 3));
      const d2 = normalize(rotateAroundAxis(d0, normal, -(2 * Math.PI) / 3));
      return [d0, d1, d2].slice(0, totalNeeded);
    }
    if (dirs.length === 2 && totalNeeded >= 3) {
      const sum = add(dirs[0], dirs[1]);
      if (Math.hypot(sum.x, sum.y, sum.z) > 1e-4) {
        return [dirs[0], dirs[1], normalize(scale(sum, -1))];
      }
      const { u } = orthogonalBasis(dirs[0]);
      return [dirs[0], dirs[1], u];
    }
    return dirs;
  }

  // sp3 tetrahedral (109.47 deg)
  const tetCos = -1 / 3; // cos(109.47 deg)
  const tetSin = Math.sqrt(1 - tetCos * tetCos);

  if (dirs.length === 0) {
    return [
      normalize({ x: 1, y: 1, z: 1 }),
      normalize({ x: 1, y: -1, z: -1 }),
      normalize({ x: -1, y: 1, z: -1 }),
      normalize({ x: -1, y: -1, z: 1 }),
    ].slice(0, totalNeeded);
  }

  if (dirs.length === 1) {
    const d0 = dirs[0];
    const { u, v } = orthogonalBasis(d0);
    const out: Vec3[] = [d0];
    for (let k = 0; k < 3; k++) {
      const phi = (k * 2 * Math.PI) / 3;
      const dir = add(
        scale(d0, tetCos),
        add(scale(u, tetSin * Math.cos(phi)), scale(v, tetSin * Math.sin(phi)))
      );
      out.push(normalize(dir));
    }
    return out.slice(0, totalNeeded);
  }

  if (dirs.length === 2) {
    const bisector = normalize(add(dirs[0], dirs[1]));
    const planeNormal = normalize(cross(dirs[0], dirs[1]));
    const safeNormal =
      Math.hypot(planeNormal.x, planeNormal.y, planeNormal.z) > 1e-4
        ? planeNormal
        : orthogonalBasis(dirs[0]).u;
    const halfAngle = (109.47 * Math.PI) / 360;
    const opp = scale(bisector, -1);
    const d2 = normalize(add(scale(opp, Math.cos(halfAngle)), scale(safeNormal, Math.sin(halfAngle))));
    const d3 = normalize(add(scale(opp, Math.cos(halfAngle)), scale(safeNormal, -Math.sin(halfAngle))));
    return [dirs[0], dirs[1], d2, d3].slice(0, totalNeeded);
  }

  if (dirs.length === 3) {
    const sum = add(add(dirs[0], dirs[1]), dirs[2]);
    const d3 =
      Math.hypot(sum.x, sum.y, sum.z) > 1e-4
        ? normalize(scale(sum, -1))
        : normalize(cross(sub(dirs[1], dirs[0]), sub(dirs[2], dirs[0])));
    return [dirs[0], dirs[1], dirs[2], d3].slice(0, totalNeeded);
  }

  return dirs;
}

function getCarbonHybridization(graph: MoleculeGraph, atomId: string): 'sp3' | 'sp2' | 'sp' {
  const attached = graph.bonds.filter((b) => b.from === atomId || b.to === atomId);
  const hasTriple = attached.some((b) => b.order === 3);
  const doubleCount = attached.filter((b) => b.order === 2).length;
  const hasAromatic = attached.some((b) => b.order === 'aromatic');
  if (hasTriple || doubleCount >= 2) return 'sp';
  if (doubleCount === 1 || hasAromatic) return 'sp2';
  return 'sp3';
}

export function buildMolecule3D(graph: MoleculeGraph): Molecule3DData {
  const validation = validateMolecule(graph);
  const neighborsMap = getNeighborsMap(graph);

  const CC_SINGLE_LEN = 1.65;
  const CC_DOUBLE_LEN = 1.45;
  const CC_TRIPLE_LEN = 1.3;
  const CC_AROMATIC_LEN = 1.5;
  const CH_LEN = 1.12;

  const carbonPos: Record<string, Vec3> = {};

  if (graph.atoms.length === 0) {
    return { atoms: [], bonds: [] };
  }

  // Special case: Benzene (6-ring aromatic) -> exact planar regular hexagon
  if (validation.isAromatic && graph.atoms.length === 6 && validation.hasCycle) {
    const orderedIds = orderRingAtoms(graph);
    const radius = CC_AROMATIC_LEN;
    orderedIds.forEach((id, idx) => {
      const angle = (idx * Math.PI) / 3;
      carbonPos[id] = {
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        z: 0,
      };
    });
  } else if (
    !validation.isAromatic &&
    validation.hasCycle &&
    graph.atoms.length === 6 &&
    graph.bonds.length === 6 &&
    graph.bonds.every((b) => b.order === 1)
  ) {
    // Cyclohexane -> realistic 3D chair conformation
    const orderedIds = orderRingAtoms(graph);
    const radius = 1.55;
    const zOffset = 0.34;
    orderedIds.forEach((id, idx) => {
      const angle = (idx * Math.PI) / 3;
      carbonPos[id] = {
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        z: idx % 2 === 0 ? zOffset : -zOffset,
      };
    });
  } else if (!validation.hasCycle) {
    // Acyclic tree: build 3D coordinates cleanly via BFS with chemically accurate angles
    const rootId = graph.atoms[0].id;
    carbonPos[rootId] = { x: 0, y: 0, z: 0 };
    const placed = new Set<string>([rootId]);
    const queue: string[] = [rootId];

    // Keep track of outgoing directions per placed atom
    const usedDirs: Record<string, Vec3[]> = { [rootId]: [] };

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const hyb = getCarbonHybridization(graph, curr);
      const edges = neighborsMap[curr] ?? [];
      const unplacedEdges = edges.filter((e) => !placed.has(e.neighborId));

      if (unplacedEdges.length === 0) continue;

      const existing = usedDirs[curr] ?? [];
      const totalSlots = hyb === 'sp' ? 2 : hyb === 'sp2' ? 3 : 4;

      // For an initial sp3 root with 1 or 2 bonds, orient nicely in XY plane so chain lies horizontally
      let candidateDirs: Vec3[];
      if (existing.length === 0 && curr === rootId && hyb === 'sp3') {
        const ang = (109.47 * Math.PI) / 180;
        const half = ang / 2;
        candidateDirs = [
          normalize({ x: Math.sin(half), y: Math.cos(half), z: 0 }),
          normalize({ x: -Math.sin(half), y: Math.cos(half), z: 0 }),
          normalize({ x: 0, y: -Math.cos(half), z: Math.sin(half) }),
          normalize({ x: 0, y: -Math.cos(half), z: -Math.sin(half) }),
        ];
      } else if (existing.length === 1 && hyb === 'sp3') {
        // Staggered trans zig-zag in XY plane!
        const incoming = existing[0];
        const planarDir = normalize({ x: -incoming.x, y: incoming.y === 0 ? 0.5 : -incoming.y, z: 0 });
        // Build cone around incoming
        const { u, v } = orthogonalBasis(incoming);
        const tetCos = -1 / 3;
        const tetSin = Math.sqrt(1 - tetCos * tetCos);
        // Find phi that aligns closest to +X / XY plane
        let bestPhi = 0;
        let bestDot = -Infinity;
        for (let deg = 0; deg < 360; deg += 15) {
          const phi = (deg * Math.PI) / 180;
          const d = add(scale(incoming, tetCos), add(scale(u, tetSin * Math.cos(phi)), scale(v, tetSin * Math.sin(phi))));
          const score = d.x * 1.2 - Math.abs(d.z) * 1.5 + dot(d, planarDir) * 0.2;
          if (score > bestDot) {
            bestDot = score;
            bestPhi = phi;
          }
        }
        candidateDirs = [incoming];
        for (let k = 0; k < 3; k++) {
          const phi = bestPhi + (k * 2 * Math.PI) / 3;
          candidateDirs.push(
            normalize(
              add(scale(incoming, tetCos), add(scale(u, tetSin * Math.cos(phi)), scale(v, tetSin * Math.sin(phi))))
            )
          );
        }
      } else {
        candidateDirs = completeDirections(existing, totalSlots, hyb);
      }

      const availableDirs = candidateDirs.slice(existing.length);

      unplacedEdges.forEach((edge, idx) => {
        const dir = availableDirs[idx] ?? normalize({ x: 1, y: idx * 0.6, z: 0.3 });
        const bondLen =
          edge.order === 3
            ? CC_TRIPLE_LEN
            : edge.order === 2
              ? CC_DOUBLE_LEN
              : edge.order === 'aromatic'
                ? CC_AROMATIC_LEN
                : CC_SINGLE_LEN;
        carbonPos[edge.neighborId] = add(carbonPos[curr], scale(dir, bondLen));
        placed.add(edge.neighborId);
        usedDirs[curr] = [...(usedDirs[curr] ?? []), dir];
        usedDirs[edge.neighborId] = [scale(dir, -1)];
        queue.push(edge.neighborId);
      });
    }
  } else {
    // General cyclic fallback: scale 2D coordinates into 3D with gentle depth
    const scaleFactor = 0.025;
    for (const atom of graph.atoms) {
      carbonPos[atom.id] = {
        x: atom.x * scaleFactor,
        y: -atom.y * scaleFactor,
        z: 0,
      };
    }
  }

  // Center carbon skeleton around origin
  const cIds = Object.keys(carbonPos);
  const centroid: Vec3 = cIds.reduce(
    (acc, id) => ({
      x: acc.x + carbonPos[id].x / cIds.length,
      y: acc.y + carbonPos[id].y / cIds.length,
      z: acc.z + carbonPos[id].z / cIds.length,
    }),
    { x: 0, y: 0, z: 0 }
  );
  for (const id of cIds) {
    carbonPos[id] = sub(carbonPos[id], centroid);
  }

  const atoms3D: Atom3D[] = graph.atoms.map((a) => ({
    id: a.id,
    element: 'C',
    position: carbonPos[a.id],
  }));

  const bonds3D: Bond3D[] = graph.bonds.map((b) => ({
    id: b.id,
    from: b.from,
    to: b.to,
    order: b.order,
    isCH: false,
  }));

  // Add explicit Hydrogen atoms around each Carbon according to hybridization & remaining valence
  let hCounter = 1;
  for (const atom of graph.atoms) {
    const info = validation.atomsInfo[atom.id];
    if (!info || info.implicitHydrogens <= 0) continue;

    const hyb = getCarbonHybridization(graph, atom.id);
    const totalSlots = hyb === 'sp' ? 2 : hyb === 'sp2' ? 3 : 4;
    const cEdges = neighborsMap[atom.id] ?? [];
    const existingDirs = cEdges.map((e) => normalize(sub(carbonPos[e.neighborId], carbonPos[atom.id])));

    // For sp2 atoms (like ethene), keep all hydrogens coplanar with neighbor's hydrogens!
    let allDirs = completeDirections(existingDirs, totalSlots, hyb);
    if (hyb === 'sp2' && existingDirs.length === 1 && cEdges.length === 1) {
      // Align with XY plane for planar ethene
      const d0 = existingDirs[0];
      const normal: Vec3 = { x: 0, y: 0, z: 1 };
      allDirs = [
        d0,
        normalize(rotateAroundAxis(d0, normal, (2 * Math.PI) / 3)),
        normalize(rotateAroundAxis(d0, normal, -(2 * Math.PI) / 3)),
      ];
    }

    const hDirs = allDirs.slice(existingDirs.length, existingDirs.length + info.implicitHydrogens);
    for (const hDir of hDirs) {
      const hId = `H_${atom.id}_${hCounter++}`;
      atoms3D.push({
        id: hId,
        element: 'H',
        position: add(carbonPos[atom.id], scale(hDir, CH_LEN)),
        parentCarbonId: atom.id,
      });
      bonds3D.push({
        id: `bond_${atom.id}_${hId}`,
        from: atom.id,
        to: hId,
        order: 1,
        isCH: true,
      });
    }
  }

  return { atoms: atoms3D, bonds: bonds3D };
}

function orderRingAtoms(graph: MoleculeGraph): string[] {
  const neighbors = getNeighborsMap(graph);
  const start = graph.atoms[0].id;
  const ordered = [start];
  const visited = new Set<string>([start]);
  let curr = start;
  while (ordered.length < graph.atoms.length) {
    const next = (neighbors[curr] ?? []).find((e) => !visited.has(e.neighborId));
    if (!next) break;
    visited.add(next.neighborId);
    ordered.push(next.neighborId);
    curr = next.neighborId;
  }
  return ordered;
}

/**
 * Finds a clean non-overlapping 2D position when adding a new Carbon atom connected to `parent`.
 */
export function findNext2DPosition(atoms: CarbonAtom[], parent: CarbonAtom, bonds: { from: string; to: string }[]): { x: number; y: number } {
  const step = 92;
  const connectedIds = bonds
    .filter((b) => b.from === parent.id || b.to === parent.id)
    .map((b) => (b.from === parent.id ? b.to : b.from));

  // Preferred angles (right, up-right, down-right, down, up, left)
  const candidateAnglesDeg = [0, 30, -30, 90, -90, 60, -60, 150, -150, 180];

  // If parent has 1 neighbor to the left, prefer going right; if neighbor is horizontal, alternate zig-zag or perpendicular
  if (connectedIds.length === 1) {
    const nb = atoms.find((a) => a.id === connectedIds[0]);
    if (nb) {
      const dx = parent.x - nb.x;
      const dy = parent.y - nb.y;
      const baseAngle = Math.atan2(dy, dx);
      const preferred = [0, 35, -35, 90, -90, 120, -120].map(
        (offset) => baseAngle + (offset * Math.PI) / 180
      );
      for (const ang of preferred) {
        const cx = Math.round(parent.x + step * Math.cos(ang));
        const cy = Math.round(parent.y + step * Math.sin(ang));
        if (!hasCollision(atoms, cx, cy, parent.id)) {
          return { x: cx, y: cy };
        }
      }
    }
  }

  for (const deg of candidateAnglesDeg) {
    const ang = (deg * Math.PI) / 180;
    const cx = Math.round(parent.x + step * Math.cos(ang));
    const cy = Math.round(parent.y + step * Math.sin(ang));
    if (!hasCollision(atoms, cx, cy, parent.id)) {
      return { x: cx, y: cy };
    }
  }

  return { x: parent.x + step, y: parent.y + 40 };
}

function hasCollision(atoms: CarbonAtom[], x: number, y: number, ignoreId: string): boolean {
  return atoms.some((a) => a.id !== ignoreId && Math.hypot(a.x - x, a.y - y) < 58);
}
