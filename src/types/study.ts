export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type MainTab = 'home' | 'study' | 'tutor' | 'progress' | 'profile';
export type StudySubTab =
  | 'subjects'
  | 'planner'
  | 'notes'
  | 'board_prep'
  | 'practical_lab'
  | 'physics_lab'
  | 'discoveries'
  | 'pomodoro';

export type SubjectId = 'math-041' | 'sci-086' | 'sst-087' | 'eng-184' | 'hin-002';

export type ChapterStatus = 'not_started' | 'in_progress' | 'completed';

export type AssessmentCategory = 'board' | 'formative' | 'internal' | 'practical';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type AnalyticsRange = 'daily' | 'weekly' | 'monthly';

export type TestMode =
  | 'chapter_mcq'
  | 'subject_test'
  | 'timed_mock'
  | 'assertion_reason'
  | 'case_based'
  | 'manual';

export interface ChapterItem {
  id: string;
  unit: string;
  title: string;
  titleHi?: string;
  assessmentCategory: AssessmentCategory;
  assessmentNote?: string;
  status: ChapterStatus;
  completedAt?: string;
  isCustom?: boolean;
}

export interface SubjectSyllabus {
  id: SubjectId;
  code: string;
  name: string;
  nameHi: string;
  shortName: string;
  shortNameHi: string;
  theoryMarks: number;
  internalMarks: number;
  officialSourceUrl: string;
  practicalNote?: string;
  chapters: ChapterItem[];
}

export interface SyllabusMetadata {
  academicSession: string;
  board: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  notes: string;
}

export interface StudySession {
  id: string;
  title: string;
  subjectId: SubjectId;
  chapterId?: string;
  day: DayOfWeek;
  dueDate?: string; // YYYY-MM-DD for calendar & missed-task detection
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  goal: string;
  isRevisionReminder: boolean;
  completed: boolean;
  isDemo?: boolean;
}

export interface StudyNote {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  title: string;
  content: string;
  bookmarked?: boolean;
  updatedAt: string;
  isDemo?: boolean;
}

export interface MCQQuestion {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  questionType: 'mcq' | 'assertion_reason' | 'case_based';
  casePassage?: string;
  assertion?: string;
  reason?: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  contentOrigin: 'original_practice';
}

export interface TestScoreRecord {
  id: string;
  subjectId: SubjectId | 'all';
  chapterId?: string;
  title: string;
  score: number;
  total: number;
  date: string; // YYYY-MM-DD
  submittedAt: string;
  mode: TestMode;
  durationSeconds?: number;
  isDemo?: boolean;
}

export interface StudyLogEntry {
  id: string;
  sessionToken: string;
  date: string; // YYYY-MM-DD
  subjectId: SubjectId;
  minutes: number;
  source: 'pomodoro' | 'manual';
  completedAt: string;
  isDemo?: boolean;
}

export interface PomodoroTimerState {
  mode: 'focus' | 'break';
  focusMinutes: number;
  breakMinutes: number;
  remainingSeconds: number;
  isRunning: boolean;
  targetEndMs: number | null;
  activeSessionToken: string;
  subjectId: SubjectId;
  soundEnabled: boolean;
}

export interface StudentProfile {
  name: string;
  classLabel: string;
  dailyTargetMinutes: number;
  boardExamMonth: string;
  guestMode: boolean;
}

export interface AppDataState {
  version: number;
  profile: StudentProfile;
  language: Language;
  theme: ThemeMode;
  syllabusMetadata: SyllabusMetadata;
  subjects: SubjectSyllabus[];
  sessions: StudySession[];
  notes: StudyNote[];
  testScores: TestScoreRecord[];
  studyLogs: StudyLogEntry[];
  pomodoro: PomodoroTimerState;
}
