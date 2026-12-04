import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookCheck,
  Clock,
  Flame,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { Dictionary } from '../i18n/translations';
import { toLocalIsoDate } from '../services/storage';
import type {
  AnalyticsRange,
  Language,
  SubjectId,
  SubjectSyllabus,
  TestScoreRecord,
} from '../types/study';
import type { UnifiedAnalyticsSnapshot } from '../utils/analyticsEngine';
import { formatDuration, validateManualScoreInput } from '../utils/studyLogic';
import { ProgressRing } from './AppLogo';

interface ProgressViewProps {
  t: Dictionary;
  language: Language;
  analytics: UnifiedAnalyticsSnapshot;
  analyticsRange: AnalyticsRange;
  onChangeAnalyticsRange: (range: AnalyticsRange) => void;
  subjects: SubjectSyllabus[];
  testScores: TestScoreRecord[];
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onAddTestScore: (record: Omit<TestScoreRecord, 'id'>) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  t,
  language,
  analytics,
  analyticsRange,
  onChangeAnalyticsRange,
  subjects,
  testScores,
  isDemoMode,
  onToggleDemoMode,
  onAddTestScore,
}) => {
  const [scoreFormOpen, setScoreFormOpen] = useState(false);
  const [testTitle, setTestTitle] = useState('');
  const [subjectId, setSubjectId] = useState<SubjectId>('math-041');
  const [scoreVal, setScoreVal] = useState('');
  const [totalVal, setTotalVal] = useState('40');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const maxWeeklyMinutes = Math.max(
    30,
    ...analytics.weeklyStudySeries.map((d) => d.minutes)
  );
  const maxMonthlyMinutes = Math.max(
    60,
    ...analytics.monthlyStudySeries.map((w) => w.minutes)
  );
  const maxSubjectMinutes = Math.max(
    30,
    ...analytics.subjects.map((s) => s.studyMinutes)
  );
  const maxDailySubjectMinutes = Math.max(
    30,
    ...analytics.dailyHourlyBuckets.map((d) => d.minutes)
  );

  // Doughnut geometry for Chapter Completion Chart
  const donutRadius = 56;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const totalCh = Math.max(1, analytics.chapters.total);
  const completedFrac = analytics.chapters.completed / totalCh;
  const inProgressFrac = analytics.chapters.inProgress / totalCh;
  const completedArc = completedFrac * donutCircumference;
  const inProgressArc = inProgressFrac * donutCircumference;

  // Test score trend SVG polyline coordinates
  const trendChart = useMemo(() => {
    const pts = analytics.testTrend;
    const width = 420;
    const height = 150;
    const padX = 28;
    const padY = 18;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const coords = pts.map((p, idx) => {
      const x =
        pts.length === 1
          ? width / 2
          : padX + (idx / (pts.length - 1)) * innerW;
      const y = padY + innerH - (Math.max(0, Math.min(100, p.percent)) / 100) * innerH;
      return { ...p, x, y };
    });

    const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    return { width, height, padX, padY, innerH, coords, polyline };
  }, [analytics.testTrend]);

  const handleManualScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateManualScoreInput({
      title: testTitle,
      score: scoreVal,
      total: totalVal,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onAddTestScore({
      subjectId,
      title: testTitle.trim(),
      score: Number(scoreVal),
      total: Number(totalVal),
      date: toLocalIsoDate(),
      submittedAt: new Date().toISOString(),
      mode: 'manual',
    });

    setTestTitle('');
    setScoreVal('');
    setTotalVal('40');
    setErrors({});
    setScoreFormOpen(false);
  };

  const sortedScores = useMemo(
    () => [...testScores].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    [testScores]
  );

  const rangeLabel =
    analyticsRange === 'daily'
      ? 'Today'
      : analyticsRange === 'weekly'
        ? 'Last 7 Days'
        : 'Last 30 Days';

  return (
    <div className="space-y-5">
      {/* Header & Daily / Weekly / Monthly Selector */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.progressTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Unified single source of truth · {isDemoMode ? 'Demo Mode Sample Data' : 'Personal Real Data'} · View: {rangeLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
            {(['daily', 'weekly', 'monthly'] as const).map((r) => (
              <button
                key={r}
                type="button"
                data-testid={`analytics-range-${r}`}
                onClick={() => onChangeAnalyticsRange(r)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  analyticsRange === r
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {r === 'daily' ? 'Daily' : r === 'weekly' ? 'Weekly' : 'Monthly'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onToggleDemoMode}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-medium"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isDemoMode ? t.exitDemoMode : t.tryDemoMode}
          </button>
        </div>
      </div>

      {/* Zero-State Notice for New Real Users */}
      {analytics.isZeroState && !isDemoMode && (
        <div
          data-testid="progress-zero-state"
          className="rounded-2xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.zeroStateProgressTitle}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {t.zeroStateProgressDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleDemoMode}
            className="min-h-[40px] px-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium shrink-0"
          >
            {t.tryDemoMode}
          </button>
        </div>
      )}

      {/* Top 4 KPI Summary Cards — Identical Source of Truth to Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <BookCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {t.completedChapters}
          </p>
          <p
            data-testid="prog-completed-chapters"
            className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums"
          >
            {analytics.chapters.completed} / {analytics.chapters.total}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {analytics.chapters.inProgress} in progress · {analytics.chapters.notStarted} not started
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            {t.totalStudyTime}
          </p>
          <p
            data-testid="prog-total-study"
            className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums"
          >
            {formatDuration(analytics.totalStudyMinutes, t.hoursShort, t.minutesShort)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Today: {formatDuration(analytics.todayStudyMinutes, t.hoursShort, t.minutesShort)} · {analytics.completedFocusSessions} sessions
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            Average Test Score
          </p>
          <p
            data-testid="prog-avg-score"
            className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums"
          >
            {analytics.averageTestScorePercent !== null
              ? `${analytics.averageTestScorePercent}%`
              : '—'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {analytics.submittedTestCount} submitted {analytics.submittedTestCount === 1 ? 'test' : 'tests'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            Goal ({rangeLabel})
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {analytics.goalCompletionPercent}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {formatDuration(analytics.rangeStudyMinutes, t.hoursShort, t.minutesShort)} /{' '}
            {formatDuration(analytics.goalTargetMinutes, t.hoursShort, t.minutesShort)}
          </p>
        </div>
      </div>

      {/* ==================== 8 ADVANCED ANALYTICS GRAPHS ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* CHART 1: Weekly Study-Time Bar Graph (or Daily Breakdown when Daily selected) */}
        <section
          data-testid="chart-weekly-study"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                {analyticsRange === 'daily' ? "Today's Study Time by Subject" : t.weeklyStudyChart}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {analyticsRange === 'daily'
                  ? `Date: ${analytics.todayIso} · Unit: minutes`
                  : 'Last 7 calendar days · Unit: minutes'}
              </p>
            </div>
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
              {formatDuration(
                analyticsRange === 'daily'
                  ? analytics.todayStudyMinutes
                  : analytics.weeklyStudySeries.reduce((a, b) => a + b.minutes, 0),
                t.hoursShort,
                t.minutesShort
              )}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {(analyticsRange === 'daily'
              ? analytics.dailyHourlyBuckets
              : analytics.weeklyStudySeries
            ).map((pt) => {
              const denom =
                analyticsRange === 'daily' ? maxDailySubjectMinutes : maxWeeklyMinutes;
              const pct = pt.minutes > 0 ? Math.max(8, Math.round((pt.minutes / denom) * 100)) : 3;
              return (
                <div key={pt.key} className="flex flex-col items-center h-full justify-end">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums mb-1">
                    {pt.minutes > 0 ? `${pt.minutes}m` : '0'}
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        pt.minutes > 0
                          ? 'bg-blue-700 dark:bg-blue-500'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mt-1.5 truncate max-w-full">
                    {pt.label}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {pt.sublabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* CHART 2: Monthly Study-Time Graph (Last 4 Rolling Weeks) */}
        <section
          data-testid="chart-monthly-study"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                {t.monthlyStudyChart}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Rolling 28-day weekly totals · Unit: minutes
              </p>
            </div>
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
              {formatDuration(
                analytics.monthlyStudySeries.reduce((a, b) => a + b.minutes, 0),
                t.hoursShort,
                t.minutesShort
              )}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-3 items-end h-44 pt-4">
            {analytics.monthlyStudySeries.map((wk) => {
              const pct =
                wk.minutes > 0
                  ? Math.max(8, Math.round((wk.minutes / maxMonthlyMinutes) * 100))
                  : 3;
              return (
                <div key={wk.key} className="flex flex-col items-center h-full justify-end">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums mb-1">
                    {wk.minutes}m
                  </span>
                  <div className="w-full max-w-[52px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-300 ${
                        wk.minutes > 0
                          ? 'bg-sky-600 dark:bg-sky-500'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1.5">
                    {wk.label}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {wk.sublabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* CHART 3: Subject-wise Study-Time Graph */}
        <section
          data-testid="chart-subject-study"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.subjectStudyChart} ({rangeLabel})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Minutes logged from completed Pomodoro sessions per CBSE subject
          </p>

          <div className="space-y-3">
            {analytics.subjects.map((s) => {
              const widthPct =
                s.studyMinutes > 0
                  ? Math.max(5, Math.round((s.studyMinutes / maxSubjectMinutes) * 100))
                  : 0;
              return (
                <div key={s.subjectId}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {language === 'hi' ? s.nameHi : s.name} ({s.code})
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                      {formatDuration(s.studyMinutes, t.hoursShort, t.minutesShort)}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CHART 4: Chapter Completion Doughnut Chart */}
        <section
          data-testid="chart-chapter-doughnut"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Chapter Completion Breakdown
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4 tabular-nums">
            Completed ({analytics.chapters.completed}) + In Progress ({analytics.chapters.inProgress}) + Not Started ({analytics.chapters.notStarted}) = {analytics.chapters.total}
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-label="Chapter completion doughnut chart">
                <circle
                  cx="70"
                  cy="70"
                  r={donutRadius}
                  fill="none"
                  strokeWidth="16"
                  className="stroke-slate-100 dark:stroke-slate-800"
                />
                {inProgressArc > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={donutRadius}
                    fill="none"
                    strokeWidth="16"
                    strokeDasharray={`${inProgressArc} ${donutCircumference}`}
                    strokeDashoffset={-completedArc}
                    className="stroke-sky-500"
                  />
                )}
                {completedArc > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={donutRadius}
                    fill="none"
                    strokeWidth="16"
                    strokeDasharray={`${completedArc} ${donutCircumference}`}
                    strokeDashoffset={0}
                    className="stroke-blue-700 dark:stroke-blue-500"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {analytics.chapters.completionPercent}%
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {analytics.chapters.completed}/{analytics.chapters.total}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="w-3 h-3 rounded-sm bg-blue-700 dark:bg-blue-500" />
                  {t.statusCompleted}
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {analytics.chapters.completed}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="w-3 h-3 rounded-sm bg-sky-500" />
                  {t.statusInProgress}
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {analytics.chapters.inProgress}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-700" />
                  {t.statusNotStarted}
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {analytics.chapters.notStarted}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CHART 5: Subject Performance Comparison (Syllabus Completion % vs Test Score %) */}
        <section
          data-testid="chart-subject-comparison"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.subjectMasteryChart}
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-700 dark:bg-blue-500" />
                Syllabus %
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 dark:bg-emerald-500" />
                Test Avg %
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Compare chapter progress against actual submitted test performance
          </p>

          <div className="space-y-3.5">
            {analytics.subjects.map((s) => (
              <div key={s.subjectId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {language === 'hi' ? s.shortNameHi : s.shortName} ({s.code})
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Syllabus {s.completionPercent}% · Test{' '}
                    {s.testAveragePercent !== null ? `${s.testAveragePercent}%` : '—'}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                      style={{ width: `${s.completionPercent}%` }}
                    />
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full"
                      style={{ width: `${s.testAveragePercent ?? 0}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CHART 6: Test Score Trend Line Graph */}
        <section
          data-testid="chart-test-trend"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              Test Score Trend Line
            </h3>
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
              {analytics.testTrend.length} recent test(s)
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Percentage trend across chronologically submitted practice &amp; school tests
          </p>

          {analytics.testTrend.length === 0 ? (
            <div className="h-40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center p-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Submit a Board Prep test or log a manual score below to plot your score trend.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${trendChart.width} ${trendChart.height}`}
                className="w-full h-40"
                role="img"
                aria-label="Test score trend line graph"
              >
                {[0, 50, 100].map((val) => {
                  const y =
                    trendChart.padY +
                    trendChart.innerH -
                    (val / 100) * trendChart.innerH;
                  return (
                    <g key={val}>
                      <line
                        x1={trendChart.padX}
                        y1={y}
                        x2={trendChart.width - trendChart.padX}
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={4}
                        y={y + 3}
                        className="fill-slate-400 text-[9px] tabular-nums"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                {trendChart.coords.length > 1 && (
                  <polyline
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={trendChart.polyline}
                    className="stroke-blue-700 dark:stroke-blue-400"
                  />
                )}

                {trendChart.coords.map((pt) => (
                  <g key={pt.id}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      className="fill-blue-700 dark:fill-blue-400 stroke-white dark:stroke-slate-900"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 8}
                      textAnchor="middle"
                      className="fill-slate-700 dark:fill-slate-200 text-[9px] font-semibold tabular-nums"
                    >
                      {pt.percent}%
                    </text>
                    <text
                      x={pt.x}
                      y={trendChart.height - 2}
                      textAnchor="middle"
                      className="fill-slate-400 text-[8px] tabular-nums"
                    >
                      {pt.date.slice(5)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </section>

        {/* CHART 7: Weekly Study Consistency */}
        <section
          data-testid="chart-weekly-consistency"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Weekly Study Consistency
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Active {analytics.weeklyConsistency.activeDays} / {analytics.weeklyConsistency.totalDays} days ({analytics.weeklyConsistency.consistencyPercent}%)
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
              <Flame className="w-4 h-4" />
              {analytics.weeklyConsistency.currentStreakDays}d streak
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {analytics.weeklyConsistency.days.map((d) => (
              <div
                key={d.date}
                className={`rounded-xl border p-2 text-center ${
                  d.metGoal
                    ? 'bg-blue-700 border-blue-700 text-white'
                    : d.minutes > 0
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                }`}
              >
                <p className="text-[11px] font-semibold">{d.label}</p>
                <p className="text-[10px] mt-1 tabular-nums">{d.minutes}m</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3">
            Dark blue = met daily goal · Light blue = active study day · Grey = 0 min logged
          </p>
        </section>

        {/* CHART 8: Study Goal Completion Percentage */}
        <section
          data-testid="chart-goal-completion"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              Study Goal Completion ({rangeLabel})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Logged{' '}
              <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
                {formatDuration(analytics.rangeStudyMinutes, t.hoursShort, t.minutesShort)}
              </strong>{' '}
              out of your{' '}
              <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
                {formatDuration(analytics.goalTargetMinutes, t.hoursShort, t.minutesShort)}
              </strong>{' '}
              target for {rangeLabel.toLowerCase()}.
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Adjust your daily target anytime in Profile &amp; Settings.
            </p>
          </div>
          <ProgressRing
            percent={analytics.goalCompletionPercent}
            size={84}
            strokeWidth={8}
          />
        </section>
      </div>

      {/* Test Score History & Manual Logger */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.testScoresHistory}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Includes Board Prep quizzes and manually logged school tests
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScoreFormOpen((v) => !v)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
          >
            <Plus className="w-4 h-4" />
            {t.addManualScore}
          </button>
        </div>

        {scoreFormOpen && (
          <form
            onSubmit={handleManualScoreSubmit}
            className="rounded-xl border border-blue-200 dark:border-blue-800 bg-slate-50 dark:bg-slate-950 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.testTitleLabel}
              </label>
              <input
                type="text"
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                placeholder="e.g., Pre-Board 1 Science"
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.subjectLabel}
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as SubjectId)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {language === 'hi' ? s.shortNameHi : s.shortName} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.scoreLabel}
                </label>
                <input
                  type="number"
                  value={scoreVal}
                  onChange={(e) => setScoreVal(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.totalMarksLabel}
                </label>
                <input
                  type="number"
                  value={totalVal}
                  onChange={(e) => setTotalVal(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
            </div>

            {(errors.score || errors.total) && (
              <p className="sm:col-span-4 text-xs text-red-600 dark:text-red-400">
                {errors.score || errors.total}
              </p>
            )}

            <div className="sm:col-span-4 flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
              >
                {t.saveScore}
              </button>
              <button
                type="button"
                onClick={() => setScoreFormOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        )}

        {sortedScores.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">{t.noTestScores}</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sortedScores.map((r) => {
              const pct = r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
              return (
                <div key={r.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {r.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {r.date} · {r.mode.replace('_', ' ')}
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {r.score}/{r.total}
                    </p>
                    <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">{pct}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
