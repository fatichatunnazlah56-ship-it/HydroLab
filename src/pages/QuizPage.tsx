import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { MoleculeViewer2D } from '../components/molecule/MoleculeViewer2D';

type ModuleFilter =
  | 'Semua'
  | 'Modul 1: Kekhasan Karbon'
  | 'Modul 2: Penggolongan'
  | 'Modul 3: Tata Nama IUPAC';

export const QuizPage: React.FC = () => {
  const [filter, setFilter] = useState<ModuleFilter>('Semua');
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const visibleQuestions = useMemo(() => {
    if (filter === 'Semua') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.module === filter);
  }, [filter]);

  const answeredCount = visibleQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = visibleQuestions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const scorePercent =
    visibleQuestions.length > 0
      ? Math.round((correctCount / visibleQuestions.length) * 100)
      : 0;

  const handleSelectOption = (qId: string, optionIdx: number) => {
    if (answers[qId] !== undefined) return; // Lock once answered; user can reset to retry
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleResetQuiz = () => {
    if (filter === 'Semua') {
      setAnswers({});
    } else {
      const next = { ...answers };
      for (const q of visibleQuestions) {
        delete next[q.id];
      }
      setAnswers(next);
    }
  };

  const getTypeLabel = (type: string) => {
    if (type === 'structure-id') return 'Identifikasi Struktur';
    if (type === 'iupac-exercise') return 'Latihan Tata Nama IUPAC';
    return 'Konsep Dasar';
  };

  return (
    <div className="space-y-8">
      {/* Header & Score Summary */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFF2C9]/70 via-[#FFFCF6] to-[#E9DDF8]/65 border border-[#343348]/10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#343348] border border-[#343348]/10">
            <ClipboardCheck className="w-3.5 h-3.5 text-[#5B3D8F]" />
            Kuis Formatif & Evaluasi
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#343348]">
            Uji Pemahaman Hidrokarbonmu
          </h1>
          <p className="text-sm text-[#343348]/80">
            Jawab soal konsep, identifikasi struktur molekul, dan penamaan IUPAC. Umpan balik dan pembahasan langsung muncul setelah kamu memilih jawaban.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#343348]/10 p-4 sm:p-5 flex items-center gap-5 shrink-0 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#E9DDF8] flex items-center justify-center text-[#5B3D8F]">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#343348]/60">
              Skor Sementara
            </div>
            <div className="text-2xl font-extrabold text-[#343348]">
              {correctCount} / {visibleQuestions.length}{' '}
              <span className="text-sm font-bold text-[#6A5894]">({scorePercent}%)</span>
            </div>
            <div className="text-xs text-[#343348]/65">
              Terjawab {answeredCount} dari {visibleQuestions.length} soal
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([
            'Semua',
            'Modul 1: Kekhasan Karbon',
            'Modul 2: Penggolongan',
            'Modul 3: Tata Nama IUPAC',
          ] as ModuleFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                filter === item
                  ? 'bg-[#343348] text-white border-[#343348]'
                  : 'bg-white text-[#343348] border-[#343348]/10 hover:bg-[#DCEBFA]/50'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleResetQuiz}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#FFE2D2]/80 hover:bg-[#FFE2D2] text-[#632E18] transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Ulangi Kuis
        </button>
      </div>

      {/* Question Cards */}
      <div className="space-y-5">
        {visibleQuestions.map((q, idx) => {
          const chosen = answers[q.id];
          const isAnswered = chosen !== undefined;
          const isCorrect = chosen === q.correctIndex;

          return (
            <article key={q.id} className="lab-card p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#E9DDF8] text-[#4C327A]">
                    Soal {idx + 1}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEBFA]/80 text-[#234469]">
                    {q.module}
                  </span>
                </div>
                <span className="text-xs font-bold text-[#343348]/60">
                  {getTypeLabel(q.type)}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#343348] leading-snug">
                {q.question}
              </h2>

              <div
                className={`grid gap-5 ${
                  q.graph ? 'grid-cols-1 lg:grid-cols-12 items-start' : 'grid-cols-1'
                }`}
              >
                {q.graph && (
                  <div className="lg:col-span-5">
                    <MoleculeViewer2D
                      graph={q.graph}
                      selectedAtomId={q.highlightAtomId ?? null}
                      showHydrogensMode="condensed"
                      heightClass="h-[240px]"
                    />
                  </div>
                )}

                <div className={q.graph ? 'lg:col-span-7 space-y-2.5' : 'space-y-2.5'}>
                  {q.options.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    const isRightOpt = q.correctIndex === optIdx;

                    let btnClass =
                      'bg-[#FFFCF6] border-[#343348]/12 text-[#343348] hover:bg-[#E9DDF8]/40';
                    if (isAnswered) {
                      if (isRightOpt) {
                        btnClass = 'bg-[#D9F0E4] border-[#569D77] text-[#244A37]';
                      } else if (isPicked && !isRightOpt) {
                        btnClass = 'bg-[#FFE2D2] border-[#E69A73] text-[#632E18]';
                      } else {
                        btnClass = 'bg-white/60 border-[#343348]/8 text-[#343348]/55';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full text-left px-4 py-3 rounded-2xl border text-xs sm:text-sm font-semibold transition flex items-center justify-between gap-3 ${btnClass} ${
                          isAnswered ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span>
                          <strong className="mr-2">
                            {String.fromCharCode(65 + optIdx)}.
                          </strong>
                          {opt}
                        </span>
                        {isAnswered && isRightOpt && (
                          <CheckCircle2 className="w-5 h-5 text-[#244A37] shrink-0" />
                        )}
                        {isAnswered && isPicked && !isRightOpt && (
                          <XCircle className="w-5 h-5 text-[#632E18] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isAnswered && (
                <div
                  className={`rounded-2xl p-4 border text-xs sm:text-sm leading-relaxed ${
                    isCorrect
                      ? 'bg-[#D9F0E4]/65 border-[#A9CBB7] text-[#244A37]'
                      : 'bg-[#FFF2C9]/75 border-[#E4BD5A] text-[#5C4612]'
                  }`}
                >
                  <strong>{isCorrect ? 'Jawaban Benar! ' : 'Pembahasan: '}</strong>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Final Evaluation Summary */}
      {answeredCount === visibleQuestions.length && visibleQuestions.length > 0 && (
        <section className="rounded-3xl bg-gradient-to-r from-[#D9F0E4]/80 via-[#DCEBFA]/70 to-[#E9DDF8]/80 border border-[#343348]/12 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-[#343348]">
              Evaluasi Selesai! Skor Akhir: {scorePercent}%
            </h3>
            <p className="text-sm text-[#343348]/80">
              {scorePercent >= 80
                ? 'Luar biasa! Kamu sudah menguasai konsep kekhasan atom karbon, penggolongan hidrokarbon, dan tata nama IUPAC dengan sangat baik.'
                : 'Bagus! Coba ulas kembali modul terkait di laboratorium interaktif lalu ulangi kuis untuk memperdalam pemahamanmu.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#343348] text-white text-xs font-bold hover:bg-[#494766] transition cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" /> Kerjakan Ulang
          </button>
        </section>
      )}
    </div>
  );
};
