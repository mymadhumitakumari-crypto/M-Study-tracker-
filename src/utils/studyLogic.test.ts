import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createOfficialCbseSyllabus,
  OFFICIAL_SYLLABUS_METADATA,
} from '../data/cbseSyllabus2026';
import {
  createCleanUserAppState,
  createDemoAppState,
  deduplicateStudyLogs,
  loadAppState,
  saveAppState,
  toLocalIsoDate,
  validateAndParseImportJson,
  type StorageAdapter,
} from '../services/storage';
import {
  computeUnifiedAnalytics,
  generateRevisionSuggestions,
  isSessionMissed,
} from './analyticsEngine';
import {
  calculateMeanFocalLength,
  solveOhmsLaw,
  solveSnellRefraction,
  solveSphericalMirror,
  solveThinLens,
  solveTwoResistorCircuit,
} from './physicsMath';
import {
  cycleChapterStatus,
  evaluateMCQAttempt,
  filterNotes,
  formatDuration,
  formatTimerSeconds,
  validateChapterInput,
  validateManualScoreInput,
  validateNoteInput,
  validateProfileInput,
  validateSessionInput,
} from './studyLogic';

test('official CBSE 2026-27 syllabus starts at zero-state, preserves 5 exact codes, and distinguishes assessment categories', () => {
  const subjects = createOfficialCbseSyllabus();
  assert.equal(subjects.length, 5);
  assert.deepEqual(
    subjects.map((s) => s.code),
    ['041', '086', '087', '184', '002']
  );
  assert.equal(OFFICIAL_SYLLABUS_METADATA.academicSession, '2026–27');
  assert.ok(OFFICIAL_SYLLABUS_METADATA.sourceUrl.includes('cbseacademic.nic.in'));
  assert.ok(OFFICIAL_SYLLABUS_METADATA.lastVerifiedDate.length === 10);

  // Clean zero-state guarantee for real users
  for (const subj of subjects) {
    assert.ok(subj.officialSourceUrl.includes('cbseacademic.nic.in'));
    for (const ch of subj.chapters) {
      assert.equal(ch.status, 'not_started');
    }
  }

  // Distinct assessment categories present (board, formative, internal, practical)
  const categories = new Set(subjects.flatMap((s) => s.chapters.map((c) => c.assessmentCategory)));
  assert.ok(categories.has('board'));
  assert.ok(categories.has('formative'));
  assert.ok(categories.has('internal'));
  assert.ok(categories.has('practical'));

  // Deleted/rationalized chapters strictly absent
  const allTitles = subjects.flatMap((s) => s.chapters.map((c) => c.title.toLowerCase()));
  assert.equal(allTitles.includes('constructions'), false);
  assert.equal(allTitles.includes('periodic classification of elements'), false);
  assert.equal(allTitles.includes('the hundred dresses'), false);
  assert.equal(allTitles.some((t) => t.includes('जार्ज पंचम की नाक')), false);
});

test('unified analytics guarantees zero-state for new users and exact chapter sum invariant without duplicates', () => {
  const clean = createCleanUserAppState();
  const snap = computeUnifiedAnalytics(clean, 'weekly', new Date('2026-12-03T12:00:00'));

  assert.equal(snap.isZeroState, true);
  assert.equal(snap.chapters.completed, 0);
  assert.equal(snap.chapters.inProgress, 0);
  assert.equal(snap.chapters.notStarted, snap.chapters.total);
  assert.equal(snap.totalStudyMinutes, 0);
  assert.equal(snap.averageTestScorePercent, null);

  // Inject duplicate chapter and duplicate study log token to verify deduplication
  const mutated = createCleanUserAppState();
  mutated.subjects[0].chapters[0].status = 'completed';
  mutated.subjects[0].chapters[1].status = 'in_progress';
  mutated.subjects[0].chapters.push({ ...mutated.subjects[0].chapters[0] }); // duplicate ID

  mutated.studyLogs.push(
    { id: 'l1', sessionToken: 'tok-same', date: '2026-12-03', subjectId: 'math-041', minutes: 25, source: 'pomodoro', completedAt: '2026-12-03T10:00:00Z' },
    { id: 'l2', sessionToken: 'tok-same', date: '2026-12-03', subjectId: 'math-041', minutes: 25, source: 'pomodoro', completedAt: '2026-12-03T10:00:01Z' }
  );
  mutated.testScores.push(
    { id: 't1', subjectId: 'math-041', title: 'Ch 1 Quiz', score: 8, total: 10, date: '2026-12-02', submittedAt: '2026-12-02T10:00:00Z', mode: 'chapter_mcq' },
    { id: 't2', subjectId: 'sci-086', title: 'Ch 1 Quiz', score: 6, total: 10, date: '2026-12-03', submittedAt: '2026-12-03T10:00:00Z', mode: 'chapter_mcq' }
  );

  const after = computeUnifiedAnalytics(mutated, 'weekly', new Date('2026-12-03T12:00:00'));
  assert.equal(after.isZeroState, false);
  assert.equal(after.chapters.completed, 1); // duplicate ignored!
  assert.equal(after.chapters.inProgress, 1);
  assert.equal(
    after.chapters.completed + after.chapters.inProgress + after.chapters.notStarted,
    after.chapters.total
  );
  assert.equal(after.totalStudyMinutes, 25); // duplicate sessionToken ignored!
  assert.equal(after.todayStudyMinutes, 25);
  assert.equal(after.averageTestScorePercent, 70); // (80 + 60) / 2
  assert.equal(after.weeklyStudySeries.length, 7);
  assert.equal(after.monthlyStudySeries.length, 4);
  assert.equal(after.weeklyConsistency.activeDays, 1);

  // Demo mode stays strictly isolated
  const demo = createDemoAppState();
  const demoSnap = computeUnifiedAnalytics(demo, 'weekly');
  assert.ok(demoSnap.chapters.completed > 0);
  assert.equal(demoSnap.chapters.completed + demoSnap.chapters.inProgress + demoSnap.chapters.notStarted, demoSnap.chapters.total);
});

test('auto-revision suggestions and missed task detection work accurately', () => {
  const state = createCleanUserAppState();
  state.subjects[1].chapters[0].status = 'in_progress';
  state.sessions.push({
    id: 's1',
    title: 'Past Revision Task',
    subjectId: 'math-041',
    day: 'Mon',
    dueDate: '2026-11-30',
    startTime: '17:00',
    endTime: '18:00',
    goal: 'Finish algebra problems',
    isRevisionReminder: true,
    completed: false,
  });
  state.testScores.push({
    id: 'sc1',
    subjectId: 'sst-087',
    title: 'History Drill',
    score: 5,
    total: 10,
    date: '2026-12-01',
    submittedAt: '2026-12-01T12:00:00Z',
    mode: 'chapter_mcq',
  });

  assert.equal(isSessionMissed(state.sessions[0], '2026-12-03'), true);
  const suggestions = generateRevisionSuggestions(state, '2026-12-03');
  assert.ok(suggestions.some((s) => s.id === 'missed-s1'));
  assert.ok(suggestions.some((s) => s.id === 'low-score-sst-087'));
  assert.ok(suggestions.some((s) => s.id === 'inprog-sci-1'));
});

test('physics solvers produce exact CBSE textbook values for lenses, mirrors, Snell law, Ohm law, circuits, and focal length mean', () => {
  // Convex lens: f = +15 cm, object at 2F (u = -30 cm) => v = +30 cm, m = -1 (real, inverted, same size)
  const lensAt2F = solveThinLens(15, 30);
  assert.equal(lensAt2F.imageDistanceCm, 30);
  assert.equal(lensAt2F.magnification, -1);
  assert.equal(lensAt2F.isVirtual, false);

  // Convex lens: object inside focus (f = +15, |u| = 10) => v = -30 cm, m = +3 (virtual, erect, magnified)
  const lensVirtual = solveThinLens(15, 10);
  assert.equal(lensVirtual.imageDistanceCm, -30);
  assert.equal(lensVirtual.magnification, 3);
  assert.equal(lensVirtual.isVirtual, true);

  // Convex lens at focus (u = -f) => infinity
  const lensAtF = solveThinLens(15, 15);
  assert.equal(lensAtF.isAtInfinity, true);

  // Concave mirror: f = -15 cm, |u| = 30 cm => v = -30 cm, m = -1
  const mirrorAtC = solveSphericalMirror(-15, 30);
  assert.equal(mirrorAtC.imageDistanceCm, -30);
  assert.equal(mirrorAtC.magnification, -1);

  // Snell's law: air (1.0) to glass (1.5) at i = 30 deg => sin(r) = 1/3 => r ≈ 19.5 deg
  const refr = solveSnellRefraction(30, 1.0, 1.5);
  assert.equal(refr.angleReflectionDeg, 30);
  assert.equal(refr.angleRefractionDeg, 19.5);
  assert.equal(refr.totalInternalReflection, false);

  // Ohm's law: V = 12V, R = 6Ω => I = 2A, P = 24W
  const ohm = solveOhmsLaw(12, 6);
  assert.equal(ohm.currentAmp, 2);
  assert.equal(ohm.powerWatt, 24);

  // Circuits: R1 = 4Ω, R2 = 4Ω, V = 8V
  const series = solveTwoResistorCircuit(8, 4, 4, 'series');
  assert.equal(series.equivalentResistanceOhm, 8);
  assert.equal(series.totalCurrentAmp, 1);

  const parallel = solveTwoResistorCircuit(8, 4, 4, 'parallel');
  assert.equal(parallel.equivalentResistanceOhm, 2);
  assert.equal(parallel.totalCurrentAmp, 4);

  // Mean focal length calculator
  const meanRes = calculateMeanFocalLength([
    { id: '1', objectDescription: 'Distant classroom window', lensPositionCm: 20, screenPositionCm: 35.2 },
    { id: '2', objectDescription: 'Distant tree outside window', lensPositionCm: 25, screenPositionCm: 40.0 },
    { id: '3', objectDescription: 'Distant building wall', lensPositionCm: 30, screenPositionCm: 44.8 },
  ]);
  assert.equal(meanRes.validCount, 3);
  assert.equal(meanRes.meanFocalLengthCm, 15);
});

test('storage persistence, deduplication, and validated JSON import work cleanly', () => {
  const store = new Map<string, string>();
  const mockAdapter: StorageAdapter = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };

  const state = createCleanUserAppState();
  state.profile.name = 'Meera';
  state.theme = 'dark';
  state.language = 'hi';
  state.subjects[0].chapters[0].status = 'completed';

  const saveRes = saveAppState(state, mockAdapter);
  assert.equal(saveRes.ok, true);

  const loaded = loadAppState(mockAdapter);
  assert.equal(loaded.state.profile.name, 'Meera');
  assert.equal(loaded.state.theme, 'dark');
  assert.equal(loaded.state.language, 'hi');
  assert.equal(loaded.state.subjects[0].chapters[0].status, 'completed');

  // Import validation rejects malformed JSON and accepts valid backup
  assert.equal(validateAndParseImportJson('not json').ok, false);
  assert.equal(validateAndParseImportJson('{"profile":{},"subjects":[]}').ok, false);
  const validImport = validateAndParseImportJson(JSON.stringify(state));
  assert.equal(validImport.ok, true);

  // Study logs deduplication helper
  const deduped = deduplicateStudyLogs([
    { id: '1', sessionToken: 'abc', date: toLocalIsoDate(), subjectId: 'math-041', minutes: 25, source: 'pomodoro', completedAt: '' },
    { id: '2', sessionToken: 'abc', date: toLocalIsoDate(), subjectId: 'math-041', minutes: 25, source: 'pomodoro', completedAt: '' },
  ]);
  assert.equal(deduped.length, 1);
});

test('formatting, bookmark note filtering, MCQ scoring, and validators pass', () => {
  assert.equal(formatDuration(125), '2h 5min');
  assert.equal(formatTimerSeconds(1500), '25:00');
  assert.equal(cycleChapterStatus('not_started'), 'in_progress');
  assert.equal(cycleChapterStatus('in_progress'), 'completed');
  assert.equal(cycleChapterStatus('completed'), 'not_started');

  const evalRes = evaluateMCQAttempt(
    [
      {
        id: 'q1',
        subjectId: 'math-041',
        chapterId: 'math-1',
        questionType: 'mcq',
        question: '2+2?',
        options: ['3', '4', '5', '6'],
        correctIndex: 1,
        explanation: '4',
        contentOrigin: 'original_practice',
      },
    ],
    { q1: 1 }
  );
  assert.equal(evalRes.percentage, 100);

  const notes = [
    { id: 'n1', subjectId: 'math-041' as const, chapterId: 'math-1', title: 'Euclid? No, FTA', content: 'Prime factorization', bookmarked: true, updatedAt: '2026-12-01' },
    { id: 'n2', subjectId: 'sci-086' as const, chapterId: 'sci-1', title: 'Redox', content: 'Oxidation', bookmarked: false, updatedAt: '2026-12-01' },
  ];
  const subjects = createOfficialCbseSyllabus();
  assert.equal(filterNotes(notes, '', 'all', subjects, true).length, 1);

  assert.equal(validateSessionInput({ title: '', startTime: '18:00', endTime: '17:00', goal: '' }).valid, false);
  assert.equal(validateNoteInput({ title: 'A', chapterId: '', content: 'Hi' }).valid, false);
  assert.equal(validateChapterInput({ title: '', unit: '' }).valid, false);
  assert.equal(validateManualScoreInput({ title: 'T', score: '25', total: '20' }).valid, false);
  assert.equal(validateProfileInput({ name: 'A', dailyTargetMinutes: 5 }).valid, false);
});
