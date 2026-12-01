import React, { useState } from 'react';
import {
  BookOpen,
  Box,
  CheckCircle2,
  GitBranch,
  HelpCircle,
  Highlighter,
  Layers,
  Sparkles,
} from 'lucide-react';
import { InquiryBanner } from '../components/layout/InquiryBanner';
import { MoleculeViewer3D } from '../components/molecule/MoleculeViewer3D';
import { MoleculeViewer2D } from '../components/molecule/MoleculeViewer2D';
import { FormulaText } from '../components/ui/FormulaText';
import {
  MODULE2_BOND_PRESETS,
  MODULE2_SHAPE_PRESETS,
} from '../chemistry/presets';

export const HydrocarbonClassPage: React.FC = () => {
  const [selectedBondClass, setSelectedBondClass] = useState<'alkana' | 'alkena' | 'alkuna'>(
    'alkana'
  );
  const [highlightMultiple, setHighlightMultiple] = useState<boolean>(true);
  const [selectedBondId, setSelectedBondId] = useState<string | null>('b1');
  const [selectedAtomId, setSelectedAtomId] = useState<string | null>(null);

  const [selectedShapeKey, setSelectedShapeKey] = useState<
    'butana' | 'isobutana' | 'sikloheksana' | 'benzena'
  >('butana');
  const [shapeViewMode, setShapeViewMode] = useState<'both' | '3d' | '2d'>('both');
  const [shapeCheckAns, setShapeCheckAns] = useState<string | null>(null);

  const activeBondData = MODULE2_BOND_PRESETS[selectedBondClass];
  const activeShapeData =
    MODULE2_SHAPE_PRESETS.find((s) => s.key === selectedShapeKey) ?? MODULE2_SHAPE_PRESETS[0];

  const bondTheme: Record<'alkana' | 'alkena' | 'alkuna', string> = {
    alkana: 'bg-[#FFE2D2]/80 border-[#E69A73] text-[#632E18]',
    alkena: 'bg-[#DCEBFA]/85 border-[#7FB2E6] text-[#234469]',
    alkuna: 'bg-[#E9DDF8]/85 border-[#B9A3DD] text-[#4C327A]',
  };

  return (
    <div className="space-y-8">
      <InquiryBanner
        moduleBadge="Modul 2 · Penggolongan Hidrokarbon"
        title="Lab Klasifikasi Ikatan & Bentuk Rantai Hidrokarbon"
        subtitle="Bandingkan hidrokarbon jenuh dan tak jenuh (alkana, alkena, alkuna) dalam ruang 3D interaktif, serta kenali perbedaan rantai alifatik, alisiklik, dan aromatik."
        stages={[
          { stage: 'Amati', summary: 'Amati model 3D Etana, Etena, dan Etuna beserta sudut ikatannya.' },
          { stage: 'Eksplorasi', summary: 'Putar, zoom, dan klik ikatan tunggal, rangkap dua, dan rangkap tiga.' },
          { stage: 'Analisis', summary: 'Bandingkan rumus umum serta perbedaan sikloheksana dan benzena.' },
          { stage: 'Latihan', summary: 'Identifikasi ciri khas struktur alifatik, alisiklik, dan aromatik.' },
          { stage: 'Refleksi', summary: 'Uji pemahamanmu tentang kejenuhan ikatan dan cincin aromatik.' },
        ]}
        guidingQuestions={[
          {
            question: 'Apa yang membedakan alkana dengan alkena dan alkuna?',
            hint: 'Alkana adalah hidrokarbon jenuh dengan semua ikatan C–C tunggal. Alkena (min. satu C=C) dan alkuna (min. satu C≡C) adalah hidrokarbon tak jenuh dengan jumlah H lebih sedikit.',
          },
          {
            question: 'Mengapa benzena (C6H6) tidak digolongkan sebagai sikloalkana biasa seperti sikloheksana (C6H12)?',
            hint: 'Benzena berbentuk datar (planar) dengan 6 elektron terdelokalisasi di dalam cincin aromatik dan hanya mengikat 1 H per atom karbon, sedangkan sikloheksana jenuh dengan 2 H per atom C.',
          },
        ]}
        accentBg="from-[#D9F0E4]/55 via-[#DCEBFA]/50 to-[#FFF2C9]/45"
      />

      {/* LEARNING MATERIAL SECTION - MODUL 2 */}
      <section className="lab-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF2C9] flex items-center justify-center text-[#5C4612]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#343348]">
              Materi Inti: Penggolongan Senyawa Hidrokarbon
            </h2>
            <p className="text-xs sm:text-sm text-[#343348]/70">
              Hidrokarbon adalah senyawa organik yang hanya tersusun atas atom Karbon (C) dan Hidrogen (H).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Based on Bond Types */}
          <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-5 space-y-3">
            <div className="text-sm font-extrabold text-[#343348]">
              A. Berdasarkan Jenis Ikatan Antar Karbon
            </div>
            <div className="space-y-2.5 text-xs sm:text-sm text-[#343348]/85">
              <div className="rounded-xl bg-[#FFE2D2]/55 p-3 border border-[#E69A73]/40">
                <strong>1. Alkana (<FormulaText formula="CnH2n+2" />):</strong> Hidrokarbon <strong>jenuh</strong> karena seluruh ikatan antar karbon berupa ikatan tunggal (<code>C–C</code>). Contoh: Metana (gas alam), Propana &amp; Butana (LPG).
              </div>
              <div className="rounded-xl bg-[#DCEBFA]/65 p-3 border border-[#7FB2E6]/40">
                <strong>2. Alkena (<FormulaText formula="CnH2n" />):</strong> Hidrokarbon <strong>tak jenuh</strong> yang memiliki minimal satu ikatan rangkap dua (<code>C=C</code>). Contoh: Etena (gas pematang buah).
              </div>
              <div className="rounded-xl bg-[#E9DDF8]/65 p-3 border border-[#B9A3DD]/50">
                <strong>3. Alkuna (<FormulaText formula="CnH2n-2" />):</strong> Hidrokarbon <strong>tak jenuh</strong> yang memiliki minimal satu ikatan rangkap tiga (<code>C≡C</code>). Contoh: Etuna/asetilena (bahan bakar las karbit).
              </div>
            </div>
          </div>

          {/* Based on Chain Shape */}
          <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-5 space-y-3">
            <div className="text-sm font-extrabold text-[#343348]">
              B. Berdasarkan Bentuk Rantai Karbonnya
            </div>
            <div className="space-y-2.5 text-xs sm:text-sm text-[#343348]/85">
              <div className="rounded-xl bg-[#D9F0E4]/60 p-3 border border-[#A9CBB7]/50">
                <strong>1. Alifatik (Rantai Terbuka):</strong> Ujung rantai tidak saling bertemu, bisa berbentuk <strong>lurus</strong> (seperti n-butana) atau <strong>bercabang</strong> (seperti isobutana).
              </div>
              <div className="rounded-xl bg-[#FFF2C9]/65 p-3 border border-[#E4BD5A]/50">
                <strong>2. Alisiklik (Rantai Tertutup Jenuh):</strong> Atom karbon membentuk cincin tertutup non-aromatik (misal sikloheksana <FormulaText formula="C6H12" />) dengan sifat kimia mirip alifatik.
              </div>
              <div className="rounded-xl bg-[#E9DDF8]/65 p-3 border border-[#B9A3DD]/50">
                <strong>3. Aromatik (Cincin Terkonjugasi):</strong> Cincin segienam datar (planar) dengan elektron π yang terdelokalisasi merata, bukan sikloalkana biasa. Contoh utama: <strong>Benzena (<FormulaText formula="C6H6" />)</strong>.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE A: HYDROCARBON CLASSIFICATION LAB (ALKANA, ALKENA, ALKUNA) */}
      <section className="lab-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#343348]">
              A. Lab Klasifikasi Berdasarkan Jenis Ikatan
            </h2>
            <p className="text-xs sm:text-sm text-[#343348]/70">
              Pilih golongan hidrokarbon untuk memutar model 3D bola-dan-tongkat serta mengamati ikatan karbonnya.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setHighlightMultiple((v) => !v);
              setSelectedBondId((prev) => (prev ? null : 'b1'));
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold border transition cursor-pointer self-start ${
              highlightMultiple || selectedBondId
                ? 'bg-[#FFF2C9] border-[#E4BD5A] text-[#5C4612]'
                : 'bg-white border-[#343348]/12 text-[#343348]'
            }`}
          >
            <Highlighter className="w-4 h-4" />
            {highlightMultiple || selectedBondId ? 'Sorotan Ikatan C–C: Aktif' : 'Sorot Ikatan C–C'}
          </button>
        </div>

        {/* Category Tabs */}
        <div className="rounded-2xl bg-[#FFFCF6] border border-[#7FB2E6]/40 px-4 py-2.5 flex items-center gap-2 text-xs text-[#343348]/85">
          <HelpCircle className="w-4 h-4 text-[#4E86C6] shrink-0" />
          <span>
            <strong>Panduan Lab 3D:</strong> Klik salah satu golongan (Alkana / Alkena / Alkuna), lalu <strong>seret model 3D untuk memutar</strong>, gulir mouse untuk zoom, dan klik batang ikatan di tengah untuk menyorot ikatan C–C, C=C, atau C≡C.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(['alkana', 'alkena', 'alkuna'] as const).map((key) => {
            const item = MODULE2_BOND_PRESETS[key];
            const active = selectedBondClass === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSelectedBondClass(key);
                  setSelectedBondId('b1');
                  setSelectedAtomId(null);
                }}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? `${bondTheme[key]} shadow-sm`
                    : 'bg-[#FFFCF6] border-[#343348]/10 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold">{item.category}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/85 text-[#343348]">
                    <FormulaText formula={item.formula} />
                  </span>
                </div>
                <div className="text-xs font-semibold mt-1 opacity-85">
                  {item.name} · {item.bondType}
                </div>
              </button>
            );
          })}
        </div>

        {/* 3D + 2D Inspection Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <MoleculeViewer3D
              graph={activeBondData.graph}
              selectedAtomId={selectedAtomId}
              selectedBondId={selectedBondId}
              onSelectAtom={(id) => setSelectedAtomId(id)}
              onSelectBond={(id) => setSelectedBondId(id)}
              highlightMultipleBonds={highlightMultiple}
              showLabels={true}
              heightClass="h-[350px]"
            />
          </div>

          <div className="lg:col-span-5 space-y-4">
            {/* 2D Structural Formula */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#343348]/60">
                  Rumus Struktur 2D
                </span>
                <span className="text-xs font-bold text-[#343348]">
                  Rumus Molekul: <FormulaText formula={activeBondData.formula} />
                </span>
              </div>
              <MoleculeViewer2D
                graph={activeBondData.graph}
                selectedAtomId={selectedAtomId}
                selectedBondId={selectedBondId}
                onSelectAtom={(id) => setSelectedAtomId(id)}
                onSelectBond={(id) => setSelectedBondId(id)}
                showHydrogensMode="explicit"
                highlightMultipleBonds={highlightMultiple}
                heightClass="h-[200px]"
              />
            </div>

            {/* Molecular Info Card */}
            <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#343348]">
                  {activeBondData.name}
                </h3>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#D9F0E4] text-[#244A37]">
                  {activeBondData.saturation}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#343348]/80 leading-relaxed">
                {activeBondData.description}
              </p>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-white p-2.5 border border-[#343348]/8">
                  <div className="text-[#343348]/60">Rumus Umum</div>
                  <div className="font-bold text-[#343348] mt-0.5">
                    <FormulaText formula={activeBondData.generalFormula} />
                  </div>
                </div>
                <div className="rounded-xl bg-white p-2.5 border border-[#343348]/8">
                  <div className="text-[#343348]/60">Bentuk</div>
                  <div className="font-bold text-[#343348] mt-0.5">
                    {activeBondData.geometry}
                  </div>
                </div>
                <div className="rounded-xl bg-white p-2.5 border border-[#343348]/8">
                  <div className="text-[#343348]/60">Sudut Ikatan</div>
                  <div className="font-bold text-[#343348] mt-0.5">
                    {activeBondData.bondAngle}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Panel */}
        <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-[#343348]">
            Panel Perbandingan Alkana, Alkena, dan Alkuna
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#343348]/12 text-[#343348]/70">
                  <th className="py-2.5 pr-4 font-bold">Aspek Pembanding</th>
                  <th className="py-2.5 px-3 font-bold">Alkana</th>
                  <th className="py-2.5 px-3 font-bold">Alkena</th>
                  <th className="py-2.5 pl-3 font-bold">Alkuna</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#343348]/8 text-[#343348]/85">
                <tr>
                  <td className="py-2.5 pr-4 font-semibold">Jenis Ikatan C–C</td>
                  <td className="py-2.5 px-3">Semua tunggal (C–C)</td>
                  <td className="py-2.5 px-3">Min. 1 rangkap dua (C=C)</td>
                  <td className="py-2.5 pl-3">Min. 1 rangkap tiga (C≡C)</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold">Kejenuhan</td>
                  <td className="py-2.5 px-3">Hidrokarbon Jenuh</td>
                  <td className="py-2.5 px-3">Hidrokarbon Tak Jenuh</td>
                  <td className="py-2.5 pl-3">Hidrokarbon Tak Jenuh</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold">Rumus Umum</td>
                  <td className="py-2.5 px-3"><FormulaText formula="CnH2n+2" /></td>
                  <td className="py-2.5 px-3"><FormulaText formula="CnH2n" /></td>
                  <td className="py-2.5 pl-3"><FormulaText formula="CnH2n-2" /></td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold">Contoh (n = 2)</td>
                  <td className="py-2.5 px-3">Etana (<FormulaText formula="C2H6" />)</td>
                  <td className="py-2.5 px-3">Etena (<FormulaText formula="C2H4" />)</td>
                  <td className="py-2.5 pl-3">Etuna (<FormulaText formula="C2H2" />)</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold">Sudut & Geometri</td>
                  <td className="py-2.5 px-3">109,5° (Tetrahedral)</td>
                  <td className="py-2.5 px-3">120° (Trigonal Planar)</td>
                  <td className="py-2.5 pl-3">180° (Linear)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FEATURE B: CARBON CHAIN SHAPE EXPLORER */}
      <section className="lab-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#DCEBFA] flex items-center justify-center text-[#234469]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#343348]">
                B. Eksplorasi Bentuk Rantai Karbon (Alifatik, Alisiklik, Aromatik)
              </h2>
              <p className="text-xs sm:text-sm text-[#343348]/70">
                Klik setiap contoh molekul untuk membandingkan rantai terbuka lurus/bercabang, cincin jenuh, dan cincin aromatik.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-[#FFFCF6] p-1 border border-[#343348]/10 self-start">
            {([
              { id: 'both' as const, label: '2D + 3D', icon: <Sparkles className="w-3.5 h-3.5" /> },
              { id: '2d' as const, label: '2D', icon: <GitBranch className="w-3.5 h-3.5" /> },
              { id: '3d' as const, label: '3D', icon: <Box className="w-3.5 h-3.5" /> },
            ]).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setShapeViewMode(m.id)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  shapeViewMode === m.id
                    ? 'bg-[#343348] text-white'
                    : 'text-[#343348]/75 hover:bg-[#E9DDF8]/50'
                }`}
              >
                {m.icon} {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Molecular Cards Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MODULE2_SHAPE_PRESETS.map((item) => {
            const active = selectedShapeKey === item.key;
            const catBadge =
              item.category === 'Alifatik'
                ? 'bg-[#D9F0E4] text-[#244A37]'
                : item.category === 'Alisiklik'
                  ? 'bg-[#DCEBFA] text-[#234469]'
                  : 'bg-[#E9DDF8] text-[#4C327A]';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedShapeKey(item.key)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-white border-[#343348] shadow-md ring-2 ring-[#B9A3DD]/50'
                    : 'bg-[#FFFCF6] border-[#343348]/10 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${catBadge}`}>
                    {item.category}
                  </span>
                  <span className="text-xs font-bold text-[#343348]">
                    <FormulaText formula={item.formula} />
                  </span>
                </div>
                <div className="text-sm font-extrabold text-[#343348] mt-2">{item.name}</div>
                <div className="text-[11px] text-[#343348]/70 mt-0.5">{item.subCategory}</div>
              </button>
            );
          })}
        </div>

        {/* Visual Stage for Selected Chain Shape */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-7 grid gap-4 ${
              shapeViewMode === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {(shapeViewMode === 'both' || shapeViewMode === '2d') && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#343348]/60">
                  Struktur 2D ({activeShapeData.name})
                </div>
                <MoleculeViewer2D
                  graph={activeShapeData.graph}
                  showHydrogensMode="condensed"
                  heightClass="h-[300px]"
                />
              </div>
            )}
            {(shapeViewMode === 'both' || shapeViewMode === '3d') && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#343348]/60">
                  Model 3D Interaktif
                </div>
                <MoleculeViewer3D
                  graph={activeShapeData.graph}
                  showLabels={false}
                  heightClass="h-[300px]"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#6A5894]">
                  {activeShapeData.category} · {activeShapeData.subCategory}
                </span>
                <h3 className="text-lg font-extrabold text-[#343348] mt-0.5">
                  {activeShapeData.name}
                </h3>
              </div>
              <span className="px-3 py-1 rounded-xl bg-white border border-[#343348]/10 text-sm font-extrabold text-[#343348]">
                <FormulaText formula={activeShapeData.formula} />
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#343348]/85 leading-relaxed">
              {activeShapeData.description}
            </p>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#343348]">Karakteristik Utama:</div>
              <ul className="space-y-1.5">
                {activeShapeData.characteristics.map((c, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-[#343348]/85">
                    <CheckCircle2 className="w-4 h-4 text-[#569D77] shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            {activeShapeData.key === 'benzena' && (
              <div className="rounded-xl bg-[#E9DDF8]/70 border border-[#B9A3DD] p-3 text-xs text-[#343348]">
                <strong>Catatan Penting:</strong> Lingkaran putus-putus di tengah benzena melambangkan delokalisasi elektron π pada cincin aromatik, bukan sikloalkana tunggal.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* REFLECTION MINI-CHECK */}
      <section className="rounded-3xl bg-[#D9F0E4]/55 border border-[#A9CBB7] p-6 space-y-3">
        <h3 className="text-base font-extrabold text-[#343348]">
          Refleksi Singkat Modul 2
        </h3>
        <p className="text-sm text-[#343348]/85">
          Manakah pasangan senyawa berikut yang sama-sama memiliki rumus molekul <FormulaText formula="C4H10" /> tetapi berbeda bentuk rantai (lurus vs bercabang)?
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            'Butana dan Isobutana',
            'Sikloheksana dan Benzena',
            'Etana dan Etena',
          ].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setShapeCheckAns(opt)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                shapeCheckAns === opt
                  ? opt === 'Butana dan Isobutana'
                    ? 'bg-[#D9F0E4] border-[#569D77] text-[#244A37]'
                    : 'bg-[#FFE2D2] border-[#E69A73] text-[#632E18]'
                  : 'bg-white border-[#343348]/12 text-[#343348]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {shapeCheckAns && (
          <p className="text-xs font-medium text-[#343348]">
            {shapeCheckAns === 'Butana dan Isobutana'
              ? 'Benar! Butana (rantai lurus) dan isobutana / 2-metilpropana (rantai bercabang) sama-sama merupakan hidrokarbon alifatik dengan rumus C4H10.'
              : 'Kurang tepat. Coba bandingkan rumus molekul Butana dan Isobutana pada bagian Eksplorasi Bentuk Rantai di atas.'}
          </p>
        )}
      </section>
    </div>
  );
};
