import React from 'react';
import { Atom, BookOpen, CheckCircle2, Compass, FlaskConical, ShieldCheck } from 'lucide-react';
import type { NavPage } from '../types/chemistry';

interface AboutPageProps {
  onNavigate: (page: NavPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-[#E9DDF8]/65 via-[#FFFCF6] to-[#DCEBFA]/65 border border-[#343348]/10 p-6 sm:p-10 space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#343348] border border-[#343348]/10">
          <FlaskConical className="w-3.5 h-3.5 text-[#5B3D8F]" />
          Tentang HydroLab
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#343348]">
          Laboratorium Virtual Hidrokarbon untuk Kimia SMA Kelas XI
        </h1>
        <p className="text-sm sm:text-base text-[#343348]/80 max-w-3xl leading-relaxed">
          <strong>HydroLab</strong> dirancang sebagai media pembelajaran interaktif berbasis inkuiri untuk membantu siswa SMA memahami konsep dasar hidrokarbon secara visual. Alih-alih hanya menghafal rumus dari buku teks, siswa dapat membangun struktur karbon sendiri, memutar model molekul 3D, dan menguji aturan tata nama IUPAC secara langsung.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* How to use */}
        <section className="lab-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D9F0E4] flex items-center justify-center text-[#244A37]">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-[#343348]">
              Cara Menggunakan Laboratorium Virtual
            </h2>
          </div>

          <ol className="space-y-3 text-sm text-[#343348]/85">
            <li className="rounded-2xl bg-[#FFFCF6] p-3.5 border border-[#343348]/8">
              <strong>1. Modul 1 — Eksplorasi Karbon:</strong> Pelajari 4 elektron valensi karbon pada atom interaktif, lalu bangun rantai lurus, bercabang, dan tertutup serta klik tiap atom untuk melihat klasifikasi C primer, sekunder, tersier, dan kuartener.
            </li>
            <li className="rounded-2xl bg-[#FFFCF6] p-3.5 border border-[#343348]/8">
              <strong>2. Modul 2 — Penggolongan Hidrokarbon:</strong> Bandingkan model 3D Etana, Etena, dan Etuna, serta eksplorasi bentuk rantai Alifatik (Butana & Isobutana), Alisiklik (Sikloheksana), dan Aromatik (Benzena).
            </li>
            <li className="rounded-2xl bg-[#FFFCF6] p-3.5 border border-[#343348]/8">
              <strong>3. Modul 3 — Lab Tata Nama IUPAC:</strong> Gunakan Simulator untuk melihat bagaimana rantai utama, arah penomoran, dan gugus alkil dihitung otomatis, lalu uji keterampilanmu di Tantangan Tata Nama.
            </li>
            <li className="rounded-2xl bg-[#FFFCF6] p-3.5 border border-[#343348]/8">
              <strong>4. Kuis & Evaluasi:</strong> Kerjakan soal formatif untuk mengukur pemahaman akhir di seluruh modul.
            </li>
          </ol>
        </section>

        {/* Scientific accuracy & validation */}
        <section className="lab-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E9DDF8] flex items-center justify-center text-[#5B3D8F]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-[#343348]">
              Validasi Kimia & Akurasi Struktur
            </h2>
          </div>

          <ul className="space-y-3 text-sm text-[#343348]/85">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#569D77] shrink-0 mt-0.5" />
              <span>
                <strong>Validasi Valensi Karbon = 4:</strong> Sistem graf molekuler selalu memeriksa jumlah orde ikatan pada setiap atom C agar tidak pernah melebihi 4 ikatan kovalen, serta melengkapi atom H secara otomatis.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#569D77] shrink-0 mt-0.5" />
              <span>
                <strong>Geometri 3D Akurat:</strong> Model 3D bola-dan-tongkat membedakan geometri tetrahedral (109,5°), trigonal planar (120°), linear (180°), konformasi kursi sikloheksana, dan cincin planar aromatik benzena.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#569D77] shrink-0 mt-0.5" />
              <span>
                <strong>Mesin IUPAC Deterministik:</strong> Penamaan IUPAC dihitung langsung dari struktur graf molekul berdasarkan aturan rantai terpanjang, prioritas ikatan rangkap, nomor cabang terkecil, dan urutan alfabet.
              </span>
            </li>
          </ul>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('carbon-explorer')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#343348] text-white text-xs font-bold hover:bg-[#494766] transition cursor-pointer"
            >
              <Atom className="w-4 h-4" /> Mulai dari Modul 1
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#FFF2C9] text-[#5C4612] text-xs font-bold hover:bg-[#f7e2a1] transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" /> Langsung ke Kuis
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
