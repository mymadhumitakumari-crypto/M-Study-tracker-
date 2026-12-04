import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { DAY_LABELS, DAYS_OF_WEEK, type Dictionary } from '../i18n/translations';
import { toLocalIsoDate } from '../services/storage';
import type {
  AppDataState,
  DayOfWeek,
  Language,
  StudySession,
  SubjectId,
  SubjectSyllabus,
} from '../types/study';
import { generateRevisionSuggestions, isSessionMissed } from '../utils/analyticsEngine';
import { validateSessionInput } from '../utils/studyLogic';

interface StudyPlannerViewProps {
  t: Dictionary;
  language: Language;
  appState: AppDataState;
  subjects: SubjectSyllabus[];
  sessions: StudySession[];
  onAddSession: (session: Omit<StudySession, 'id'>) => void;
  onUpdateSession: (session: StudySession) => void;
  onDeleteSession: (sessionId: string) => void;
}

const JS_DAY_TO_DOW: DayOfWeek[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getTodayDayOfWeek(): DayOfWeek {
  return JS_DAY_TO_DOW[new Date().getDay()] ?? 'Mon';
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  t,
  language,
  appState,
  subjects,
  sessions,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
}) => {
  const todayIso = toLocalIsoDate();
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'calendar'>('daily');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(getTodayDayOfWeek());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>(todayIso);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<SubjectId>('math-041');
  const [chapterId, setChapterId] = useState<string>('');
  const [day, setDay] = useState<DayOfWeek>(selectedDay);
  const [dueDate, setDueDate] = useState<string>(todayIso);
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('18:00');
  const [goal, setGoal] = useState('');
  const [isRevisionReminder, setIsRevisionReminder] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const selectedSubjectObj = subjectMap.get(subjectId);

  const suggestions = useMemo(
    () => generateRevisionSuggestions(appState, todayIso),
    [appState, todayIso]
  );

  const completedCount = sessions.filter((s) => s.completed).length;
  const missedCount = sessions.filter((s) => isSessionMissed(s, todayIso)).length;
  const upcomingCount = sessions.length - completedCount - missedCount;

  const openCreateForm = (prefill?: {
    title?: string;
    subjectId?: SubjectId;
    chapterId?: string;
    goal?: string;
    dueDate?: string;
  }) => {
    setEditingId(null);
    setTitle(prefill?.title ?? '');
    setSubjectId(prefill?.subjectId ?? 'math-041');
    setChapterId(prefill?.chapterId ?? '');
    setDay(selectedDay);
    setDueDate(prefill?.dueDate ?? todayIso);
    setStartTime('17:00');
    setEndTime('18:00');
    setGoal(prefill?.goal ?? '');
    setIsRevisionReminder(true);
    setErrors({});
    setFormOpen(true);
  };

  const openEditForm = (sess: StudySession) => {
    setEditingId(sess.id);
    setTitle(sess.title);
    setSubjectId(sess.subjectId);
    setChapterId(sess.chapterId ?? '');
    setDay(sess.day);
    setDueDate(sess.dueDate ?? todayIso);
    setStartTime(sess.startTime);
    setEndTime(sess.endTime);
    setGoal(sess.goal);
    setIsRevisionReminder(sess.isRevisionReminder);
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSessionInput({ title, startTime, endTime, goal });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const derivedDay: DayOfWeek = dueDate
      ? JS_DAY_TO_DOW[new Date(`${dueDate}T12:00:00`).getDay()] ?? day
      : day;

    if (editingId) {
      const existing = sessions.find((s) => s.id === editingId);
      onUpdateSession({
        id: editingId,
        title: title.trim(),
        subjectId,
        chapterId: chapterId || undefined,
        day: derivedDay,
        dueDate: dueDate || undefined,
        startTime,
        endTime,
        goal: goal.trim(),
        isRevisionReminder,
        completed: existing?.completed ?? false,
      });
    } else {
      onAddSession({
        title: title.trim(),
        subjectId,
        chapterId: chapterId || undefined,
        day: derivedDay,
        dueDate: dueDate || undefined,
        startTime,
        endTime,
        goal: goal.trim(),
        isRevisionReminder,
        completed: false,
      });
    }
    setFormOpen(false);
  };

  const dailySessions = useMemo(
    () =>
      sessions
        .filter((s) => s.day === selectedDay)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [sessions, selectedDay]
  );

  // Current month calendar cells
  const calendarGrid = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startWeekday = firstDay.getDay(); // 0=Sun
    const monthLabel = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

    const cells: Array<{ iso: string | null; dayNum?: number }> = [];
    for (let i = 0; i < startWeekday; i += 1) cells.push({ iso: null });
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, dayNum: d });
    }
    return { monthLabel, cells };
  }, []);

  const calendarDaySessions = useMemo(
    () => sessions.filter((s) => s.dueDate === selectedCalendarDate),
    [sessions, selectedCalendarDate]
  );

  const renderSessionRow = (sess: StudySession) => {
    const subj = subjectMap.get(sess.subjectId);
    const missed = isSessionMissed(sess, todayIso);
    const subjName = subj ? (language === 'hi' ? subj.shortNameHi : subj.shortName) : sess.subjectId;
    const chap = subj?.chapters.find((c) => c.id === sess.chapterId);

    return (
      <div
        key={sess.id}
        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
          missed
            ? 'border-amber-300 dark:border-amber-800/80 bg-amber-50/40 dark:bg-amber-950/20'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onUpdateSession({ ...sess, completed: !sess.completed })}
            aria-label={sess.completed ? 'Mark session incomplete' : 'Mark session completed'}
            className="mt-0.5 text-blue-700 dark:text-blue-400 shrink-0 min-w-[28px] min-h-[28px] flex items-center justify-center"
          >
            {sess.completed ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Circle className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            )}
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p
                className={`text-sm font-medium ${
                  sess.completed
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {sess.title}
              </p>
              {sess.isRevisionReminder && (
                <Bell className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-label="Revision reminder" />
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {subjName}
              {chap ? ` · ${chap.title}` : ''} · {sess.startTime}–{sess.endTime}
              {sess.dueDate ? ` · Due ${sess.dueDate}` : ''}
              {missed && (
                <span className="text-amber-700 dark:text-amber-400 font-semibold"> · Missed</span>
              )}
              {sess.completed && (
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold"> · Completed</span>
              )}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{sess.goal}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => openEditForm(sess)}
            aria-label={t.edit}
            className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteSession(sess.id)}
            aria-label={t.delete}
            className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header + View Switcher + Summary Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.plannerTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Completed: <strong>{completedCount}</strong> · Upcoming: <strong>{upcomingCount}</strong> · Missed:{' '}
              <strong className={missedCount > 0 ? 'text-amber-600 dark:text-amber-400' : ''}>
                {missedCount}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
              {(['daily', 'weekly', 'calendar'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    viewMode === m
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m === 'daily' ? t.dailyView : m === 'weekly' ? t.weeklyView : t.calendarView}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openCreateForm()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              {t.addSession}
            </button>
          </div>
        </div>
      </div>

      {/* Automatic Progress-Based Revision Suggestions */}
      {suggestions.length > 0 && (
        <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Automatic Revision Suggestions (Based on Your Progress)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {suggestions.slice(0, 4).map((sugg) => (
              <div
                key={sugg.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {sugg.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                    {sugg.priority === 'high' && (
                      <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                    <span className="truncate">{sugg.reason}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openCreateForm({
                      title: sugg.title,
                      subjectId: sugg.subjectId,
                      chapterId: sugg.chapterId,
                      goal: sugg.reason,
                      dueDate: todayIso,
                    })
                  }
                  className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
                >
                  Schedule
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit Session Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800/60 rounded-2xl p-4 sm:p-5 space-y-3"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? t.editSession : t.addSession}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.sessionTitleLabel}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Light – Convex Lens Numericals"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.title && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.subjectLabel}
              </label>
              <select
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value as SubjectId);
                  setChapterId('');
                }}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {language === 'hi' ? s.nameHi : s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.chapterLabel} (Optional Deadline Link)
              </label>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="">General Subject Study</option>
                {selectedSubjectObj?.chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {language === 'hi' && ch.titleHi ? ch.titleHi : ch.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.dueDateLabel}
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.dayLabel}
              </label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {DAY_LABELS[language][d]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.startTimeLabel}
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
              {errors.startTime && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.startTime}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.endTimeLabel}
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
              {errors.endTime && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.endTime}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.studyGoalLabel}
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Complete NCERT Exercise & 5 exemplar problems"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.goal && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.goal}</p>}
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isRevisionReminder}
              onChange={(e) => setIsRevisionReminder(e.target.checked)}
              className="w-4 h-4 rounded accent-blue-700"
            />
            {t.revisionReminderLabel}
          </label>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium"
            >
              {t.saveSession}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {/* Daily View */}
      {viewMode === 'daily' && (
        <>
          <div className="grid grid-cols-7 gap-1.5">
            {DAYS_OF_WEEK.map((d) => {
              const active = selectedDay === d;
              const count = sessions.filter((s) => s.day === d).length;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`min-h-[54px] rounded-xl border flex flex-col items-center justify-center transition-colors ${
                    active
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                  }`}
                >
                  <span className="text-xs font-medium">{DAY_LABELS[language][d]}</span>
                  <span
                    className={`text-[11px] tabular-nums mt-0.5 ${
                      active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {dailySessions.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">{t.noSessionsDay}</p>
                <button
                  type="button"
                  onClick={() => openCreateForm()}
                  className="mt-3 min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
                >
                  <Plus className="w-4 h-4" />
                  {t.addSession}
                </button>
              </div>
            ) : (
              dailySessions.map(renderSessionRow)
            )}
          </div>
        </>
      )}

      {/* Weekly View */}
      {viewMode === 'weekly' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {DAYS_OF_WEEK.map((d) => {
            const list = sessions
              .filter((s) => s.day === d)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <div
                key={d}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {DAY_LABELS[language][d]}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {list.length} {list.length === 1 ? 'session' : 'sessions'}
                  </span>
                </div>
                {list.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-3">{t.noSessionsDay}</p>
                ) : (
                  <div className="space-y-2">{list.map(renderSessionRow)}</div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {calendarGrid.monthLabel}
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Selected: {selectedCalendarDate}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarGrid.cells.map((cell, idx) => {
              if (!cell.iso) {
                return <div key={`empty-${idx}`} className="min-h-[44px]" />;
              }
              const dayTasks = sessions.filter((s) => s.dueDate === cell.iso);
              const hasMissed = dayTasks.some((s) => isSessionMissed(s, todayIso));
              const isSelected = cell.iso === selectedCalendarDate;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedCalendarDate(cell.iso!)}
                  className={`min-h-[46px] rounded-xl border flex flex-col items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : isToday
                        ? 'border-blue-400 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-semibold tabular-nums">{cell.dayNum}</span>
                  {dayTasks.length > 0 && (
                    <span
                      className={`text-[10px] font-semibold tabular-nums ${
                        isSelected
                          ? 'text-blue-100'
                          : hasMissed
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-blue-700 dark:text-blue-400'
                      }`}
                    >
                      {dayTasks.length} task{dayTasks.length > 1 ? 's' : ''}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                Deadlines & Tasks on {selectedCalendarDate}
              </p>
              <button
                type="button"
                onClick={() => openCreateForm({ dueDate: selectedCalendarDate })}
                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                + Add for this date
              </button>
            </div>
            {calendarDaySessions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                No tasks scheduled with due date {selectedCalendarDate}.
              </p>
            ) : (
              calendarDaySessions.map(renderSessionRow)
            )}
          </div>
        </div>
      )}
    </div>
  );
};
