import React, { useState } from 'react';
import { Atom, FlaskConical, Menu, X } from 'lucide-react';
import type { NavPage } from '../../types/chemistry';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
}

const NAV_ITEMS: { id: NavPage; label: string }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'carbon-explorer', label: 'Eksplorasi Karbon' },
  { id: 'hydrocarbon-class', label: 'Penggolongan' },
  { id: 'iupac-lab', label: 'Lab Tata Nama' },
  { id: 'quiz', label: 'Kuis & Evaluasi' },
  { id: 'about', label: 'Tentang' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: NavPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFCF6]/90 backdrop-blur-md border-b border-[#343348]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E9DDF8] via-[#DCEBFA] to-[#D9F0E4] flex items-center justify-center border border-[#343348]/10 shadow-xs group-hover:scale-105 transition">
            <FlaskConical className="w-5 h-5 text-[#343348]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-[#343348]">
                HydroLab
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E9DDF8] text-[#343348]">
                <Atom className="w-3 h-3" /> Kimia XI
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#343348]/65 hidden sm:block">
              Build, Explore, and Understand Hydrocarbons!
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#E9DDF8] text-[#343348] shadow-xs'
                    : 'text-[#343348]/75 hover:text-[#343348] hover:bg-[#DCEBFA]/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden p-2 rounded-xl bg-white border border-[#343348]/10 text-[#343348] cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#343348]/8 bg-[#FFFCF6] px-4 py-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#E9DDF8] text-[#343348]'
                    : 'text-[#343348]/80 hover:bg-[#DCEBFA]/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
