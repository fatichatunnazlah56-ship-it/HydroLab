import React, { useState } from 'react';
import { HelpCircle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

export interface InquiryStage {
  stage: 'Amati' | 'Eksplorasi' | 'Analisis' | 'Latihan' | 'Refleksi';
  summary: string;
}

export interface GuidingQuestion {
  question: string;
  hint: string;
}

interface InquiryBannerProps {
  moduleBadge: string;
  title: string;
  subtitle: string;
  stages: InquiryStage[];
  guidingQuestions: GuidingQuestion[];
  accentBg?: string;
}

const STAGE_COLORS: Record<InquiryStage['stage'], string> = {
  Amati: 'bg-[#DCEBFA] text-[#234469]',
  Eksplorasi: 'bg-[#E9DDF8] text-[#343348]',
  Analisis: 'bg-[#D9F0E4] text-[#244A37]',
  Latihan: 'bg-[#FFF2C9] text-[#5C4612]',
  Refleksi: 'bg-[#FFE2D2] text-[#632E18]',
};

export const InquiryBanner: React.FC<InquiryBannerProps> = ({
  moduleBadge,
  title,
  subtitle,
  stages,
  guidingQuestions,
  accentBg = 'from-[#E9DDF8]/50 via-[#DCEBFA]/45 to-[#D9F0E4]/45',
}) => {
  const [openHintIdx, setOpenHintIdx] = useState<number | null>(null);

  return (
    <section className={`rounded-3xl bg-gradient-to-br ${accentBg} border border-[#343348]/10 p-6 sm:p-8 space-y-6`}>
      <div className="space-y-2 max-w-3xl">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/85 text-[#343348] border border-[#343348]/10">
          <Sparkles className="w-3.5 h-3.5 text-[#7D5AB8]" />
          {moduleBadge}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#343348] tracking-tight">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#343348]/80 leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* 5-Stage Inquiry Learning Flow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {stages.map((item, idx) => (
          <div
            key={item.stage}
            className="rounded-2xl bg-white/85 backdrop-blur p-3.5 border border-[#343348]/8 flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STAGE_COLORS[item.stage]}`}
              >
                {idx + 1}. {item.stage}
              </span>
            </div>
            <p className="text-xs text-[#343348]/80 leading-snug">{item.summary}</p>
          </div>
        ))}
      </div>

      {/* Guiding Questions */}
      <div className="rounded-2xl bg-white/85 backdrop-blur p-4 border border-[#343348]/8">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="w-4 h-4 text-[#7D5AB8]" />
          <h2 className="text-sm font-bold text-[#343348]">Pertanyaan Pemantik Inkuiri</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {guidingQuestions.map((gq, idx) => {
            const isOpen = openHintIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-xl bg-[#FFFCF6] border border-[#343348]/10 p-3"
              >
                <button
                  type="button"
                  onClick={() => setOpenHintIdx(isOpen ? null : idx)}
                  className="w-full flex items-start justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-semibold text-[#343348]">
                    {gq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-[#343348]/60 mt-0.5" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-[#343348]/60 mt-0.5" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 pt-2 border-t border-[#343348]/8 text-xs text-[#343348]/80 leading-relaxed">
                    <strong className="text-[#569D77]">Petunjuk Konsep:</strong> {gq.hint}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
