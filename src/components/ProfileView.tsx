import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Globe,
  Moon,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Upload,
  User,
} from 'lucide-react';
import type { Dictionary } from '../i18n/translations';
import { validateAndParseImportJson } from '../services/storage';
import type { AppDataState, Language, StudentProfile, ThemeMode } from '../types/study';
import { validateProfileInput } from '../utils/studyLogic';
import { PWAInstallButton } from './PWAControls';

interface ProfileViewProps {
  t: Dictionary;
  appState: AppDataState;
  language: Language;
  theme: ThemeMode;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onUpdateProfile: (profile: StudentProfile) => void;
  onChangeLanguage: (lang: Language) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onImportState: (imported: AppDataState) => void;
  onResetAllData: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  t,
  appState,
  language,
  theme,
  isDemoMode,
  onToggleDemoMode,
  onUpdateProfile,
  onChangeLanguage,
  onChangeTheme,
  onImportState,
  onResetAllData,
}) => {
  const [name, setName] = useState(appState.profile.name);
  const [dailyTarget, setDailyTarget] = useState(String(appState.profile.dailyTargetMinutes));
  const [boardExamMonth, setBoardExamMonth] = useState(appState.profile.boardExamMonth);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(dailyTarget);
    const validation = validateProfileInput({ name, dailyTargetMinutes: targetNum });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    onUpdateProfile({
      ...appState.profile,
      name: name.trim(),
      dailyTargetMinutes: Math.round(targetNum),
      boardExamMonth: boardExamMonth.trim() || 'February 2027',
    });
    setSavedNotice(t.savedFeedback);
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m-study-tracker-cbse10-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = validateAndParseImportJson(text);
      if (!result.ok) {
        setImportFeedback({ ok: false, text: result.error });
      } else {
        onImportState(result.state);
        setName(result.state.profile.name);
        setDailyTarget(String(result.state.profile.dailyTargetMinutes));
        setBoardExamMonth(result.state.profile.boardExamMonth);
        setImportFeedback({
          ok: true,
          text: 'Backup verified and imported cleanly into your local personal storage.',
        });
      }
    } catch {
      setImportFeedback({ ok: false, text: 'Could not read the selected file.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Guest Mode & Demo Mode Switcher */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.profileTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.guestModeNote}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="profile-demo-toggle"
            onClick={onToggleDemoMode}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium shrink-0 transition-colors ${
              isDemoMode
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {isDemoMode ? t.exitDemoMode : t.tryDemoMode}
          </button>
        </div>
      </div>

      {/* Student Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.studentNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isDemoMode}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.dailyTargetMinutesLabel}
            </label>
            <input
              type="number"
              min={15}
              max={720}
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              disabled={isDemoMode}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums disabled:opacity-60"
            />
            {errors.dailyTargetMinutes && (
              <p className="text-xs text-red-600 mt-1">{errors.dailyTargetMinutes}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.boardExamMonthLabel}
            </label>
            <input
              type="text"
              value={boardExamMonth}
              onChange={(e) => setBoardExamMonth(e.target.value)}
              disabled={isDemoMode}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isDemoMode}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-sm font-medium"
          >
            {t.saveProfile}
          </button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              {savedNotice}
            </span>
          )}
          {isDemoMode && (
            <span className="text-xs text-amber-700 dark:text-amber-400">
              Switch to My Progress to edit your personal profile.
            </span>
          )}
        </div>
      </form>

      {/* Theme & Language Preferences */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.appearanceTitle}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="w-4 h-4" />
              {t.lightTheme}
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="w-4 h-4" />
              {t.darkTheme}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            {t.languageTitle}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                language === 'en'
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('hi')}
              className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                language === 'hi'
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      {/* Data Backup (Export & Validated Import) + Zero-State Reset */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.dataManagementTitle}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-400"
          >
            <Download className="w-4 h-4" />
            {t.exportBackup}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            data-testid="json-import-input"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-xs font-medium text-blue-700 dark:text-blue-300"
          >
            <Upload className="w-4 h-4" />
            {t.importBackup}
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <RotateCcw className="w-4 h-4" />
              {t.resetAllData}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-medium"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.cancel}
              </button>
            </div>
          )}
        </div>

        {importFeedback && (
          <p
            data-testid="import-feedback"
            className={`text-xs font-medium ${
              importFeedback.ok
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {importFeedback.text}
          </p>
        )}

        {/* PWA Install & Android Packaging Info */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              Android &amp; Offline PWA Release Metadata
            </h4>
          </div>

          <PWAInstallButton />

          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <p>
              <strong>Package ID:</strong>{' '}
              <span className="font-mono">com.mstudytracker.cbse10</span> ·{' '}
              <strong>Version:</strong> <span className="font-mono">1.0.0-rc.1</span>
            </p>
            <p>
              <strong>Permissions Policy:</strong> Zero invasive permissions (no camera, location, contacts, or microphone access). Offline-first Service Worker &amp; local device storage only.
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              <strong>Play Store Status:</strong> Web/PWA &amp; Capacitor configuration prepared. Native signed Android APK/AAB compilation and physical Android device QA must be completed in Android Studio before Play Store submission.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
