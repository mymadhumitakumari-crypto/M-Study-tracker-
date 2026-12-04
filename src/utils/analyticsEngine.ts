import { deduplicateStudyLogs, deduplicateSubjects, toLocalIsoDate } from '../services/storage';
import type {
  AnalyticsRange,
  AppDataState,
  StudyLogEntry,
  StudySession,
  SubjectId,
  SubjectSyllabus,
  TestScoreRecord,
} from '../types/study';

export interface SubjectProgressMetrics {
  subjectId: SubjectId;
  code: string;
  name: string;
  nameHi: string;
  shortName: string;
  shortNameHi: string;
  completed: number;
  inProgress: number;
  notStarted: number;
  total: number;
  completionPercent: number;
  studyMinutes: number;
  testAveragePercent: number | null;
  testCount: number;
}

export interface OverallChapterMetrics {
  completed: number;
  inProgress: number;
  notStarted: number;
  total: number;
  completionPercent: number;
}

export interface TimeSeriesBarPoint {
  key: string;
  label: string;
  sublabel: string;
  minutes: number;
}

export interface TestTrendPoint {
  id: string;
  date: string;
  title: string;
  percent: number;
  score: number;
  total: number;
}

export interface WeeklyConsistencySummary {
  activeDays: number;
  totalDays: number;
  consistencyPercent: number;
  currentStreakDays: number;
  days: Array<{ date: string; label: string; minutes: number; metGoal: boolean }>;
}

export interface RevisionSuggestion {
  id: string;
  subjectId: SubjectId;
  chapterId?: string;
  title: string;
  reason: string;
  priority: 'high' | 'medium';
}

export interface UnifiedAnalyticsSnapshot {
  range: AnalyticsRange;
  todayIso: string;
  chapters: OverallChapterMetrics;
  subjects: SubjectProgressMetrics[];
  todayStudyMinutes: number;
  rangeStudyMinutes: number;
  totalStudyMinutes: number;
  completedFocusSessions: number;
  averageTestScorePercent: number | null;
  submittedTestCount: number;
  goalTargetMinutes: number;
  goalCompletionPercent: number;
  todayGoalCompletionPercent: number;
  dailyHourlyBuckets: TimeSeriesBarPoint[];
  weeklyStudySeries: TimeSeriesBarPoint[];
  monthlyStudySeries: TimeSeriesBarPoint[];
  testTrend: TestTrendPoint[];
  weeklyConsistency: WeeklyConsistencySummary;
  isZeroState: boolean;
}

function getDateNDaysAgo(referenceDate: Date, daysAgo: number): Date {
  const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  d.setDate(d.getDate() - daysAgo);
  return d;
}

export function calculateSubjectChapterBreakdown(subject: SubjectSyllabus): {
  completed: number;
  inProgress: number;
  notStarted: number;
  total: number;
  completionPercent: number;
} {
  const seen = new Set<string>();
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const ch of subject.chapters) {
    if (!ch || !ch.id || seen.has(ch.id)) continue;
    seen.add(ch.id);
    if (ch.status === 'completed') completed += 1;
    else if (ch.status === 'in_progress') inProgress += 1;
    else notStarted += 1;
  }

  const total = completed + inProgress + notStarted;
  const completionPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, inProgress, notStarted, total, completionPercent };
}

function filterLogsByRange(
  logs: StudyLogEntry[],
  range: AnalyticsRange,
  referenceDate: Date
): StudyLogEntry[] {
  const todayIso = toLocalIsoDate(referenceDate);
  if (range === 'daily') {
    return logs.filter((l) => l.date === todayIso);
  }
  const days = range === 'weekly' ? 7 : 30;
  const cutoffIso = toLocalIsoDate(getDateNDaysAgo(referenceDate, days - 1));
  return logs.filter((l) => l.date >= cutoffIso && l.date <= todayIso);
}

/**
 * Single Source of Truth for ALL progress numbers displayed on both Dashboard and Progress screens.
 * Guarantees:
 * - completed + inProgress + notStarted === total
 * - zero duplicate chapters or duplicate Pomodoro logs
 * - identical figures across Home and Progress views
 */
export function computeUnifiedAnalytics(
  state: AppDataState,
  range: AnalyticsRange = 'weekly',
  referenceDate: Date = new Date()
): UnifiedAnalyticsSnapshot {
  const todayIso = toLocalIsoDate(referenceDate);
  const cleanSubjects = deduplicateSubjects(state.subjects);
  const cleanLogs = deduplicateStudyLogs(state.studyLogs);
  const validScores: TestScoreRecord[] = state.testScores.filter(
    (r) => r && Number.isFinite(r.score) && Number.isFinite(r.total) && r.total > 0 && r.score >= 0
  );

  const rangeLogs = filterLogsByRange(cleanLogs, range, referenceDate);

  let totalCompleted = 0;
  let totalInProgress = 0;
  let totalNotStarted = 0;

  const subjectMetrics: SubjectProgressMetrics[] = cleanSubjects.map((subj) => {
    const ch = calculateSubjectChapterBreakdown(subj);
    totalCompleted += ch.completed;
    totalInProgress += ch.inProgress;
    totalNotStarted += ch.notStarted;

    const subjMinutes = rangeLogs
      .filter((l) => l.subjectId === subj.id)
      .reduce((acc, l) => acc + l.minutes, 0);

    const subjScores = validScores.filter((s) => s.subjectId === subj.id);
    const testAveragePercent =
      subjScores.length > 0
        ? Math.round(
            subjScores.reduce((acc, s) => acc + (s.score / s.total) * 100, 0) /
              subjScores.length
          )
        : null;

    return {
      subjectId: subj.id,
      code: subj.code,
      name: subj.name,
      nameHi: subj.nameHi,
      shortName: subj.shortName,
      shortNameHi: subj.shortNameHi,
      completed: ch.completed,
      inProgress: ch.inProgress,
      notStarted: ch.notStarted,
      total: ch.total,
      completionPercent: ch.completionPercent,
      studyMinutes: subjMinutes,
      testAveragePercent,
      testCount: subjScores.length,
    };
  });

  const totalChapters = totalCompleted + totalInProgress + totalNotStarted;
  const overallCompletionPercent =
    totalChapters === 0 ? 0 : Math.round((totalCompleted / totalChapters) * 100);

  const todayStudyMinutes = cleanLogs
    .filter((l) => l.date === todayIso)
    .reduce((acc, l) => acc + l.minutes, 0);

  const rangeStudyMinutes = rangeLogs.reduce((acc, l) => acc + l.minutes, 0);
  const totalStudyMinutes = cleanLogs.reduce((acc, l) => acc + l.minutes, 0);
  const completedFocusSessions = cleanLogs.filter((l) => l.source === 'pomodoro').length;

  const averageTestScorePercent =
    validScores.length > 0
      ? Math.round(
          validScores.reduce((acc, r) => acc + (r.score / r.total) * 100, 0) /
            validScores.length
        )
      : null;

  const dailyTarget = Math.max(15, state.profile.dailyTargetMinutes || 120);
  const multiplier = range === 'daily' ? 1 : range === 'weekly' ? 7 : 30;
  const goalTargetMinutes = dailyTarget * multiplier;
  const goalCompletionPercent = Math.min(
    100,
    Math.round((rangeStudyMinutes / goalTargetMinutes) * 100)
  );
  const todayGoalCompletionPercent = Math.min(
    100,
    Math.round((todayStudyMinutes / dailyTarget) * 100)
  );

  // 1. Weekly Study-Time Bar Graph (Last 7 local calendar days)
  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyStudySeries: TimeSeriesBarPoint[] = [];
  const consistencyDays: WeeklyConsistencySummary['days'] = [];

  for (let i = 6; i >= 0; i -= 1) {
    const d = getDateNDaysAgo(referenceDate, i);
    const iso = toLocalIsoDate(d);
    const mins = cleanLogs
      .filter((l) => l.date === iso)
      .reduce((sum, l) => sum + l.minutes, 0);
    const label = weekdayNames[d.getDay()];
    const sublabel = `${d.getDate()}/${d.getMonth() + 1}`;
    weeklyStudySeries.push({ key: iso, label, sublabel, minutes: mins });
    consistencyDays.push({
      date: iso,
      label,
      minutes: mins,
      metGoal: mins >= dailyTarget,
    });
  }

  // Daily breakdown by subject for Daily view bar chart
  const dailyHourlyBuckets: TimeSeriesBarPoint[] = subjectMetrics.map((sm) => ({
    key: sm.subjectId,
    label: sm.shortName,
    sublabel: sm.code,
    minutes: cleanLogs
      .filter((l) => l.date === todayIso && l.subjectId === sm.subjectId)
      .reduce((sum, l) => sum + l.minutes, 0),
  }));

  // 2. Monthly Study-Time Graph (Last 4 rolling 7-day weeks = 28 days)
  const monthlyStudySeries: TimeSeriesBarPoint[] = [];
  for (let w = 3; w >= 0; w -= 1) {
    const endDay = getDateNDaysAgo(referenceDate, w * 7);
    const startDay = getDateNDaysAgo(referenceDate, w * 7 + 6);
    const startIso = toLocalIsoDate(startDay);
    const endIso = toLocalIsoDate(endDay);
    const mins = cleanLogs
      .filter((l) => l.date >= startIso && l.date <= endIso)
      .reduce((sum, l) => sum + l.minutes, 0);
    monthlyStudySeries.push({
      key: `${startIso}_${endIso}`,
      label: `W${4 - w}`,
      sublabel: `${startDay.getDate()}/${startDay.getMonth() + 1}–${endDay.getDate()}/${endDay.getMonth() + 1}`,
      minutes: mins,
    });
  }

  // 6. Test Score Trend Line Graph (chronological)
  const testTrend: TestTrendPoint[] = [...validScores]
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))
    .slice(-10)
    .map((r) => ({
      id: r.id,
      date: r.date,
      title: r.title,
      percent: Math.round((r.score / r.total) * 100),
      score: r.score,
      total: r.total,
    }));

  // 7. Weekly Consistency & Streak
  const activeDays = consistencyDays.filter((d) => d.minutes > 0).length;
  let currentStreakDays = 0;
  for (let i = 0; i < 30; i += 1) {
    const iso = toLocalIsoDate(getDateNDaysAgo(referenceDate, i));
    const mins = cleanLogs
      .filter((l) => l.date === iso)
      .reduce((sum, l) => sum + l.minutes, 0);
    if (mins > 0) {
      currentStreakDays += 1;
    } else if (i > 0) {
      break;
    }
  }

  const isZeroState =
    totalCompleted === 0 &&
    totalInProgress === 0 &&
    totalStudyMinutes === 0 &&
    validScores.length === 0;

  return {
    range,
    todayIso,
    chapters: {
      completed: totalCompleted,
      inProgress: totalInProgress,
      notStarted: totalNotStarted,
      total: totalChapters,
      completionPercent: overallCompletionPercent,
    },
    subjects: subjectMetrics,
    todayStudyMinutes,
    rangeStudyMinutes,
    totalStudyMinutes,
    completedFocusSessions,
    averageTestScorePercent,
    submittedTestCount: validScores.length,
    goalTargetMinutes,
    goalCompletionPercent,
    todayGoalCompletionPercent,
    dailyHourlyBuckets,
    weeklyStudySeries,
    monthlyStudySeries,
    testTrend,
    weeklyConsistency: {
      activeDays,
      totalDays: 7,
      consistencyPercent: Math.round((activeDays / 7) * 100),
      currentStreakDays,
      days: consistencyDays,
    },
    isZeroState,
  };
}

export function isSessionMissed(session: StudySession, todayIso: string): boolean {
  if (session.completed || !session.dueDate) return false;
  return session.dueDate < todayIso;
}

/**
 * Generates automatic revision suggestions grounded strictly in recorded student progress:
 * 1. Subjects with submitted test average below 75%
 * 2. Chapters currently marked 'in_progress'
 * 3. Missed planner tasks with past due dates
 */
export function generateRevisionSuggestions(
  state: AppDataState,
  todayIso: string = toLocalIsoDate()
): RevisionSuggestion[] {
  const suggestions: RevisionSuggestion[] = [];
  const analytics = computeUnifiedAnalytics(state, 'weekly');

  // Missed deadlines first
  for (const sess of state.sessions) {
    if (isSessionMissed(sess, todayIso)) {
      suggestions.push({
        id: `missed-${sess.id}`,
        subjectId: sess.subjectId,
        chapterId: sess.chapterId,
        title: `Catch up: ${sess.title}`,
        reason: `Missed deadline (${sess.dueDate})`,
        priority: 'high',
      });
    }
  }

  // Low test score subjects (< 75%)
  for (const subj of analytics.subjects) {
    if (subj.testAveragePercent !== null && subj.testAveragePercent < 75) {
      suggestions.push({
        id: `low-score-${subj.subjectId}`,
        subjectId: subj.subjectId,
        title: `Revise ${subj.name} key concepts`,
        reason: `Test average is ${subj.testAveragePercent}% across ${subj.testCount} test(s)`,
        priority: 'high',
      });
    }
  }

  // In-progress chapters
  for (const subj of state.subjects) {
    for (const ch of subj.chapters) {
      if (ch.status === 'in_progress') {
        suggestions.push({
          id: `inprog-${ch.id}`,
          subjectId: subj.id,
          chapterId: ch.id,
          title: `Finish & practice: ${ch.title}`,
          reason: `${subj.shortName} chapter currently In Progress`,
          priority: 'medium',
        });
      }
    }
  }

  return suggestions.slice(0, 6);
}
