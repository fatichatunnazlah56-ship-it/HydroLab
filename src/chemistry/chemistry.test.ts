import { describe, expect, it } from 'vitest';
import { generateIupacName, getLiveMoleculeName } from './iupac';
import {
  MODULE1_PRESETS,
  MODULE2_BOND_PRESETS,
  MODULE2_SHAPE_PRESETS,
  MODULE3_PRESETS,
} from './presets';
import {
  canAddCarbonTo,
  canChangeBondOrder,
  validateMolecule,
} from './valence';
import { NAMING_CHALLENGES } from '../data/namingChallenges';
import { QUIZ_QUESTIONS } from '../data/quizData';
import type { MoleculeGraph } from '../types/chemistry';

describe('Valence & Formula Verification', () => {
  it('computes exact formulas for Ethane, Ethene, and Ethyne', () => {
    expect(validateMolecule(MODULE2_BOND_PRESETS.alkana.graph).formula).toBe('C2H6');
    expect(validateMolecule(MODULE2_BOND_PRESETS.alkena.graph).formula).toBe('C2H4');
    expect(validateMolecule(MODULE2_BOND_PRESETS.alkuna.graph).formula).toBe('C2H2');
  });

  it('distinguishes Benzene (C6H6, aromatic) from Cyclohexane (C6H12, alicyclic)', () => {
    const cyc = MODULE2_SHAPE_PRESETS.find((p) => p.key === 'sikloheksana')!;
    const benz = MODULE2_SHAPE_PRESETS.find((p) => p.key === 'benzena')!;

    const cycVal = validateMolecule(cyc.graph);
    const benzVal = validateMolecule(benz.graph);

    expect(cycVal.formula).toBe('C6H12');
    expect(cycVal.chainShape).toBe('Alisiklik');
    expect(cycVal.isAromatic).toBe(false);

    expect(benzVal.formula).toBe('C6H6');
    expect(benzVal.chainShape).toBe('Aromatik');
    expect(benzVal.isAromatic).toBe(true);
  });

  it('prevents valence > 4 when adding carbon or upgrading bond order', () => {
    const ethyne = MODULE2_BOND_PRESETS.alkuna.graph; // each C has 3 bonds, remaining 1
    expect(canAddCarbonTo(ethyne, 'C1', 1).ok).toBe(true);
    expect(canAddCarbonTo(ethyne, 'C1', 2).ok).toBe(false);

    const ethene = MODULE2_BOND_PRESETS.alkena.graph;
    expect(canChangeBondOrder(ethene, 'b1', 3).ok).toBe(true);
  });
});

describe('Carbon Degree Classification (1°, 2°, 3°, 4°)', () => {
  it('classifies 2,2,4-trimetilpentana with all four carbon degrees', () => {
    const isoOctane = MODULE1_PRESETS.find((p) => p.key === 'isooktana-mini')!.graph;
    const val = validateMolecule(isoOctane);
    expect(val.formula).toBe('C8H18');
    expect(val.degreeCounts.primer).toBe(5);
    expect(val.degreeCounts.sekunder).toBe(1);
    expect(val.degreeCounts.tersier).toBe(1);
    expect(val.degreeCounts.kuartener).toBe(1);
  });

  it('counts neighbor carbon atoms (not bond order) for propene', () => {
    const propene = MODULE1_PRESETS.find((p) => p.key === 'rangkap-propena')!.graph;
    const val = validateMolecule(propene);
    // C1=C2-C3: C1 is primary (1 neighbor), C2 is secondary (2 neighbors), C3 is primary (1 neighbor)
    expect(val.atomsInfo['C1'].degree).toBe('primer');
    expect(val.atomsInfo['C2'].degree).toBe('sekunder');
    expect(val.atomsInfo['C3'].degree).toBe('primer');
  });
});

describe('Deterministic IUPAC Naming Engine', () => {
  it('names Module 3 presets accurately', () => {
    const names = MODULE3_PRESETS.map((p) => generateIupacName(p.graph).iupacName);
    expect(names).toEqual([
      '2-metilbutana',
      '3-etil-2-metilpentana',
      '3-metil-1-butena',
      '4-metil-2-pentuna',
    ]);
  });

  it('handles alphabetical tie-breaking (3-etil-4-metilheksana)', () => {
    const graph: MoleculeGraph = {
      atoms: [
        { id: 'C1', x: 0, y: 0 },
        { id: 'C2', x: 1, y: 0 },
        { id: 'C3', x: 2, y: 0 },
        { id: 'C4', x: 3, y: 0 },
        { id: 'C5', x: 4, y: 0 },
        { id: 'C6', x: 5, y: 0 },
        { id: 'C7', x: 2, y: 1 },
        { id: 'C8', x: 2, y: 2 },
        { id: 'C9', x: 3, y: 1 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 1 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C5', to: 'C6', order: 1 },
        { id: 'b6', from: 'C3', to: 'C7', order: 1 },
        { id: 'b7', from: 'C7', to: 'C8', order: 1 },
        { id: 'b8', from: 'C4', to: 'C9', order: 1 },
      ],
    };
    const res = generateIupacName(graph);
    expect(res.supported).toBe(true);
    expect(res.iupacName).toBe('3-etil-4-metilheksana');
  });

  it('chooses chain containing double bond even if a saturated chain is longer', () => {
    // CH2=CH-CH(CH2CH3)-CH2-CH3 -> longest chain = 5 (pentane) if ignoring C=C, but with C=C longest is 5 (2-etil-1-pentena)? Wait:
    // Actually: C1=C2-C3(C6-C7-C8)-C4-C5 -> C1=C2-C3-C6-C7-C8 has length 6 (2-etil-1-heksena)!
    // Let's test CH2=C(CH2CH2CH3)-CH2CH2CH2CH3 -> C=C side is 2C, other two branches are 3C and 4C.
    // Longest saturated chain = 3+1+4 = 8, longest chain containing C=C = 2+4 = 6 (2-propil-1-heksena)!
    const graph: MoleculeGraph = {
      atoms: [
        { id: 'C1', x: 0, y: 0 },
        { id: 'C2', x: 1, y: 0 },
        // 4C branch
        { id: 'C3', x: 2, y: 0 },
        { id: 'C4', x: 3, y: 0 },
        { id: 'C5', x: 4, y: 0 },
        { id: 'C6', x: 5, y: 0 },
        // 3C branch
        { id: 'C7', x: 1, y: 1 },
        { id: 'C8', x: 1, y: 2 },
        { id: 'C9', x: 1, y: 3 },
      ],
      bonds: [
        { id: 'b1', from: 'C1', to: 'C2', order: 2 },
        { id: 'b2', from: 'C2', to: 'C3', order: 1 },
        { id: 'b3', from: 'C3', to: 'C4', order: 1 },
        { id: 'b4', from: 'C4', to: 'C5', order: 1 },
        { id: 'b5', from: 'C5', to: 'C6', order: 1 },
        { id: 'b6', from: 'C2', to: 'C7', order: 1 },
        { id: 'b7', from: 'C7', to: 'C8', order: 1 },
        { id: 'b8', from: 'C8', to: 'C9', order: 1 },
      ],
    };
    const res = generateIupacName(graph);
    expect(res.supported).toBe(true);
    expect(res.iupacName).toBe('2-propil-1-heksena');
  });

  it('rejects cyclic structures cleanly from acyclic IUPAC simulator', () => {
    const cyc = MODULE2_SHAPE_PRESETS.find((p) => p.key === 'sikloheksana')!.graph;
    const res = generateIupacName(cyc);
    expect(res.supported).toBe(false);
  });

  it('matches all Naming Challenge and Quiz IUPAC exercises deterministically', () => {
    for (const ch of NAMING_CHALLENGES) {
      const res = generateIupacName(ch.graph);
      expect(res.supported).toBe(true);
      expect(res.iupacName).toBe(ch.correctName);
    }

    for (const q of QUIZ_QUESTIONS) {
      if (q.graph) {
        expect(validateMolecule(q.graph).isValid).toBe(true);
      }
      if (q.type === 'iupac-exercise' && q.graph) {
        const res = generateIupacName(q.graph);
        expect(res.supported).toBe(true);
        expect(res.iupacName).toBe(q.options[q.correctIndex]);
      }
    }
  });

  it('provides live molecule names for open chains, cycloalkanes, and benzene', () => {
    const cyclopentane = MODULE1_PRESETS.find((p) => p.key === 'siklik-siklopentana')!.graph;
    const benzene = MODULE2_SHAPE_PRESETS.find((p) => p.key === 'benzena')!.graph;
    const isobutane = MODULE2_SHAPE_PRESETS.find((p) => p.key === 'isobutana')!.graph;

    expect(getLiveMoleculeName(cyclopentane).name).toBe('Siklopentana');
    expect(getLiveMoleculeName(benzene).name).toBe('Benzena');
    expect(getLiveMoleculeName(isobutane).name).toBe('2-metilpropana');
  });
});
