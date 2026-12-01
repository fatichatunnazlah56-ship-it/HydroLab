import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  GitBranch,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Tag,
  Trophy,
} from 'lucide-react';
import type { MoleculeGraph } from '../types/chemistry';
import { InquiryBanner } from '../components/layout/InquiryBanner';
import { MoleculeBuilder } from '../components/molecule/MoleculeBuilder';
import { MoleculeViewer2D } from '../components/molecule/MoleculeViewer2D';
import { FormulaText } from '../components/ui/FormulaText';
import { generateIupacName } from '../chemistry/iupac';
import { canAddCarbonTo, validateMolecule } from '../chemistry/valence';
import { findNext2DPosition } from '../chemistry/layout';
import { MODULE3_PRESETS } from '../chemistry/presets';
import { NAMING_CHALLENGES } from '../data/namingChallenges';

export const IupacLabPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'tutorial' | 'challenge'>('simulator');

  // Simulator state
  const [simGraph, setSimGraph] = useState<MoleculeGraph>(MODULE3_PRESETS[0].graph);
  const [selectedAtomId, setSelectedAtomId] = useState<string | null>('C2');
  const [branchFeedback, setBranchFeedback] = useState<string | null>(null);

  // Challenge state
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [ansChain, setAnsChain] = useState('');
  const [ansDir, setAnsDir] = useState('');
  const [ansSub, setAnsSub] = useState('');
  const [ansName, setAnsName] = useState('');
  const [submittedChallenge, setSubmittedChallenge] = useState(false);

  const iupacResult = useMemo(() => generateIupacName(simGraph), [simGraph]);
  const simValidation = useMemo(() => validateMolecule(simGraph), [simGraph]);

  const handleQuickAddAlkyl = (carbonsCount: 1 | 2) => {
    setBranchFeedback(null);
    const parentId = selectedAtomId ?? simGraph.atoms[0]?.id;
    if (!parentId) return;
    if (simGraph.atoms.length + carbonsCount > 12) {
      setBranchFeedback('Jumlah atom C melebihi batas kanvas 12 atom.');
      return;
    }
    const parent = simGraph.atoms.find((a) => a.id === parentId);
    if (!parent) return;

    const check = canAddCarbonTo(simGraph, parent.id, 1);
    if (!check.ok) {
      setBranchFeedback(check.reason!);
      return;
    }

    let nextAtoms = [...simGraph.atoms];
    let nextBonds = [...simGraph.bonds];

    const makeId = (prefix: string, used: Set<string>) => {
      let n = 1;
      while (used.has(`${prefix}${n}`)) n++;
      const res = `${prefix}${n}`;
      used.add(res);
      return res;
    };

    const usedAtomIds = new Set(nextAtoms.map((a) => a.id));
    const usedBondIds = new Set(nextBonds.map((b) => b.id));

    let currParent = parent;
    for (let i = 0; i < carbonsCount; i++) {
      const pos = findNext2DPosition(nextAtoms, currParent, nextBonds);
      const newAtomId = makeId('C', usedAtomIds);
      const newBondId = makeId('b', usedBondIds);
      const newAtom = { id: newAtomId, x: pos.x, y: pos.y };
      nextAtoms.push(newAtom);
      nextBonds.push({ id: newBondId, from: currParent.id, to: newAtomId, order: 1 });
      currParent = newAtom;
    }

    setSimGraph({ atoms: nextAtoms, bonds: nextBonds });
  };

  const currentChallenge = NAMING_CHALLENGES[challengeIdx];
  const challengeErrors = useMemo(() => {
    const errs: string[] = [];
    if (ansChain !== currentChallenge.correctChain) {
      errs.push('Langkah 1 (Rantai Utama Terpanjang) belum tepat.');
    }
    if (ansDir !== currentChallenge.correctDirection) {
      errs.push('Langkah 2 (Arah Penomoran Rantai) perlu diperbaiki.');
    }
    if (ansSub !== currentChallenge.correctSubstituent) {
      errs.push('Langkah 3 (Identifikasi Gugus Alkil/Cabang) belum sesuai.');
    }
    if (ansName !== currentChallenge.correctName) {
      errs.push('Langkah 4 (Nama Lengkap IUPAC) belum tepat.');
    }
    return errs;
  }, [ansChain, ansDir, ansSub, ansName, currentChallenge]);

  const resetChallengeAnswers = () => {
    setAnsChain('');
    setAnsDir('');
    setAnsSub('');
    setAnsName('');
    setSubmittedChallenge(false);
  };

  const selectChallenge = (idx: number) => {
    setChallengeIdx(idx);
    resetChallengeAnswers();
  };

  return (
    <div className="space-y-8">
      <InquiryBanner
        moduleBadge="Modul 3 · Tata Nama IUPAC Hidrokarbon"
        title="Lab Tata Nama IUPAC Interaktif"
        subtitle="Bangun struktur hidrokarbon rantai terbuka, tentukan rantai induk terpanjang, prioritas penomoran ikatan rangkap dan cabang alkil, serta uji kemampuanmu pada Tantangan Tata Nama."
        stages={[
          { stage: 'Amati', summary: 'Amati bagaimana rantai utama dan nomor atom C muncul otomatis.' },
          { stage: 'Eksplorasi', summary: 'Tambahkan cabang metil/etil atau ubah ikatan rangkap di simulator.' },
          { stage: 'Analisis', summary: 'Ikuti 4 langkah sistematis penamaan IUPAC secara real time.' },
          { stage: 'Latihan', summary: 'Selesaikan Tantangan Tata Nama dari level pemula hingga mahir.' },
          { stage: 'Refleksi', summary: 'Pahami mengapa arah penomoran memengaruhi nama senyawa.' },
        ]}
        guidingQuestions={[
          {
            question: 'Mengapa arah penomoran rantai utama sangat penting dalam tata nama IUPAC?',
            hint: 'Arah penomoran menentukan posisi (angka) ikatan rangkap dan cabang. Aturan IUPAC mewajibkan ikatan rangkap (untuk alkena/alkuna) atau cabang (untuk alkana) mendapat nomor sekecil mungkin.',
          },
          {
            question: 'Apa yang terjadi jika rantai terpanjang tidak memuat ikatan rangkap dua (C=C)?',
            hint: 'Pada alkena dan alkuna, rantai utama wajib melewati ikatan rangkap meskipun ada rantai jenuh lain yang lebih panjang.',
          },
        ]}
        accentBg="from-[#DCEBFA]/60 via-[#E9DDF8]/50 to-[#D9F0E4]/50"
      />

      {/* LEARNING MATERIAL SUMMARY - MODUL 3 */}
      <section className="lab-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E9DDF8] flex items-center justify-center text-[#5B3D8F]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#343348]">
              Materi Inti: 4 Aturan Emas Tata Nama IUPAC Hidrokarbon
            </h2>
            <p className="text-xs sm:text-sm text-[#343348]/70">
              Ringkasan cepat yang dipakai oleh Simulator IUPAC dan perlu kamu kuasai sebelum mengerjakan tantangan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
          <div className="rounded-2xl bg-[#D9F0E4]/55 border border-[#A9CBB7]/50 p-3.5 space-y-1">
            <div className="font-extrabold text-[#244A37]">1. Rantai Utama Terpanjang</div>
            <p className="text-[#343348]/85 text-xs leading-relaxed">
              Pilih rantai C terpanjang yang bersambung. Jika ada ikatan rangkap (<code>C=C</code> / <code>C≡C</code>), rantai utama <strong>wajib melewati ikatan rangkap</strong> tersebut.
            </p>
          </div>
          <div className="rounded-2xl bg-[#DCEBFA]/60 border border-[#7FB2E6]/50 p-3.5 space-y-1">
            <div className="font-extrabold text-[#234469]">2. Arah Penomoran Terkecil</div>
            <p className="text-[#343348]/85 text-xs leading-relaxed">
              Pada alkena/alkuna, ujung terdekat <strong>ikatan rangkap</strong> diberi nomor 1. Pada alkana, ujung terdekat <strong>cabang</strong> mendapat nomor terkecil.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFF2C9]/65 border border-[#E4BD5A]/50 p-3.5 space-y-1">
            <div className="font-extrabold text-[#5C4612]">3. Kenali Gugus Alkil</div>
            <p className="text-[#343348]/85 text-xs leading-relaxed">
              Cabang disebut alkil: <strong>Metil</strong> (–CH₃), <strong>Etil</strong> (–C₂H₅), <strong>Propil</strong> (–C₃H₇), <strong>Butil</strong> (–C₄H₉). Cabang sama digabung dengan <em>di-, tri-, tetra-</em>.
            </p>
          </div>
          <div className="rounded-2xl bg-[#E9DDF8]/65 border border-[#B9A3DD]/50 p-3.5 space-y-1">
            <div className="font-extrabold text-[#4C327A]">4. Susun Sesuai Abjad</div>
            <p className="text-[#343348]/85 text-xs leading-relaxed">
              Format: <code>[nomor]-[cabang]-[nomor rangkap]-[induk]</code>. Cabang berbeda diurutkan abjad: <em>butil → etil → metil → propil</em>.
            </p>
          </div>
        </div>
      </section>

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        {([
          { id: 'simulator' as const, label: 'Simulator Tata Nama IUPAC', icon: <FlaskConical className="w-4 h-4" /> },
          { id: 'tutorial' as const, label: 'Tutorial & Daftar Alkil', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'challenge' as const, label: 'Tantangan Tata Nama', icon: <Trophy className="w-4 h-4" /> },
        ]).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold border transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#343348] text-white border-[#343348] shadow-sm'
                : 'bg-white text-[#343348] border-[#343348]/10 hover:bg-[#E9DDF8]/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: IUPAC NAMING SIMULATOR */}
      {activeTab === 'simulator' && (
        <section className="lab-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#343348]">
                A. Simulator Tata Nama IUPAC
              </h2>
              <p className="text-xs sm:text-sm text-[#343348]/70">
                Klik atom karbon pada kanvas lalu tambahkan atom C atau gugus cabang alkil. Rantai utama disorot hijau dan nomor atom tampil otomatis.
              </p>
            </div>

            {/* Quick Branch Adder */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#343348]/70">
                Tambah cabang pada {selectedAtomId ?? 'C1'}:
              </span>
              <button
                type="button"
                onClick={() => handleQuickAddAlkyl(1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFF2C9] hover:bg-[#f7e2a1] text-[#5C4612] border border-[#E4BD5A]/60 transition cursor-pointer"
              >
                <GitBranch className="w-3.5 h-3.5" /> + Metil (–CH₃)
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddAlkyl(2)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#DCEBFA] hover:bg-[#c5dff7] text-[#234469] border border-[#7FB2E6]/60 transition cursor-pointer"
              >
                <GitBranch className="w-3.5 h-3.5" /> + Etil (–C₂H₅)
              </button>
            </div>
          </div>

          {branchFeedback && (
            <div className="flex items-center gap-2 rounded-xl bg-[#FFE2D2] border border-[#E69A73] px-4 py-2.5 text-xs font-medium text-[#632E18]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{branchFeedback}</span>
            </div>
          )}

          <div className="rounded-2xl bg-[#FFFCF6] border border-[#A9CBB7]/60 px-4 py-2.5 flex items-center gap-2 text-xs text-[#343348]/85">
            <HelpCircle className="w-4 h-4 text-[#569D77] shrink-0" />
            <span>
              <strong>Panduan Simulator:</strong> Klik atom karbon mana saja pada kanvas, lalu gunakan tombol <strong>+ Tambah Atom C</strong>, <strong>+ Metil (–CH₃)</strong>, atau <strong>+ Etil (–C₂H₅)</strong>. Rantai utama tersorot warna hijau mint dan nomor karbon 1, 2, 3... diperbarui otomatis bersama nama IUPAC di sebelah kanan!
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Builder Canvas */}
            <div className="xl:col-span-7">
              <MoleculeBuilder
                graph={simGraph}
                onChange={setSimGraph}
                selectedAtomId={selectedAtomId}
                onSelectAtom={setSelectedAtomId}
                parentChainIds={iupacResult.supported ? iupacResult.parentChainIds : undefined}
                numberingMap={iupacResult.supported ? iupacResult.numberingMap : undefined}
                allowCycles={false}
                presets={MODULE3_PRESETS}
              />
            </div>

            {/* Step-by-Step IUPAC Output */}
            <div className="xl:col-span-5 space-y-4">
              {iupacResult.supported ? (
                <>
                  <div className="rounded-2xl bg-gradient-to-br from-[#E9DDF8]/80 via-[#DCEBFA]/70 to-[#D9F0E4]/70 border border-[#343348]/12 p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B3D8F]">
                        <Tag className="w-3.5 h-3.5" /> Nama IUPAC Sistematis
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/90 text-[#343348]">
                        {iupacResult.family} · <FormulaText formula={simValidation.formula} />
                      </span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#343348] break-words">
                      {iupacResult.iupacName}
                    </div>
                    {iupacResult.modernIupacName &&
                      iupacResult.modernIupacName !== iupacResult.iupacName && (
                        <div className="text-xs text-[#343348]/75">
                          Penulisan IUPAC-2013: <strong className="font-mono">{iupacResult.modernIupacName}</strong>
                        </div>
                      )}
                  </div>

                  {/* Step-by-Step Cards */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#343348]/65">
                      Proses Penamaan Langkah demi Langkah
                    </h3>
                    {iupacResult.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-3.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#343348]">{step.title}</span>
                          {step.highlight && (
                            <span className="px-2 py-0.5 rounded-lg bg-[#E9DDF8]/80 text-[11px] font-bold text-[#4C327A] shrink-0">
                              {step.highlight}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#343348]/80 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl bg-[#FFE2D2]/80 border border-[#E69A73] p-5 space-y-2 text-[#632E18]">
                  <div className="flex items-center gap-2 font-extrabold text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    Struktur di Luar Cakupan Simulator Dasar
                  </div>
                  <p className="text-xs leading-relaxed">{iupacResult.reason}</p>
                  <p className="text-xs opacity-80">
                    Tips: Pastikan struktur berupa rantai terbuka (alifatik) dengan paling banyak 1 ikatan rangkap dua atau tiga, dan cabang alkil dasar (metil, etil, propil, butil).
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: TUTORIAL & ALKYL REFERENCE */}
      {activeTab === 'tutorial' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Parent Chain Prefixes */}
            <div className="lab-card p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#343348]">
                1. Awalan Rantai Karbon Utama (C₁ – C₁₀)
              </h2>
              <p className="text-xs text-[#343348]/75">
                Jumlah atom karbon pada rantai terpanjang menentukan awalan nama induk, lalu diberi akhiran <strong>-ana</strong> (alkana), <strong>-ena</strong> (alkena), atau <strong>-una</strong> (alkuna).
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { n: 1, root: 'met-', ex: 'metana' },
                  { n: 2, root: 'et-', ex: 'etana' },
                  { n: 3, root: 'prop-', ex: 'propana' },
                  { n: 4, root: 'but-', ex: 'butana' },
                  { n: 5, root: 'pent-', ex: 'pentana' },
                  { n: 6, root: 'heks-', ex: 'heksana' },
                  { n: 7, root: 'hept-', ex: 'heptana' },
                  { n: 8, root: 'okt-', ex: 'oktana' },
                  { n: 9, root: 'non-', ex: 'nonana' },
                  { n: 10, root: 'dek-', ex: 'dekana' },
                ].map((item) => (
                  <div
                    key={item.n}
                    className="rounded-xl bg-[#FFFCF6] border border-[#343348]/10 p-2.5 text-center"
                  >
                    <div className="text-[11px] font-bold text-[#6A5894]">C{item.n}</div>
                    <div className="text-sm font-extrabold text-[#343348]">{item.root}</div>
                    <div className="text-[11px] text-[#343348]/65">{item.ex}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alkyl Substituents */}
            <div className="lab-card p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#343348]">
                2. Gugus Alkil (Cabang) Utama
              </h2>
              <p className="text-xs text-[#343348]/75">
                Gugus alkil terbentuk dari alkana yang kehilangan 1 atom H. Akhiran <em>-ana</em> diganti menjadi <strong>-il</strong>.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { name: 'Metil', formula: '–CH3', desc: '1 atom C cabang', bg: 'bg-[#FFF2C9]/70' },
                  { name: 'Etil', formula: '–C2H5', desc: '2 atom C cabang (–CH₂–CH₃)', bg: 'bg-[#DCEBFA]/70' },
                  { name: 'Propil', formula: '–C3H7', desc: '3 atom C lurus (–CH₂–CH₂–CH₃)', bg: 'bg-[#D9F0E4]/70' },
                  { name: 'Butil', formula: '–C4H9', desc: '4 atom C lurus (–CH₂–CH₂–CH₂–CH₃)', bg: 'bg-[#E9DDF8]/70' },
                ].map((alk) => (
                  <div
                    key={alk.name}
                    className={`rounded-2xl ${alk.bg} border border-[#343348]/10 p-3.5`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#343348]">{alk.name}</span>
                      <span className="px-2 py-0.5 rounded-lg bg-white/90 text-xs font-bold text-[#343348]">
                        <FormulaText formula={alk.formula} />
                      </span>
                    </div>
                    <p className="text-xs text-[#343348]/75 mt-1">{alk.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5 Core IUPAC Steps */}
          <div className="lab-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#343348]">
              3. Aturan Langkah Penamaan IUPAC
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {[
                {
                  step: 'Langkah 1',
                  title: 'Pilih Rantai Terpanjang',
                  text: 'Cari rantai C terpanjang. Jika ada ikatan C=C atau C≡C, rantai utama wajib melewati ikatan rangkap tersebut.',
                },
                {
                  step: 'Langkah 2',
                  title: 'Tentukan Arah Nomor',
                  text: 'Untuk alkena/alkuna, ujung terdekat ikatan rangkap mendapat nomor terkecil. Untuk alkana, ujung terdekat cabang.',
                },
                {
                  step: 'Langkah 3',
                  title: 'Identifikasi Cabang',
                  text: 'Catat nomor atom C tempat cabang terikat dan nama gugus alkilnya (metil, etil, propil, butil).',
                },
                {
                  step: 'Langkah 4',
                  title: 'Gabung Cabang Sejenis',
                  text: 'Gunakan awalan di- (2), tri- (3), tetra- (4) jika ada cabang yang sama, dipisah tanda koma (misal 2,3-dimetil).',
                },
                {
                  step: 'Langkah 5',
                  title: 'Urutkan Sesuai Abjad',
                  text: 'Cabang berbeda diurutkan menurut abjad nama dasarnya (butil → etil → metil → propil) tanpa memperhitungkan di-/tri-.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-1.5"
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E9DDF8] text-[#4C327A]">
                    {item.step}
                  </span>
                  <div className="text-sm font-extrabold text-[#343348]">{item.title}</div>
                  <p className="text-xs text-[#343348]/80 leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: NAMING CHALLENGE */}
      {activeTab === 'challenge' && (
        <section className="lab-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#343348]">
                B. Tantangan Tata Nama IUPAC
              </h2>
              <p className="text-xs sm:text-sm text-[#343348]/70">
                Selesaikan penamaan secara bertahap dari level Pemula hingga Mahir.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {NAMING_CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChallenge(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    idx === challengeIdx
                      ? 'bg-[#B9A3DD] text-white border-[#B9A3DD]'
                      : 'bg-[#FFFCF6] text-[#343348] border-[#343348]/10 hover:bg-[#E9DDF8]/50'
                  }`}
                >
                  #{idx + 1} · {ch.level}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Structure Viewer */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FFF2C9] text-[#5C4612]">
                  Level: {currentChallenge.level}
                </span>
                <span className="text-xs font-semibold text-[#343348]/65">
                  {currentChallenge.title}
                </span>
              </div>

              <MoleculeViewer2D
                graph={currentChallenge.graph}
                showHydrogensMode="condensed"
                heightClass="h-[290px]"
              />

              <div className="rounded-2xl bg-[#DCEBFA]/55 border border-[#7FB2E6]/40 p-3.5 text-xs text-[#234469]">
                <strong>Petunjuk:</strong> {currentChallenge.hint}
              </div>
            </div>

            {/* 4-Step Interactive Exercise */}
            <div className="lg:col-span-7 space-y-4">
              {/* Step 1 */}
              <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-2">
                <div className="text-xs font-extrabold text-[#343348]">
                  1. Tentukan Rantai Karbon Utama Terpanjang:
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentChallenge.chainOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setAnsChain(opt);
                        setSubmittedChallenge(false);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        ansChain === opt
                          ? 'bg-[#E9DDF8] border-[#7D5AB8] text-[#343348]'
                          : 'bg-white border-[#343348]/12 text-[#343348]/80 hover:bg-white/70'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-2">
                <div className="text-xs font-extrabold text-[#343348]">
                  2. Pilih Arah Penomoran yang Benar:
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentChallenge.directionOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setAnsDir(opt);
                        setSubmittedChallenge(false);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        ansDir === opt
                          ? 'bg-[#DCEBFA] border-[#4E86C6] text-[#234469]'
                          : 'bg-white border-[#343348]/12 text-[#343348]/80 hover:bg-white/70'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-2">
                <div className="text-xs font-extrabold text-[#343348]">
                  3. Identifikasi Gugus Alkil (Cabang):
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentChallenge.substituentOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setAnsSub(opt);
                        setSubmittedChallenge(false);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        ansSub === opt
                          ? 'bg-[#D9F0E4] border-[#569D77] text-[#244A37]'
                          : 'bg-white border-[#343348]/12 text-[#343348]/80 hover:bg-white/70'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 4 */}
              <div className="rounded-2xl bg-[#FFFCF6] border border-[#343348]/10 p-4 space-y-2">
                <div className="text-xs font-extrabold text-[#343348]">
                  4. Susun Nama IUPAC Lengkap:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentChallenge.nameOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setAnsName(opt);
                        setSubmittedChallenge(false);
                      }}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-left transition cursor-pointer ${
                        ansName === opt
                          ? 'bg-[#343348] border-[#343348] text-white'
                          : 'bg-white border-[#343348]/12 text-[#343348] hover:bg-[#FFF2C9]/60'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit & Feedback */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!ansChain || !ansDir || !ansSub || !ansName}
                  onClick={() => setSubmittedChallenge(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#343348] hover:bg-[#494766] disabled:opacity-40 text-white text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-4 h-4" /> Periksa Jawaban
                </button>

                <button
                  type="button"
                  onClick={resetChallengeAnswers}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#FFE2D2]/50 border border-[#343348]/12 text-xs font-bold text-[#343348] transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Coba Lagi
                </button>
              </div>

              {submittedChallenge && (
                <div
                  className={`rounded-2xl p-4 border space-y-2 ${
                    challengeErrors.length === 0
                      ? 'bg-[#D9F0E4]/80 border-[#569D77] text-[#244A37]'
                      : 'bg-[#FFE2D2]/85 border-[#E69A73] text-[#632E18]'
                  }`}
                >
                  {challengeErrors.length === 0 ? (
                    <>
                      <div className="flex items-center gap-2 font-extrabold text-sm">
                        <CheckCircle2 className="w-5 h-5" />
                        Hebat! Semua langkah dan nama IUPAC benar: {currentChallenge.correctName}
                      </div>
                      <p className="text-xs leading-relaxed">{currentChallenge.explanation}</p>
                      {challengeIdx < NAMING_CHALLENGES.length - 1 && (
                        <button
                          type="button"
                          onClick={() => selectChallenge(challengeIdx + 1)}
                          className="mt-1 px-4 py-2 rounded-xl bg-white text-xs font-bold text-[#244A37] border border-[#569D77]/40 hover:bg-[#FFFCF6] transition cursor-pointer"
                        >
                          Lanjut ke Tantangan #{challengeIdx + 2} →
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 font-extrabold text-sm">
                        <AlertCircle className="w-5 h-5" />
                        Ada langkah yang masih perlu diperbaiki:
                      </div>
                      <ul className="list-disc pl-5 text-xs space-y-1">
                        {challengeErrors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                      <p className="text-xs opacity-90">
                        Silakan ubah pilihan pada langkah di atas lalu klik Periksa Jawaban lagi.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
