import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Dictionary } from '../i18n/translations';
import { toLocalIsoDate } from '../services/storage';
import type {
  Language,
  PomodoroTimerState,
  StudyLogEntry,
  SubjectId,
  SubjectSyllabus,
} from '../types/study';
import { formatDuration, formatTimerSeconds } from '../utils/studyLogic';

interface PomodoroViewProps {
  t: Dictionary;
  language: Language;
  subjects: SubjectSyllabus[];
  studyLogs: StudyLogEntry[];
  pomodoro: PomodoroTimerState;
  onUpdatePomodoro: (updater: (prev: PomodoroTimerState) => PomodoroTimerState) => void;
  onLogCompletedSession: (subjectId: SubjectId, minutes: number, sessionToken: string) => void;
}

export const PomodoroView: React.FC<PomodoroViewProps> = ({
  t,
  language,
  subjects,
  studyLogs,
  pomodoro,
  onUpdatePomodoro,
  onLogCompletedSession,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const todayIso = toLocalIsoDate();
  const todayMinutes = useMemo(
    () =>
      studyLogs
        .filter((l) => l.date === todayIso)
        .reduce((acc, l) => acc + l.minutes, 0),
    [studyLogs, todayIso]
  );

  const todaySessions = useMemo(
    () => studyLogs.filter((l) => l.date === todayIso && l.source === 'pomodoro').length,
    [studyLogs, todayIso]
  );

  const recentLogs = useMemo(
    () => [...studyLogs].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 8),
    [studyLogs]
  );

  const totalDurationSeconds =
    (pomodoro.mode === 'focus' ? pomodoro.focusMinutes : pomodoro.breakMinutes) * 60;
  const elapsedPercent =
    totalDurationSeconds > 0
      ? Math.min(100, Math.round(((totalDurationSeconds - pomodoro.remainingSeconds) / totalDurationSeconds) * 100))
      : 0;

  const handleToggleRun = () => {
    setStatusMessage(null);
    onUpdatePomodoro((prev) => {
      if (prev.isRunning) {
        return {
          ...prev,
          isRunning: false,
          targetEndMs: null,
        };
      }
      const seconds = prev.remainingSeconds > 0 ? prev.remainingSeconds : (prev.mode === 'focus' ? prev.focusMinutes : prev.breakMinutes) * 60;
      return {
        ...prev,
        remainingSeconds: seconds,
        isRunning: true,
        targetEndMs: Date.now() + seconds * 1000,
      };
    });
  };

  const handleReset = () => {
    setStatusMessage(null);
    onUpdatePomodoro((prev) => ({
      ...prev,
      isRunning: false,
      targetEndMs: null,
      remainingSeconds: (prev.mode === 'focus' ? prev.focusMinutes : prev.breakMinutes) * 60,
      activeSessionToken: `pom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    }));
  };

  const handleSwitchMode = (nextMode: 'focus' | 'break') => {
    setStatusMessage(null);
    onUpdatePomodoro((prev) => ({
      ...prev,
      mode: nextMode,
      isRunning: false,
      targetEndMs: null,
      remainingSeconds: (nextMode === 'focus' ? prev.focusMinutes : prev.breakMinutes) * 60,
      activeSessionToken: `pom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    }));
  };

  const handleManualLogFocus = () => {
    const token = pomodoro.activeSessionToken;
    const alreadyLogged = studyLogs.some((l) => l.sessionToken === token);
    if (alreadyLogged) {
      setStatusMessage('This focus session was already logged. Reset or start a new timer to log another.');
      return;
    }
    onLogCompletedSession(pomodoro.subjectId, pomodoro.focusMinutes, token);
    onUpdatePomodoro((prev) => ({
      ...prev,
      isRunning: false,
      targetEndMs: null,
      remainingSeconds: prev.focusMinutes * 60,
      activeSessionToken: `pom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    }));
    setStatusMessage(`Logged ${pomodoro.focusMinutes} min focus session. Dashboard & Progress updated.`);
  };

  const handleCustomDurationChange = (field: 'focusMinutes' | 'breakMinutes', value: number) => {
    const clamped =
      field === 'focusMinutes'
        ? Math.max(5, Math.min(90, Math.round(value)))
        : Math.max(1, Math.min(30, Math.round(value)));

    onUpdatePomodoro((prev) => {
      const next = { ...prev, [field]: clamped };
      if (!prev.isRunning) {
        next.remainingSeconds =
          (next.mode === 'focus' ? next.focusMinutes : next.breakMinutes) * 60;
      }
      return next;
    });
  };

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  return (
    <div className="space-y-5">
      {/* Main Timer Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.pomodoroTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Timer persists across tab switches & reloads · Duplicate session logging prevented
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdatePomodoro((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              aria-label={pomodoro.soundEnabled ? t.soundOn : t.soundOff}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5"
            >
              {pomodoro.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {pomodoro.soundEnabled ? t.soundOn : t.soundOff}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5"
            >
              <Settings2 className="w-4 h-4" />
              Custom Timer
            </button>
          </div>
        </div>

        {/* Custom Timer Settings Drawer */}
        {settingsOpen && (
          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Focus Duration (5–90 min): <strong className="tabular-nums">{pomodoro.focusMinutes} min</strong>
              </label>
              <input
                type="range"
                min={5}
                max={90}
                step={5}
                value={pomodoro.focusMinutes}
                onChange={(e) => handleCustomDurationChange('focusMinutes', Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Break Duration (1–30 min): <strong className="tabular-nums">{pomodoro.breakMinutes} min</strong>
              </label>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={pomodoro.breakMinutes}
                onChange={(e) => handleCustomDurationChange('breakMinutes', Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
          </div>
        )}

        {/* Mode Toggle & Subject Selector */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => handleSwitchMode('focus')}
              className={`px-4 py-2 rounded-lg text-xs font-medium ${
                pomodoro.mode === 'focus'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.focusMode} ({pomodoro.focusMinutes}m)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('break')}
              className={`px-4 py-2 rounded-lg text-xs font-medium ${
                pomodoro.mode === 'break'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.breakMode} ({pomodoro.breakMinutes}m)
            </button>
          </div>

          <select
            aria-label={t.subjectLabel}
            value={pomodoro.subjectId}
            onChange={(e) =>
              onUpdatePomodoro((prev) => ({
                ...prev,
                subjectId: e.target.value as SubjectId,
              }))
            }
            className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {language === 'hi' ? s.nameHi : s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>

        {/* Central Countdown Display */}
        <div className="my-6 flex flex-col items-center">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="90"
                cy="90"
                r="78"
                fill="none"
                strokeWidth="10"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="90"
                cy="90"
                r="78"
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 78}
                strokeDashoffset={2 * Math.PI * 78 * (1 - elapsedPercent / 100)}
                className={
                  pomodoro.mode === 'focus'
                    ? 'stroke-blue-700 dark:stroke-blue-500 transition-[stroke-dashoffset] duration-300'
                    : 'stroke-emerald-600 dark:stroke-emerald-500 transition-[stroke-dashoffset] duration-300'
                }
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                data-testid="pomodoro-clock"
                className="text-4xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-100"
              >
                {formatTimerSeconds(pomodoro.remainingSeconds)}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {pomodoro.mode === 'focus' ? t.focusMode : t.breakMode}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleRun}
              className="min-h-[44px] min-w-[120px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium"
            >
              {pomodoro.isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {pomodoro.isRunning ? t.pause : t.start}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4" />
              {t.reset}
            </button>

            {pomodoro.mode === 'focus' && (
              <button
                type="button"
                data-testid="log-pomodoro-btn"
                onClick={handleManualLogFocus}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-sm font-medium"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t.logSessionNow} ({pomodoro.focusMinutes}m)
              </button>
            )}
          </div>

          {statusMessage && (
            <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400 text-center">
              {statusMessage}
            </p>
          )}
        </div>

        {/* Daily Focus Stats */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.completedToday}</p>
            <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
              {formatDuration(todayMinutes, t.hoursShort, t.minutesShort)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.sessionsCount} (Today)</p>
            <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
              {todaySessions}
            </p>
          </div>
        </div>
      </div>

      {/* Focus Session History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recent Focus Session History
          </h3>
        </div>
        {recentLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
            No focus sessions recorded yet. Start a Pomodoro timer or log a completed session above.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentLogs.map((entry) => {
              const subj = subjectMap.get(entry.subjectId);
              return (
                <div key={entry.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {subj ? (language === 'hi' ? subj.nameHi : subj.name) : entry.subjectId}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {entry.date} · {entry.source === 'pomodoro' ? 'Pomodoro Focus' : 'Manual Log'}
                    </p>
                  </div>
                  <span className="font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                    +{entry.minutes} {t.minutesShort}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
