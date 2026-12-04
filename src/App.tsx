import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Atom,
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Clock,
  Compass,
  FlaskConical,
  Globe,
  Home,
  Library,
  MessageSquare,
  Moon,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { AITutorView } from './components/AITutorView';
import { AppLogo } from './components/AppLogo';
import { DashboardView } from './components/DashboardView';
import { MCQPracticeView } from './components/MCQPracticeView';
import { NotesView } from './components/NotesView';
import { OfflineIndicator } from './components/PWAControls';
import { PomodoroView } from './components/PomodoroView';
import { ProfileView } from './components/ProfileView';
import { ProgressView } from './components/ProgressView';
import { ScienceDiscoveriesView } from './components/ScienceDiscoveriesView';
import { SciencePracticalLabView } from './components/SciencePracticalLabView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { SubjectsView } from './components/SubjectsView';
import { VirtualPhysicsLabView } from './components/VirtualPhysicsLabView';
import { createOfficialCbseSyllabus, OFFICIAL_SYLLABUS_METADATA } from './data/cbseSyllabus2026';
import { TRANSLATIONS } from './i18n/translations';
import {
  clearAppState,
  createCleanUserAppState,
  createDemoAppState,
  deduplicateStudyLogs,
  deduplicateSubjects,
  loadAppState,
  saveAppState,
  toLocalIsoDate,
} from './services/storage';
import type {
  AnalyticsRange,
  AppDataState,
  ChapterItem,
  Language,
  MainTab,
  PomodoroTimerState,
  StudentProfile,
  StudyNote,
  StudySession,
  StudySubTab,
  SubjectId,
  SyllabusMetadata,
  TestScoreRecord,
  ThemeMode,
} from './types/study';
import { computeUnifiedAnalytics } from './utils/analyticsEngine';

export function App() {
  const initialLoad = useMemo(() => loadAppState(), []);
  const [realState, setRealState] = useState<AppDataState>(initialLoad.state);
  const [storageError, setStorageError] = useState<string | null>(
    initialLoad.storageError ?? null
  );

  // Isolated Demo Mode state — NEVER written to real user localStorage
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoState, setDemoState] = useState<AppDataState>(() =>
    createDemoAppState(initialLoad.state.language, initialLoad.state.theme)
  );

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [studySubTab, setStudySubTab] = useState<StudySubTab>('subjects');
  const [analyticsRange, setAnalyticsRange] = useState<AnalyticsRange>('weekly');

  const [notesInitialSubject, setNotesInitialSubject] = useState<SubjectId | 'all'>('all');
  const [prepInitialSubject, setPrepInitialSubject] = useState<SubjectId | 'all'>('all');
  const [prepInitialChapter, setPrepInitialChapter] = useState<string | 'all'>('all');

  const activeState = isDemoMode ? demoState : realState;
  const setActiveState = useCallback(
    (updater: (prev: AppDataState) => AppDataState) => {
      if (isDemoMode) {
        setDemoState(updater);
      } else {
        setRealState(updater);
      }
    },
    [isDemoMode]
  );

  // Persist REAL user state only
  useEffect(() => {
    const res = saveAppState(realState);
    if (!res.ok) {
      setStorageError(res.error ?? 'Local storage write failed.');
    } else if (storageError) {
      setStorageError(null);
    }
  }, [realState]);

  // Apply light/dark mode on document root
  useEffect(() => {
    const root = document.documentElement;
    if (realState.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [realState.theme]);

  // Sync HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = realState.language === 'hi' ? 'hi' : 'en';
  }, [realState.language]);

  // Persistent Pomodoro countdown reconciliation across tab switches & reloads
  const logPomodoroSession = useCallback(
    (subjectId: SubjectId, minutes: number, sessionToken: string) => {
      const today = toLocalIsoDate();
      setActiveState((prev) => {
        if (prev.studyLogs.some((l) => l.sessionToken === sessionToken)) {
          return prev;
        }
        const entry = {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sessionToken,
          date: today,
          subjectId,
          minutes,
          source: 'pomodoro' as const,
          completedAt: new Date().toISOString(),
          isDemo: isDemoMode || undefined,
        };
        return {
          ...prev,
          studyLogs: deduplicateStudyLogs([...prev.studyLogs, entry]),
        };
      });
    },
    [isDemoMode, setActiveState]
  );

  useEffect(() => {
    if (!activeState.pomodoro.isRunning || !activeState.pomodoro.targetEndMs) return;

    const tick = () => {
      setActiveState((prev) => {
        const pom = prev.pomodoro;
        if (!pom.isRunning || !pom.targetEndMs) return prev;
        const left = Math.max(0, Math.ceil((pom.targetEndMs - Date.now()) / 1000));
        if (left > 0) {
          if (left === pom.remainingSeconds) return prev;
          return {
            ...prev,
            pomodoro: { ...pom, remainingSeconds: left },
          };
        }

        // Completed countdown! If focus mode, log once using sessionToken & transition cleanly
        let nextLogs = prev.studyLogs;
        if (
          pom.mode === 'focus' &&
          !prev.studyLogs.some((l) => l.sessionToken === pom.activeSessionToken)
        ) {
          nextLogs = deduplicateStudyLogs([
            ...prev.studyLogs,
            {
              id: `log-${Date.now()}`,
              sessionToken: pom.activeSessionToken,
              date: toLocalIsoDate(),
              subjectId: pom.subjectId,
              minutes: pom.focusMinutes,
              source: 'pomodoro',
              completedAt: new Date().toISOString(),
              isDemo: isDemoMode || undefined,
            },
          ]);
        }

        const nextMode = pom.mode === 'focus' ? 'break' : 'focus';
        const nextDuration = (nextMode === 'focus' ? pom.focusMinutes : pom.breakMinutes) * 60;
        return {
          ...prev,
          studyLogs: nextLogs,
          pomodoro: {
            ...pom,
            mode: nextMode,
            isRunning: false,
            targetEndMs: null,
            remainingSeconds: nextDuration,
            activeSessionToken: `pom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          },
        };
      });
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [activeState.pomodoro.isRunning, activeState.pomodoro.targetEndMs, isDemoMode, setActiveState]);

  const language: Language = realState.language;
  const theme: ThemeMode = realState.theme;
  const t = TRANSLATIONS[language];

  // Single Source of Truth Analytics passed identically to DashboardView & ProgressView
  const analytics = useMemo(
    () => computeUnifiedAnalytics(activeState, analyticsRange),
    [activeState, analyticsRange]
  );

  const handleToggleDemoMode = () => {
    setIsDemoMode((prev) => {
      const next = !prev;
      if (next) {
        setDemoState(createDemoAppState(realState.language, realState.theme));
      }
      return next;
    });
  };

  const handleChangeLanguage = (nextLang: Language) => {
    setRealState((prev) => ({ ...prev, language: nextLang }));
    setDemoState((prev) => ({ ...prev, language: nextLang }));
  };

  const handleChangeTheme = (nextTheme: ThemeMode) => {
    setRealState((prev) => ({ ...prev, theme: nextTheme }));
    setDemoState((prev) => ({ ...prev, theme: nextTheme }));
  };

  // ==================== MUTATION HANDLERS ====================
  const handleUpdateChapterStatus = (
    subjectId: SubjectId,
    chapterId: string,
    nextStatus: ChapterItem['status']
  ) => {
    setActiveState((prev) => ({
      ...prev,
      subjects: deduplicateSubjects(
        prev.subjects.map((s) =>
          s.id !== subjectId
            ? s
            : {
                ...s,
                chapters: s.chapters.map((ch) =>
                  ch.id !== chapterId
                    ? ch
                    : {
                        ...ch,
                        status: nextStatus,
                        completedAt:
                          nextStatus === 'completed' ? new Date().toISOString() : undefined,
                      }
                ),
              }
        )
      ),
    }));
  };

  const handleAddChapter = (
    subjectId: SubjectId,
    chapter: Omit<ChapterItem, 'id' | 'status'>
  ) => {
    setActiveState((prev) => ({
      ...prev,
      subjects: deduplicateSubjects(
        prev.subjects.map((s) =>
          s.id !== subjectId
            ? s
            : {
                ...s,
                chapters: [
                  ...s.chapters,
                  {
                    ...chapter,
                    id: `custom-${subjectId}-${Date.now()}`,
                    status: 'not_started',
                  },
                ],
              }
        )
      ),
    }));
  };

  const handleUpdateChapter = (subjectId: SubjectId, chapter: ChapterItem) => {
    setActiveState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.map((ch) => (ch.id === chapter.id ? chapter : ch)),
            }
      ),
    }));
  };

  const handleDeleteChapter = (subjectId: SubjectId, chapterId: string) => {
    setActiveState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.filter((ch) => ch.id !== chapterId),
            }
      ),
    }));
  };

  const handleUpdateMetadata = (meta: SyllabusMetadata) => {
    setActiveState((prev) => ({ ...prev, syllabusMetadata: meta }));
  };

  const handleResetOfficialSyllabus = () => {
    setActiveState((prev) => ({
      ...prev,
      syllabusMetadata: { ...OFFICIAL_SYLLABUS_METADATA },
      subjects: createOfficialCbseSyllabus(),
    }));
  };

  const handleAddSession = (session: Omit<StudySession, 'id'>) => {
    setActiveState((prev) => ({
      ...prev,
      sessions: [
        ...prev.sessions,
        { ...session, id: `sess-${Date.now()}`, isDemo: isDemoMode || undefined },
      ],
    }));
  };

  const handleUpdateSession = (session: StudySession) => {
    setActiveState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === session.id ? session : s)),
    }));
  };

  const handleDeleteSession = (sessionId: string) => {
    setActiveState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  };

  const handleAddNote = (note: Omit<StudyNote, 'id' | 'updatedAt'>) => {
    setActiveState((prev) => ({
      ...prev,
      notes: [
        {
          ...note,
          id: `note-${Date.now()}`,
          updatedAt: new Date().toISOString(),
          isDemo: isDemoMode || undefined,
        },
        ...prev.notes,
      ],
    }));
  };

  const handleUpdateNote = (note: StudyNote) => {
    setActiveState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === note.id ? note : n)),
    }));
  };

  const handleDeleteNote = (noteId: string) => {
    setActiveState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  };

  const handleAddTestScore = (record: Omit<TestScoreRecord, 'id'>) => {
    setActiveState((prev) => ({
      ...prev,
      testScores: [
        ...prev.testScores,
        {
          ...record,
          id: `score-${Date.now()}`,
          isDemo: isDemoMode || undefined,
        },
      ],
    }));
  };

  const handleUpdatePomodoro = (
    updater: (prev: PomodoroTimerState) => PomodoroTimerState
  ) => {
    setActiveState((prev) => ({
      ...prev,
      pomodoro: updater(prev.pomodoro),
    }));
  };

  const handleUpdateProfile = (profile: StudentProfile) => {
    if (isDemoMode) return;
    setRealState((prev) => ({ ...prev, profile }));
  };

  const handleImportState = (imported: AppDataState) => {
    setIsDemoMode(false);
    setRealState(imported);
  };

  const handleResetAllData = () => {
    clearAppState();
    setIsDemoMode(false);
    setRealState(createCleanUserAppState());
  };

  const navigateToStudy = (sub: StudySubTab) => {
    setActiveTab('study');
    setStudySubTab(sub);
  };

  const mainNavItems: Array<{
    id: MainTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'study', label: t.navStudy, icon: BookOpen },
    { id: 'tutor', label: t.navTutor, icon: MessageSquare },
    { id: 'progress', label: t.navProgress, icon: BarChart3 },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  const studySubItems: Array<{
    id: StudySubTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'subjects', label: t.subSubjects, icon: BookOpen },
    { id: 'planner', label: t.subPlanner, icon: CalendarDays },
    { id: 'notes', label: t.subNotes, icon: Library },
    { id: 'board_prep', label: t.subBoardPrep, icon: ClipboardCheck },
    { id: 'practical_lab', label: t.subPracticalLab, icon: FlaskConical },
    { id: 'physics_lab', label: t.subPhysicsLab, icon: Atom },
    { id: 'discoveries', label: t.subDiscoveries, icon: Compass },
    { id: 'pomodoro', label: t.subPomodoro, icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 justify-between print:hidden">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-1">
            <AppLogo size={38} />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {t.appName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.appSubtitle} · 2026–27
              </p>
            </div>
          </div>

          <nav className="space-y-1" aria-label="Main navigation">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Desktop Quick Controls */}
        <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChangeLanguage(language === 'en' ? 'hi' : 'en')}
              aria-label="Toggle language"
              className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-400"
            >
              <Globe className="w-3.5 h-3.5" />
              {language === 'en' ? 'हिन्दी' : 'English'}
            </button>
            <button
              type="button"
              onClick={() => handleChangeTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Compact Mobile Top Header */}
        <header className="md:hidden sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-3.5 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <AppLogo size={32} />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate leading-tight">
                {t.appName}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-tight">
                {t.appSubtitle} · {t.sessionLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleChangeLanguage(language === 'en' ? 'hi' : 'en')}
              aria-label="Toggle language"
              className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {language === 'en' ? 'हिं' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => handleChangeTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Storage Error Banner */}
        {storageError && (
          <div
            role="alert"
            className="bg-red-50 dark:bg-red-950/50 border-b border-red-200 dark:border-red-900 px-4 py-2.5 text-xs text-red-800 dark:text-red-200 flex items-center justify-between gap-2 print:hidden"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {storageError}
            </span>
            <button
              type="button"
              onClick={() => setStorageError(null)}
              className="underline font-medium shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Explicit Isolated Demo Mode Banner */}
        {isDemoMode && (
          <div
            data-testid="demo-mode-banner"
            className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/70 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200 print:hidden"
          >
            <span className="flex items-center gap-2 font-medium">
              <Sparkles className="w-4 h-4 shrink-0" />
              {t.demoModeBanner}
            </span>
            <button
              type="button"
              onClick={handleToggleDemoMode}
              className="min-h-[32px] px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold shrink-0"
            >
              {t.exitDemoMode}
            </button>
          </div>
        )}

        {/* Main Scrollable Content */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-3.5 sm:px-6 py-5 pb-24 md:pb-8">
          {activeTab === 'home' && (
            <DashboardView
              t={t}
              language={language}
              profile={activeState.profile}
              analytics={analytics}
              sessions={activeState.sessions}
              isDemoMode={isDemoMode}
              onToggleDemoMode={handleToggleDemoMode}
              onNavigateStudy={navigateToStudy}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'study' && (
            <div className="space-y-5">
              {/* Study Workspace Sub-Tabs */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 print:hidden" role="tablist">
                {studySubItems.map((sub) => {
                  const Icon = sub.icon;
                  const active = studySubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStudySubTab(sub.id)}
                      className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-blue-700 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {studySubTab === 'subjects' && (
                <SubjectsView
                  t={t}
                  language={language}
                  subjects={activeState.subjects}
                  syllabusMetadata={activeState.syllabusMetadata}
                  onUpdateChapterStatus={handleUpdateChapterStatus}
                  onAddChapter={handleAddChapter}
                  onUpdateChapter={handleUpdateChapter}
                  onDeleteChapter={handleDeleteChapter}
                  onUpdateMetadata={handleUpdateMetadata}
                  onResetOfficialSyllabus={handleResetOfficialSyllabus}
                  onOpenNotesForSubject={(subjId) => {
                    setNotesInitialSubject(subjId);
                    setStudySubTab('notes');
                  }}
                  onOpenBoardPrepForChapter={(subjId, chapId) => {
                    setPrepInitialSubject(subjId);
                    setPrepInitialChapter(chapId);
                    setStudySubTab('board_prep');
                  }}
                  onOpenPracticalLab={() => setStudySubTab('practical_lab')}
                />
              )}

              {studySubTab === 'planner' && (
                <StudyPlannerView
                  t={t}
                  language={language}
                  appState={activeState}
                  subjects={activeState.subjects}
                  sessions={activeState.sessions}
                  onAddSession={handleAddSession}
                  onUpdateSession={handleUpdateSession}
                  onDeleteSession={handleDeleteSession}
                />
              )}

              {studySubTab === 'notes' && (
                <NotesView
                  t={t}
                  language={language}
                  subjects={activeState.subjects}
                  notes={activeState.notes}
                  initialSubjectId={notesInitialSubject}
                  onAddNote={handleAddNote}
                  onUpdateNote={handleUpdateNote}
                  onDeleteNote={handleDeleteNote}
                />
              )}

              {studySubTab === 'board_prep' && (
                <MCQPracticeView
                  t={t}
                  language={language}
                  subjects={activeState.subjects}
                  testScores={activeState.testScores}
                  initialSubjectId={prepInitialSubject}
                  initialChapterId={prepInitialChapter}
                  onSaveTestScore={handleAddTestScore}
                />
              )}

              {studySubTab === 'practical_lab' && <SciencePracticalLabView language={language} />}

              {studySubTab === 'physics_lab' && <VirtualPhysicsLabView language={language} />}

              {studySubTab === 'discoveries' && <ScienceDiscoveriesView language={language} />}

              {studySubTab === 'pomodoro' && (
                <PomodoroView
                  t={t}
                  language={language}
                  subjects={activeState.subjects}
                  studyLogs={activeState.studyLogs}
                  pomodoro={activeState.pomodoro}
                  onUpdatePomodoro={handleUpdatePomodoro}
                  onLogCompletedSession={logPomodoroSession}
                />
              )}
            </div>
          )}

          {activeTab === 'tutor' && <AITutorView t={t} language={language} />}

          {activeTab === 'progress' && (
            <ProgressView
              t={t}
              language={language}
              analytics={analytics}
              analyticsRange={analyticsRange}
              onChangeAnalyticsRange={setAnalyticsRange}
              subjects={activeState.subjects}
              testScores={activeState.testScores}
              isDemoMode={isDemoMode}
              onToggleDemoMode={handleToggleDemoMode}
              onAddTestScore={handleAddTestScore}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              t={t}
              appState={activeState}
              language={language}
              theme={theme}
              isDemoMode={isDemoMode}
              onToggleDemoMode={handleToggleDemoMode}
              onUpdateProfile={handleUpdateProfile}
              onChangeLanguage={handleChangeLanguage}
              onChangeTheme={handleChangeTheme}
              onImportState={handleImportState}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation (5 Tabs: Home, Study, AI Tutor, Progress, Profile) */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 px-1 print:hidden"
      >
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
}

export default App;
