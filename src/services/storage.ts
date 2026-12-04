import {
  createDemoSyllabusWithProgress,
  createOfficialCbseSyllabus,
  OFFICIAL_SYLLABUS_METADATA,
} from '../data/cbseSyllabus2026';
import type {
  AppDataState,
  PomodoroTimerState,
  StudyLogEntry,
  StudyNote,
  StudySession,
  SubjectSyllabus,
  TestScoreRecord,
} from '../types/study';

const STORAGE_KEY_V2 = 'm_study_tracker_cbse10_v2';
const LEGACY_STORAGE_KEY_V1 = 'm_study_tracker_cbse10_v1';
const SCHEMA_VERSION = 2;

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StorageOperationResult {
  ok: boolean;
  error?: string;
}

const webLocalStorageAdapter: StorageAdapter = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  },
  setItem(key: string, value: string): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value);
  },
  removeItem(key: string): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(key);
  },
};

export function toLocalIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getRelativeLocalDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toLocalIsoDate(d);
}

export function createDefaultPomodoroState(): PomodoroTimerState {
  return {
    mode: 'focus',
    focusMinutes: 25,
    breakMinutes: 5,
    remainingSeconds: 25 * 60,
    isRunning: false,
    targetEndMs: null,
    activeSessionToken: `pom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    subjectId: 'math-041',
    soundEnabled: true,
  };
}

/**
 * Clean zero-state default for REAL users.
 * Zero hardcoded completed chapters, zero fake study hours, zero fake test averages.
 */
export function createCleanUserAppState(): AppDataState {
  return {
    version: SCHEMA_VERSION,
    profile: {
      name: 'Student',
      classLabel: 'Class 10 CBSE',
      dailyTargetMinutes: 120,
      boardExamMonth: 'February 2027',
      guestMode: true,
    },
    language: 'en',
    theme: 'light',
    syllabusMetadata: { ...OFFICIAL_SYLLABUS_METADATA },
    subjects: createOfficialCbseSyllabus(),
    sessions: [],
    notes: [],
    testScores: [],
    studyLogs: [],
    pomodoro: createDefaultPomodoroState(),
  };
}

/**
 * Isolated Demo Mode dataset. Clearly flagged `isDemo: true` and never merged into
 * the real user's persisted storage key.
 */
export function createDemoAppState(
  language: AppDataState['language'] = 'en',
  theme: AppDataState['theme'] = 'light'
): AppDataState {
  const demoSessions: StudySession[] = [
    {
      id: 'demo-sess-1',
      title: 'Quadratic Equations – Discriminant & Nature of Roots',
      subjectId: 'math-041',
      chapterId: 'math-4',
      day: 'Mon',
      dueDate: getRelativeLocalDate(-1),
      startTime: '17:00',
      endTime: '18:00',
      goal: 'Solve 12 NCERT Exercise 4.3 problems',
      isRevisionReminder: true,
      completed: false,
      isDemo: true,
    },
    {
      id: 'demo-sess-2',
      title: 'Light – Convex Lens Ray Diagrams Revision',
      subjectId: 'sci-086',
      chapterId: 'sci-9',
      day: 'Tue',
      dueDate: getRelativeLocalDate(0),
      startTime: '18:00',
      endTime: '19:00',
      goal: 'Practice all 6 convex lens object positions & sign convention',
      isRevisionReminder: true,
      completed: false,
      isDemo: true,
    },
    {
      id: 'demo-sess-3',
      title: 'Nationalism in India – Map & Timeline Drill',
      subjectId: 'sst-087',
      chapterId: 'sst-2',
      day: 'Wed',
      dueDate: getRelativeLocalDate(2),
      startTime: '16:30',
      endTime: '17:30',
      goal: 'Revise Champaran, Kheda, Ahmedabad & Dandi map locations',
      isRevisionReminder: true,
      completed: false,
      isDemo: true,
    },
    {
      id: 'demo-sess-4',
      title: 'First Flight – Nelson Mandela Long Answers',
      subjectId: 'eng-184',
      chapterId: 'eng-2',
      day: 'Thu',
      dueDate: getRelativeLocalDate(3),
      startTime: '19:00',
      endTime: '19:45',
      goal: 'Write 2 competency-based 100-word answers',
      isRevisionReminder: false,
      completed: true,
      isDemo: true,
    },
  ];

  const demoNotes: StudyNote[] = [
    {
      id: 'demo-note-1',
      subjectId: 'math-041',
      chapterId: 'math-1',
      title: 'Fundamental Theorem of Arithmetic & HCF-LCM',
      content:
        'Every composite number can be factorised as a unique product of primes (apart from order).\n\nFor two positive integers a and b:\nHCF(a, b) × LCM(a, b) = a × b',
      bookmarked: true,
      updatedAt: `${getRelativeLocalDate(2)}T10:30:00.000Z`,
      isDemo: true,
    },
    {
      id: 'demo-note-2',
      subjectId: 'sci-086',
      chapterId: 'sci-9',
      title: 'Lens Formula & Sign Convention Quick Card',
      content:
        'Lens formula: 1/f = 1/v − 1/u\nMagnification: m = h′/h = v/u\nPower of lens: P = 1/f (in metres), SI unit: dioptre (D).\nConvex lens has positive focal length (+f); concave lens has negative focal length (−f).',
      bookmarked: true,
      updatedAt: `${getRelativeLocalDate(1)}T15:00:00.000Z`,
      isDemo: true,
    },
    {
      id: 'demo-note-3',
      subjectId: 'hin-002',
      chapterId: 'hin-1',
      title: 'सूरदास के पद – मुख्य बिंदु',
      content:
        '• गोपियाँ उद्धव के योग संदेश को कड़वी ककड़ी के समान बताती हैं।\n• हरि हमारे लिए हारिल की लकड़ी के समान हैं।',
      bookmarked: false,
      updatedAt: `${getRelativeLocalDate(0)}T09:15:00.000Z`,
      isDemo: true,
    },
  ];

  const demoLogs: StudyLogEntry[] = [
    { id: 'demo-log-1', sessionToken: 'demo-tok-1', date: getRelativeLocalDate(18), subjectId: 'math-041', minutes: 50, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
    { id: 'demo-log-2', sessionToken: 'demo-tok-2', date: getRelativeLocalDate(12), subjectId: 'sci-086', minutes: 75, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
    { id: 'demo-log-3', sessionToken: 'demo-tok-3', date: getRelativeLocalDate(6), subjectId: 'sst-087', minutes: 50, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
    { id: 'demo-log-4', sessionToken: 'demo-tok-4', date: getRelativeLocalDate(5), subjectId: 'math-041', minutes: 75, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
    { id: 'demo-log-5', sessionToken: 'demo-tok-5', date: getRelativeLocalDate(4), subjectId: 'sci-086', minutes: 50, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
    { id: 'demo-log-6', sessionToken: 'demo-tok-6', date: getRelativeLocalDate(2), subjectId: 'eng-184', minutes: 50, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
    { id: 'demo-log-7', sessionToken: 'demo-tok-7', date: getRelativeLocalDate(1), subjectId: 'hin-002', minutes: 25, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
    { id: 'demo-log-8', sessionToken: 'demo-tok-8', date: getRelativeLocalDate(0), subjectId: 'sci-086', minutes: 50, source: 'pomodoro', completedAt: new Date().toISOString(), isDemo: true },
  ];

  const demoScores: TestScoreRecord[] = [
    {
      id: 'demo-score-1',
      subjectId: 'math-041',
      chapterId: 'math-1',
      title: 'Real Numbers Practice Set',
      score: 4,
      total: 5,
      date: getRelativeLocalDate(10),
      submittedAt: `${getRelativeLocalDate(10)}T17:00:00.000Z`,
      mode: 'chapter_mcq',
      isDemo: true,
    },
    {
      id: 'demo-score-2',
      subjectId: 'sci-086',
      chapterId: 'sci-1',
      title: 'Chemical Reactions Assertion-Reason',
      score: 5,
      total: 6,
      date: getRelativeLocalDate(5),
      submittedAt: `${getRelativeLocalDate(5)}T18:20:00.000Z`,
      mode: 'assertion_reason',
      isDemo: true,
    },
    {
      id: 'demo-score-3',
      subjectId: 'sst-087',
      title: 'Social Science Timed Mock',
      score: 17,
      total: 20,
      date: getRelativeLocalDate(2),
      submittedAt: `${getRelativeLocalDate(2)}T19:00:00.000Z`,
      mode: 'timed_mock',
      isDemo: true,
    },
    {
      id: 'demo-score-4',
      subjectId: 'sci-086',
      chapterId: 'sci-9',
      title: 'Light Optics Case-Based Drill',
      score: 9,
      total: 10,
      date: getRelativeLocalDate(0),
      submittedAt: `${getRelativeLocalDate(0)}T16:40:00.000Z`,
      mode: 'case_based',
      isDemo: true,
    },
  ];

  return {
    version: SCHEMA_VERSION,
    profile: {
      name: 'Demo Student',
      classLabel: 'Class 10 CBSE',
      dailyTargetMinutes: 120,
      boardExamMonth: 'February 2027',
      guestMode: true,
    },
    language,
    theme,
    syllabusMetadata: { ...OFFICIAL_SYLLABUS_METADATA },
    subjects: createDemoSyllabusWithProgress(),
    sessions: demoSessions,
    notes: demoNotes,
    testScores: demoScores,
    studyLogs: demoLogs,
    pomodoro: createDefaultPomodoroState(),
  };
}

/**
 * Deduplicates chapters inside each subject by chapter ID to prevent duplicate completion counts.
 */
export function deduplicateSubjects(subjects: SubjectSyllabus[]): SubjectSyllabus[] {
  return subjects.map((subj) => {
    const seen = new Set<string>();
    const uniqueChapters = subj.chapters.filter((ch) => {
      if (!ch || !ch.id || seen.has(ch.id)) return false;
      seen.add(ch.id);
      return true;
    });
    return { ...subj, chapters: uniqueChapters };
  });
}

/**
 * Deduplicates study logs by sessionToken or ID to prevent duplicate timer records.
 */
export function deduplicateStudyLogs(logs: StudyLogEntry[]): StudyLogEntry[] {
  const seenTokens = new Set<string>();
  const seenIds = new Set<string>();
  return logs.filter((entry) => {
    if (!entry || !entry.id || entry.minutes <= 0) return false;
    const token = entry.sessionToken || entry.id;
    if (seenIds.has(entry.id) || seenTokens.has(token)) return false;
    seenIds.add(entry.id);
    seenTokens.add(token);
    return true;
  });
}

function sanitizeAndNormalizeState(parsed: Partial<AppDataState>): AppDataState {
  const clean = createCleanUserAppState();

  const subjects =
    Array.isArray(parsed.subjects) && parsed.subjects.length === 5
      ? deduplicateSubjects(
          parsed.subjects.map((subj, idx) => {
            const official = clean.subjects[idx];
            return {
              ...official,
              ...subj,
              chapters: Array.isArray(subj.chapters)
                ? subj.chapters.map((ch) => ({
                    ...ch,
                    assessmentCategory: ch.assessmentCategory ?? 'board',
                    status:
                      ch.status === 'completed' || ch.status === 'in_progress'
                        ? ch.status
                        : 'not_started',
                  }))
                : official.chapters,
            };
          })
        )
      : clean.subjects;

  const sessions = Array.isArray(parsed.sessions)
    ? parsed.sessions.filter((s) => s && !s.isDemo && !(s as { isSample?: boolean }).isSample)
    : [];

  const notes = Array.isArray(parsed.notes)
    ? parsed.notes.filter((n) => n && !n.isDemo && !(n as { isSample?: boolean }).isSample)
    : [];

  const testScores = Array.isArray(parsed.testScores)
    ? parsed.testScores
        .filter((r) => r && !r.isDemo && !(r as { isSample?: boolean }).isSample)
        .map((r) => ({
          ...r,
          mode: r.mode ?? 'chapter_mcq',
          submittedAt: r.submittedAt ?? `${r.date || toLocalIsoDate()}T12:00:00.000Z`,
        }))
    : [];

  const studyLogs = Array.isArray(parsed.studyLogs)
    ? deduplicateStudyLogs(
        parsed.studyLogs
          .filter((l) => l && !l.isDemo && !(l as { isSample?: boolean }).isSample)
          .map((l) => ({
            ...l,
            sessionToken: l.sessionToken || l.id,
          }))
      )
    : [];

  const rawPom = parsed.pomodoro;
  const pomodoro: PomodoroTimerState = rawPom
    ? {
        ...createDefaultPomodoroState(),
        ...rawPom,
        focusMinutes: Math.max(5, Math.min(90, Number(rawPom.focusMinutes) || 25)),
        breakMinutes: Math.max(1, Math.min(30, Number(rawPom.breakMinutes) || 5)),
        remainingSeconds: Math.max(0, Math.floor(Number(rawPom.remainingSeconds) || 25 * 60)),
      }
    : createDefaultPomodoroState();

  return {
    version: SCHEMA_VERSION,
    profile: { ...clean.profile, ...(parsed.profile ?? {}) },
    language: parsed.language === 'hi' ? 'hi' : 'en',
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    syllabusMetadata: { ...clean.syllabusMetadata, ...(parsed.syllabusMetadata ?? {}) },
    subjects,
    sessions,
    notes,
    testScores,
    studyLogs,
    pomodoro,
  };
}

export function loadAppState(
  adapter: StorageAdapter = webLocalStorageAdapter
): { state: AppDataState; storageError?: string } {
  try {
    const rawV2 = adapter.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<AppDataState>;
      return { state: sanitizeAndNormalizeState(parsed) };
    }

    // One-time safe migration from v1: preserve real user items, discard old sample items
    const rawV1 = adapter.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1) as Partial<AppDataState>;
      const migrated = sanitizeAndNormalizeState({
        ...parsedV1,
        // Reset pre-seeded v1 sample completed chapters if user never customized them
        subjects: createOfficialCbseSyllabus(),
      });
      return { state: migrated };
    }

    return { state: createCleanUserAppState() };
  } catch {
    return {
      state: createCleanUserAppState(),
      storageError:
        'Local storage data could not be read cleanly. Started with a safe zero-state workspace.',
    };
  }
}

export function saveAppState(
  state: AppDataState,
  adapter: StorageAdapter = webLocalStorageAdapter
): StorageOperationResult {
  try {
    const safeState: AppDataState = {
      ...state,
      version: SCHEMA_VERSION,
      subjects: deduplicateSubjects(state.subjects),
      studyLogs: deduplicateStudyLogs(state.studyLogs),
    };
    adapter.setItem(STORAGE_KEY_V2, JSON.stringify(safeState));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Device storage is full. Export a JSON backup and delete old notes to free space.'
        : 'Could not save to local storage. Check browser privacy/storage permissions.';
    return { ok: false, error: message };
  }
}

export function clearAppState(
  adapter: StorageAdapter = webLocalStorageAdapter
): StorageOperationResult {
  try {
    adapter.removeItem(STORAGE_KEY_V2);
    adapter.removeItem(LEGACY_STORAGE_KEY_V1);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Failed to clear local storage.' };
  }
}

export function validateAndParseImportJson(
  rawJson: string
): { ok: true; state: AppDataState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Backup file must be a valid JSON object.' };
    }
    if (!parsed.profile || typeof parsed.profile !== 'object') {
      return { ok: false, error: 'Backup file is missing student profile metadata.' };
    }
    if (!Array.isArray(parsed.subjects) || parsed.subjects.length !== 5) {
      return {
        ok: false,
        error: 'Backup file must contain all 5 CBSE Class 10 subjects.',
      };
    }
    const normalized = sanitizeAndNormalizeState(parsed as Partial<AppDataState>);
    return { ok: true, state: normalized };
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please select a valid M Study Tracker backup file.' };
  }
}
