export type BondOrder = 1 | 2 | 3 | 'aromatic';

export interface CarbonAtom {
  id: string;
  x: number;
  y: number;
  z?: number;
}

export interface CarbonBond {
  id: string;
  from: string;
  to: string;
  order: BondOrder;
}

export interface MoleculeGraph {
  id?: string;
  name?: string;
  atoms: CarbonAtom[];
  bonds: CarbonBond[];
  isAromatic?: boolean;
}

export type CarbonDegree = 'metana' | 'primer' | 'sekunder' | 'tersier' | 'kuartener';

export type HydrocarbonFamily = 'Alkana' | 'Alkena' | 'Alkuna' | 'Aromatik' | 'Campuran';

export type ChainShape =
  | 'Atom Tunggal'
  | 'Alifatik (Lurus)'
  | 'Alifatik (Bercabang)'
  | 'Alisiklik'
  | 'Aromatik';

export interface AtomValidationInfo {
  atomId: string;
  bondOrderSum: number;
  remainingValence: number;
  implicitHydrogens: number;
  carbonNeighbors: string[];
  degree: CarbonDegree;
  isValid: boolean;
}

export interface MoleculeValidation {
  isValid: boolean;
  isConnected: boolean;
  errors: string[];
  carbonCount: number;
  hydrogenCount: number;
  formula: string;
  hasDoubleBond: boolean;
  hasTripleBond: boolean;
  hasCycle: boolean;
  isAromatic: boolean;
  family: HydrocarbonFamily;
  chainShape: ChainShape;
  atomsInfo: Record<string, AtomValidationInfo>;
  degreeCounts: Record<CarbonDegree, number>;
}

export interface SubstituentInfo {
  name: string;
  locant: number;
  atomIds: string[];
  attachedToAtomId: string;
}

export interface IupacStep {
  title: string;
  description: string;
  highlight?: string;
}

export interface IupacResult {
  supported: boolean;
  reason?: string;
  iupacName?: string;
  modernIupacName?: string;
  family?: 'Alkana' | 'Alkena' | 'Alkuna';
  parentChainIds: string[];
  numberingMap: Record<string, number>;
  multipleBondLocant?: number;
  multipleBondType?: 2 | 3;
  substituents: SubstituentInfo[];
  steps: IupacStep[];
}

export type NavPage =
  | 'home'
  | 'carbon-explorer'
  | 'hydrocarbon-class'
  | 'iupac-lab'
  | 'quiz'
  | 'about';
