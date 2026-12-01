import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Atom,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Info,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { CarbonDegree, MoleculeGraph } from '../types/chemistry';
import { InquiryBanner } from '../components/layout/InquiryBanner';
import { MoleculeBuilder } from '../components/molecule/MoleculeBuilder';
import { MODULE1_PRESETS } from '../chemistry/presets';
import {
  DEGREE_PASTEL_COLORS,
  getCarbonDegreeLabel,
  getDegreeDescription,
  validateMolecule,
} from '../chemistry/valence';

type SlotBond = 'none' | 'H' | 'C1' | 'C2' | 'C3';

const SLOT_ORDER: Record<SlotBond, number> = {
  none: 0,
  H: 1,
  C1: 1,
  C2: 2,
  C3: 3,
};

const SLOT_LABELS: Record<SlotBond, string> = {
  none: 'Elektron Bebas',
  H: 'Ikatan Tunggal H',
  C1: 'Ikatan Tunggal C–C',
  C2: 'Ikatan Rangkap Dua C=C',
  C3: 'Ikatan Rangkap Tiga C≡C',
};

export const CarbonExplorerPage: React.FC = () => {
  // Feature A: Carbon Atom Explorer state
  const [slots, setSlots] = useState<[SlotBond, SlotBond, SlotBond, SlotBond]>([
    'none',
    'none',
    'none',
    'none',
  ]);
  const [activeTool, setActiveTool] = useState<SlotBond>('C1');
  const [atomMsg, setAtomMsg] = useState<string | null>(null);

  // Feature B & C: Carbon Chain Builder & Classification Explorer state
  const [builderGraph, setBuilderGraph] = useState<MoleculeGraph>(MODULE1_PRESETS[1].graph);
  const [selectedAtomId, setSelectedAtomId] = useState<string | null>('C2');
  const [classificationMode, setClassificationMode] = useState<boolean>(true);
  const [reflectionAnswer, setReflectionAnswer] = useState<string | null>(null);

  const usedValence = slots.reduce((acc, s) => acc + SLOT_ORDER[s], 0);
  const remainingValence = Math.max(0, 4 - usedValence);

  const handleSlotClick = (slotIdx: number) => {
    setAtomMsg(null);
    const current = slots[slotIdx];
    const nextTool: SlotBond = current === activeTool ? 'none' : activeTool;
    const newTotal = usedValence - SLOT_ORDER[current] + SLOT_ORDER[nextTool];

    if (newTotal > 4) {
      setAtomMsg(
        `Tidak dapat memasang ${SLOT_LABELS[nextTool]}: total ikatan karbon akan menjadi ${newTotal} (melebihi valensi maksimum 4). Kosongkan ikatan lain terlebih dahulu.`
      );
      return;
    }

    const updated: [SlotBond, SlotBond, SlotBond, SlotBond] = [...slots] as [
      SlotBond,
      SlotBond,
      SlotBond,
      SlotBond,
    ];
    updated[slotIdx] = nextTool;
    setSlots(updated);
  };

  const validation = useMemo(() => validateMolecule(builderGraph), [builderGraph]);
  const selectedInfo = selectedAtomId ? validation.atomsInfo[selectedAtomId] : null;

  const degreeLegend: { key: CarbonDegree; title: string; rule: string }[] = [
    { key: 'primer', title: 'C Primer (1°)', rule: 'Mengikat 1 atom C lain' },
    { key: 'sekunder', title: 'C Sekunder (2°)', rule: 'Mengikat 2 atom C lain' },
    { key: 'tersier', title: 'C Tersier (3°)', rule: 'Mengikat 3 atom C lain' },
    { key: 'kuartener', title: 'C Kuartener (4°)', rule: 'Mengikat 4 atom C lain' },
  ];

  // Coordinates for the 4 bonding slots around central C (200, 150)
  const slotCoords = [
    { idx: 0, label: 'Atas', x: 200, y: 52, dirX: 0, dirY: -1 },
    { idx: 1, label: 'Kanan', x: 302, y: 150, dirX: 1, dirY: 0 },
    { idx: 2, label: 'Bawah', x: 200, y: 248, dirX: 0, dirY: 1 },
    { idx: 3, label: 'Kiri', x: 98, y: 150, dirX: -1, dirY: 0 },
  ];

  return (
    <div className="space-y-8">
      <InquiryBanner
        moduleBadge="Modul 1 · Kekhasan Atom Karbon"
        title="Eksplorasi Atom Karbon & Rantai Hidrokarbon"
        subtitle="Pelajari mengapa karbon sangat istimewa: memiliki 4 elektron valensi untuk membentuk 4 ikatan kovalen, beragam orde ikatan, rantai terbuka maupun tertutup, serta klasifikasi atom C primer hingga kuartener."
        stages={[
          { stage: 'Amati', summary: 'Amati 4 elektron valensi di sekeliling atom karbon.' },
          { stage: 'Eksplorasi', summary: 'Hubungkan ikatan tunggal, rangkap dua, dan rangkap tiga.' },
          { stage: 'Analisis', summary: 'Bangun rantai lurus, bercabang, dan siklik dengan valensi tepat.' },
          { stage: 'Latihan', summary: 'Klik atom karbon untuk menguji klasifikasi 1°, 2°, 3°, 4°.' },
          { stage: 'Refleksi', summary: 'Jawab pertanyaan refleksi singkat di akhir modul.' },
        ]}
        guidingQuestions={[
          {
            question: 'Mengapa atom karbon dapat membentuk tepat empat ikatan kovalen?',
            hint: 'Nomor atom karbon adalah 6 (konfigurasi elektron 2, 4). Karbon memiliki 4 elektron valensi sehingga membutuhkan 4 elektron tambahan untuk mencapai konfigurasi stabil oktet.',
          },
          {
            question: 'Bagaimana cara membedakan atom karbon tersier (3°) dan kuartener (4°)?',
            hint: 'Hitung jumlah atom karbon lain yang terikat langsung (bukan orde ikatannya dan bukan atom H). C tersier mengikat 3 atom C lain (sisa 1 H), sedangkan C kuartener mengikat 4 atom C lain (0 H).',
          },
        ]}
      />

      {/* LEARNING MATERIAL SECTION - MODUL 1 */}
      <section className="lab-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF2C9] flex items-center justify-center text-[#5C4612]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#343348]">
              Materi Inti: Mengapa Atom Karbon Begitu Istimewa?
            </h2>
            <p className="text-xs sm:text-sm text-[#343348]/70">
              Pahami 4 kekhasan utama atom karbon sebelum bereksperimen di laboratorium virtual di bawah.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#E9DDF8]/45 border border-[#B9A3DD]/50 p-4 space-y-2">
            <div className="text-sm font-extrabold text-[#343348]">
              1. Memiliki 4 Elektron Valensi (4 Tangan Ikatan)
            </div>
            <p className="text-xs sm:text-sm text-[#343348]/85 leading-relaxed">
              Atom karbon memiliki nomor atom 6 dengan konfigurasi elektron <strong>2, 4</strong>. Karena memiliki <strong>4 elektron valensi</strong> pada kulit terluarnya, karbon membutuhkan 4 elektron lagi agar stabil (oktet). Akibatnya, setiap atom C dapat membentuk tepat <strong>4 ikatan kovalen</strong> dengan atom H atau sesama atom C.
            </p>
          </div>

          <div className="rounded-2xl bg-[#DCEBFA]/55 border border-[#7FB2E6]/50 p-4 space-y-2">
            <div className="text-sm font-extrabold text-[#343348]">
              2. Membentuk Rantai Lurus, Bercabang & Tertutup
            </div>
            <p className="text-xs sm:text-sm text-[#343348]/85 leading-relaxed">
              Sesama atom C dapat saling berikatan kuat membentuk kerangka yang panjang. Rangkanya bisa berupa <strong>rantai terbuka (alifatik)</strong>—baik lurus maupun bercabang—atau <strong>rantai tertutup (siklik)</strong> membentuk cincin seperti segitiga, segiempat, hingga segienam.
            </p>
          </div>

          <div className="rounded-2xl bg-[#D9F0E4]/55 border border-[#A9CBB7]/60 p-4 space-y-2">
            <div className="text-sm font-extrabold text-[#343348]">
              3. Jenis Ikatan Tunggal, Rangkap Dua & Rangkap Tiga
            </div>
            <p className="text-xs sm:text-sm text-[#343348]/85 leading-relaxed">
              Dua atom karbon dapat berbagi 1 pasang elektron (<strong>ikatan tunggal C–C</strong>), 2 pasang elektron (<strong>ikatan rangkap dua C=C</strong>), atau 3 pasang elektron (<strong>ikatan rangkap tiga C≡C</strong>). Ingat: semakin banyak ikatan antar C, semakin sedikit sisa tangan untuk mengikat atom H.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFE2D2]/55 border border-[#E69A73]/50 p-4 space-y-2">
            <div className="text-sm font-extrabold text-[#343348]">
              4. Posisi Atom C: Primer, Sekunder, Tersier & Kuartener
            </div>
            <p className="text-xs sm:text-sm text-[#343348]/85 leading-relaxed">
              Atom C dikelompokkan dari jumlah <strong>atom C tetangga</strong> yang terikat langsung: <strong>Primer (1°)</strong> mengikat 1 C lain (pada alkana mengikat 3 H / <code>–CH₃</code>), <strong>Sekunder (2°)</strong> mengikat 2 C lain (<code>–CH₂–</code>), <strong>Tersier (3°)</strong> mengikat 3 C lain (<code>–CH–</code>), dan <strong>Kuartener (4°)</strong> mengikat 4 C lain (tanpa H).
            </p>
          </div>
        </div>
      </section>

      {/* SECTION A: CARBON ATOM EXPLORER */}
      <section className="lab-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E9DDF8] flex items-center justify-center text-[#5B3D8F]">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#343348]">
                A. Eksplorasi Atom Karbon (4 Elektron Valensi)
              </h2>
              <p className="text-xs sm:text-sm text-[#343348]/70">
                Panduan: Pilih tombol ikatan di sebelah kanan, lalu klik posisi <strong>+ Ikatan</strong> di sekitar atom C (atau klik lagi untuk melepas).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSlots(['none', 'none', 'none', 'none']);
              setAtomMsg(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FFFCF6] hover:bg-[#FFE2D2]/60 border border-[#343348]/10 text-[#343348] transition cursor-pointer self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Elektron
          </button>
        </div>

        <div className="rounded-2xl bg-[#FFFCF6] border border-[#B9A3DD]/40 px-4 py-2.5 flex items-center gap-2 text-xs text-[#343348]/85">
          <HelpCircle className="w-4 h-4 text-[#7D5AB8] shrink-0" />
          <span>
            <strong>Cara Kerja Lab A:</strong> Coba pasang 1 ikatan <code>C≡C</code> (memakai 3 dari 4 valensi), perhatikan hanya tersisa 1 posisi ikatan bebas untuk H atau C tunggal!
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Interactive SVG Carbon Atom */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#343348]/10 lab-grid-bg p-3">
              <svg viewBox="0 0 400 300" className="w-full h-[290px] select-none">
                {/* Valence orbit guide ring */}
                <circle
                  cx={200}
                  cy={150}
                  r={66}
                  fill="none"
                  stroke="#B9A3DD"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                />

                {/* 4 Bonding slots */}
                {slotCoords.map((sc) => {
                  const state = slots[sc.idx];
                  const cx = 200;
                  const cy = 150;
                  const nx = -sc.dirY;
                  const ny = sc.dirX;
                  const offsets =
                    state === 'C2'
                      ? [-5, 5]
                      : state === 'C3'
                        ? [-7.5, 0, 7.5]
                        : [0];

                  return (
                    <g
                      key={sc.idx}
                      onClick={() => handleSlotClick(sc.idx)}
                      className="cursor-pointer group"
                    >
                      {/* Bond lines when occupied */}
                      {state !== 'none' &&
                        offsets.map((off, idx) => (
                          <line
                            key={idx}
                            x1={cx + nx * off}
                            y1={cy + ny * off}
                            x2={sc.x + nx * off}
                            y2={sc.y + ny * off}
                            stroke={
                              state === 'C3'
                                ? '#D96B4F'
                                : state === 'C2'
                                  ? '#4E86C6'
                                  : state === 'C1'
                                    ? '#343348'
                                    : '#8A89A0'
                            }
                            strokeWidth={state === 'C3' ? 2.8 : 3.4}
                            strokeLinecap="round"
                          />
                        ))}

                      {/* Empty valence electron dot */}
                      {state === 'none' && (
                        <>
                          <circle
                            cx={200 + sc.dirX * 42}
                            cy={150 + sc.dirY * 42}
                            r={5.5}
                            fill="#7D5AB8"
                          />
                          <circle
                            cx={sc.x}
                            cy={sc.y}
                            r={23}
                            fill="#FFFFFF"
                            stroke="#B9A3DD"
                            strokeDasharray="4 3"
                            strokeWidth={2}
                          />
                          <text
                            x={sc.x}
                            y={sc.y + 4}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="#6A5894"
                          >
                            + Ikatan
                          </text>
                        </>
                      )}

                      {/* Attached Atom Node */}
                      {state !== 'none' && (
                        <>
                          <circle
                            cx={sc.x}
                            cy={sc.y}
                            r={22}
                            fill={
                              state === 'H'
                                ? '#FFFFFF'
                                : state === 'C1'
                                  ? '#D9F0E4'
                                  : state === 'C2'
                                    ? '#DCEBFA'
                                    : '#FFE2D2'
                            }
                            stroke="#343348"
                            strokeWidth={2.2}
                          />
                          <text
                            x={sc.x}
                            y={sc.y + 5}
                            textAnchor="middle"
                            fontSize="15"
                            fontWeight="800"
                            fill="#343348"
                          >
                            {state === 'H' ? 'H' : 'C'}
                          </text>
                          {state !== 'H' && (
                            <text
                              x={sc.x}
                              y={sc.y + 34}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="700"
                              fill="#5A5972"
                            >
                              {state === 'C1' ? 'Tunggal' : state === 'C2' ? 'Rangkap 2' : 'Rangkap 3'}
                            </text>
                          )}
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Central Carbon Atom */}
                <circle
                  cx={200}
                  cy={150}
                  r={30}
                  fill="#343348"
                  stroke="#E9DDF8"
                  strokeWidth={4}
                />
                <text
                  x={200}
                  y={156}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="800"
                  fill="#FFFCF6"
                >
                  C
                </text>
              </svg>
            </div>
          </div>

          {/* Controls & Live Valence Readout */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#343348] mb-2">
                1. Pilih Jenis Ikatan untuk Dipasang:
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'C1' as const, label: 'C–C Tunggal', sub: 'Pakai 1 valensi', color: 'bg-[#D9F0E4]' },
                  { id: 'C2' as const, label: 'C=C Rangkap 2', sub: 'Pakai 2 valensi', color: 'bg-[#DCEBFA]' },
                  { id: 'C3' as const, label: 'C≡C Rangkap 3', sub: 'Pakai 3 valensi', color: 'bg-[#FFE2D2]' },
                  { id: 'H' as const, label: 'C–H Hidrogen', sub: 'Pakai 1 valensi', color: 'bg-[#FFF2C9]' },
                ]).map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveTool(tool.id)}
                    className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                      activeTool === tool.id
                        ? `${tool.color} border-[#343348] shadow-xs`
                        : 'bg-[#FFFCF6] border-[#343348]/10 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-[#343348]">{tool.label}</div>
                    <div className="text-[11px] text-[#343348]/70 mt-0.5">{tool.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Valence Meter */}
            <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#343348]">Status Valensi Karbon</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E9DDF8] text-[#343348]">
                  Terpakai {usedValence} / 4
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-3 rounded-full transition ${
                      i < usedValence ? 'bg-[#7D5AB8]' : 'bg-[#E9DDF8]/60'
                    }`}
                  />
                ))}
              </div>

              <p className="text-xs text-[#343348]/80 leading-relaxed">
                {remainingValence === 0 ? (
                  <span className="font-semibold text-[#244A37]">
                    Keempat valensi karbon sudah terpenuhi! Atom C ini stabil dengan konfigurasi oktet (8 elektron di kulit terluar).
                  </span>
                ) : (
                  <span>
                    Tersisa <strong>{remainingValence} posisi ikatan</strong> (elektron valensi bebas). Klik lingkaran putus-putus pada diagram untuk membentuk ikatan.
                  </span>
                )}
              </p>
            </div>

            {atomMsg && (
              <div className="flex items-start gap-2 rounded-2xl bg-[#FFE2D2] border border-[#E69A73] p-3 text-xs font-medium text-[#632E18]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{atomMsg}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION B & C: CARBON CHAIN BUILDER + CLASSIFICATION EXPLORER */}
      <section className="lab-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D9F0E4] flex items-center justify-center text-[#244A37]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#343348]">
                B & C. Pembangun Rantai Karbon & Klasifikasi Atom Karbon
              </h2>
              <p className="text-xs sm:text-sm text-[#343348]/70">
                Rangkai rantai lurus, bercabang, atau siklik, lalu klik atom C untuk melihat jenis C primer, sekunder, tersier, dan kuartener.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setClassificationMode((m) => !m)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold border transition cursor-pointer self-start ${
              classificationMode
                ? 'bg-[#E9DDF8] border-[#B9A3DD] text-[#343348]'
                : 'bg-white border-[#343348]/12 text-[#343348]/75'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {classificationMode ? 'Pewarnaan Klasifikasi C: Aktif' : 'Aktifkan Warna Klasifikasi C'}
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Interactive Builder */}
          <div className="xl:col-span-8">
            <MoleculeBuilder
              graph={builderGraph}
              onChange={setBuilderGraph}
              selectedAtomId={selectedAtomId}
              onSelectAtom={setSelectedAtomId}
              colorByDegree={classificationMode}
              allowCycles={true}
              presets={MODULE1_PRESETS}
            />
          </div>

          {/* Classification Inspector Panel */}
          <div className="xl:col-span-4 space-y-4">
            <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[#7D5AB8]" />
                <h3 className="text-sm font-bold text-[#343348]">
                  Inspeksi Klasifikasi Atom C
                </h3>
              </div>

              {selectedInfo ? (
                <div className="space-y-3">
                  <div
                    className="rounded-xl p-3.5 border"
                    style={{
                      backgroundColor: DEGREE_PASTEL_COLORS[selectedInfo.degree].fill,
                      borderColor: DEGREE_PASTEL_COLORS[selectedInfo.degree].border,
                      color: DEGREE_PASTEL_COLORS[selectedInfo.degree].text,
                    }}
                  >
                    <div className="text-xs font-semibold uppercase tracking-wide opacity-80">
                      Atom Terpilih: {selectedInfo.atomId}
                    </div>
                    <div className="text-lg font-extrabold mt-0.5">
                      {getCarbonDegreeLabel(selectedInfo.degree)}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#343348]/85 leading-relaxed">
                    {getDegreeDescription(
                      selectedInfo.degree,
                      selectedInfo.carbonNeighbors.length,
                      selectedInfo.implicitHydrogens
                    )}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-white p-2.5 border border-[#343348]/8">
                      <div className="text-[#343348]/60">Tetangga Karbon</div>
                      <div className="font-bold text-[#343348] mt-0.5">
                        {selectedInfo.carbonNeighbors.length > 0
                          ? `${selectedInfo.carbonNeighbors.length} atom (${selectedInfo.carbonNeighbors.join(', ')})`
                          : '0 atom'}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 border border-[#343348]/8">
                      <div className="text-[#343348]/60">Atom H Terikat</div>
                      <div className="font-bold text-[#343348] mt-0.5">
                        {selectedInfo.implicitHydrogens} atom H
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#343348]/70">
                  Klik salah satu atom karbon pada struktur molekul untuk memeriksa klasifikasinya.
                </p>
              )}
            </div>

            {/* Pastel Degree Legend & Counts */}
            <div className="rounded-2xl bg-white border border-[#343348]/10 p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#343348]/65">
                Rekap Klasifikasi pada Molekul Ini
              </h3>
              <div className="space-y-2">
                {degreeLegend.map((item) => {
                  const style = DEGREE_PASTEL_COLORS[item.key];
                  const count = validation.degreeCounts[item.key];
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between rounded-xl px-3 py-2 border border-[#343348]/8"
                      style={{ backgroundColor: `${style.fill}90` }}
                    >
                      <div>
                        <div className="text-xs font-bold text-[#343348]">{item.title}</div>
                        <div className="text-[11px] text-[#343348]/70">{item.rule}</div>
                      </div>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: style.border }}
                      >
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REFLECTION CHECK */}
      <section className="rounded-3xl bg-[#FFF2C9]/60 border border-[#E4BD5A]/60 p-6 space-y-3">
        <h3 className="text-base font-extrabold text-[#343348]">
          Refleksi Singkat Modul 1
        </h3>
        <p className="text-sm text-[#343348]/85">
          Pada contoh molekul <strong>Propena (CH₂=CH–CH₃)</strong>, atom C ujung yang memiliki ikatan rangkap dua (=) hanya mengikat 1 atom karbon tetangga. Termasuk jenis karbon apakah atom C tersebut?
        </p>
        <div className="flex flex-wrap gap-2">
          {['C Primer (1°)', 'C Sekunder (2°)', 'C Tersier (3°)'].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setReflectionAnswer(opt)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                reflectionAnswer === opt
                  ? opt === 'C Primer (1°)'
                    ? 'bg-[#D9F0E4] border-[#569D77] text-[#244A37]'
                    : 'bg-[#FFE2D2] border-[#E69A73] text-[#632E18]'
                  : 'bg-white border-[#343348]/12 text-[#343348] hover:bg-white/80'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {reflectionAnswer && (
          <div className="flex items-start gap-2 text-xs font-medium text-[#343348] pt-1">
            <CheckCircle2 className="w-4 h-4 text-[#569D77] shrink-0 mt-0.5" />
            <span>
              {reflectionAnswer === 'C Primer (1°)'
                ? 'Tepat sekali! Klasifikasi C dihitung dari jumlah atom karbon tetangga yang terikat langsung (1 atom C lain), bukan dari jumlah garis ikatannya.'
                : 'Belum tepat. Ingat: orde ikatan rangkap dua tetap hanya menghubungkan atom C itu dengan 1 atom karbon lain, sehingga tetap tergolong C Primer (1°).'}
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
