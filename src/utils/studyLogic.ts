import type {
  ChapterItem,
  DayOfWeek,
  MCQQuestion,
  StudyNote,
  StudySession,
  SubjectId,
  SubjectSyllabus,
} from '../types/study';

export function formatDuration(minutes: number, hoursShort = 'h', minutesShort = 'min'): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins} ${minutesShort}`;
  if (mins === 0) return `${hrs}${hoursShort}`;
  return `${hrs}${hoursShort} ${mins}${minutesShort}`;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface MCQEvaluationResult {
  total: number;
  answered: number;
  correct: number;
  incorrect: number;
  percentage: number;
}

export function evaluateMCQAttempt(
  questions: MCQQuestion[],
  selectedAnswers: Record<string, number>
): MCQEvaluationResult {
  const total = questions.length;
  let answered = 0;
  let correct = 0;

  for (const q of questions) {
    const picked = selectedAnswers[q.id];
    if (picked !== undefined) {
      answered += 1;
      if (picked === q.correctIndex) {
        correct += 1;
      }
    }
  }

  const incorrect = total - correct;
  const percentage = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { total, answered, correct, incorrect, percentage };
}

export function filterNotes(
  notes: StudyNote[],
  query: string,
  subjectFilter: SubjectId | 'all',
  subjects: SubjectSyllabus[],
  bookmarkedOnly = false
): StudyNote[] {
  const q = query.trim().toLowerCase();
  const chapterLookup = new Map<string, string>();
  const subjectLookup = new Map<string, string>();

  for (const subj of subjects) {
    subjectLookup.set(subj.id, `${subj.name} ${subj.nameHi} ${subj.code}`.toLowerCase());
    for (const ch of subj.chapters) {
      chapterLookup.set(ch.id, `${ch.title} ${ch.titleHi ?? ''} ${ch.unit}`.toLowerCase());
    }
  }

  return notes.filter((note) => {
    if (bookmarkedOnly && !note.bookmarked) return false;
    if (subjectFilter !== 'all' && note.subjectId !== subjectFilter) {
      return false;
    }
    if (!q) return true;
    const inTitle = note.title.toLowerCase().includes(q);
    const inContent = note.content.toLowerCase().includes(q);
    const inChapter = (chapterLookup.get(note.chapterId) ?? '').includes(q);
    const inSubject = (subjectLookup.get(note.subjectId) ?? '').includes(q);
    return inTitle || inContent || inChapter || inSubject;
  });
}

export function getUpcomingRevisionTasks(sessions: StudySession[]): StudySession[] {
  const dayRank: Record<DayOfWeek, number> = {
    Mon: 0,
    Tue: 1,
    Wed: 2,
    Thu: 3,
    Fri: 4,
    Sat: 5,
    Sun: 6,
  };

  return sessions
    .filter((s) => s.isRevisionReminder && !s.completed)
    .sort((a, b) => {
      if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (dayRank[a.day] !== dayRank[b.day]) return dayRank[a.day] - dayRank[b.day];
      return a.startTime.localeCompare(b.startTime);
    });
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateSessionInput(input: {
  title: string;
  startTime: string;
  endTime: string;
  goal: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.title.trim() || input.title.trim().length < 3) {
    errors.title = 'Enter a session title (at least 3 characters).';
  }
  if (!/^\d{2}:\d{2}$/.test(input.startTime)) {
    errors.startTime = 'Select a valid start time.';
  }
  if (!/^\d{2}:\d{2}$/.test(input.endTime)) {
    errors.endTime = 'Select a valid end time.';
  }
  if (
    /^\d{2}:\d{2}$/.test(input.startTime) &&
    /^\d{2}:\d{2}$/.test(input.endTime) &&
    input.endTime <= input.startTime
  ) {
    errors.endTime = 'End time must be after start time.';
  }
  if (!input.goal.trim()) {
    errors.goal = 'Add a short study goal for this session.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateNoteInput(input: {
  title: string;
  chapterId: string;
  content: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.title.trim() || input.title.trim().length < 2) {
    errors.title = 'Enter a note title (at least 2 characters).';
  }
  if (!input.chapterId.trim()) {
    errors.chapterId = 'Select a chapter for this note.';
  }
  if (!input.content.trim() || input.content.trim().length < 5) {
    errors.content = 'Write at least 5 characters of study notes.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateChapterInput(input: {
  title: string;
  unit: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.title.trim() || input.title.trim().length < 2) {
    errors.title = 'Enter a chapter title (at least 2 characters).';
  }
  if (!input.unit.trim()) {
    errors.unit = 'Specify the unit or textbook section.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateManualScoreInput(input: {
  title: string;
  score: string;
  total: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  const scoreNum = Number(input.score);
  const totalNum = Number(input.total);

  if (!input.title.trim() || input.title.trim().length < 2) {
    errors.title = 'Enter a test or quiz name.';
  }
  if (!Number.isFinite(totalNum) || totalNum <= 0 || totalNum > 500) {
    errors.total = 'Maximum marks must be between 1 and 500.';
  }
  if (!Number.isFinite(scoreNum) || scoreNum < 0) {
    errors.score = 'Marks scored must be 0 or higher.';
  } else if (Number.isFinite(totalNum) && scoreNum > totalNum) {
    errors.score = 'Marks scored cannot exceed maximum marks.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProfileInput(input: {
  name: string;
  dailyTargetMinutes: number;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Enter a student display name (at least 2 characters).';
  }
  if (
    !Number.isFinite(input.dailyTargetMinutes) ||
    input.dailyTargetMinutes < 15 ||
    input.dailyTargetMinutes > 720
  ) {
    errors.dailyTargetMinutes = 'Daily target must be between 15 and 720 minutes.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function cycleChapterStatus(current: ChapterItem['status']): ChapterItem['status'] {
  if (current === 'not_started') return 'in_progress';
  if (current === 'in_progress') return 'completed';
  return 'not_started';
}
