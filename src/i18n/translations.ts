import type { DayOfWeek, Language } from '../types/study';

export const DAYS_OF_WEEK: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DAY_LABELS: Record<Language, Record<DayOfWeek, string>> = {
  en: {
    Mon: 'Mon',
    Tue: 'Tue',
    Wed: 'Wed',
    Thu: 'Thu',
    Fri: 'Fri',
    Sat: 'Sat',
    Sun: 'Sun',
  },
  hi: {
    Mon: 'सोम',
    Tue: 'मंगल',
    Wed: 'बुध',
    Thu: 'गुरु',
    Fri: 'शुक्र',
    Sat: 'शनि',
    Sun: 'रवि',
  },
};

export interface Dictionary {
  appName: string;
  appSubtitle: string;
  sessionLabel: string;
  navHome: string;
  navStudy: string;
  navTutor: string;
  navProgress: string;
  navProfile: string;
  subSubjects: string;
  subPlanner: string;
  subNotes: string;
  subBoardPrep: string;
  subPracticalLab: string;
  subPhysicsLab: string;
  subDiscoveries: string;
  subPomodoro: string;
  welcomeBack: string;
  dashboardTagline: string;
  todayTarget: string;
  totalStudyTime: string;
  completedChapters: string;
  ofTotal: string;
  subjectProgress: string;
  upcomingRevisions: string;
  quickAccess: string;
  viewAll: string;
  startFocus: string;
  noUpcomingRevisions: string;
  addRevisionHint: string;
  demoModeBanner: string;
  demoModeOn: string;
  demoModeOff: string;
  exitDemoMode: string;
  tryDemoMode: string;
  minutesShort: string;
  hoursShort: string;
  chaptersDone: string;
  chaptersPending: string;
  syllabusSourceTitle: string;
  editSyllabus: string;
  addChapter: string;
  resetSyllabus: string;
  statusNotStarted: string;
  statusInProgress: string;
  statusCompleted: string;
  catBoard: string;
  catFormative: string;
  catInternal: string;
  catPractical: string;
  theoryInternal: string;
  openNotes: string;
  practiceMcq: string;
  plannerTitle: string;
  dailyView: string;
  weeklyView: string;
  calendarView: string;
  addSession: string;
  editSession: string;
  saveSession: string;
  cancel: string;
  delete: string;
  edit: string;
  sessionTitleLabel: string;
  subjectLabel: string;
  dayLabel: string;
  dueDateLabel: string;
  startTimeLabel: string;
  endTimeLabel: string;
  studyGoalLabel: string;
  revisionReminderLabel: string;
  noSessionsDay: string;
  notesTitle: string;
  newNote: string;
  editNote: string;
  saveNote: string;
  searchNotesPlaceholder: string;
  noteTitleLabel: string;
  chapterLabel: string;
  noteContentLabel: string;
  noNotesFound: string;
  boardPrepTitle: string;
  allSubjects: string;
  allChapters: string;
  questionsAvailable: string;
  submitQuiz: string;
  retakeQuiz: string;
  scoreSummary: string;
  correctLabel: string;
  incorrectLabel: string;
  explanationLabel: string;
  noMcqMatch: string;
  pomodoroTitle: string;
  focusMode: string;
  breakMode: string;
  start: string;
  pause: string;
  reset: string;
  logSessionNow: string;
  completedToday: string;
  sessionsCount: string;
  soundOn: string;
  soundOff: string;
  tutorTitle: string;
  tutorPlaceholderBannerTitle: string;
  tutorPlaceholderBannerBody: string;
  tutorInputPlaceholder: string;
  send: string;
  tutorLanguageLabel: string;
  progressTitle: string;
  weeklyStudyChart: string;
  monthlyStudyChart: string;
  subjectStudyChart: string;
  subjectMasteryChart: string;
  testScoresHistory: string;
  addManualScore: string;
  scoreLabel: string;
  totalMarksLabel: string;
  testTitleLabel: string;
  saveScore: string;
  noTestScores: string;
  profileTitle: string;
  guestModeNote: string;
  studentNameLabel: string;
  dailyTargetMinutesLabel: string;
  boardExamMonthLabel: string;
  saveProfile: string;
  appearanceTitle: string;
  lightTheme: string;
  darkTheme: string;
  languageTitle: string;
  dataManagementTitle: string;
  exportBackup: string;
  importBackup: string;
  resetAllData: string;
  savedFeedback: string;
  chapterTitleLabel: string;
  unitNameLabel: string;
  assessmentNoteLabel: string;
  saveChanges: string;
  syllabusMetaEdit: string;
  academicSessionLabel: string;
  sourceNameLabel: string;
  zeroStateProgressTitle: string;
  zeroStateProgressDesc: string;
}

export const TRANSLATIONS: Record<Language, Dictionary> = {
  en: {
    appName: 'M Study Tracker',
    appSubtitle: 'Class 10 CBSE',
    sessionLabel: 'Session 2026–27',
    navHome: 'Home',
    navStudy: 'Study',
    navTutor: 'AI Tutor',
    navProgress: 'Progress',
    navProfile: 'Profile',
    subSubjects: 'Subjects',
    subPlanner: 'Planner',
    subNotes: 'Library',
    subBoardPrep: 'Board Prep',
    subPracticalLab: 'Practical Lab',
    subPhysicsLab: 'Physics Lab',
    subDiscoveries: 'Discoveries',
    subPomodoro: 'Pomodoro',
    welcomeBack: 'Welcome back',
    dashboardTagline: 'Class 10 CBSE Board Prep · Academic Session 2026–27',
    todayTarget: "Today's Study Target",
    totalStudyTime: 'Total Study Time',
    completedChapters: 'Completed Chapters',
    ofTotal: 'of',
    subjectProgress: 'Subject Progress',
    upcomingRevisions: 'Upcoming Revision Tasks',
    quickAccess: 'Quick Access',
    viewAll: 'View all',
    startFocus: 'Start Focus',
    noUpcomingRevisions: 'No pending revision reminders yet.',
    addRevisionHint: 'Schedule a study session with a revision reminder in the Study Planner.',
    demoModeBanner: 'Demo Mode Active — Viewing isolated sample data. Your personal progress is safely separated.',
    demoModeOn: 'Demo Mode',
    demoModeOff: 'My Progress',
    exitDemoMode: 'Switch to My Progress',
    tryDemoMode: 'Preview Demo Data',
    minutesShort: 'min',
    hoursShort: 'h',
    chaptersDone: 'completed',
    chaptersPending: 'pending',
    syllabusSourceTitle: 'Official Syllabus Source',
    editSyllabus: 'Edit Syllabus',
    addChapter: 'Add Chapter',
    resetSyllabus: 'Restore 2026–27 Official',
    statusNotStarted: 'Not Started',
    statusInProgress: 'In Progress',
    statusCompleted: 'Completed',
    catBoard: 'Board Exam',
    catFormative: 'Formative Only',
    catInternal: 'Internal Assessment',
    catPractical: 'Practical Work',
    theoryInternal: '80 Theory · 20 Internal',
    openNotes: 'Notes',
    practiceMcq: 'Practice',
    plannerTitle: 'Study Planner & Revision',
    dailyView: 'Daily',
    weeklyView: 'Weekly',
    calendarView: 'Calendar',
    addSession: 'Add Session',
    editSession: 'Edit Session',
    saveSession: 'Save Session',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    sessionTitleLabel: 'Session Title',
    subjectLabel: 'Subject',
    dayLabel: 'Day of Week',
    dueDateLabel: 'Target Date / Deadline',
    startTimeLabel: 'Start Time',
    endTimeLabel: 'End Time',
    studyGoalLabel: 'Study Goal',
    revisionReminderLabel: 'Flag as upcoming revision reminder',
    noSessionsDay: 'No study sessions scheduled here yet.',
    notesTitle: 'Notes & Digital Library',
    newNote: 'New Note',
    editNote: 'Edit Note',
    saveNote: 'Save Note',
    searchNotesPlaceholder: 'Search notes, formulas, definitions, or chapters...',
    noteTitleLabel: 'Note Title',
    chapterLabel: 'Chapter',
    noteContentLabel: 'Your Notes',
    noNotesFound: 'No personal notes saved yet. Write your first chapter note to store it locally.',
    boardPrepTitle: 'Board Exam Preparation',
    allSubjects: 'All Subjects',
    allChapters: 'All Chapters',
    questionsAvailable: 'questions available',
    submitQuiz: 'Submit & Check Answers',
    retakeQuiz: 'Practice Again',
    scoreSummary: 'Test Result',
    correctLabel: 'Correct',
    incorrectLabel: 'Incorrect',
    explanationLabel: 'Explanation',
    noMcqMatch: 'No original practice questions match this filter yet. Try All Chapters or another subject.',
    pomodoroTitle: 'Pomodoro & Focus Tracker',
    focusMode: 'Focus',
    breakMode: 'Short Break',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    logSessionNow: 'Log Completed Focus Session',
    completedToday: 'Logged Today',
    sessionsCount: 'Focus Sessions',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    tutorTitle: 'AI Study Tutor',
    tutorPlaceholderBannerTitle: 'Offline Local Guide Mode — No External AI Model Connected',
    tutorPlaceholderBannerBody:
      'For under-18 student safety and offline reliability, no external AI API or secret key is connected. Browse verified CBSE Class 10 topic guides and worked sample explanations below.',
    tutorInputPlaceholder: 'Search a Class 10 CBSE topic or ask a sample question...',
    send: 'Ask Guide',
    tutorLanguageLabel: 'Tutor Language',
    progressTitle: 'Progress & Analytics',
    weeklyStudyChart: 'Weekly Study Time',
    monthlyStudyChart: 'Monthly Study Time (Last 4 Weeks)',
    subjectStudyChart: 'Subject-wise Study Time',
    subjectMasteryChart: 'Subject Performance Comparison',
    testScoresHistory: 'Test & Exam Score History',
    addManualScore: 'Log School / Mock Score',
    scoreLabel: 'Marks Scored',
    totalMarksLabel: 'Maximum Marks',
    testTitleLabel: 'Test / Quiz Title',
    saveScore: 'Save Score',
    noTestScores: 'No tests submitted yet. Complete a Board Prep quiz or log a school test score.',
    profileTitle: 'Profile & Settings',
    guestModeNote: 'Guest Mode active — all personal data is stored locally on your device without mandatory sign-up.',
    studentNameLabel: 'Student Name',
    dailyTargetMinutesLabel: 'Daily Study Target (minutes)',
    boardExamMonthLabel: 'Target Board Exam',
    saveProfile: 'Save Profile',
    appearanceTitle: 'Appearance',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    languageTitle: 'App Language',
    dataManagementTitle: 'Local Storage, Backup & Android Info',
    exportBackup: 'Export JSON Backup',
    importBackup: 'Import JSON Backup',
    resetAllData: 'Reset My Data to Zero-State',
    savedFeedback: 'Saved locally',
    chapterTitleLabel: 'Chapter Title',
    unitNameLabel: 'Unit / Book Name',
    assessmentNoteLabel: 'Assessment Note (optional)',
    saveChanges: 'Save Changes',
    syllabusMetaEdit: 'Syllabus Metadata',
    academicSessionLabel: 'Academic Session',
    sourceNameLabel: 'Syllabus Source',
    zeroStateProgressTitle: 'Start Tracking Your Real CBSE Progress',
    zeroStateProgressDesc: 'Complete your first chapter, finish a Pomodoro focus session, or submit a Board Prep test to see live analytics here.',
  },
  hi: {
    appName: 'M स्टडी ट्रैकर',
    appSubtitle: 'कक्षा 10 सीबीएसई',
    sessionLabel: 'सत्र 2026–27',
    navHome: 'होम',
    navStudy: 'अध्ययन',
    navTutor: 'AI ट्यूटर',
    navProgress: 'प्रगति',
    navProfile: 'प्रोफ़ाइल',
    subSubjects: 'विषय',
    subPlanner: 'योजना',
    subNotes: 'लाइब्रेरी',
    subBoardPrep: 'बोर्ड तैयारी',
    subPracticalLab: 'प्रैक्टिकल लैब',
    subPhysicsLab: 'फ़िज़िक्स लैब',
    subDiscoveries: 'विज्ञान खोजें',
    subPomodoro: 'पोमोडोरो',
    welcomeBack: 'स्वागत है',
    dashboardTagline: 'कक्षा 10 सीबीएसई बोर्ड तैयारी · शैक्षणिक सत्र 2026–27',
    todayTarget: 'आज का अध्ययन लक्ष्य',
    totalStudyTime: 'कुल अध्ययन समय',
    completedChapters: 'पूर्ण अध्याय',
    ofTotal: 'लक्ष्य:',
    subjectProgress: 'विषयवार प्रगति',
    upcomingRevisions: 'आगामी पुनरावृत्ति कार्य',
    quickAccess: 'त्वरित सुविधाएँ',
    viewAll: 'सभी देखें',
    startFocus: 'फोकस शुरू करें',
    noUpcomingRevisions: 'अभी कोई लंबित पुनरावृत्ति कार्य नहीं है।',
    addRevisionHint: 'अध्ययन योजना में पुनरावृत्ति अनुस्मारक के साथ सत्र जोड़ें।',
    demoModeBanner: 'डेमो मोड सक्रिय — यह अलग नमूना डेटा है। आपकी व्यक्तिगत प्रगति सुरक्षित और अलग है।',
    demoModeOn: 'डेमो मोड',
    demoModeOff: 'मेरी प्रगति',
    exitDemoMode: 'मेरी प्रगति पर लौटें',
    tryDemoMode: 'डेमो डेटा देखें',
    minutesShort: 'मि.',
    hoursShort: 'घं.',
    chaptersDone: 'पूर्ण',
    chaptersPending: 'शेष',
    syllabusSourceTitle: 'आधिकारिक पाठ्यक्रम स्रोत',
    editSyllabus: 'पाठ्यक्रम संपादित करें',
    addChapter: 'अध्याय जोड़ें',
    resetSyllabus: '2026–27 आधिकारिक बहाल करें',
    statusNotStarted: 'शुरू नहीं हुआ',
    statusInProgress: 'जारी है',
    statusCompleted: 'पूर्ण',
    catBoard: 'बोर्ड परीक्षा',
    catFormative: 'केवल रचनात्मक',
    catInternal: 'आंतरिक मूल्यांकन',
    catPractical: 'प्रायोगिक कार्य',
    theoryInternal: '80 सैद्धांतिक · 20 आंतरिक',
    openNotes: 'नोट्स',
    practiceMcq: 'अभ्यास',
    plannerTitle: 'अध्ययन योजना और पुनरावृत्ति',
    dailyView: 'दैनिक',
    weeklyView: 'साप्ताहिक',
    calendarView: 'कैलेंडर',
    addSession: 'सत्र जोड़ें',
    editSession: 'सत्र संपादित करें',
    saveSession: 'सत्र सहेजें',
    cancel: 'रद्द करें',
    delete: 'हटाएँ',
    edit: 'संपादित करें',
    sessionTitleLabel: 'सत्र का शीर्षक',
    subjectLabel: 'विषय',
    dayLabel: 'सप्ताह का दिन',
    dueDateLabel: 'लक्ष्य तिथि / समय-सीमा',
    startTimeLabel: 'प्रारंभ समय',
    endTimeLabel: 'समाप्ति समय',
    studyGoalLabel: 'अध्ययन लक्ष्य',
    revisionReminderLabel: 'आगामी पुनरावृत्ति अनुस्मारक के रूप में चिह्नित करें',
    noSessionsDay: 'अभी कोई अध्ययन सत्र निर्धारित नहीं है।',
    notesTitle: 'नोट्स और डिजिटल लाइब्रेरी',
    newNote: 'नया नोट',
    editNote: 'नोट संपादित करें',
    saveNote: 'नोट सहेजें',
    searchNotesPlaceholder: 'नोट्स, सूत्र, परिभाषा या अध्याय खोजें...',
    noteTitleLabel: 'नोट का शीर्षक',
    chapterLabel: 'अध्याय',
    noteContentLabel: 'आपके नोट्स',
    noNotesFound: 'अभी कोई व्यक्तिगत नोट सहेजा नहीं गया है। अपना पहला अध्याय नोट लिखें।',
    boardPrepTitle: 'बोर्ड परीक्षा तैयारी',
    allSubjects: 'सभी विषय',
    allChapters: 'सभी अध्याय',
    questionsAvailable: 'प्रश्न उपलब्ध',
    submitQuiz: 'उत्तर जाँचें',
    retakeQuiz: 'पुनः अभ्यास करें',
    scoreSummary: 'परीक्षण परिणाम',
    correctLabel: 'सही',
    incorrectLabel: 'गलत',
    explanationLabel: 'व्याख्या',
    noMcqMatch: 'इस फ़िल्टर के लिए अभी कोई अभ्यास प्रश्न नहीं है। सभी अध्याय या अन्य विषय चुनें।',
    pomodoroTitle: 'पोमोडोरो और फोकस ट्रैकर',
    focusMode: 'फोकस',
    breakMode: 'छोटा विराम',
    start: 'शुरू करें',
    pause: 'रोकें',
    reset: 'रीसेट',
    logSessionNow: 'पूर्ण फोकस सत्र दर्ज करें',
    completedToday: 'आज दर्ज समय',
    sessionsCount: 'फोकस सत्र',
    soundOn: 'ध्वनि चालू',
    soundOff: 'ध्वनि बंद',
    tutorTitle: 'AI अध्ययन ट्यूटर',
    tutorPlaceholderBannerTitle: 'ऑफ़लाइन स्थानीय गाइड मोड — कोई बाहरी AI मॉडल जुड़ा नहीं है',
    tutorPlaceholderBannerBody:
      'छात्र सुरक्षा और ऑफ़लाइन विश्वसनीयता के लिए कोई बाहरी AI API या API कुंजी जुड़ी नहीं है। नीचे कक्षा 10 सीबीएसई विषय गाइड और नमूना व्याख्या देखें।',
    tutorInputPlaceholder: 'कक्षा 10 सीबीएसई विषय खोजें या प्रश्न लिखें...',
    send: 'गाइड देखें',
    tutorLanguageLabel: 'ट्यूटर भाषा',
    progressTitle: 'प्रगति और विश्लेषण',
    weeklyStudyChart: 'साप्ताहिक अध्ययन समय',
    monthlyStudyChart: 'मासिक अध्ययन समय (पिछले 4 सप्ताह)',
    subjectStudyChart: 'विषयवार अध्ययन समय',
    subjectMasteryChart: 'विषयवार प्रदर्शन तुलना',
    testScoresHistory: 'परीक्षा और क्विज़ अंक इतिहास',
    addManualScore: 'स्कूल / मॉक अंक जोड़ें',
    scoreLabel: 'प्राप्तांक',
    totalMarksLabel: 'पूर्णांक',
    testTitleLabel: 'परीक्षा / क्विज़ का नाम',
    saveScore: 'अंक सहेजें',
    noTestScores: 'अभी कोई परीक्षा अंक दर्ज नहीं है। बोर्ड तैयारी क्विज़ पूरा करें या स्कूल टेस्ट जोड़ें।',
    profileTitle: 'प्रोफ़ाइल और सेटिंग्स',
    guestModeNote: 'गेस्ट मोड सक्रिय — बिना अनिवार्य पंजीकरण के सारा डेटा आपके डिवाइस पर सुरक्षित रहता है।',
    studentNameLabel: 'छात्र का नाम',
    dailyTargetMinutesLabel: 'दैनिक अध्ययन लक्ष्य (मिनट)',
    boardExamMonthLabel: 'लक्ष्य बोर्ड परीक्षा',
    saveProfile: 'प्रोफ़ाइल सहेजें',
    appearanceTitle: 'थीम (दिखावट)',
    lightTheme: 'लाइट',
    darkTheme: 'डार्क',
    languageTitle: 'ऐप की भाषा',
    dataManagementTitle: 'स्थानीय डेटा, बैकअप और Android जानकारी',
    exportBackup: 'JSON बैकअप डाउनलोड करें',
    importBackup: 'JSON बैकअप इम्पोर्ट करें',
    resetAllData: 'मेरा डेटा रीसेट करें',
    savedFeedback: 'स्थानीय रूप से सहेजा गया',
    chapterTitleLabel: 'अध्याय का शीर्षक',
    unitNameLabel: 'इकाई / पुस्तक का नाम',
    assessmentNoteLabel: 'मूल्यांकन टिप्पणी (वैकल्पिक)',
    saveChanges: 'परिवर्तन सहेजें',
    syllabusMetaEdit: 'पाठ्यक्रम विवरण',
    academicSessionLabel: 'शैक्षणिक सत्र',
    sourceNameLabel: 'पाठ्यक्रम स्रोत',
    zeroStateProgressTitle: 'अपनी वास्तविक सीबीएसई प्रगति शुरू करें',
    zeroStateProgressDesc: 'लाइव विश्लेषण देखने के लिए अपना पहला अध्याय पूरा करें, पोमोडोरो सत्र चलाएँ या बोर्ड अभ्यास टेस्ट दें।',
  },
};
