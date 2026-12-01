import React from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  Layers,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { NavPage } from '../types/chemistry';
import { FormulaText } from '../components/ui/FormulaText';

interface HomePageProps {
  onNavigate: (page: NavPage) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const objectives = [
    'Memahami kekhasan atom karbon dengan 4 elektron valensi dalam membentuk ikatan kovalen dan berbagai jenis rantai.',
    'Mengidentifikasi atom karbon primer (1°), sekunder (2°), tersier (3°), dan kuartener (4°) secara visual.',
    'Membedakan hidrokarbon alkana, alkena, dan alkuna serta bentuk rantai alifatik, alisiklik, dan aromatik dalam tampilan 2D dan 3D.',
    'Menerapkan aturan tata nama IUPAC secara sistematis untuk alkana, alkena, dan alkuna bercabang.',
  ];

  const modules: {
    id: NavPage;
    badge: string;
    title: string;
    desc: string;
    highlights: string[];
    bg: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'carbon-explorer',
      badge: 'Modul 1',
      title: 'Kekhasan Atom Karbon',
      desc: 'Eksplorasi 4 elektron valensi karbon, bangun rantai lurus, bercabang, dan siklik, serta klasifikasikan C primer hingga kuartener.',
      highlights: ['Eksplorasi Atom Karbon', 'Pembangun Rantai Karbon', 'Klasifikasi C 1°–4°'],
      bg: 'bg-[#E9DDF8]/60 border-[#B9A3DD]/50',
      icon: <Atom className="w-6 h-6 text-[#5B3D8F]" />,
    },
    {
      id: 'hydrocarbon-class',
      badge: 'Modul 2',
      title: 'Penggolongan Hidrokarbon',
      desc: 'Bandingkan Etana, Etena, dan Etuna dalam model 3D bola-dan-tongkat, serta telusuri struktur alifatik, alisiklik, dan benzena aromatik.',
      highlights: ['Lab 3D Alkana–Alkena–Alkuna', 'Bentuk Rantai & Benzena', 'Panel Perbandingan'],
      bg: 'bg-[#D9F0E4]/65 border-[#A9CBB7]/60',
      icon: <Layers className="w-6 h-6 text-[#244A37]" />,
    },
    {
      id: 'iupac-lab',
      badge: 'Modul 3',
      title: 'Tata Nama IUPAC',
      desc: 'Rangkai struktur hidrokarbon dan lihat penentuan rantai utama, arah penomoran, gugus alkil, dan nama IUPAC langkah demi langkah.',
      highlights: ['Simulator IUPAC Deterministik', 'Tutorial Aturan Penamaan', 'Tantangan Bertingkat'],
      bg: 'bg-[#DCEBFA]/70 border-[#9CC3EB]/60',
      icon: <Tag className="w-6 h-6 text-[#234469]" />,
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E9DDF8]/70 via-[#FFFCF6] to-[#D9F0E4]/70 border border-[#343348]/10 p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#343348]/10 text-xs font-bold text-[#343348] shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#7D5AB8]" />
              Laboratorium Virtual Kimia SMA Kelas XI
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#343348] tracking-tight leading-tight">
                HydroLab
              </h1>
              <p className="text-lg sm:text-xl font-bold text-[#6A5894]">
                Build, Explore, and Understand Hydrocarbons!
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#343348]/80 leading-relaxed max-w-2xl">
              Selamat datang di laboratorium virtual interaktif untuk belajar kimia hidrokarbon secara visual dan aktif. Bangun struktur molekulmu sendiri, putar model 3D, periksa valensi karbon secara langsung, dan kuasai tata nama IUPAC langkah demi langkah.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('carbon-explorer')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#343348] hover:bg-[#494766] text-[#FFFCF6] text-sm font-bold shadow-md transition cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                Mulai Eksplorasi
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('iupac-lab')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-[#DCEBFA]/70 text-[#343348] text-sm font-bold border border-[#343348]/12 transition cursor-pointer"
              >
                <FlaskConical className="w-4 h-4 text-[#5B3D8F]" />
                Buka Simulator IUPAC
              </button>
            </div>
          </div>

          {/* Interactive Molecule Preview Card */}
          <div className="lg:col-span-5">
            <div className="lab-card p-5 space-y-4 bg-white/95">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#343348]/60">
                  Cuplikan Molekul 2D & Valensi
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#D9F0E4] text-[#244A37]">
                  4 Ikatan Kovalen
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl bg-[#FFE2D2]/55 p-3 border border-[#343348]/8">
                  <div className="text-xs font-bold text-[#632E18]">Alkana</div>
                  <div className="text-lg font-extrabold text-[#343348] mt-1">
                    <FormulaText formula="C2H6" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#343348]/70 mt-0.5">
                    C–C Tunggal
                  </div>
                </div>
                <div className="rounded-2xl bg-[#DCEBFA]/70 p-3 border border-[#343348]/8">
                  <div className="text-xs font-bold text-[#234469]">Alkena</div>
                  <div className="text-lg font-extrabold text-[#343348] mt-1">
                    <FormulaText formula="C2H4" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#343348]/70 mt-0.5">
                    C=C Rangkap 2
                  </div>
                </div>
                <div className="rounded-2xl bg-[#E9DDF8]/75 p-3 border border-[#343348]/8">
                  <div className="text-xs font-bold text-[#5B3D8F]">Alkuna</div>
                  <div className="text-lg font-extrabold text-[#343348] mt-1">
                    <FormulaText formula="C2H2" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#343348]/70 mt-0.5">
                    C≡C Rangkap 3
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFF2C9]/65 p-3.5 border border-[#343348]/8 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#5C4612]">Alur Belajar Inkuiri</div>
                  <div className="text-xs text-[#343348]/80 mt-0.5">
                    Amati → Eksplorasi → Analisis → Latihan → Refleksi
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="px-3 py-1.5 rounded-xl bg-white text-xs font-bold text-[#343348] border border-[#343348]/10 hover:bg-[#E9DDF8]/50 transition cursor-pointer shrink-0"
                >
                  Coba Kuis
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Objectives */}
      <section className="lab-card p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#FFF2C9] flex items-center justify-center text-[#5C4612]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#343348]">Tujuan Pembelajaran</h2>
            <p className="text-xs text-[#343348]/65">
              Fokus materi Kimia SMA Kelas XI pada senyawa hidrokarbon
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {objectives.map((obj, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-2xl bg-[#FFFCF6] p-4 border border-[#343348]/8"
            >
              <CheckCircle2 className="w-5 h-5 text-[#569D77] shrink-0 mt-0.5" />
              <p className="text-sm text-[#343348]/85 leading-relaxed">{obj}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Three Main Learning Modules */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-[#343348]">Tiga Modul Utama HydroLab</h2>
            <p className="text-sm text-[#343348]/70">
              Pilih modul untuk mulai bereksperimen di laboratorium virtual.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className={`rounded-3xl border p-6 flex flex-col justify-between gap-5 transition hover:-translate-y-0.5 hover:shadow-md ${mod.bg}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/90 text-[#343348] border border-[#343348]/10">
                    {mod.badge}
                  </span>
                  <div className="w-11 h-11 rounded-2xl bg-white/90 flex items-center justify-center shadow-xs">
                    {mod.icon}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#343348]">{mod.title}</h3>
                  <p className="mt-2 text-sm text-[#343348]/80 leading-relaxed">{mod.desc}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {mod.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-2.5 py-1 rounded-lg bg-white/80 text-[11px] font-semibold text-[#343348]"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-[#343348] text-[#343348] hover:text-white text-sm font-bold border border-[#343348]/10 transition cursor-pointer"
              >
                Buka {mod.badge}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
