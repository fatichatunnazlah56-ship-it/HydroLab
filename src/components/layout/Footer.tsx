import React from 'react';
import { Atom } from 'lucide-react';
import type { NavPage } from '../../types/chemistry';

interface FooterProps {
  onNavigate: (page: NavPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-16 border-t border-[#343348]/10 bg-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#E9DDF8] flex items-center justify-center text-[#343348]">
            <Atom className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#343348]">
              HydroLab — Laboratorium Virtual Hidrokarbon Interaktif
            </p>
            <p className="text-xs text-[#343348]/65">
              Media pembelajaran Kimia SMA Kelas XI: Kekhasan Atom Karbon, Penggolongan Hidrokarbon & Tata Nama IUPAC.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#343348]/75">
          <button type="button" onClick={() => onNavigate('carbon-explorer')} className="hover:text-[#343348] cursor-pointer">
            Modul 1
          </button>
          <button type="button" onClick={() => onNavigate('hydrocarbon-class')} className="hover:text-[#343348] cursor-pointer">
            Modul 2
          </button>
          <button type="button" onClick={() => onNavigate('iupac-lab')} className="hover:text-[#343348] cursor-pointer">
            Modul 3
          </button>
          <button type="button" onClick={() => onNavigate('quiz')} className="hover:text-[#343348] cursor-pointer">
            Kuis
          </button>
          <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#343348] cursor-pointer">
            Tentang
          </button>
        </div>
      </div>
    </footer>
  );
};
