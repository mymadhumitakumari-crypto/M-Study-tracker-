import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpenText,
  Download,
  Pencil,
  Plus,
  Printer,
  Search,
  Sigma,
  Trash2,
} from 'lucide-react';
import { IMPORTANT_DEFINITIONS, IMPORTANT_FORMULAS } from '../data/digitalLibraryData';
import type { Dictionary } from '../i18n/translations';
import type { Language, StudyNote, SubjectId, SubjectSyllabus } from '../types/study';
import { filterNotes, validateNoteInput } from '../utils/studyLogic';

type LibraryTab = 'notes' | 'formulas' | 'definitions';

interface NotesViewProps {
  t: Dictionary;
  language: Language;
  subjects: SubjectSyllabus[];
  notes: StudyNote[];
  initialSubjectId?: SubjectId | 'all';
  onAddNote: (note: Omit<StudyNote, 'id' | 'updatedAt'>) => void;
  onUpdateNote: (note: StudyNote) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  t,
  language,
  subjects,
  notes,
  initialSubjectId = 'all',
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('notes');
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubjectId);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteSubjectId, setNoteSubjectId] = useState<SubjectId>(
    initialSubjectId === 'all' ? 'math-041' : initialSubjectId
  );
  const [chapterId, setChapterId] = useState<string>(subjects[0]?.chapters[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const filteredNotes = useMemo(
    () => filterNotes(notes, query, subjectFilter, subjects, bookmarkedOnly),
    [notes, query, subjectFilter, subjects, bookmarkedOnly]
  );

  const filteredFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return IMPORTANT_FORMULAS.filter((f) => {
      if (subjectFilter !== 'all' && f.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.expression.toLowerCase().includes(q) ||
        f.chapterTitle.toLowerCase().includes(q) ||
        f.variables.toLowerCase().includes(q)
      );
    });
  }, [query, subjectFilter]);

  const filteredDefinitions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return IMPORTANT_DEFINITIONS.filter((d) => {
      if (subjectFilter !== 'all' && d.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        d.term.toLowerCase().includes(q) ||
        d.definition.toLowerCase().includes(q) ||
        d.chapterTitle.toLowerCase().includes(q)
      );
    });
  }, [query, subjectFilter]);

  const openNewNote = () => {
    const defaultSubj = subjectFilter === 'all' ? 'math-041' : subjectFilter;
    const subjObj = subjectMap.get(defaultSubj) ?? subjects[0];
    setEditingId(null);
    setNoteSubjectId(subjObj.id);
    setChapterId(subjObj.chapters[0]?.id ?? '');
    setTitle('');
    setContent('');
    setBookmarked(false);
    setErrors({});
    setLibraryTab('notes');
    setEditorOpen(true);
  };

  const openEditNote = (note: StudyNote) => {
    setEditingId(note.id);
    setNoteSubjectId(note.subjectId);
    setChapterId(note.chapterId);
    setTitle(note.title);
    setContent(note.content);
    setBookmarked(Boolean(note.bookmarked));
    setErrors({});
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateNoteInput({ title, chapterId, content });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    if (editingId) {
      const existing = notes.find((n) => n.id === editingId);
      onUpdateNote({
        id: editingId,
        subjectId: noteSubjectId,
        chapterId,
        title: title.trim(),
        content: content.trim(),
        bookmarked,
        updatedAt: new Date().toISOString(),
        isDemo: existing?.isDemo,
      });
    } else {
      onAddNote({
        subjectId: noteSubjectId,
        chapterId,
        title: title.trim(),
        content: content.trim(),
        bookmarked,
      });
    }
    setEditorOpen(false);
  };

  const handleExportPdfPrint = () => {
    window.print();
  };

  const handleDownloadMarkdown = () => {
    const lines = [
      '# M Study Tracker — Class 10 CBSE Personal Notes',
      `Exported: ${new Date().toLocaleDateString('en-IN')}`,
      '',
    ];
    for (const note of filteredNotes) {
      const subj = subjectMap.get(note.subjectId);
      const chap = subj?.chapters.find((c) => c.id === note.chapterId);
      lines.push(`## ${note.title}${note.bookmarked ? ' ★' : ''}`);
      lines.push(`**${subj?.name ?? note.subjectId}** · ${chap?.title ?? ''}`);
      lines.push('');
      lines.push(note.content);
      lines.push('');
      lines.push('---');
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m-study-tracker-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeSubjectChapters = subjectMap.get(noteSubjectId)?.chapters ?? [];

  return (
    <div className="space-y-5">
      {/* Header & Library Sub-Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.notesTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {notes.length} Personal Notes · {IMPORTANT_FORMULAS.length} Formulas · {IMPORTANT_DEFINITIONS.length} Definitions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {libraryTab === 'notes' && filteredNotes.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportPdfPrint}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400"
                >
                  <Printer className="w-4 h-4" />
                  Export PDF
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400"
                >
                  <Download className="w-4 h-4" />
                  .MD
                </button>
              </>
            )}
            <button
              type="button"
              onClick={openNewNote}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
            >
              <Plus className="w-4 h-4" />
              {t.newNote}
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setLibraryTab('notes')}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
              libraryTab === 'notes'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <BookOpenText className="w-3.5 h-3.5" />
            Personal Notes ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setLibraryTab('formulas')}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
              libraryTab === 'formulas'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Sigma className="w-3.5 h-3.5" />
            Important Formulas ({IMPORTANT_FORMULAS.length})
          </button>
          <button
            type="button"
            onClick={() => setLibraryTab('definitions')}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
              libraryTab === 'definitions'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <BookOpenText className="w-3.5 h-3.5" />
            Important Definitions ({IMPORTANT_DEFINITIONS.length})
          </button>
        </div>

        {/* Search & Subject / Bookmark Filters */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchNotesPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label={t.subjectLabel}
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
            className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t.allSubjects}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {language === 'hi' ? s.nameHi : s.name} ({s.code})
              </option>
            ))}
          </select>

          {libraryTab === 'notes' && (
            <button
              type="button"
              onClick={() => setBookmarkedOnly((v) => !v)}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border text-xs font-medium transition-colors ${
                bookmarkedOnly
                  ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${bookmarkedOnly ? 'fill-current' : ''}`} />
              Bookmarks
            </button>
          )}
        </div>
      </div>

      {/* Note Editor */}
      {editorOpen && libraryTab === 'notes' && (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800/70 rounded-2xl p-4 sm:p-5 space-y-3 print:hidden"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? t.editNote : t.newNote}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.subjectLabel}
              </label>
              <select
                value={noteSubjectId}
                onChange={(e) => {
                  const nextSubj = e.target.value as SubjectId;
                  setNoteSubjectId(nextSubj);
                  const firstCh = subjectMap.get(nextSubj)?.chapters[0]?.id ?? '';
                  setChapterId(firstCh);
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

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.chapterLabel}
              </label>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              >
                {activeSubjectChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {language === 'hi' && ch.titleHi ? ch.titleHi : ch.title}
                  </option>
                ))}
              </select>
              {errors.chapterId && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.chapterId}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.noteTitleLabel}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sign Convention & Convex Lens Cases"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.title && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.noteContentLabel}
            </label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write key formulas, NCERT theorems, balanced equations, or exam pointers..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.content && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.content}</p>}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={bookmarked}
              onChange={(e) => setBookmarked(e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            Bookmark this note for quick exam revision
          </label>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium"
            >
              {t.saveNote}
            </button>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: Personal Notes */}
      {libraryTab === 'notes' && (
        <div className="space-y-3">
          {filteredNotes.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.noNotesFound}</p>
              <button
                type="button"
                onClick={openNewNote}
                className="mt-3 min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
              >
                <Plus className="w-4 h-4" />
                {t.newNote}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredNotes.map((note) => {
                const subj = subjectMap.get(note.subjectId);
                const chap = subj?.chapters.find((c) => c.id === note.chapterId);
                return (
                  <article
                    key={note.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3 break-inside-avoid"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                            {subj ? (language === 'hi' ? subj.shortNameHi : subj.shortName) : note.subjectId} ·{' '}
                            {chap ? (language === 'hi' && chap.titleHi ? chap.titleHi : chap.title) : ''}
                          </p>
                          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                            {note.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 print:hidden">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateNote({
                                ...note,
                                bookmarked: !note.bookmarked,
                              })
                            }
                            aria-label={note.bookmarked ? 'Remove bookmark' : 'Bookmark note'}
                            className={`min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center ${
                              note.bookmarked
                                ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                                : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Bookmark className={`w-4 h-4 ${note.bookmarked ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditNote(note)}
                            aria-label={t.edit}
                            className="min-w-[34px] min-h-[34px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            aria-label={t.delete}
                            className="min-w-[34px] min-h-[34px] rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                    </div>

                    <p className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                      Updated {note.updatedAt.slice(0, 10)}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Important Formulas Library */}
      {libraryTab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredFormulas.length === 0 ? (
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No formulas match your filter. Select All Subjects or Mathematics/Science.
            </div>
          ) : (
            filteredFormulas.map((item) => {
              const subj = subjectMap.get(item.subjectId);
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2"
                >
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                    {subj?.shortName} · {item.chapterTitle}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-blue-200 overflow-x-auto">
                    {item.expression}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.variables}
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: Important Definitions Library */}
      {libraryTab === 'definitions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredDefinitions.length === 0 ? (
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No definitions match your search.
            </div>
          ) : (
            filteredDefinitions.map((item) => {
              const subj = subjectMap.get(item.subjectId);
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5"
                >
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                    {subj?.shortName} · {item.chapterTitle}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.term}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.definition}
                  </p>
                  {item.example && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      <strong>Example:</strong> {item.example}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
