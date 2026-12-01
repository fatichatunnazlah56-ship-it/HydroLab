import React, { useMemo, useState } from 'react';
import {
  Plus,
  Link2,
  Trash2,
  RotateCcw,
  Undo2,
  Box,
  GitBranch,
  AlertCircle,
  CheckCircle2,
  Eye,
  HelpCircle,
  Tag,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { MoleculeGraph } from '../../types/chemistry';
import {
  canAddCarbonTo,
  canChangeBondOrder,
  canConnectExistingAtoms,
  validateMolecule,
} from '../../chemistry/valence';
import { getLiveMoleculeName } from '../../chemistry/iupac';
import { findNext2DPosition } from '../../chemistry/layout';
import { MoleculeViewer2D } from './MoleculeViewer2D';
import { MoleculeViewer3D } from './MoleculeViewer3D';
import { FormulaText } from '../ui/FormulaText';

interface MoleculeBuilderProps {
  graph: MoleculeGraph;
  onChange: (next: MoleculeGraph) => void;
  selectedAtomId: string | null;
  onSelectAtom: (atomId: string | null) => void;
  colorByDegree?: boolean;
  parentChainIds?: string[];
  numberingMap?: Record<string, number>;
  allowCycles?: boolean;
  presets?: { key: string; title: string; graph: MoleculeGraph }[];
  defaultView?: '2d' | '3d';
}

export const MoleculeBuilder: React.FC<MoleculeBuilderProps> = ({
  graph,
  onChange,
  selectedAtomId,
  onSelectAtom,
  colorByDegree = false,
  parentChainIds,
  numberingMap,
  allowCycles = true,
  presets,
  defaultView = '2d',
}) => {
  const [history, setHistory] = useState<MoleculeGraph[]>([]);
  const [bondOrder, setBondOrder] = useState<1 | 2 | 3>(1);
  const [connectMode, setConnectMode] = useState(false);
  const [connectSource, setConnectSource] = useState<string | null>(null);
  const [selectedBondId, setSelectedBondId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>(defaultView);
  const [hydrogensMode, setHydrogensMode] = useState<'condensed' | 'explicit'>('condensed');
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'info'; message: string } | null>(null);

  const validation = useMemo(() => validateMolecule(graph), [graph]);
  const liveNameInfo = useMemo(() => getLiveMoleculeName(graph), [graph]);

  const commitGraph = (next: MoleculeGraph) => {
    setHistory((prev) => [...prev.slice(-15), graph]);
    onChange(next);
  };

  const getNextAtomId = (atoms: { id: string }[]) => {
    let idx = atoms.length + 1;
    const existing = new Set(atoms.map((a) => a.id));
    while (existing.has(`C${idx}`)) idx++;
    return `C${idx}`;
  };

  const getNextBondId = (bonds: { id: string }[]) => {
    let idx = bonds.length + 1;
    const existing = new Set(bonds.map((b) => b.id));
    while (existing.has(`b${idx}`)) idx++;
    return `b${idx}`;
  };

  const handleAddCarbon = (targetAtomId?: string) => {
    setFeedback(null);
    if (graph.atoms.length === 0) {
      const id = 'C1';
      commitGraph({ atoms: [{ id, x: 210, y: 150 }], bonds: [] });
      onSelectAtom(id);
      return;
    }

    if (graph.atoms.length >= 12) {
      setFeedback({
        type: 'error',
        message: 'Batas kanvas 12 atom karbon agar struktur tetap nyaman diamati.',
      });
      return;
    }

    const parentId = targetAtomId ?? selectedAtomId ?? graph.atoms[graph.atoms.length - 1].id;
    const parent = graph.atoms.find((a) => a.id === parentId);
    if (!parent) return;

    const check = canAddCarbonTo(graph, parent.id, bondOrder);
    if (!check.ok) {
      setFeedback({ type: 'error', message: check.reason! });
      return;
    }

    const newId = getNextAtomId(graph.atoms);
    const pos = findNext2DPosition(graph.atoms, parent, graph.bonds);
    const newBondId = getNextBondId(graph.bonds);

    const nextGraph: MoleculeGraph = {
      atoms: [...graph.atoms, { id: newId, x: pos.x, y: pos.y }],
      bonds: [...graph.bonds, { id: newBondId, from: parent.id, to: newId, order: bondOrder }],
    };
    commitGraph(nextGraph);
    onSelectAtom(newId);
    setSelectedBondId(null);
  };

  const handleAtomClick = (atomId: string) => {
    setFeedback(null);
    setSelectedBondId(null);

    if (connectMode) {
      if (!connectSource) {
        setConnectSource(atomId);
        setFeedback({
          type: 'info',
          message: `Atom ${atomId} dipilih. Sekarang klik atom karbon kedua untuk menutup rantai / membentuk ikatan.`,
        });
        return;
      }
      if (connectSource === atomId) {
        setConnectSource(null);
        return;
      }
      const check = canConnectExistingAtoms(graph, connectSource, atomId, bondOrder);
      if (!check.ok) {
        setFeedback({ type: 'error', message: check.reason! });
        setConnectSource(null);
        return;
      }
      const newBondId = getNextBondId(graph.bonds);
      commitGraph({
        ...graph,
        bonds: [...graph.bonds, { id: newBondId, from: connectSource, to: atomId, order: bondOrder }],
      });
      setConnectSource(null);
      setConnectMode(false);
      onSelectAtom(atomId);
      setFeedback({
        type: 'info',
        message: 'Ikatan berhasil terbentuk! Struktur siklik/tertutup kini terhubung.',
      });
      return;
    }

    onSelectAtom(atomId);
  };

  const handleBondClick = (bondId: string) => {
    setSelectedBondId(bondId);
    onSelectAtom(null);
    setFeedback(null);
  };

  const handleSetBondOrderForSelected = (newOrder: 1 | 2 | 3) => {
    setBondOrder(newOrder);
    if (selectedBondId) {
      const check = canChangeBondOrder(graph, selectedBondId, newOrder);
      if (!check.ok) {
        setFeedback({ type: 'error', message: check.reason! });
        return;
      }
      commitGraph({
        ...graph,
        bonds: graph.bonds.map((b) => (b.id === selectedBondId ? { ...b, order: newOrder } : b)),
      });
      setFeedback(null);
    }
  };

  const handleDeleteSelected = () => {
    setFeedback(null);
    if (selectedBondId) {
      if (graph.bonds.length <= 0) return;
      const nextBonds = graph.bonds.filter((b) => b.id !== selectedBondId);
      commitGraph({ ...graph, bonds: nextBonds });
      setSelectedBondId(null);
      return;
    }
    if (selectedAtomId) {
      if (graph.atoms.length <= 1) {
        setFeedback({
          type: 'error',
          message: 'Minimal 1 atom karbon harus tetap ada pada kanvas. Gunakan Reset untuk memulai ulang.',
        });
        return;
      }
      const nextAtoms = graph.atoms.filter((a) => a.id !== selectedAtomId);
      const nextBonds = graph.bonds.filter(
        (b) => b.from !== selectedAtomId && b.to !== selectedAtomId
      );
      commitGraph({ atoms: nextAtoms, bonds: nextBonds });
      onSelectAtom(nextAtoms[0]?.id ?? null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    onChange(prev);
    onSelectAtom(prev.atoms[0]?.id ?? null);
    setSelectedBondId(null);
    setFeedback(null);
  };

  const handleReset = () => {
    const initial: MoleculeGraph = {
      atoms: [{ id: 'C1', x: 210, y: 150 }],
      bonds: [],
    };
    commitGraph(initial);
    onSelectAtom('C1');
    setSelectedBondId(null);
    setConnectMode(false);
    setConnectSource(null);
    setFeedback(null);
  };

  const handleMoveAtom = (atomId: string, x: number, y: number) => {
    onChange({
      ...graph,
      atoms: graph.atoms.map((a) => (a.id === atomId ? { ...a, x, y } : a)),
    });
  };

  const selectedAtomInfo = selectedAtomId ? validation.atomsInfo[selectedAtomId] : null;
  const selectedBond = selectedBondId ? graph.bonds.find((b) => b.id === selectedBondId) : null;

  return (
    <div className="space-y-3">
      {/* Live Molecule Name & Guide Toggle Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#E9DDF8]/75 via-[#DCEBFA]/70 to-[#D9F0E4]/75 border border-[#343348]/10 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/90 flex items-center justify-center text-[#5B3D8F] shrink-0 shadow-xs">
            <Tag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#343348]/65">
              Nama Senyawa Saat Ini
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base sm:text-lg font-extrabold text-[#343348] truncate">
                {liveNameInfo.name}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/90 text-[#343348] border border-[#343348]/10">
                <FormulaText formula={liveNameInfo.formula} />
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF2C9] text-[#5C4612]">
                {liveNameInfo.family}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-xs font-bold text-[#343348] border border-[#343348]/10 transition cursor-pointer self-start sm:self-center shrink-0"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#5B3D8F]" />
          Panduan Lab
          {showGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Collapsible Step-by-Step Lab Guide */}
      {showGuide && (
        <div className="rounded-2xl bg-[#FFFCF6] border border-[#B9A3DD]/50 p-3.5 text-xs text-[#343348]/85 space-y-2">
          <div className="font-extrabold text-[#343348] flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-[#7D5AB8]" />
            Panduan Merangkai Molekul di Kanvas Lab:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            <div className="rounded-xl bg-white px-3 py-2 border border-[#343348]/8">
              <strong>1. Pilih Atom & Tambah:</strong> Klik lingkaran atom C, pilih ikatan (<code>C–C</code> / <code>C=C</code> / <code>C≡C</code>), lalu tekan <strong>+ Tambah Atom C</strong>.
            </div>
            <div className="rounded-xl bg-white px-3 py-2 border border-[#343348]/8">
              <strong>2. Ubah Ikatan & Geser:</strong> Klik garis ikatan untuk mengubah orde ikatan (1/2/3), atau <strong>seret atom C</strong> untuk merapikan posisi rantai.
            </div>
            <div className="rounded-xl bg-white px-3 py-2 border border-[#343348]/8">
              <strong>3. {allowCycles ? 'Cincin & ' : ''}Tampilan 3D:</strong> {allowCycles ? 'Klik Tutup Cincin lalu pilih 2 atom C untuk membuat struktur siklik. ' : ''}Gunakan tombol <strong>2D / 3D</strong> untuk memutar bentuk ruang molekul.
            </div>
          </div>
        </div>
      )}

      {/* Preset quick loaders if provided */}
      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#343348]/70">Contoh cepat:</span>
          {presets.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                commitGraph(p.graph);
                onSelectAtom(p.graph.atoms[0]?.id ?? null);
                setSelectedBondId(null);
                setConnectMode(false);
                setConnectSource(null);
                setFeedback(null);
              }}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#DCEBFA]/70 hover:bg-[#DCEBFA] text-[#343348] border border-[#343348]/10 transition cursor-pointer"
            >
              {p.title}
            </button>
          ))}
        </div>
      )}

      {/* Main Builder Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-white border border-[#343348]/10 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {/* Bond Order selector */}
          <div className="inline-flex rounded-xl bg-[#FFFCF6] p-1 border border-[#343348]/10">
            {([
              { order: 1 as const, label: 'C–C', title: 'Ikatan Tunggal' },
              { order: 2 as const, label: 'C=C', title: 'Ikatan Rangkap Dua' },
              { order: 3 as const, label: 'C≡C', title: 'Ikatan Rangkap Tiga' },
            ]).map((item) => (
              <button
                key={item.order}
                type="button"
                title={item.title}
                onClick={() => handleSetBondOrderForSelected(item.order)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  (selectedBond ? selectedBond.order === item.order : bondOrder === item.order)
                    ? 'bg-[#B9A3DD] text-white shadow-sm'
                    : 'text-[#343348]/80 hover:bg-[#E9DDF8]/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleAddCarbon()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#D9F0E4] hover:bg-[#A9CBB7] text-[#244A37] transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Tambah Atom C
          </button>

          {allowCycles && (
            <button
              type="button"
              onClick={() => {
                setConnectMode((m) => !m);
                setConnectSource(null);
                setFeedback(
                  !connectMode
                    ? {
                        type: 'info',
                        message:
                          'Mode Hubungkan Cincin aktif: klik atom karbon pertama, lalu atom karbon kedua.',
                      }
                    : null
                );
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                connectMode
                  ? 'bg-[#FFF2C9] border-[#E4BD5A] text-[#5C4612]'
                  : 'bg-white border-[#343348]/12 text-[#343348] hover:bg-[#FFF2C9]/60'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              {connectMode ? 'Batal Hubungkan' : 'Tutup Cincin'}
            </button>
          )}

          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={!selectedAtomId && !selectedBondId}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-[#FFE2D2]/70 hover:bg-[#FFE2D2] disabled:opacity-40 text-[#632E18] transition cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            title="Urungkan langkah terakhir"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#FFFCF6] hover:bg-[#E9DDF8]/50 disabled:opacity-40 border border-[#343348]/10 text-[#343348] transition cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#FFFCF6] hover:bg-[#FFE2D2]/50 border border-[#343348]/10 text-[#343348] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* View toggles */}
        <div className="flex items-center gap-2">
          {viewMode === '2d' && (
            <button
              type="button"
              onClick={() =>
                setHydrogensMode((m) => (m === 'condensed' ? 'explicit' : 'condensed'))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E9DDF8]/60 hover:bg-[#E9DDF8] text-[#343348] transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {hydrogensMode === 'condensed' ? 'Tampilkan H Terpisah' : 'Ringkas CHₓ'}
            </button>
          )}

          <div className="inline-flex rounded-xl bg-[#FFFCF6] p-1 border border-[#343348]/10">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === '2d'
                  ? 'bg-[#343348] text-white'
                  : 'text-[#343348]/70 hover:bg-[#DCEBFA]/50'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" /> 2D
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-[#343348] text-white'
                  : 'text-[#343348]/70 hover:bg-[#DCEBFA]/50'
              }`}
            >
              <Box className="w-3.5 h-3.5" /> 3D
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border ${
            feedback.type === 'error'
              ? 'bg-[#FFE2D2] border-[#E69A73] text-[#632E18]'
              : 'bg-[#FFF2C9] border-[#E4BD5A] text-[#5C4612]'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Molecular Canvas */}
      {viewMode === '2d' ? (
        <MoleculeViewer2D
          graph={graph}
          selectedAtomId={selectedAtomId}
          selectedBondId={selectedBondId}
          connectSourceId={connectSource}
          onSelectAtom={handleAtomClick}
          onSelectBond={handleBondClick}
          onMoveAtom={handleMoveAtom}
          showHydrogensMode={hydrogensMode}
          colorByDegree={colorByDegree}
          parentChainIds={parentChainIds}
          numberingMap={numberingMap}
          interactiveDrag={true}
          heightClass="h-[340px]"
        />
      ) : (
        <MoleculeViewer3D
          graph={graph}
          selectedAtomId={selectedAtomId}
          selectedBondId={selectedBondId}
          onSelectAtom={(id) => handleAtomClick(id)}
          onSelectBond={(id) => handleBondClick(id)}
          colorByDegree={colorByDegree}
          parentChainIds={parentChainIds}
          heightClass="h-[340px]"
        />
      )}

      {/* Live Molecular Status Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl bg-white px-3.5 py-2.5 border border-[#343348]/10">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#343348]/55">
            Rumus Molekul
          </div>
          <div className="text-lg font-bold text-[#343348]">
            <FormulaText formula={validation.formula} />
          </div>
        </div>

        <div className="rounded-xl bg-white px-3.5 py-2.5 border border-[#343348]/10">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#343348]/55">
            Golongan & Bentuk
          </div>
          <div className="text-sm font-bold text-[#343348] truncate">
            {validation.family} · {validation.chainShape}
          </div>
        </div>

        <div className="rounded-xl bg-white px-3.5 py-2.5 border border-[#343348]/10">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#343348]/55">
            Atom Dipilih
          </div>
          <div className="text-sm font-bold text-[#343348]">
            {selectedAtomInfo
              ? `${selectedAtomInfo.atomId} (${selectedAtomInfo.implicitHydrogens} H · ${selectedAtomInfo.bondOrderSum}/4 ikatan C–C)`
              : selectedBond
                ? `Ikatan ${selectedBond.from}–${selectedBond.to} (Orde ${selectedBond.order})`
                : 'Klik atom/ikatan'}
          </div>
        </div>

        <div
          className={`rounded-xl px-3.5 py-2.5 border flex items-center gap-2 ${
            validation.isValid
              ? 'bg-[#D9F0E4]/65 border-[#A9CBB7] text-[#244A37]'
              : 'bg-[#FFE2D2] border-[#E69A73] text-[#632E18]'
          }`}
        >
          {validation.isValid ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <div className="text-xs font-bold leading-tight">
            {validation.isValid ? 'Valensi Karbon Valid (4 Ikatan)' : validation.errors[0]}
          </div>
        </div>
      </div>
    </div>
  );
};
