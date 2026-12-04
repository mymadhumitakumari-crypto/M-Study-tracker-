import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Eye,
  FlaskConical,
  XCircle,
} from 'lucide-react';
import {
  CBSE_SCIENCE_PRACTICALS,
  type PracticalExperiment,
} from '../data/sciencePracticalsData';
import type { Language } from '../types/study';
import { ConvexLensLabView } from './ConvexLensLabView';

interface SciencePracticalLabViewProps {
  language: Language;
}

export const SciencePracticalLabView: React.FC<SciencePracticalLabViewProps> = ({
  language,
}) => {
  const [disciplineFilter, setDisciplineFilter] = useState<'All' | 'Chemistry' | 'Biology' | 'Physics'>('All');
  const [selectedExpId, setSelectedExpId] = useState<string | null>(null);
  const [openConvexLensInteractive, setOpenConvexLensInteractive] = useState(false);
  const [revealedViva, setRevealedViva] = useState<Record<string, boolean>>({});
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});

  const filteredExperiments = useMemo(() => {
    if (disciplineFilter === 'All') return CBSE_SCIENCE_PRACTICALS;
    return CBSE_SCIENCE_PRACTICALS.filter((e) => e.discipline === disciplineFilter);
  }, [disciplineFilter]);

  const activeExperiment: PracticalExperiment | null = useMemo(
    () => CBSE_SCIENCE_PRACTICALS.find((e) => e.id === selectedExpId) ?? null,
    [selectedExpId]
  );

  if (openConvexLensInteractive) {
    return (
      <ConvexLensLabView
        language={language}
        onBack={() => setOpenConvexLensInteractive(false)}
      />
    );
  }

  if (activeExperiment) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedExpId(null);
                setMcqAnswers({});
              }}
              aria-label="Back to practical list"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Experiment {activeExperiment.number} · {activeExperiment.discipline} · {activeExperiment.chapterTopic}
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                {activeExperiment.name}
              </h1>
            </div>
          </div>

          {activeExperiment.hasDedicatedInteractiveLab && (
            <button
              type="button"
              onClick={() => setOpenConvexLensInteractive(true)}
              className="min-h-[44px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Open Interactive Convex Lens Lab
            </button>
          )}
        </div>

        {/* Structured 13-Section Experiment Sheet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-4">
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-blue-700 dark:text-blue-400">1. Aim</h2>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeExperiment.aim}
                </p>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <h2 className="text-sm font-bold text-blue-700 dark:text-blue-400">2. Apparatus & Materials</h2>
                <ul className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {activeExperiment.apparatus.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <h2 className="text-sm font-bold text-blue-700 dark:text-blue-400">3. Scientific Principle</h2>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeExperiment.scientificPrinciple}
                </p>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <h2 className="text-sm font-bold text-blue-700 dark:text-blue-400">4. Theory</h2>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeExperiment.theory}
                </p>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <h2 className="text-sm font-bold text-blue-700 dark:text-blue-400">5. Procedure</h2>
                <ol className="mt-1.5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-decimal pl-5 leading-relaxed">
                  {activeExperiment.procedure.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Observation Table */}
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <h2 className="text-sm font-bold text-blue-700 dark:text-blue-400">6. Observation Table</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      {activeExperiment.observationTable.headers.map((h) => (
                        <th key={h} className="py-2 pr-3 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activeExperiment.observationTable.rows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="py-2.5 pr-3 text-slate-800 dark:text-slate-200 tabular-nums"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <h3 className="text-sm font-bold text-blue-700 dark:text-blue-400">7. Calculations</h3>
                <p className="mt-1 text-sm font-mono-tabular text-slate-700 dark:text-slate-300">
                  {activeExperiment.calculations}
                </p>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <h3 className="text-sm font-bold text-blue-700 dark:text-blue-400">8. Result & Findings</h3>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeExperiment.resultFindings}
                </p>
              </div>
            </section>
          </div>

          {/* Right Column: Precautions, Viva & Practice MCQ */}
          <div className="lg:col-span-4 space-y-4">
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-amber-700 dark:text-amber-400">
                9. Precautions & Lab Safety
              </h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                {activeExperiment.precautions.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                10. Viva Voce Questions
              </h2>
              <div className="space-y-2.5">
                {activeExperiment.vivaQuestions.map((vq, idx) => {
                  const key = `${activeExperiment.id}-v-${idx}`;
                  const shown = Boolean(revealedViva[key]);
                  return (
                    <div
                      key={key}
                      className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3 space-y-1.5"
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Q{idx + 1}. {vq.q}
                      </p>
                      {shown ? (
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {vq.a}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedViva((prev) => ({ ...prev, [key]: true }))
                          }
                          className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Show Answer
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                11. Practical MCQ Check
              </h2>
              {activeExperiment.practiceMcqs.map((mcq) => {
                const picked = mcqAnswers[mcq.id];
                return (
                  <div key={mcq.id} className="space-y-2.5">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                      {mcq.question}
                    </p>
                    <div className="space-y-1.5">
                      {mcq.options.map((opt, oIdx) => {
                        const isPicked = picked === oIdx;
                        const isCorrect = mcq.correctIndex === oIdx;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-blue-400';
                        if (picked !== undefined) {
                          if (isCorrect)
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                          else if (isPicked)
                            cls =
                              'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setMcqAnswers((prev) => ({ ...prev, [mcq.id]: oIdx }))
                            }
                            className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                          >
                            <span>{opt}</span>
                            {picked !== undefined && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                            {picked !== undefined && isPicked && !isCorrect && (
                              <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 rounded-xl p-2.5">
                        {mcq.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {language === 'hi'
              ? 'सीबीएसई कक्षा 10 विज्ञान प्रैक्टिकल लैब (15 प्रयोग)'
              : 'CBSE Class 10 Science Practical Lab (15 Experiments)'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Official CBSE 2026–27 Science (086) lab curriculum · Aim, Apparatus, Theory, Observation Table, Viva & MCQs
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start">
          {(['All', 'Chemistry', 'Biology', 'Physics'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setDisciplineFilter(tab)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                disciplineFilter === tab
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Special Experiment Banner: Focal Length of a Convex Lens */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-800 dark:from-blue-800 dark:to-slate-900 p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-100">
            Featured Interactive Practical · Physics Optics
          </p>
          <h2 className="text-lg font-bold">
            Focal Length of a Convex Lens — Ray Diagram & Observation Lab
          </h2>
          <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl">
            Adjust object position live, inspect O, F₁, F₂, and f ray geometry, enter classroom
            scale readings, and auto-calculate average focal length safely.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenConvexLensInteractive(true)}
          className="min-h-[44px] px-5 rounded-xl bg-white text-blue-800 hover:bg-blue-50 text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
        >
          Launch Interactive Lab
        </button>
      </section>

      {/* 15 Experiments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredExperiments.map((exp) => (
          <button
            key={exp.id}
            type="button"
            onClick={() => setSelectedExpId(exp.id)}
            className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 p-5 text-left transition-colors flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-blue-700 dark:text-blue-400 font-semibold">
                <span>
                  Exp {exp.number} · {exp.discipline}
                </span>
                <FlaskConical className="w-4 h-4 opacity-70" />
              </div>
              <h2 className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400">
                {exp.name}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {exp.chapterTopic}
              </p>
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>Procedure · Table · Viva · MCQ</span>
              <ChevronRight className="w-4 h-4 text-blue-600" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
