import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FlaskConical,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { Dictionary } from '../i18n/translations';
import type {
  AssessmentCategory,
  ChapterItem,
  Language,
  SubjectId,
  SubjectSyllabus,
  SyllabusMetadata,
} from '../types/study';
import { calculateSubjectChapterBreakdown } from '../utils/analyticsEngine';
import { cycleChapterStatus, validateChapterInput } from '../utils/studyLogic';

interface SubjectsViewProps {
  t: Dictionary;
  language: Language;
  subjects: SubjectSyllabus[];
  syllabusMetadata: SyllabusMetadata;
  onUpdateChapterStatus: (
    subjectId: SubjectId,
    chapterId: string,
    nextStatus: ChapterItem['status']
  ) => void;
  onAddChapter: (
    subjectId: SubjectId,
    chapter: Omit<ChapterItem, 'id' | 'status'>
  ) => void;
  onUpdateChapter: (subjectId: SubjectId, chapter: ChapterItem) => void;
  onDeleteChapter: (subjectId: SubjectId, chapterId: string) => void;
  onUpdateMetadata: (meta: SyllabusMetadata) => void;
  onResetOfficialSyllabus: () => void;
  onOpenNotesForSubject: (subjectId: SubjectId) => void;
  onOpenBoardPrepForChapter: (subjectId: SubjectId, chapterId: string) => void;
  onOpenPracticalLab: () => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  t,
  language,
  subjects,
  syllabusMetadata,
  onUpdateChapterStatus,
  onAddChapter,
  onUpdateChapter,
  onDeleteChapter,
  onUpdateMetadata,
  onResetOfficialSyllabus,
  onOpenNotesForSubject,
  onOpenBoardPrepForChapter,
  onOpenPracticalLab,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId>('math-041');
  const [categoryFilter, setCategoryFilter] = useState<AssessmentCategory | 'all'>('all');
  const [editMode, setEditMode] = useState(false);

  // Metadata edit form
  const [metaFormOpen, setMetaFormOpen] = useState(false);
  const [metaSession, setMetaSession] = useState(syllabusMetadata.academicSession);
  const [metaSource, setMetaSource] = useState(syllabusMetadata.sourceName);

  // Chapter form
  const [chapterFormOpen, setChapterFormOpen] = useState(false);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [chTitle, setChTitle] = useState('');
  const [chUnit, setChUnit] = useState('');
  const [chCategory, setChCategory] = useState<AssessmentCategory>('board');
  const [chNote, setChNote] = useState('');
  const [chErrors, setChErrors] = useState<Record<string, string>>({});

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0],
    [subjects, selectedSubjectId]
  );

  const breakdown = useMemo(
    () => calculateSubjectChapterBreakdown(activeSubject),
    [activeSubject]
  );

  const groupedChapters = useMemo(() => {
    const filtered =
      categoryFilter === 'all'
        ? activeSubject.chapters
        : activeSubject.chapters.filter((ch) => ch.assessmentCategory === categoryFilter);
    const map = new Map<string, ChapterItem[]>();
    for (const ch of filtered) {
      const list = map.get(ch.unit) ?? [];
      list.push(ch);
      map.set(ch.unit, list);
    }
    return Array.from(map.entries());
  }, [activeSubject, categoryFilter]);

  const categoryLabel = (cat: AssessmentCategory): string => {
    if (cat === 'board') return t.catBoard;
    if (cat === 'formative') return t.catFormative;
    if (cat === 'internal') return t.catInternal;
    return t.catPractical;
  };

  const categoryColorClass = (cat: AssessmentCategory): string => {
    if (cat === 'board') return 'text-blue-700 dark:text-blue-400';
    if (cat === 'formative') return 'text-amber-700 dark:text-amber-400';
    if (cat === 'internal') return 'text-slate-600 dark:text-slate-400';
    return 'text-emerald-700 dark:text-emerald-400';
  };

  const statusLabel = (status: ChapterItem['status']): string => {
    if (status === 'completed') return t.statusCompleted;
    if (status === 'in_progress') return t.statusInProgress;
    return t.statusNotStarted;
  };

  const openAddChapterForm = () => {
    setEditingChapterId(null);
    setChTitle('');
    setChUnit(activeSubject.chapters[0]?.unit ?? 'Custom Unit');
    setChCategory('board');
    setChNote('');
    setChErrors({});
    setChapterFormOpen(true);
  };

  const openEditChapterForm = (ch: ChapterItem) => {
    setEditingChapterId(ch.id);
    setChTitle(ch.title);
    setChUnit(ch.unit);
    setChCategory(ch.assessmentCategory);
    setChNote(ch.assessmentNote ?? '');
    setChErrors({});
    setChapterFormOpen(true);
  };

  const handleSaveChapter = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateChapterInput({ title: chTitle, unit: chUnit });
    if (!validation.valid) {
      setChErrors(validation.errors);
      return;
    }

    if (editingChapterId) {
      const existing = activeSubject.chapters.find((c) => c.id === editingChapterId);
      if (existing) {
        onUpdateChapter(activeSubject.id, {
          ...existing,
          title: chTitle.trim(),
          unit: chUnit.trim(),
          assessmentCategory: chCategory,
          assessmentNote: chNote.trim() || undefined,
        });
      }
    } else {
      onAddChapter(activeSubject.id, {
        title: chTitle.trim(),
        unit: chUnit.trim(),
        assessmentCategory: chCategory,
        assessmentNote: chNote.trim() || undefined,
        isCustom: true,
      });
    }
    setChapterFormOpen(false);
  };

  const handleSaveMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMetadata({
      ...syllabusMetadata,
      academicSession: metaSession.trim() || '2026–27',
      sourceName: metaSource.trim() || syllabusMetadata.sourceName,
    });
    setMetaFormOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Official CBSE Syllabus Metadata & Verification Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
              {t.syllabusSourceTitle} · {syllabusMetadata.academicSession}
            </p>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {syllabusMetadata.sourceName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {syllabusMetadata.notes} · Verified: <span className="tabular-nums">{syllabusMetadata.lastVerifiedDate}</span>
            </p>
            <a
              href={syllabusMetadata.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline pt-0.5"
            >
              Open official CBSE 2026–27 Curriculum Portal
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                editMode
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {editMode ? 'Done Editing' : t.editSyllabus}
            </button>
            <button
              type="button"
              onClick={() => setMetaFormOpen((v) => !v)}
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              {t.syllabusMetaEdit}
            </button>
          </div>
        </div>

        {metaFormOpen && (
          <form
            onSubmit={handleSaveMetadata}
            className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.academicSessionLabel}
              </label>
              <input
                type="text"
                value={metaSession}
                onChange={(e) => setMetaSession(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.sourceNameLabel}
              </label>
              <input
                type="text"
                value={metaSource}
                onChange={(e) => setMetaSource(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2 flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
              >
                {t.saveChanges}
              </button>
              <button
                type="button"
                onClick={onResetOfficialSyllabus}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.resetSyllabus}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Subject Switcher Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {subjects.map((s) => {
          const active = s.id === activeSubject.id;
          const b = calculateSubjectChapterBreakdown(s);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedSubjectId(s.id);
                setCategoryFilter('all');
              }}
              className={`min-h-[48px] px-4 py-2 rounded-2xl border text-left shrink-0 transition-colors ${
                active
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-blue-400'
              }`}
            >
              <p className="text-xs font-semibold whitespace-nowrap">
                {language === 'hi' ? s.shortNameHi : s.shortName} ({s.code})
              </p>
              <p
                className={`text-[11px] tabular-nums mt-0.5 ${
                  active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {b.completed}/{b.total} · {b.completionPercent}%
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Subject Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {language === 'hi' ? activeSubject.nameHi : activeSubject.name} – {activeSubject.code}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {activeSubject.theoryMarks} Theory · {activeSubject.internalMarks} Internal ·{' '}
              <strong>{breakdown.completed}</strong> {t.statusCompleted} ·{' '}
              <strong>{breakdown.inProgress}</strong> {t.statusInProgress} ·{' '}
              <strong>{breakdown.notStarted}</strong> {t.statusNotStarted} (Total {breakdown.total})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={activeSubject.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-blue-700 dark:text-blue-400 hover:border-blue-400"
            >
              Official PDF
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onOpenNotesForSubject(activeSubject.id)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t.openNotes}
            </button>
            {activeSubject.id === 'sci-086' && (
              <button
                type="button"
                onClick={onOpenPracticalLab}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs font-medium text-blue-700 dark:text-blue-300"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                15 Practicals
              </button>
            )}
            {editMode && (
              <button
                type="button"
                onClick={openAddChapterForm}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-blue-700 text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.addChapter}
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
            style={{ width: `${breakdown.completionPercent}%` }}
          />
        </div>

        {activeSubject.practicalNote && (
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {activeSubject.practicalNote}
          </p>
        )}

        {/* Assessment Category Filter */}
        <div className="flex gap-1.5 overflow-x-auto pt-1">
          {(['all', 'board', 'formative', 'internal', 'practical'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat === 'all' ? 'All Categories' : categoryLabel(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Add / Edit Chapter Form */}
      {chapterFormOpen && (
        <form
          onSubmit={handleSaveChapter}
          className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 sm:p-5 space-y-3"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {editingChapterId ? 'Edit Chapter' : t.addChapter}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.chapterTitleLabel}
              </label>
              <input
                type="text"
                value={chTitle}
                onChange={(e) => setChTitle(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
              {chErrors.title && <p className="text-xs text-red-600 mt-1">{chErrors.title}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.unitNameLabel}
              </label>
              <input
                type="text"
                value={chUnit}
                onChange={(e) => setChUnit(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
              {chErrors.unit && <p className="text-xs text-red-600 mt-1">{chErrors.unit}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Assessment Category
              </label>
              <select
                value={chCategory}
                onChange={(e) => setChCategory(e.target.value as AssessmentCategory)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="board">{t.catBoard}</option>
                <option value="formative">{t.catFormative}</option>
                <option value="internal">{t.catInternal}</option>
                <option value="practical">{t.catPractical}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.assessmentNoteLabel}
              </label>
              <input
                type="text"
                value={chNote}
                onChange={(e) => setChNote(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl bg-blue-700 text-white text-xs font-medium"
            >
              {t.saveChanges}
            </button>
            <button
              type="button"
              onClick={() => setChapterFormOpen(false)}
              className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {/* Units & Chapters List */}
      <div className="space-y-4">
        {groupedChapters.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No chapters in this assessment category for {activeSubject.name}.
          </div>
        ) : (
          groupedChapters.map(([unitName, chapters]) => (
            <section
              key={unitName}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
            >
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  {unitName}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {chapters.filter((c) => c.status === 'completed').length}/{chapters.length}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {chapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        data-testid={`chapter-status-${ch.id}`}
                        onClick={() =>
                          onUpdateChapterStatus(
                            activeSubject.id,
                            ch.id,
                            cycleChapterStatus(ch.status)
                          )
                        }
                        aria-label={`Change status of ${ch.title} (currently ${statusLabel(ch.status)})`}
                        className="mt-0.5 min-w-[28px] min-h-[28px] flex items-center justify-center shrink-0"
                      >
                        {ch.status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : ch.status === 'in_progress' ? (
                          <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {language === 'hi' && ch.titleHi ? ch.titleHi : ch.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <span className={`font-medium ${categoryColorClass(ch.assessmentCategory)}`}>
                            {categoryLabel(ch.assessmentCategory)}
                          </span>
                          {' · '}
                          <span>{statusLabel(ch.status)}</span>
                          {ch.assessmentNote ? ` · ${ch.assessmentNote}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {!editMode ? (
                        <button
                          type="button"
                          onClick={() => onOpenBoardPrepForChapter(activeSubject.id, ch.id)}
                          className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-400"
                        >
                          {t.practiceMcq}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditChapterForm(ch)}
                            aria-label={t.edit}
                            className="min-w-[34px] min-h-[34px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteChapter(activeSubject.id, ch.id)}
                            aria-label={t.delete}
                            className="min-w-[34px] min-h-[34px] rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center text-slate-500 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};
