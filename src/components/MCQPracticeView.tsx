import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  History,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { BOARD_PREP_QUESTIONS, OFFICIAL_CBSE_PAPER_LINKS } from '../data/boardPrepData';
import type { Dictionary } from '../i18n/translations';
import { toLocalIsoDate } from '../services/storage';
import type {
  Language,
  MCQQuestion,
  SubjectId,
  SubjectSyllabus,
  TestMode,
  TestScoreRecord,
} from '../types/study';
import { evaluateMCQAttempt, formatTimerSeconds } from '../utils/studyLogic';

type PrepTab =
  | 'chapter_mcq'
  | 'subject_test'
  | 'timed_mock'
  | 'assertion_reason'
  | 'case_based'
  | 'official_papers';

interface MCQPracticeViewProps {
  t: Dictionary;
  language: Language;
  subjects: SubjectSyllabus[];
  testScores: TestScoreRecord[];
  initialSubjectId?: SubjectId | 'all';
  initialChapterId?: string | 'all';
  onSaveTestScore: (record: Omit<TestScoreRecord, 'id'>) => void;
}

const TIMED_MOCK_SECONDS = 10 * 60; // 10 minutes for focused board practice mock

export const MCQPracticeView: React.FC<MCQPracticeViewProps> = ({
  t,
  language,
  subjects,
  testScores,
  initialSubjectId = 'all',
  initialChapterId = 'all',
  onSaveTestScore,
}) => {
  const [prepTab, setPrepTab] = useState<PrepTab>('chapter_mcq');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubjectId);
  const [chapterFilter, setChapterFilter] = useState<string | 'all'>(initialChapterId);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Timed Mock state
  const [mockStarted, setMockStarted] = useState(false);
  const [mockRemaining, setMockRemaining] = useState(TIMED_MOCK_SECONDS);
  const [mockStartEpoch, setMockStartEpoch] = useState<number | null>(null);
  const autoSubmittedRef = useRef(false);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectFilter),
    [subjects, subjectFilter]
  );

  const activeQuestions: MCQQuestion[] = useMemo(() => {
    if (prepTab === 'official_papers') return [];

    if (prepTab === 'timed_mock') {
      const pool =
        subjectFilter === 'all'
          ? BOARD_PREP_QUESTIONS
          : BOARD_PREP_QUESTIONS.filter((q) => q.subjectId === subjectFilter);
      return pool.slice(0, 10);
    }

    if (prepTab === 'assertion_reason') {
      return BOARD_PREP_QUESTIONS.filter(
        (q) =>
          q.questionType === 'assertion_reason' &&
          (subjectFilter === 'all' || q.subjectId === subjectFilter)
      );
    }

    if (prepTab === 'case_based') {
      return BOARD_PREP_QUESTIONS.filter(
        (q) =>
          q.questionType === 'case_based' &&
          (subjectFilter === 'all' || q.subjectId === subjectFilter)
      );
    }

    if (prepTab === 'subject_test') {
      const targetSubj = subjectFilter === 'all' ? 'math-041' : subjectFilter;
      return BOARD_PREP_QUESTIONS.filter((q) => q.subjectId === targetSubj);
    }

    // chapter_mcq
    return BOARD_PREP_QUESTIONS.filter((q) => {
      if (q.questionType !== 'mcq') return false;
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      return true;
    });
  }, [prepTab, subjectFilter, chapterFilter]);

  const evaluation = useMemo(
    () => evaluateMCQAttempt(activeQuestions, selectedAnswers),
    [activeQuestions, selectedAnswers]
  );

  const resetAttempt = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setMockStarted(false);
    setMockRemaining(TIMED_MOCK_SECONDS);
    setMockStartEpoch(null);
    autoSubmittedRef.current = false;
  };

  const handleSubmit = useCallback(() => {
    if (submitted || activeQuestions.length === 0) return;
    setSubmitted(true);
    setMockStarted(false);

    const evalNow = evaluateMCQAttempt(activeQuestions, selectedAnswers);
    const resolvedSubject: SubjectId | 'all' =
      prepTab === 'subject_test'
        ? subjectFilter === 'all'
          ? 'math-041'
          : subjectFilter
        : subjectFilter;

    const subjObj = subjects.find((s) => s.id === resolvedSubject);
    const modeLabelMap: Record<Exclude<PrepTab, 'official_papers'>, string> = {
      chapter_mcq: 'Chapter MCQ Practice',
      subject_test: 'Subject Test',
      timed_mock: 'Timed Board Mock',
      assertion_reason: 'Assertion-Reason Drill',
      case_based: 'Case-Based Study Test',
    };
    const modeKey = prepTab as Exclude<PrepTab, 'official_papers'>;
    const titlePrefix = subjObj ? subjObj.shortName : 'All CBSE Subjects';
    const durationSeconds =
      mockStartEpoch !== null ? Math.max(1, Math.round((Date.now() - mockStartEpoch) / 1000)) : undefined;

    onSaveTestScore({
      subjectId: resolvedSubject,
      chapterId: chapterFilter !== 'all' ? chapterFilter : undefined,
      title: `${titlePrefix} — ${modeLabelMap[modeKey]}`,
      score: evalNow.correct,
      total: evalNow.total,
      date: toLocalIsoDate(),
      submittedAt: new Date().toISOString(),
      mode: modeKey as TestMode,
      durationSeconds,
    });
  }, [
    submitted,
    activeQuestions,
    selectedAnswers,
    prepTab,
    subjectFilter,
    subjects,
    chapterFilter,
    mockStartEpoch,
    onSaveTestScore,
  ]);

  // Countdown tick for Timed Mock
  useEffect(() => {
    if (prepTab !== 'timed_mock' || !mockStarted || submitted) return;
    const id = window.setInterval(() => {
      setMockRemaining((prev) => {
        if (prev <= 1) {
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            window.setTimeout(() => handleSubmit(), 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [prepTab, mockStarted, submitted, handleSubmit]);

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    if (prepTab === 'timed_mock' && !mockStarted) {
      setMockStarted(true);
      setMockStartEpoch(Date.now());
    }
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleTabChange = (next: PrepTab) => {
    setPrepTab(next);
    if (next === 'subject_test' && subjectFilter === 'all') {
      setSubjectFilter('math-041');
    }
    resetAttempt();
  };

  const recentScores = useMemo(
    () => [...testScores].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 6),
    [testScores]
  );

  const avgPercent = useMemo(() => {
    if (testScores.length === 0) return null;
    const sum = testScores.reduce((acc, r) => acc + (r.total > 0 ? (r.score / r.total) * 100 : 0), 0);
    return Math.round(sum / testScores.length);
  }, [testScores]);

  const tabs: Array<{ id: PrepTab; label: string }> = [
    { id: 'chapter_mcq', label: 'Chapter MCQs' },
    { id: 'subject_test', label: 'Subject Test' },
    { id: 'timed_mock', label: 'Timed Mock' },
    { id: 'assertion_reason', label: 'Assertion-Reason' },
    { id: 'case_based', label: 'Case-Based' },
    { id: 'official_papers', label: 'Official CBSE Papers' },
  ];

  return (
    <div className="space-y-5">
      {/* Header & Mode Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.boardPrepTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Original Practice Questions (CBSE 2026–27 Pattern) · Official cbseacademic.nic.in Paper Links
            </p>
          </div>
          {avgPercent !== null && (
            <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              Submitted tests: <strong className="text-slate-900 dark:text-slate-100">{testScores.length}</strong> · Avg:{' '}
              <strong className="text-blue-700 dark:text-blue-400">{avgPercent}%</strong>
            </div>
          )}
        </div>

        {/* Mode Selector */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = prepTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Filters (for practice tabs) */}
        {prepTab !== 'official_papers' && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              aria-label={t.subjectLabel}
              value={prepTab === 'subject_test' && subjectFilter === 'all' ? 'math-041' : subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value as SubjectId | 'all');
                setChapterFilter('all');
                resetAttempt();
              }}
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
            >
              {prepTab !== 'subject_test' && <option value="all">{t.allSubjects}</option>}
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {language === 'hi' ? s.nameHi : s.name} ({s.code})
                </option>
              ))}
            </select>

            {prepTab === 'chapter_mcq' ? (
              <select
                aria-label={t.chapterLabel}
                value={chapterFilter}
                onChange={(e) => {
                  setChapterFilter(e.target.value);
                  resetAttempt();
                }}
                disabled={subjectFilter === 'all'}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-50"
              >
                <option value="all">{t.allChapters}</option>
                {selectedSubject?.chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {language === 'hi' && ch.titleHi ? ch.titleHi : ch.title}
                  </option>
                ))}
              </select>
            ) : (
              <div className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Original Practice Bank · CBSE 2026–27</span>
                <span className="font-semibold tabular-nums">
                  {activeQuestions.length} {t.questionsAvailable}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Timed Mock Control Strip */}
        {prepTab === 'timed_mock' && activeQuestions.length > 0 && (
          <div className="mt-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Timed Practice Mock (Auto-Submits at 00:00)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {mockStarted
                    ? 'Timer running — select answers and submit when ready.'
                    : 'Click Start Timed Mock or pick your first answer to start the countdown.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                data-testid="timed-mock-clock"
                className="text-lg font-bold tabular-nums text-blue-700 dark:text-blue-400"
              >
                {formatTimerSeconds(mockRemaining)}
              </span>
              {!mockStarted && !submitted && (
                <button
                  type="button"
                  onClick={() => {
                    setMockStarted(true);
                    setMockStartEpoch(Date.now());
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
                >
                  Start Timed Mock
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Official CBSE Papers Portal Tab */}
      {prepTab === 'official_papers' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-3.5">
            <ShieldCheck className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Authentic Source Policy — No Fabricated Board Papers
              </p>
              <p className="mt-0.5">
                Official CBSE Sample Question Papers, Marking Schemes, and Previous Year Question Papers are published directly by CBSE. Use the verified official links below, and use the other tabs for clearly labeled Original Practice sets.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {OFFICIAL_CBSE_PAPER_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 p-4 flex flex-col justify-between gap-2 transition-colors"
              >
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-blue-700 dark:text-blue-400">
                    {link.category}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 group-hover:text-blue-700 dark:group-hover:text-blue-400">
                    {link.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {link.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 mt-1">
                  Open official CBSE portal
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Result Summary */}
          {submitted && (
            <div
              data-testid="board-prep-score-summary"
              className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
                  {t.scoreSummary} · Saved to Progress & Analytics
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                  {evaluation.correct} / {evaluation.total} ({evaluation.percentage}%)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                  {t.correctLabel}: {evaluation.correct} · {t.incorrectLabel}: {evaluation.incorrect}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAttempt}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium"
              >
                <RotateCcw className="w-4 h-4" />
                {t.retakeQuiz}
              </button>
            </div>
          )}

          {/* Questions List */}
          {activeQuestions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.noMcqMatch}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeQuestions.map((q, idx) => {
                const chosen = selectedAnswers[q.id];
                const subj = subjects.find((s) => s.id === q.subjectId);
                const chap = subj?.chapters.find((c) => c.id === q.chapterId);
                const typeText =
                  q.questionType === 'assertion_reason'
                    ? 'Assertion-Reason'
                    : q.questionType === 'case_based'
                      ? 'Case-Based'
                      : 'MCQ';

                return (
                  <div
                    key={q.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Q{idx + 1} · {typeText} · {subj?.shortName} · {chap?.title ?? ''} · Original Practice
                    </p>

                    {q.casePassage && (
                      <div className="mt-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {q.casePassage}
                      </div>
                    )}

                    {q.assertion && q.reason && (
                      <div className="mt-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                        <p>
                          <strong>Assertion (A):</strong> {q.assertion}
                        </p>
                        <p>
                          <strong>Reason (R):</strong> {q.reason}
                        </p>
                      </div>
                    )}

                    <h3 className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 mt-2.5 leading-snug">
                      {q.question}
                    </h3>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((option, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isCorrectOpt = optIdx === q.correctIndex;

                        let styleClass =
                          'border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-600 text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-950';

                        if (!submitted && isSelected) {
                          styleClass =
                            'border-blue-700 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-medium';
                        } else if (submitted && isCorrectOpt) {
                          styleClass =
                            'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-medium';
                        } else if (submitted && isSelected && !isCorrectOpt) {
                          styleClass =
                            'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-100';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-2 ${styleClass}`}
                          >
                            <span>
                              <span className="font-semibold mr-2">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {option}
                            </span>
                            {submitted && isCorrectOpt && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            )}
                            {submitted && isSelected && !isCorrectOpt && (
                              <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        <strong className="text-slate-900 dark:text-slate-100">
                          {t.explanationLabel}:{' '}
                        </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {!submitted && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    Answered: <strong>{evaluation.answered}</strong> / {evaluation.total}
                  </p>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={evaluation.answered === 0}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-sm font-medium transition-colors"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    {t.submitQuiz}
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Embedded Test History & Score Analysis */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Test History & Score Analysis
            </h3>
          </div>
          {avgPercent !== null && (
            <span className="text-xs font-medium text-blue-700 dark:text-blue-400 tabular-nums">
              Overall Avg: {avgPercent}%
            </span>
          )}
        </div>

        {recentScores.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
            {t.noTestScores}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentScores.map((rec) => {
              const pct = rec.total > 0 ? Math.round((rec.score / rec.total) * 100) : 0;
              return (
                <div key={rec.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {rec.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {rec.date} · {rec.mode.replace('_', ' ')}
                      {rec.durationSeconds ? ` · ${Math.ceil(rec.durationSeconds / 60)} min` : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {rec.score}/{rec.total}
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        pct >= 75
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : pct >= 50
                            ? 'text-blue-700 dark:text-blue-400'
                            : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {pct}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
