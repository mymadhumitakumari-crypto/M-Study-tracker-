import React from 'react';
import {
  Atom,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  FlaskConical,
  Library,
  Play,
  Sparkles,
  Target,
} from 'lucide-react';
import type { Dictionary } from '../i18n/translations';
import type { Language, MainTab, StudySession, StudySubTab, StudentProfile } from '../types/study';
import type { UnifiedAnalyticsSnapshot } from '../utils/analyticsEngine';
import { formatDuration, getUpcomingRevisionTasks } from '../utils/studyLogic';
import { ProgressRing } from './AppLogo';

interface DashboardViewProps {
  t: Dictionary;
  language: Language;
  profile: StudentProfile;
  analytics: UnifiedAnalyticsSnapshot;
  sessions: StudySession[];
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onNavigateStudy: (subTab: StudySubTab) => void;
  onNavigateTab: (tab: MainTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  t,
  language,
  profile,
  analytics,
  sessions,
  isDemoMode,
  onToggleDemoMode,
  onNavigateStudy,
  onNavigateTab,
}) => {
  const upcomingRevisions = getUpcomingRevisionTasks(sessions).slice(0, 4);

  const quickCards: Array<{
    id: StudySubTab;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    {
      id: 'subjects',
      title: t.subSubjects,
      subtitle: 'CBSE 2026–27 Syllabus',
      icon: BookOpen,
    },
    {
      id: 'practical_lab',
      title: t.subPracticalLab,
      subtitle: '15 Lab Experiments + Lens Lab',
      icon: FlaskConical,
    },
    {
      id: 'physics_lab',
      title: t.subPhysicsLab,
      subtitle: '7 Optics & Circuit Models',
      icon: Atom,
    },
    {
      id: 'board_prep',
      title: t.subBoardPrep,
      subtitle: 'Timed Mocks, A/R & Case Study',
      icon: ClipboardCheck,
    },
    {
      id: 'planner',
      title: t.subPlanner,
      subtitle: 'Calendar, Deadlines & Revision',
      icon: CalendarDays,
    },
    {
      id: 'notes',
      title: t.subNotes,
      subtitle: 'Notes, Formulas & PDF Export',
      icon: Library,
    },
    {
      id: 'discoveries',
      title: t.subDiscoveries,
      subtitle: '8 Science Discovery Tracks',
      icon: Compass,
    },
    {
      id: 'pomodoro',
      title: t.subPomodoro,
      subtitle: 'Custom Focus & Break Timer',
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Hero Card */}
      <section className="rounded-2xl bg-gradient-to-br from-blue-700 to-blue-800 dark:from-blue-800 dark:to-slate-900 text-white p-5 sm:p-6 border border-blue-600/30">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-100">{t.dashboardTagline}</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              {t.welcomeBack}, {profile.name}
            </h1>
            <p className="text-xs text-blue-100 mt-1.5">
              Target Board Exam: {profile.boardExamMonth}
              {isDemoMode ? ' · Viewing Demo Mode' : ' · Personal Local Workspace'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateStudy('pomodoro')}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-800 hover:bg-blue-50 text-sm font-semibold transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              {t.startFocus}
            </button>
            <button
              type="button"
              onClick={onToggleDemoMode}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600/40 hover:bg-blue-600/60 border border-white/25 text-white text-xs font-medium transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isDemoMode ? t.exitDemoMode : t.tryDemoMode}
            </button>
          </div>
        </div>
      </section>

      {/* Clean Zero-State Onboarding Card for Brand-New Real Users */}
      {analytics.isZeroState && !isDemoMode && (
        <section
          data-testid="dashboard-zero-state"
          className="rounded-2xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.zeroStateProgressTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {t.zeroStateProgressDesc}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateStudy('subjects')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
            >
              Start Syllabus
            </button>
            <button
              type="button"
              onClick={onToggleDemoMode}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-blue-300 dark:border-blue-800 bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 text-xs font-medium"
            >
              {t.tryDemoMode}
            </button>
          </div>
        </section>
      )}

      {/* KPI Cards — Strictly from UnifiedAnalyticsSnapshot (100% identical to Progress screen) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Today's Study Target */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              {t.todayTarget}
            </p>
            <p
              data-testid="dash-today-study"
              className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums"
            >
              {formatDuration(analytics.todayStudyMinutes, t.hoursShort, t.minutesShort)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {t.ofTotal} {formatDuration(profile.dailyTargetMinutes, t.hoursShort, t.minutesShort)}
            </p>
          </div>
          <ProgressRing percent={analytics.todayGoalCompletionPercent} size={60} strokeWidth={6} />
        </div>

        {/* Total Study Time */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            {t.totalStudyTime}
          </p>
          <p
            data-testid="dash-total-study"
            className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums"
          >
            {formatDuration(analytics.totalStudyMinutes, t.hoursShort, t.minutesShort)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {analytics.completedFocusSessions} {t.sessionsCount} · Avg Test:{' '}
            {analytics.averageTestScorePercent !== null
              ? `${analytics.averageTestScorePercent}%`
              : '—'}
          </p>
        </div>

        {/* Completed Chapters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {t.completedChapters}
            </p>
            <p
              data-testid="dash-completed-chapters"
              className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums"
            >
              {analytics.chapters.completed} / {analytics.chapters.total}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {analytics.chapters.inProgress} {t.statusInProgress} · {analytics.chapters.notStarted} {t.chaptersPending}
            </p>
          </div>
          <ProgressRing percent={analytics.chapters.completionPercent} size={60} strokeWidth={6} />
        </div>
      </section>

      {/* Quick Access Feature Grid */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.quickAccess}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('progress')}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
          >
            Analytics Dashboard →
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigateStudy(card.id)}
                className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 rounded-2xl p-4 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-3">
                  {card.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {card.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Subject Progress + Upcoming Revision Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.subjectProgress}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateStudy('subjects')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              {t.viewAll}
            </button>
          </div>
          <div className="space-y-3.5">
            {analytics.subjects.map((subj) => (
              <div key={subj.subjectId}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2">
                    {language === 'hi' ? subj.nameHi : subj.name} ({subj.code})
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {subj.completed}/{subj.total} · {subj.completionPercent}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
                    style={{ width: `${subj.completionPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.upcomingRevisions}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateStudy('planner')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              {t.viewAll}
            </button>
          </div>
          {upcomingRevisions.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.noUpcomingRevisions}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t.addRevisionHint}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingRevisions.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.day} · {item.startTime}–{item.endTime}
                      {item.dueDate ? ` · Due ${item.dueDate}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
