import { UILanguage } from '../types';

export interface CategoryCardText {
  title: string;
  subtitle: string;
  actionHint: string;
}

export interface UIStrings {
  tagline: string;
  nav: {
    home: string;
    schoolBoards: string;
    competitive: string;
    interactiveLab: string;
    practiceQuiz: string;
    resultsAdmit: string;
    currentAffairs: string;
    studyTools: string;
    savedLibrary: string;
    officialLinks: string;
    search: string;
    langMenuTitle: string;
    langMenuSub: string;
  };
  languageNotice: string;
  hero: {
    kicker: string;
    headline: string;
    subtext: string;
    searchPlaceholder: string;
    searchButton: string;
    quickJumpLabel: string;
    interactiveStemBtn: string;
    viewAllSearch: string;
    noInstantMatch: string;
    filterByBoardBtn: string;
    activeFiltersLabel: string;
    statCurated: string;
    statInteractive: string;
    statQuizMcqs: string;
  };
  drawer: {
    title: string;
    tabMenu: string;
    tabFilters: string;
    tabResults: string;
    studentHubHeading: string;
    exploreHeading: string;
    applyFiltersBtn: string;
    openFiltersSub: string;
    openResultsSub: string;
    savedLibrarySub: string;
    studyToolsSub: string;
    requestNoteSub: string;
  };
  notice: {
    label: string;
    pause: string;
    resume: string;
    empty: string;
  };
  filter: {
    sectionTitle: string;
    sectionSub: string;
    scope: string;
    scopeAll: string;
    scopeNational: string;
    scopeState: string;
    board: string;
    classLevel: string;
    classAll: string;
    medium: string;
    subject: string;
    type: string;
    all: string;
    clearAll: string;
    savedOnly: string;
    showingCount: string;
    mediumHelper: string;
    stepChooseCategory: string;
    stepRefineHeading: string;
    universalFilters: string;
    schoolBoardLabel: string;
    govtLevelLabel: string;
    stateCityLabel: string;
    examNameLabel: string;
    courseLabel: string;
  };
  categories: {
    title: string;
    subtitle: string;
    items: Record<
      | 'school'
      | 'entrance'
      | 'govt'
      | 'college'
      | 'mathematics'
      | 'science'
      | 'gk'
      | 'mock-tests',
      CategoryCardText
    >;
  };
  schoolClasses: {
    title: string;
    subtitle: string;
    allClassesLabel: string;
    fileSingular: string;
    filePlural: string;
    emptyHint: string;
    step1Title: string;
    step1Subtitle: string;
    step2Title: string;
    step2Subtitle: string;
    step3Title: string;
    step3Subtitle: string;
    backToClasses: string;
    backToBoards: string;
    backToMaterialTypes: string;
    allMediumsLabel: string;
    mediumFilterLabel: string;
    boardSingular: string;
    boardPlural: string;
    resultSingular: string;
    resultPlural: string;
    nationalBoardTag: string;
    stateBoardTag: string;
    openPortalBtn: string;
    viewDetailsBtn: string;
    allBoardResultsBtn: string;
    selectMediumTitle: string;
    selectMediumSubtitle: string;
    backToMedium: string;
    backToBooks: string;
    backToChapters: string;
    booksHeading: string;
    chaptersHeading: string;
    chapterSingular: string;
    chapterPlural: string;
    chapterPrefix: string;
    readChapterBtn: string;
    sharedViaNcertLabel: string;
    downloadBrandedPdfBtn: string;
    prevChapterLabel: string;
    nextChapterLabel: string;
    chapterSummaryHeading: string;
    keyPointsHeading: string;
    materialTypes: Record<
      'books' | 'notes' | 'pyq' | 'sample-papers' | 'syllabus' | 'board-results',
      { title: string; subtitle: string }
    >;
    classLabels: Record<string, string>;
  };
  examTracks: {
    entranceTitle: string;
    entranceSubtitle: string;
    allEntranceLabel: string;
    govtTitle: string;
    govtSubtitle: string;
    allGovtLabel: string;
    browseCategoriesHeading: string;
    allCategoriesBtn: string;
  };
  govtHub: {
    title: string;
    subtitle: string;
    centralTitle: string;
    centralSub: string;
    stateTitle: string;
    stateSub: string;
    allDivisionLabel: string;
    jobGroupHeading: string;
    allGroupsLabel: string;
    groupLabels: Record<'Group A' | 'Group B' | 'Group C' | 'Group D', { title: string; role: string; examples: string }>;
    centralExamsHeading: string;
    allExamsLabel: string;
    priorityStatesHeading: string;
    otherStatesHeading: string;
    showMoreStatesBtn: string;
    hideOtherStatesBtn: string;
    allStatesLabel: string;
    stateExamsHeading: string;
    stateDisplayNames: Record<string, string>;
  };
  streamHub: {
    chooseStreamTitle: string;
    chooseStreamSub: string;
    allStreamsLabel: string;
    streamLabel: string;
    streamLabels: Record<'Science' | 'Commerce' | 'Arts', { title: string; subjectsHint: string }>;
    subjectsHeading: string;
    allSubjectsLabel: string;
    examSubjectsHeading: string;
    cuetLanguageLabel: string;
    cuetGeneralTestLabel: string;
    cuetDomainLabel: string;
    streamLockedLabel: string;
  };
  collegeHub: {
    title: string;
    subtitle: string;
    allCoursesLabel: string;
    degreeGroupsLabel: string;
    courseGroupLabels: Record<
      | 'Engineering & Tech'
      | 'Arts & Humanities'
      | 'Commerce, Finance & Management'
      | 'Science & Medical'
      | 'Law & Education',
      string
    >;
    yearSemesterHeading: string;
    allYearsLabel: string;
    yearSemesterLabels: Record<
      'Year 1 / Sem 1–2' | 'Year 2 / Sem 3–4' | 'Year 3 / Sem 5–6' | 'Year 4 / Sem 7–8',
      string
    >;
    subjectsHeading: string;
    allSubjectsLabel: string;
    resourceTypeHeading: string;
    allTypesLabel: string;
    questionPapersLabel: string;
    notesLabel: string;
    emptyLiveHint: string;
    backToAllLabel: string;
  };
  materials: {
    title: string;
    subtitle: string;
    showingPrefix: string;
    resourceSingular: string;
    resourcePlural: string;
    readPreview: string;
    download: string;
    pdfShort: string;
    backToCleanHome: string;
    shareWhatsApp: string;
    noResultsTitle: string;
    noResultsDesc: string;
    resetFilters: string;
    studyMediumPrefix: string;
    topicsLabel: string;
    pdfLinked: string;
    booksTextbooksLabel: string;
    openOfficialBook: string;
    officialBookBadge: string;
    studySmartTitle: string;
    studySmartStep1Label: string;
    studySmartStep1Text: string;
    studySmartStep2Label: string;
    studySmartStep2Text: string;
    studySmartStep3Label: string;
    studySmartStep3Text: string;
  };
  viewer: {
    overview: string;
    keyConcepts: string;
    originalLangNote: string;
    resourceTypeLabel: string;
    lessonTab: string;
    pdfTab: string;
    openPdfTab: string;
    downloadPdf: string;
    downloadSheet: string;
    printSavePdf: string;
    save: string;
    saved: string;
    copyInfo: string;
    copyDirectLink: string;
    copied: string;
    linkCopied: string;
    embeddedDrive: string;
    externalPdf: string;
    figureLabel: string;
  };
  recommendations: {
    breadcrumbHome: string;
    moreForPrefix: string;
    moreForSuffix: string;
    otherSubjectsHeading: string;
    pyqHeading: string;
    booksHeading: string;
    quizFormulaHeading: string;
    availableMediumsLabel: string;
    startQuizBtn: string;
    openBookPortalBtn: string;
    questionsCountLabel: string;
    lookingForPrefix: string;
    lookingForSuffix: string;
    lookingForSub: string;
    nearestMatchesHeading: string;
    neighborBoardsHeading: string;
    officialFallbackHeading: string;
    requestThisPaperBtn: string;
    browseBoardBtn: string;
    exploreSubjectHint: string;
  };
  lab: {
    title: string;
    subtitle: string;
    tabGraph: string;
    tabBiology: string;
    reset: string;
    hoverPrompt: string;
    quadraticMode: string;
    linearMode: string;
    presetsLabel: string;
    natureOfRoots: string;
    discriminantLabel: string;
    vertexLabel: string;
    realRootsLabel: string;
    curveBehaviorLabel: string;
    heartDiagramBtn: string;
    plantDiagramBtn: string;
    pauseFlow: string;
    resumeFlow: string;
    sunlightLabel: string;
    clickMarkerHint: string;
    allStructuresLabel: string;
  };
  quiz: {
    title: string;
    subtitle: string;
    soundOn: string;
    soundOff: string;
    startQuiz: string;
    nextQuestion: string;
    finishQuiz: string;
    retryQuiz: string;
    changeTopic: string;
    exit: string;
    correct: string;
    incorrect: string;
    timeUp: string;
    correctOptionLabel: string;
    explanation: string;
    scoreCardTitle: string;
    difficulty: string;
    allDifficulties: string;
    allSubjects: string;
    topic: string;
    howItWorksTitle: string;
    howItWorksDesc: string;
    howItWorksTip: string;
    questionWord: string;
    perQuestionNote: string;
    reviewTag: string;
    correctTag: string;
    answerLabel: string;
    step1Track: string;
    step2Subject: string;
    trackBoardTitle: string;
    trackBoardSub: string;
    trackCompTitle: string;
    trackCompSub: string;
    allExamTracks: string;
    noQuizMatch: string;
  };
  official: {
    title: string;
    subtitle: string;
    visitPortal: string;
    officialTag: string;
    independenceNote: string;
  };
  results: {
    widgetTitle: string;
    widgetSubtitle: string;
    quickAccessTitle: string;
    quickAccessDesc: string;
    viewAllBtn: string;
    newBadge: string;
    sectionTitle: string;
    sectionSubtitle: string;
    disclaimerBanner: string;
    categoryAll: string;
    categorySchool: string;
    categoryEntrance: string;
    categoryGovt: string;
    boardLabel: string;
    classLabel: string;
    yearLabel: string;
    allBoards: string;
    allClasses: string;
    allYears: string;
    searchPlaceholder: string;
    clearFilters: string;
    showingPrefix: string;
    linkSingular: string;
    linkPlural: string;
    statusDeclared: string;
    statusActive: string;
    statusUpcoming: string;
    typeResult: string;
    typeAdmitCard: string;
    typeNotification: string;
    categoryCollege: string;
    filterAllTypes: string;
    filterResults: string;
    filterAdmitCards: string;
    filterNotifications: string;
    checkOfficialResult: string;
    openAdmitCard: string;
    openNotification: string;
    noResultsTitle: string;
    noResultsDesc: string;
  };
  notifications: {
    bellLabel: string;
    title: string;
    tabAll: string;
    tabResults: string;
    tabAdmitCards: string;
    tabMaterials: string;
    markAllRead: string;
    viewAllPast: string;
    emptyState: string;
    tagResult: string;
    tagAdmitCard: string;
    tagNotification: string;
    tagMaterial: string;
  };
  postDetail: {
    backToHome: string;
    copyLink: string;
    linkCopied: string;
    shareWhatsApp: string;
    instructionsHeading: string;
    officialPortalBtn: string;
    downloadAdmitBtn: string;
    openNotificationBtn: string;
    openMaterialBtn: string;
    viewDetailsBtn: string;
    directLinkLabel: string;
    portalHostLabel: string;
    categoryLabel: string;
    publishedLabel: string;
    statusLabel: string;
    disclaimerNote: string;
  };
  trending: {
    title: string;
    subtitle: string;
    viewAllBtn: string;
    matchedForSearch: string;
    liveCountLabel: string;
  };
  footer: {
    about: string;
    contact: string;
    privacy: string;
    disclaimer: string;
    terms: string;
    admin: string;
    requestNoteBtn: string;
    copyright: string;
    taglineNote: string;
  };
  currentAffairs: {
    title: string;
    subtitle: string;
    takeQuizBtn: string;
    allCategories: string;
    catNational: string;
    catInternational: string;
    catSports: string;
    catAwards: string;
    catSchemes: string;
    saveItem: string;
    savedItem: string;
    emptyState: string;
    examNotePrefix: string;
  };
  studyTools: {
    modalTitle: string;
    modalSubtitle: string;
    tabPomodoro: string;
    tabPercentage: string;
    tabAge: string;
    pomoStudy: string;
    pomoBreak: string;
    pomoStart: string;
    pomoPause: string;
    pomoReset: string;
    pomoChimeOn: string;
    pomoChimeOff: string;
    pomoSessions: string;
    pctMarksMode: string;
    pctCgpaMode: string;
    obtainedMarks: string;
    totalMarks: string;
    yourPercentage: string;
    cgpaInput: string;
    percentageInput: string;
    cbseFormulaNote: string;
    ageDobLabel: string;
    ageCutoffLabel: string;
    ageExactResult: string;
    ageYears: string;
    ageMonths: string;
    ageDays: string;
    ageInvalid: string;
    ageCutoffPreset: string;
    ageTodayPreset: string;
    ageEligibilityNote: string;
  };
  savedLibrary: {
    title: string;
    subtitle: string;
    tabMaterials: string;
    tabCurrentAffairs: string;
    emptyMaterials: string;
    emptyCa: string;
    remove: string;
    openMaterial: string;
    offlineHint: string;
  };
  requestNote: {
    buttonLabel: string;
    modalTitle: string;
    modalSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    boardLabel: string;
    boardPlaceholder: string;
    classPostLabel: string;
    classPostPlaceholder: string;
    subjectTopicLabel: string;
    subjectTopicPlaceholder: string;
    submitBtn: string;
    whatsappBtn: string;
    successTitle: string;
    successDesc: string;
    submitAnother: string;
  };
  modals: {
    close: string;
    aboutTitle: string;
    contactTitle: string;
    privacyTitle: string;
    disclaimerTitle: string;
    termsTitle: string;
    contactName: string;
    contactEmail: string;
    contactMessage: string;
    sendMessage: string;
    adminLoginTitle: string;
    adminLoginSub: string;
    adminPinLabel: string;
    adminPinPlaceholder: string;
    adminCancel: string;
    adminUnlock: string;
    adminWrongPin: string;
  };
}

export const LANGUAGE_OPTIONS: Array<{
  code: UILanguage;
  label: string;
  nativeLabel: string;
  shortLabel: string;
}> = [
  { code: 'en', label: 'English', nativeLabel: 'English', shortLabel: 'EN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी', shortLabel: 'हिंदी' },
];

const EN_STRINGS: UIStrings = {
  tagline: 'Learn • Explore • Practice • Achieve',
  nav: {
    home: 'Home',
    schoolBoards: 'School Boards',
    competitive: 'Competitive Exams',
    interactiveLab: 'Interactive Lab',
    practiceQuiz: 'Practice Quiz',
    resultsAdmit: 'Results & Admit Cards',
    currentAffairs: 'Current Affairs',
    studyTools: 'Study Tools',
    savedLibrary: 'Saved',
    officialLinks: 'Official Links',
    search: 'Search',
    langMenuTitle: 'Interface Language',
    langMenuSub: 'Changes website menus only. Study materials keep their original medium.',
  },
  languageNotice:
    'Interface language switches between English & Hindi. Study Medium is focused on English and Hindi.',
  hero: {
    kicker: 'Structured Indian Learning Platform',
    headline: 'Everything You Need to Learn, All in One Place',
    subtext:
      'Free structured notes, syllabus guides, and interactive visual labs.',
    searchPlaceholder: 'Search notes, syllabus, graphs...',
    searchButton: 'Explore',
    quickJumpLabel: 'Quick focus:',
    interactiveStemBtn: 'Interactive STEM Lab',
    viewAllSearch: 'View all filtered results in Learning Materials →',
    noInstantMatch: 'No instant matches found. Press Explore to adjust filters.',
    filterByBoardBtn: 'Filter by Board / Class',
    activeFiltersLabel: 'active',
    statCurated: 'Structured Notes & Guides',
    statInteractive: 'Interactive STEM Labs',
    statQuizMcqs: 'Interactive Practice Quiz MCQs',
  },
  drawer: {
    title: 'Menu & Curriculum Hub',
    tabMenu: 'Menu',
    tabFilters: 'Filters',
    tabResults: 'Results & Updates',
    studentHubHeading: 'Student Hub & Saved',
    exploreHeading: 'Explore StudyGrid',
    applyFiltersBtn: 'Show Matching Resources',
    openFiltersSub: 'Category-aware School, Govt Job, Entrance & College filters',
    openResultsSub: 'Results, Admit Cards & Official Job Notifications',
    savedLibrarySub: 'Offline notes, formulas & saved GK items',
    studyToolsSub: 'Pomodoro Timer, CGPA & Age Calculator',
    requestNoteSub: 'Ask for missing chapter notes or Previous Year Question Papers',
  },
  notice: {
    label: 'Latest Updates',
    pause: 'Pause ticker',
    resume: 'Resume ticker',
    empty: 'No active announcements right now.',
  },
  filter: {
    sectionTitle: 'Smart Curriculum & Board Selector',
    sectionSub:
      'Filter materials by education scope, board or exam, class level, study medium, and subject.',
    scope: 'Scope',
    scopeAll: 'All (National & State)',
    scopeNational: 'National (CBSE, JEE, UPSC...)',
    scopeState: 'State Boards (UP, Bihar, MH...)',
    board: 'Board / Exam',
    classLevel: 'Class',
    classAll: 'All (Class 1–12 & Exams)',
    medium: 'Study Medium',
    subject: 'Subject',
    type: 'Resource Type',
    all: 'All',
    clearAll: 'Clear Filters',
    savedOnly: 'Bookmarked',
    showingCount: 'resources matched',
    mediumHelper:
      'Study Medium filters the language of the study material itself (English or Hindi) — independent of Interface Language.',
    stepChooseCategory: 'Step 1: Choose Category',
    stepRefineHeading: 'Step 2: Refine Selection',
    universalFilters: 'Quick Filters',
    schoolBoardLabel: 'School Board',
    govtLevelLabel: 'Govt Level',
    stateCityLabel: 'State / City',
    examNameLabel: 'Exam Name',
    courseLabel: 'Course / Degree',
  },
  categories: {
    title: 'Explore Learning Tracks',
    subtitle: 'Jump directly into board curricula, competitive preparation, visual labs, or timed practice.',
    items: {
      school: {
        title: 'School Education',
        subtitle: 'CBSE, ICSE, UP, Bihar & Maharashtra Boards (Classes 1–12)',
        actionHint: 'Filter materials',
      },
      entrance: {
        title: 'Entrance Exams',
        subtitle: 'JEE Main & Adv, NEET UG, and CUET UG mastery tracks',
        actionHint: 'Filter materials',
      },
      govt: {
        title: 'Govt Job Exams',
        subtitle: 'UPSC CSE, SSC MTS/CGL, Banking & Railway prep guides',
        actionHint: 'Filter materials',
      },
      college: {
        title: 'College & University',
        subtitle: 'B.Tech, BA, B.Com, B.Sc, BBA, CA, MBBS, LLB, B.Ed & semester notes',
        actionHint: 'Filter materials',
      },
      mathematics: {
        title: 'Mathematics & Graphs',
        subtitle: 'Algebra, Calculus, Trigonometry, Formulas & Interactive Graph Labs',
        actionHint: 'Open Maths & Graphs',
      },
      science: {
        title: 'Science & Visual Labs',
        subtitle: 'Physics, Chemistry, Biology, Diagrams & 3D Human Organ Labs',
        actionHint: 'Open Science & Labs',
      },
      gk: {
        title: 'General Knowledge',
        subtitle: 'Indian Polity, Geography, Economy & static GK capsules',
        actionHint: 'Filter GK',
      },
      'mock-tests': {
        title: 'Mock Tests & Quizzes',
        subtitle: 'Timed MCQ sets with instant step-by-step explanations',
        actionHint: 'Start Practice',
      },
    },
  },
  schoolClasses: {
    title: 'School Education — Browse by Class',
    subtitle: 'Select an available class to explore board-wise textbooks, notes, papers, and results.',
    allClassesLabel: 'All Classes',
    fileSingular: 'file',
    filePlural: 'files',
    emptyHint: '0 files',
    step1Title: 'Select Your Class',
    step1Subtitle: 'Choose a class with published study materials to continue.',
    step2Title: 'Select Board & Medium',
    step2Subtitle: 'Choose your education board and study medium to view materials.',
    step3Title: 'Select Material Type',
    step3Subtitle: 'Pick a resource category to open matching subjects and downloads.',
    backToClasses: 'Back to Classes',
    backToBoards: 'Back to Boards',
    backToMaterialTypes: 'All Material Types',
    allMediumsLabel: 'All Mediums',
    mediumFilterLabel: 'Study Medium',
    boardSingular: 'board',
    boardPlural: 'boards',
    resultSingular: 'result',
    resultPlural: 'results',
    nationalBoardTag: 'National Board',
    stateBoardTag: 'State Board',
    openPortalBtn: 'Open Official Portal',
    viewDetailsBtn: 'Instructions & Details',
    allBoardResultsBtn: 'View All Board Results',
    selectMediumTitle: 'Select Study Medium',
    selectMediumSubtitle: 'Choose your preferred language medium for this board.',
    backToMedium: 'Change Medium',
    backToBooks: 'Back to Books',
    backToChapters: 'Back to Chapters',
    booksHeading: 'Select Book',
    chaptersHeading: 'Chapters in This Book',
    chapterSingular: 'chapter',
    chapterPlural: 'chapters',
    chapterPrefix: 'Chapter',
    readChapterBtn: 'Read Chapter',
    sharedViaNcertLabel: 'Shared via NCERT',
    downloadBrandedPdfBtn: 'Download PDF',
    prevChapterLabel: 'Previous Chapter',
    nextChapterLabel: 'Next Chapter',
    chapterSummaryHeading: 'Chapter Summary',
    keyPointsHeading: 'Key Points & Topics',
    materialTypes: {
      books: { title: 'Books', subtitle: 'NCERT & Board Textbooks' },
      notes: { title: 'Notes', subtitle: 'Revision & Key Concepts' },
      pyq: { title: 'Previous Year Question Paper', subtitle: 'Last 10 Years Board Question Papers' },
      'sample-papers': { title: 'Sample Papers', subtitle: 'Latest Pattern Practice' },
      syllabus: { title: 'Syllabus', subtitle: 'Updated Curriculum & Marking Scheme' },
      'board-results': { title: 'Board Results', subtitle: 'Direct Links & Updates' },
    },
    classLabels: {
      'Class 1': 'Class 1',
      'Class 2': 'Class 2',
      'Class 3': 'Class 3',
      'Class 4': 'Class 4',
      'Class 5': 'Class 5',
      'Class 6': 'Class 6',
      'Class 7': 'Class 7',
      'Class 8': 'Class 8',
      'Class 9': 'Class 9',
      'Class 10': 'Class 10',
      'Class 11': 'Class 11',
      'Class 12': 'Class 12',
    },
  },
  examTracks: {
    entranceTitle: 'Entrance Exams — Choose Your Exam Track',
    entranceSubtitle: 'Select JEE Main & Adv, NEET UG, or CUET UG to view targeted syllabus, books, notes, MCQs, and Previous Year Question Papers.',
    allEntranceLabel: 'All Entrance Exams',
    govtTitle: 'Govt Job Exams — Choose Your Exam Track',
    govtSubtitle: 'Select SSC MTS/CGL/Clerk, UPSC CSE, RRB Railway, or IBPS/Banking to view targeted study material.',
    allGovtLabel: 'All Govt Exams',
    browseCategoriesHeading: 'Browse Exam Categories',
    allCategoriesBtn: 'All Categories',
  },
  govtHub: {
    title: 'Govt Job Exams — Central & State Directory',
    subtitle: 'Choose Central or State Government exams, narrow by Group A/B/C/D, or select your state.',
    centralTitle: 'Central Government Exams',
    centralSub: 'UPSC, SSC, RRB Railway, IBPS/Banking, Defence, Central Teaching',
    stateTitle: 'State Government Exams',
    stateSub: 'State PSC, State Police, State Clerk/Patwari, State TET',
    allDivisionLabel: 'All Govt Tracks',
    jobGroupHeading: 'Job Group Sub-Level (Group A / B / C / D)',
    allGroupsLabel: 'All Groups',
    groupLabels: {
      'Group A': {
        title: 'Group A',
        role: 'Gazetted Officers',
        examples: 'UPSC CSE, IES, State PSC Gazetted',
      },
      'Group B': {
        title: 'Group B',
        role: 'Non-Gazetted / Officer Grade',
        examples: 'SSC CGL, Bank PO, State PCS, Section Officer',
      },
      'Group C': {
        title: 'Group C',
        role: 'Clerical & Executive',
        examples: 'SSC CHSL, MTS, Clerk, RRB NTPC, Police Constable, Patwari',
      },
      'Group D': {
        title: 'Group D',
        role: 'Support & Multi-Tasking',
        examples: 'RRB Group D, Multi-Tasking & District Support Staff',
      },
    },
    centralExamsHeading: 'Central Government Exam Tracks',
    allExamsLabel: 'All Exams',
    priorityStatesHeading: 'Priority States',
    otherStatesHeading: 'All Other Indian States & UTs',
    showMoreStatesBtn: 'Show All Indian States & UTs',
    hideOtherStatesBtn: 'Hide Other States',
    allStatesLabel: 'All States',
    stateExamsHeading: 'Exam Boards & Posts',
    stateDisplayNames: {
      Delhi: 'Delhi',
      'Uttar Pradesh': 'Uttar Pradesh (UP)',
      'Madhya Pradesh': 'Madhya Pradesh (MP)',
      Haryana: 'Haryana',
      Maharashtra: 'Maharashtra (Mumbai)',
    },
  },
  streamHub: {
    chooseStreamTitle: 'Choose Academic Stream (Science / Commerce / Arts)',
    chooseStreamSub: 'Select a stream to view only its dedicated syllabus subjects and papers.',
    allStreamsLabel: 'All Streams',
    streamLabel: 'Stream',
    streamLabels: {
      Science: {
        title: 'Science',
        subjectsHint: 'Physics · Chemistry · Mathematics · Biology · CS · English',
      },
      Commerce: {
        title: 'Commerce',
        subjectsHint: 'Accountancy · Business Studies · Economics · Mathematics · English',
      },
      Arts: {
        title: 'Arts / Humanities',
        subjectsHint: 'History · Pol. Science · Geography · Economics · Sociology · Psychology',
      },
    },
    subjectsHeading: 'Subjects',
    allSubjectsLabel: 'All Subjects',
    examSubjectsHeading: 'Syllabus Subjects for Selected Exam',
    cuetLanguageLabel: 'Language',
    cuetGeneralTestLabel: 'General Test',
    cuetDomainLabel: 'Domain Subjects (Choose Stream)',
    streamLockedLabel: 'Stream Context',
  },
  collegeHub: {
    title: 'College & University (Post-12th Courses)',
    subtitle:
      'Choose a degree stream and course to access semester-wise notes, subjects, and university question papers.',
    allCoursesLabel: 'All Courses',
    degreeGroupsLabel: 'Degree Stream',
    courseGroupLabels: {
      'Engineering & Tech': 'Engineering & Tech',
      'Arts & Humanities': 'Arts & Humanities',
      'Commerce, Finance & Management': 'Commerce, Finance & Management',
      'Science & Medical': 'Science & Medical',
      'Law & Education': 'Law & Education',
    },
    yearSemesterHeading: 'Year / Semester',
    allYearsLabel: 'All Years',
    yearSemesterLabels: {
      'Year 1 / Sem 1–2': 'Year 1 / Sem 1–2',
      'Year 2 / Sem 3–4': 'Year 2 / Sem 3–4',
      'Year 3 / Sem 5–6': 'Year 3 / Sem 5–6',
      'Year 4 / Sem 7–8': 'Year 4 / Sem 7–8',
    },
    subjectsHeading: 'Course Subjects',
    allSubjectsLabel: 'All Subjects',
    resourceTypeHeading: 'Notes & Question Papers',
    allTypesLabel: 'All Formats',
    questionPapersLabel: 'Previous Year Question Paper',
    notesLabel: 'Notes',
    emptyLiveHint:
      'Only courses with uploaded study material are displayed in Live Mode. Upload notes from the Admin Panel to automatically unlock any course here.',
    backToAllLabel: 'All Categories',
  },
  materials: {
    title: 'Featured Learning Materials',
    subtitle:
      'Original structured notes, formula sheets, revision guides, and practice sets with instant reader preview.',
    showingPrefix: 'Showing',
    resourceSingular: 'resource',
    resourcePlural: 'resources',
    readPreview: 'Read / Open',
    download: 'Download',
    pdfShort: 'PDF',
    backToCleanHome: 'Back',
    shareWhatsApp: 'WhatsApp',
    noResultsTitle: 'No matching learning materials found',
    noResultsDesc:
      'Try clearing one or more filters or broadening your search query. You can also add custom materials or Drive PDFs in the Admin Panel.',
    resetFilters: 'Reset All Filters',
    studyMediumPrefix: 'Medium',
    topicsLabel: 'Topics',
    pdfLinked: 'PDF Linked',
    booksTextbooksLabel: 'Books',
    openOfficialBook: 'Open Official Book',
    officialBookBadge: 'Official NCERT / Board Link',
    studySmartTitle: 'How to Study Smart',
    studySmartStep1Label: '1. Concept First:',
    studySmartStep1Text: 'Read structured chapter summaries & verify formulas before attempting Previous Year Question Papers.',
    studySmartStep2Label: '2. Visualize:',
    studySmartStep2Text: 'Test equations in the Interactive Math Grapher and explore labeled NCERT Science diagrams.',
    studySmartStep3Label: '3. Self-Check:',
    studySmartStep3Text: 'Take a timed practice quiz to pinpoint weak areas immediately.',
  },
  viewer: {
    overview: 'Lesson Overview',
    keyConcepts: 'Key Concepts Covered',
    originalLangNote: 'Original study language preserved',
    resourceTypeLabel: 'Resource Type',
    lessonTab: 'Lesson Notes & Diagrams',
    pdfTab: 'In-Site PDF Preview',
    openPdfTab: 'Open in New Tab',
    downloadPdf: 'Download PDF',
    downloadSheet: 'Download / Save as PDF',
    printSavePdf: 'Print / Save as PDF',
    save: 'Save',
    saved: 'Saved',
    copyInfo: 'Copy Info',
    copyDirectLink: 'Copy Link',
    copied: 'Copied',
    linkCopied: 'Link Copied',
    embeddedDrive: 'Embedded Google Drive PDF Preview',
    externalPdf: 'In-Site PDF Document Preview',
    figureLabel: 'Diagram',
  },
  recommendations: {
    breadcrumbHome: 'Home',
    moreForPrefix: 'More for',
    moreForSuffix: '',
    otherSubjectsHeading: 'Other Subjects for',
    pyqHeading: 'Previous Year Question Paper & Sample Papers',
    booksHeading: 'Textbooks & Official NCERT / Board Books',
    quizFormulaHeading: 'Practice Quizzes & Formula Sheets',
    availableMediumsLabel: 'Board Mediums',
    startQuizBtn: 'Start Practice Quiz',
    openBookPortalBtn: 'Open Official Books',
    questionsCountLabel: 'MCQs ready',
    lookingForPrefix: 'Looking for',
    lookingForSuffix: '?',
    lookingForSub:
      'We have limited exact matches for this query right now. Explore the closest matching study materials below, browse neighboring boards, or request this exact paper.',
    nearestMatchesHeading: 'Nearest Matching Study Materials',
    neighborBoardsHeading: 'Explore Neighboring Boards & Tracks',
    officialFallbackHeading: 'Official NCERT & Board Textbook Portals',
    requestThisPaperBtn: 'Request this Paper / Notes',
    browseBoardBtn: 'View Board Materials',
    exploreSubjectHint: 'Click any subject to browse materials for this board:',
  },
  lab: {
    title: 'Interactive Learning Lab',
    subtitle:
      'Manipulate variables, inspect coordinate geometry curves, and explore labeled NCERT science diagrams in real time.',
    tabGraph: 'Quadratic & Linear Grapher',
    tabBiology: 'Interactive Science Diagrams',
    reset: 'Reset',
    hoverPrompt: 'Hover plane to inspect (x, y)',
    quadraticMode: 'Quadratic (ax²+bx+c)',
    linearMode: 'Linear (mx+c)',
    presetsLabel: 'Guided NCERT / JEE Presets:',
    natureOfRoots: 'Nature of Roots',
    discriminantLabel: 'Discriminant (b² - 4ac)',
    vertexLabel: 'Vertex (h, k)',
    realRootsLabel: 'Real Roots (x-intercepts)',
    curveBehaviorLabel: 'Curve Behavior',
    heartDiagramBtn: 'Human Heart (Class 10 NCERT)',
    plantDiagramBtn: 'Plant Cell & Photosynthesis',
    pauseFlow: 'Pause Blood Flow',
    resumeFlow: 'Resume Blood Flow',
    sunlightLabel: 'Sunlight',
    clickMarkerHint:
      'Click any numbered marker on the diagram or choose a label on the right to inspect its function and exam note.',
    allStructuresLabel: 'All Labeled Structures',
  },
  quiz: {
    title: 'Quick Practice Quiz Engine',
    subtitle:
      'Test your concepts with instant step-by-step explanations, live timer, and detailed accuracy review.',
    soundOn: 'Sound ON',
    soundOff: 'Sound OFF',
    startQuiz: 'Start Practice Set',
    nextQuestion: 'Next Question',
    finishQuiz: 'View Score Card',
    retryQuiz: 'Practice Again',
    changeTopic: 'Change Topic',
    exit: 'Exit',
    correct: 'Correct Answer',
    incorrect: 'Not Quite Right',
    timeUp: 'Time Up',
    correctOptionLabel: 'Correct Option',
    explanation: 'Concept Explanation',
    scoreCardTitle: 'Practice Session Summary',
    difficulty: 'Difficulty',
    allDifficulties: 'All Difficulties',
    allSubjects: 'All Subjects',
    topic: 'Subject / Exam',
    howItWorksTitle: 'How Practice Mode Works',
    howItWorksDesc:
      'Every question reveals its worked concept explanation immediately after you answer, helping you correct misunderstandings while they are fresh.',
    howItWorksTip:
      'Tip: You can add your own custom CBSE, Maharashtra Board, JEE, NEET, or SSC MCQs anytime from the Admin Dashboard.',
    questionWord: 'Question',
    perQuestionNote: 's per question · Instant solution review',
    reviewTag: 'Review',
    correctTag: 'Correct',
    answerLabel: 'Answer',
    step1Track: 'Step 1: Choose Exam Track',
    step2Subject: 'Step 2: Choose Subject',
    trackBoardTitle: 'Board Exams',
    trackBoardSub: 'Class 10th & Class 12th',
    trackCompTitle: 'Competitive & Govt Exams',
    trackCompSub: 'SSC, Railway, Banking, JEE/NEET',
    allExamTracks: 'All Exam Tracks',
    noQuizMatch: 'No MCQs match this filter yet. Try "All Subjects" or add questions in Admin Panel.',
  },
  official: {
    title: 'Official Academic Portals Directory',
    subtitle:
      'Verify official syllabi, textbooks, exam dates, and notifications directly on government and board portals.',
    visitPortal: 'Visit Official Site',
    officialTag: 'Official Government / Board Site',
    independenceNote:
      'StudyGrid is an independent learning platform and is not affiliated with NCERT, CBSE, NTA, UPSC, or any government body.',
  },
  results: {
    widgetTitle: 'Latest Results & Official Links',
    widgetSubtitle: 'Quick access to recently declared board, entrance, and government exam portals.',
    quickAccessTitle: 'Results & Admit Cards',
    quickAccessDesc: 'Filter official CBSE, State Board, JEE, NEET, CUET, SSC & UPSC portals by year.',
    viewAllBtn: 'All Results & Admit Cards',
    newBadge: 'NEW',
    sectionTitle: 'Exam Results & Admit Cards Directory',
    sectionSubtitle:
      'Find verified official links for School Board results, Entrance Exam scorecards, and Government Recruitment portals by board, class, and year.',
    disclaimerBanner:
      'StudyGrid provides direct links to official examination portals for student convenience. Results open directly on the respective official government/board websites.',
    categoryAll: 'All Categories',
    categorySchool: 'School Board Results',
    categoryEntrance: 'Entrance Exams (JEE/NEET/CUET)',
    categoryGovt: 'Govt Job Results (SSC/UPSC/Railway)',
    boardLabel: 'Board / Authority',
    classLabel: 'Class / Level',
    yearLabel: 'Year',
    allBoards: 'All Boards & Authorities',
    allClasses: 'All Classes & Levels',
    allYears: 'All Years',
    searchPlaceholder: 'Search result or board (e.g. CBSE Class 10, Maharashtra, JEE, SSC)...',
    clearFilters: 'Reset Filters',
    showingPrefix: 'Showing',
    linkSingular: 'official portal link',
    linkPlural: 'official portal links',
    statusDeclared: 'Declared',
    statusActive: 'Link Active',
    statusUpcoming: 'Expected',
    typeResult: 'Result',
    typeAdmitCard: 'Admit Card',
    typeNotification: 'Notification',
    categoryCollege: 'College & University',
    filterAllTypes: 'All',
    filterResults: 'Results',
    filterAdmitCards: 'Admit Cards',
    filterNotifications: 'Notifications',
    checkOfficialResult: 'Check Official Result',
    openAdmitCard: 'Download Admit Card',
    openNotification: 'View Notification',
    noResultsTitle: 'No matching updates found',
    noResultsDesc:
      'Try clearing one or more filters. You can also add official results, admit cards, and notifications from the Admin Panel.',
  },
  notifications: {
    bellLabel: 'Notifications & Live Updates',
    title: "What's New & Updates | ताज़ा अपडेट",
    tabAll: 'All Updates',
    tabResults: 'Results',
    tabAdmitCards: 'Admit Cards',
    tabMaterials: 'New Materials',
    markAllRead: 'Mark all as read',
    viewAllPast: 'View All Past Updates',
    emptyState: 'No updates in this tab yet.',
    tagResult: 'RESULT',
    tagAdmitCard: 'ADMIT CARD',
    tagNotification: 'NOTIFICATION',
    tagMaterial: 'NEW MATERIAL',
  },
  postDetail: {
    backToHome: 'Back',
    copyLink: 'Copy Link',
    linkCopied: 'Link Copied',
    shareWhatsApp: 'Share on WhatsApp',
    instructionsHeading: 'Detailed Instructions & How to Check',
    officialPortalBtn: 'Open Official Portal / Download Link',
    downloadAdmitBtn: 'Download Admit Card (Official Portal)',
    openNotificationBtn: 'Open Official Notification / Apply Link',
    openMaterialBtn: 'Open Study Material / PDF Reader',
    viewDetailsBtn: 'View Details',
    directLinkLabel: 'Direct Shareable URL',
    portalHostLabel: 'Official Portal',
    categoryLabel: 'Category',
    publishedLabel: 'Date / Year',
    statusLabel: 'Status',
    disclaimerNote:
      'StudyGrid is an independent educational information platform. Always verify final dates, roll-number details, and official documents directly on the linked board or government portal.',
  },
  trending: {
    title: 'Trending Topics / New Updates',
    subtitle: 'Latest study notes, PDFs, exam notices & featured updates',
    viewAllBtn: 'View More',
    matchedForSearch: 'Prioritized for your search',
    liveCountLabel: 'Latest Updates',
  },
  footer: {
    about: 'About Us',
    contact: 'Contact',
    privacy: 'Privacy Policy',
    disclaimer: 'Disclaimer',
    terms: 'Terms of Use',
    admin: 'Admin',
    requestNoteBtn: 'Request Missing Notes / Paper',
    copyright: '© 2026 StudyGrid. Independent Indian educational learning workspace.',
    taglineNote: 'Learn • Explore • Practice • Achieve',
  },
  currentAffairs: {
    title: 'Daily Current Affairs & GK Capsule',
    subtitle: 'Date-wise crisp one-liner updates across National, International, Sports, Awards, and Government Schemes for SSC, UPSC, Railway & Banking.',
    takeQuizBtn: 'Take 5-Question CA Quiz',
    allCategories: 'All Topics',
    catNational: 'National',
    catInternational: 'International',
    catSports: 'Sports',
    catAwards: 'Awards',
    catSchemes: 'Govt Schemes',
    saveItem: 'Save',
    savedItem: 'Saved',
    emptyState: 'No Current Affairs points in this category yet.',
    examNotePrefix: 'Exam Key',
  },
  studyTools: {
    modalTitle: 'Student Study Tools',
    modalSubtitle: 'Focus timer, CBSE percentage/CGPA converter, and exact government exam age calculator.',
    tabPomodoro: 'Pomodoro Timer',
    tabPercentage: 'Percentage & CGPA',
    tabAge: 'Govt Exam Age Calculator',
    pomoStudy: 'Study (25 min)',
    pomoBreak: 'Short Break (5 min)',
    pomoStart: 'Start',
    pomoPause: 'Pause',
    pomoReset: 'Reset',
    pomoChimeOn: 'Chime ON',
    pomoChimeOff: 'Chime OFF',
    pomoSessions: 'Completed study sessions',
    pctMarksMode: 'Marks → Percentage',
    pctCgpaMode: 'CBSE CGPA ↔ Percentage',
    obtainedMarks: 'Obtained Marks',
    totalMarks: 'Total Marks',
    yourPercentage: 'Calculated Percentage',
    cgpaInput: 'Enter CBSE CGPA (0 – 10)',
    percentageInput: 'Enter Percentage (0 – 100%)',
    cbseFormulaNote: 'Standard CBSE conversion formula: Percentage = CGPA × 9.5',
    ageDobLabel: 'Date of Birth',
    ageCutoffLabel: 'Exam Cut-off Date',
    ageExactResult: 'Exact Age on Cut-off Date',
    ageYears: 'Years',
    ageMonths: 'Months',
    ageDays: 'Days',
    ageInvalid: 'Cut-off date must be on or after Date of Birth.',
    ageCutoffPreset: '1 Aug 2026 (SSC/UPSC)',
    ageTodayPreset: 'Today',
    ageEligibilityNote: 'Reference limits: SSC MTS (18–25/27 yrs) · SSC CGL (18–30/32 yrs) · UPSC CSE (21–32 yrs, General). Always check official category relaxations.',
  },
  savedLibrary: {
    title: 'My Saved Library',
    subtitle: 'Your bookmarked study materials, formula sheets, and GK points stored offline in your browser.',
    tabMaterials: 'Study Materials & Formulas',
    tabCurrentAffairs: 'Current Affairs & GK',
    emptyMaterials: 'No study materials bookmarked yet. Click the bookmark icon on any note or formula sheet to save it here.',
    emptyCa: 'No Current Affairs capsules saved yet. Bookmark daily GK items for quick last-minute revision.',
    remove: 'Remove',
    openMaterial: 'Read / Open',
    offlineHint: 'Saved locally in your browser (localStorage) — works even offline on this device.',
  },
  requestNote: {
    buttonLabel: 'Request Missing Notes / Paper',
    modalTitle: 'Request Missing Notes or Paper',
    modalSubtitle: 'Tell us which chapter note, Previous Year Question Paper, or exam paper you need. Your request is logged for StudyGrid editors.',
    nameLabel: 'Nickname (Optional)',
    namePlaceholder: 'e.g. Alex, or leave blank',
    boardLabel: 'Board / Exam',
    boardPlaceholder: 'e.g. CBSE, Maharashtra Board, UP Board, SSC MTS...',
    classPostLabel: 'Class / Post',
    classPostPlaceholder: 'e.g. Class 10, Class 12, CGL Tier-1, RRB NTPC...',
    subjectTopicLabel: 'Subject / Topic Needed',
    subjectTopicPlaceholder: 'e.g. Class 12 Organic Chemistry Name Reactions PDF...',
    submitBtn: 'Submit Request',
    whatsappBtn: 'Send via WhatsApp',
    successTitle: 'Request Saved Successfully',
    successDesc: 'Your note request has been saved to the StudyGrid request queue. You can also share it directly via WhatsApp for faster follow-up.',
    submitAnother: 'Submit Another Request',
  },
  modals: {
    close: 'Close',
    aboutTitle: 'About StudyGrid',
    contactTitle: 'Contact StudyGrid',
    privacyTitle: 'Privacy Policy for StudyGrid',
    disclaimerTitle: 'Disclaimer for StudyGrid',
    termsTitle: 'Terms of Use',
    contactName: 'Your Name',
    contactEmail: 'Email Address',
    contactMessage: 'Message',
    sendMessage: 'Send Message',
    adminLoginTitle: 'StudyGrid Admin Access',
    adminLoginSub: 'Firebase Google Admin Console',
    adminPinLabel: 'Admin Google Sign-In',
    adminPinPlaceholder: 'Sign in with authorized Google account',
    adminCancel: 'Cancel',
    adminUnlock: 'Sign in with Google',
    adminWrongPin: 'Access Denied: Unauthorized Email',
  },
};

const HI_STRINGS: UIStrings = {
  tagline: 'सीखें • खोजें • अभ्यास करें • सफलता पाएं',
  nav: {
    home: 'होम',
    schoolBoards: 'स्कूल बोर्ड',
    competitive: 'प्रतियोगी परीक्षाएं',
    interactiveLab: 'इंटरैक्टिव लैब',
    practiceQuiz: 'अभ्यास क्विज़',
    resultsAdmit: 'परिणाम और एडमिट कार्ड',
    currentAffairs: 'करंट अफेयर्स',
    studyTools: 'स्टडी टूल्स',
    savedLibrary: 'सहेजे गए',
    officialLinks: 'आधिकारिक लिंक',
    search: 'खोजें',
    langMenuTitle: 'इंटरफ़ेस भाषा',
    langMenuSub: 'केवल वेबसाइट मेनू बदलता है। नोट्स का मूल माध्यम यथावत रहता है।',
  },
  languageNotice:
    'इंटरफ़ेस भाषा अंग्रेज़ी और हिंदी के बीच बदलती है। अध्ययन माध्यम अंग्रेज़ी और हिंदी पर केंद्रित है।',
  hero: {
    kicker: 'व्यवस्थित भारतीय शिक्षण मंच',
    headline: 'सीखने के लिए जो कुछ भी चाहिए, सब एक ही स्थान पर',
    subtext:
      'निःशुल्क व्यवस्थित नोट्स, सिलेबस गाइड और इंटरैक्टिव विज़ुअल लैब।',
    searchPlaceholder: 'नोट्स, सिलेबस, ग्राफ़ खोजें...',
    searchButton: 'खोजें',
    quickJumpLabel: 'त्वरित विषय:',
    interactiveStemBtn: 'इंटरैक्टिव STEM लैब',
    viewAllSearch: 'अध्ययन सामग्री में सभी परिणाम देखें →',
    noInstantMatch: 'कोई तुरंत परिणाम नहीं मिला। फ़िल्टर बदलने के लिए "खोजें" दबाएं।',
    filterByBoardBtn: 'बोर्ड / कक्षा से फ़िल्टर करें',
    activeFiltersLabel: 'सक्रिय',
    statCurated: 'अध्याय नोट्स एवं गाइड',
    statInteractive: 'इंटरैक्टिव विज्ञान लैब',
    statQuizMcqs: 'इंटरैक्टिव अभ्यास क्विज़ MCQ',
  },
  drawer: {
    title: 'मेनू एवं पाठ्यक्रम हब',
    tabMenu: 'मेनू',
    tabFilters: 'फ़िल्टर',
    tabResults: 'परिणाम व अपडेट',
    studentHubHeading: 'छात्र हब एवं सहेजी सामग्री',
    exploreHeading: 'StudyGrid एक्सप्लोर करें',
    applyFiltersBtn: 'मिलती-जुलती सामग्री देखें',
    openFiltersSub: 'स्कूल, सरकारी नौकरी, प्रवेश व कॉलेज के स्मार्ट फ़िल्टर',
    openResultsSub: 'परिणाम, एडमिट कार्ड व आधिकारिक भर्ती सूचनाएं',
    savedLibrarySub: 'ऑफ़लाइन नोट्स, सूत्र एवं सहेजे गए GK बिंदु',
    studyToolsSub: 'पोमोडोरो टाइमर, CGPA एवं आयु कैलकुलेटर',
    requestNoteSub: 'किसी अध्याय के नोट्स या पिछले वर्ष के प्रश्न पत्र का अनुरोध करें',
  },
  notice: {
    label: 'ताज़ा अपडेट',
    pause: 'रोकें',
    resume: 'चलाएं',
    empty: 'अभी कोई सक्रिय सूचना नहीं है।',
  },
  filter: {
    sectionTitle: 'स्मार्ट पाठ्यक्रम एवं बोर्ड चयनकर्ता',
    sectionSub: 'शिक्षा स्तर, बोर्ड या परीक्षा, कक्षा, अध्ययन माध्यम और विषय के अनुसार सामग्री चुनें।',
    scope: 'स्तर',
    scopeAll: 'सभी (राष्ट्रीय व राज्य)',
    scopeNational: 'राष्ट्रीय (CBSE, JEE, UPSC...)',
    scopeState: 'राज्य बोर्ड (UP, Bihar, MH...)',
    board: 'बोर्ड / परीक्षा',
    classLevel: 'कक्षा',
    classAll: 'सभी (कक्षा 1–12 व परीक्षाएं)',
    medium: 'अध्ययन माध्यम',
    subject: 'विषय',
    type: 'सामग्री प्रकार',
    all: 'सभी',
    clearAll: 'फ़िल्टर हटाएं',
    savedOnly: 'सहेजे गए',
    showingCount: 'अध्ययन संसाधन मिले',
    mediumHelper:
      'अध्ययन माध्यम नोट्स की भाषा (English या Hindi) चुनता है — यह इंटरफ़ेस भाषा से अलग है।',
    stepChooseCategory: 'चरण 1: श्रेणी चुनें',
    stepRefineHeading: 'चरण 2: विवरण चुनें',
    universalFilters: 'त्वरित फ़िल्टर',
    schoolBoardLabel: 'स्कूल बोर्ड',
    govtLevelLabel: 'सरकारी स्तर',
    stateCityLabel: 'राज्य / शहर',
    examNameLabel: 'परीक्षा का नाम',
    courseLabel: 'कोर्स / डिग्री',
  },
  categories: {
    title: 'अध्ययन श्रेणियां देखें',
    subtitle: 'स्कूल बोर्ड, प्रवेश परीक्षा, सरकारी नौकरी, इंटरैक्टिव लैब या मॉक टेस्ट सीधे खोलें।',
    items: {
      school: {
        title: 'स्कूल शिक्षा',
        subtitle: 'CBSE, ICSE, UP, Bihar व Maharashtra बोर्ड (कक्षा 1–12)',
        actionHint: 'सामग्री देखें',
      },
      entrance: {
        title: 'प्रवेश परीक्षाएं',
        subtitle: 'JEE Main & Adv, NEET UG और CUET UG की तैयारी',
        actionHint: 'सामग्री देखें',
      },
      govt: {
        title: 'सरकारी नौकरी परीक्षाएं',
        subtitle: 'UPSC CSE, SSC MTS/CGL, बैंकिंग और रेलवे गाइड',
        actionHint: 'सामग्री देखें',
      },
      college: {
        title: 'कॉलेज एवं यूनिवर्सिटी',
        subtitle: 'B.Tech, BA, B.Com, B.Sc, BBA, CA, MBBS, LLB, B.Ed व सेमेस्टर नोट्स',
        actionHint: 'सामग्री देखें',
      },
      mathematics: {
        title: 'गणित एवं ग्राफ़',
        subtitle: 'बीजगणित, कलन, त्रिकोणमिति, सूत्र एवं इंटरैक्टिव ग्राफ़ लैब्स',
        actionHint: 'गणित एवं ग्राफ़ खोलें',
      },
      science: {
        title: 'विज्ञान एवं विज़ुअल लैब्स',
        subtitle: 'भौतिकी, रसायन, जीव विज्ञान, चित्र एवं 3D मानव अंग लैब्स',
        actionHint: 'विज्ञान लैब खोलें',
      },
      gk: {
        title: 'सामान्य ज्ञान (GK)',
        subtitle: 'भारतीय राजव्यवस्था, भूगोल, अर्थव्यवस्था और स्टैटिक GK',
        actionHint: 'GK फ़िल्टर करें',
      },
      'mock-tests': {
        title: 'मॉक टेस्ट एवं क्विज़',
        subtitle: 'टाइमर और तुरंत व्याख्या के साथ MCQ अभ्यास सेट',
        actionHint: 'अभ्यास शुरू करें',
      },
    },
  },
  schoolClasses: {
    title: 'स्कूल शिक्षा — कक्षा के अनुसार चुनें',
    subtitle: 'बोर्ड के अनुसार पुस्तकें, नोट्स, प्रश्नपत्र और परिणाम देखने के लिए अपनी कक्षा चुनें।',
    allClassesLabel: 'सभी कक्षाएं',
    fileSingular: 'फ़ाइल',
    filePlural: 'फ़ाइलें',
    emptyHint: '0 फ़ाइलें',
    step1Title: 'अपनी कक्षा चुनें',
    step1Subtitle: 'आगे बढ़ने के लिए उपलब्ध अध्ययन सामग्री वाली कक्षा चुनें।',
    step2Title: 'बोर्ड और माध्यम चुनें',
    step2Subtitle: 'अपना शिक्षा बोर्ड और अध्ययन माध्यम चुनें।',
    step3Title: 'सामग्री का प्रकार चुनें',
    step3Subtitle: 'विषय सूची और PDF डाउनलोड खोलने के लिए सामग्री चुनें।',
    backToClasses: 'कक्षाओं पर वापस',
    backToBoards: 'बोर्ड पर वापस',
    backToMaterialTypes: 'सभी सामग्री प्रकार',
    allMediumsLabel: 'सभी माध्यम',
    mediumFilterLabel: 'अध्ययन माध्यम',
    boardSingular: 'बोर्ड',
    boardPlural: 'बोर्ड',
    resultSingular: 'परिणाम',
    resultPlural: 'परिणाम',
    nationalBoardTag: 'राष्ट्रीय बोर्ड',
    stateBoardTag: 'राज्य बोर्ड',
    openPortalBtn: 'आधिकारिक पोर्टल खोलें',
    viewDetailsBtn: 'विवरण और निर्देश',
    allBoardResultsBtn: 'सभी बोर्ड परिणाम देखें',
    selectMediumTitle: 'अध्ययन माध्यम चुनें',
    selectMediumSubtitle: 'इस बोर्ड के लिए अपना पसंदीदा भाषा माध्यम चुनें।',
    backToMedium: 'माध्यम बदलें',
    backToBooks: 'पुस्तकों पर वापस',
    backToChapters: 'अध्यायों पर वापस',
    booksHeading: 'पुस्तक चुनें',
    chaptersHeading: 'इस पुस्तक के अध्याय',
    chapterSingular: 'अध्याय',
    chapterPlural: 'अध्याय',
    chapterPrefix: 'अध्याय',
    readChapterBtn: 'अध्याय पढ़ें',
    sharedViaNcertLabel: 'NCERT साझा पाठ्यक्रम',
    downloadBrandedPdfBtn: 'PDF डाउनलोड करें',
    prevChapterLabel: 'पिछला अध्याय',
    nextChapterLabel: 'अगला अध्याय',
    chapterSummaryHeading: 'अध्याय सारांश',
    keyPointsHeading: 'मुख्य बिंदु और विषय',
    materialTypes: {
      books: { title: 'पुस्तकें (Books)', subtitle: 'NCERT और बोर्ड पाठ्यपुस्तकें' },
      notes: { title: 'नोट्स (Notes)', subtitle: 'रिवीजन और मुख्य अवधारणाएँ' },
      pyq: { title: 'पिछले वर्ष के प्रश्न पत्र', subtitle: 'पिछले 10 वर्षों के बोर्ड प्रश्न पत्र' },
      'sample-papers': { title: 'सैंपल पेपर्स', subtitle: 'नवीनतम पैटर्न अभ्यास' },
      syllabus: { title: 'पाठ्यक्रम (Syllabus)', subtitle: 'अपडेटेड पाठ्यक्रम व मार्किंग स्कीम' },
      'board-results': { title: 'बोर्ड परिणाम', subtitle: 'सीधे लिंक और अपडेट' },
    },
    classLabels: {
      'Class 1': 'कक्षा 1',
      'Class 2': 'कक्षा 2',
      'Class 3': 'कक्षा 3',
      'Class 4': 'कक्षा 4',
      'Class 5': 'कक्षा 5',
      'Class 6': 'कक्षा 6',
      'Class 7': 'कक्षा 7',
      'Class 8': 'कक्षा 8',
      'Class 9': 'कक्षा 9',
      'Class 10': 'कक्षा 10',
      'Class 11': 'कक्षा 11',
      'Class 12': 'कक्षा 12',
    },
  },
  examTracks: {
    entranceTitle: 'प्रवेश परीक्षाएं — परीक्षा ट्रैक चुनें',
    entranceSubtitle: 'लक्षित पाठ्यक्रम, पुस्तकें, नोट्स, MCQs और पिछले वर्ष के प्रश्न पत्र देखने के लिए JEE Main & Adv, NEET UG या CUET UG चुनें।',
    allEntranceLabel: 'सभी प्रवेश परीक्षाएं',
    govtTitle: 'सरकारी नौकरी परीक्षाएं — परीक्षा ट्रैक चुनें',
    govtSubtitle: 'लक्षित अध्ययन सामग्री देखने के लिए SSC MTS/CGL/Clerk, UPSC CSE, रेलवे या बैंकिंग चुनें।',
    allGovtLabel: 'सभी सरकारी परीक्षाएं',
    browseCategoriesHeading: 'परीक्षा श्रेणियां ब्राउज़ करें',
    allCategoriesBtn: 'सभी श्रेणियां',
  },
  govtHub: {
    title: 'सरकारी नौकरी परीक्षाएं — केंद्र एवं राज्य निर्देशिका',
    subtitle: 'केंद्र या राज्य सरकार की परीक्षाएं चुनें, ग्रुप A/B/C/D या अपना राज्य फ़िल्टर करें।',
    centralTitle: 'केंद्र सरकार की परीक्षाएं',
    centralSub: 'UPSC, SSC, रेलवे (RRB), IBPS/बैंकिंग, रक्षा, केंद्रीय शिक्षक',
    stateTitle: 'राज्य सरकार की परीक्षाएं',
    stateSub: 'राज्य PSC, राज्य पुलिस, क्लर्क/पटवारी, राज्य TET',
    allDivisionLabel: 'सभी सरकारी ट्रैक',
    jobGroupHeading: 'जॉब ग्रुप स्तर (ग्रुप A / B / C / D)',
    allGroupsLabel: 'सभी ग्रुप',
    groupLabels: {
      'Group A': {
        title: 'ग्रुप A',
        role: 'राजपत्रित अधिकारी (Gazetted)',
        examples: 'UPSC CSE, IES, राज्य PSC राजपत्रित',
      },
      'Group B': {
        title: 'ग्रुप B',
        role: 'अराजपत्रित / अधिकारी ग्रेड',
        examples: 'SSC CGL, बैंक PO, राज्य PCS, सेक्शन ऑफिसर',
      },
      'Group C': {
        title: 'ग्रुप C',
        role: 'लिपिकीय एवं कार्यकारी',
        examples: 'SSC CHSL, MTS, क्लर्क, RRB NTPC, पुलिस कांस्टेबल, पटवारी',
      },
      'Group D': {
        title: 'ग्रुप D',
        role: 'सहायक एवं मल्टी-टास्किंग',
        examples: 'RRB ग्रुप D, मल्टी-टास्किंग व जिला सहायक कर्मचारी',
      },
    },
    centralExamsHeading: 'केंद्र सरकार परीक्षा ट्रैक',
    allExamsLabel: 'सभी परीक्षाएं',
    priorityStatesHeading: 'प्रमुख राज्य',
    otherStatesHeading: 'अन्य सभी भारतीय राज्य एवं केंद्र शासित प्रदेश',
    showMoreStatesBtn: 'अन्य सभी राज्य एवं UT देखें',
    hideOtherStatesBtn: 'अन्य राज्य छिपाएं',
    allStatesLabel: 'सभी राज्य',
    stateExamsHeading: 'परीक्षा बोर्ड एवं पद',
    stateDisplayNames: {
      Delhi: 'दिल्ली (Delhi)',
      'Uttar Pradesh': 'उत्तर प्रदेश (UP)',
      'Madhya Pradesh': 'मध्य प्रदेश (MP)',
      Haryana: 'हरियाणा (Haryana)',
      Maharashtra: 'महाराष्ट्र (मुंबई)',
    },
  },
  streamHub: {
    chooseStreamTitle: 'स्ट्रीम चुनें (विज्ञान / वाणिज्य / कला)',
    chooseStreamSub: 'केवल अपनी स्ट्रीम के विषय, नोट्स और प्रश्नपत्र देखने के लिए स्ट्रीम चुनें।',
    allStreamsLabel: 'सभी स्ट्रीम',
    streamLabel: 'स्ट्रीम',
    streamLabels: {
      Science: {
        title: 'विज्ञान (Science)',
        subjectsHint: 'भौतिकी · रसायन · गणित · जीव विज्ञान · कंप्यूटर · अंग्रेज़ी',
      },
      Commerce: {
        title: 'वाणिज्य (Commerce)',
        subjectsHint: 'लेखाशास्त्र · व्यवसाय अध्ययन · अर्थशास्त्र · गणित · अंग्रेज़ी',
      },
      Arts: {
        title: 'कला वर्ग (Arts / Humanities)',
        subjectsHint: 'इतिहास · राजनीति विज्ञान · भूगोल · अर्थशास्त्र · समाजशास्त्र · मनोविज्ञान',
      },
    },
    subjectsHeading: 'विषय चुनें',
    allSubjectsLabel: 'सभी विषय',
    examSubjectsHeading: 'चयनित परीक्षा के पाठ्यक्रम विषय',
    cuetLanguageLabel: 'भाषा (Language)',
    cuetGeneralTestLabel: 'जनरल टेस्ट (General Test)',
    cuetDomainLabel: 'डोमेन विषय (स्ट्रीम चुनें)',
    streamLockedLabel: 'स्ट्रीम संदर्भ',
  },
  collegeHub: {
    title: 'कॉलेज और उच्च शिक्षा (12वीं के बाद के कोर्स)',
    subtitle:
      'सेमेस्टर के अनुसार नोट्स, विषय और यूनिवर्सिटी प्रश्नपत्र देखने के लिए डिग्री स्ट्रीम और कोर्स चुनें।',
    allCoursesLabel: 'सभी कोर्स',
    degreeGroupsLabel: 'डिग्री स्ट्रीम',
    courseGroupLabels: {
      'Engineering & Tech': 'इंजीनियरिंग और टेक',
      'Arts & Humanities': 'कला और मानविकी (Arts)',
      'Commerce, Finance & Management': 'कॉमर्स, फाइनेंस और मैनेजमेंट',
      'Science & Medical': 'विज्ञान और मेडिकल',
      'Law & Education': 'कानून और शिक्षा (Law & Ed)',
    },
    yearSemesterHeading: 'वर्ष / सेमेस्टर चुनें',
    allYearsLabel: 'सभी वर्ष',
    yearSemesterLabels: {
      'Year 1 / Sem 1–2': 'वर्ष 1 / सेम 1–2',
      'Year 2 / Sem 3–4': 'वर्ष 2 / सेम 3–4',
      'Year 3 / Sem 5–6': 'वर्ष 3 / सेम 5–6',
      'Year 4 / Sem 7–8': 'वर्ष 4 / सेम 7–8',
    },
    subjectsHeading: 'कोर्स के विषय',
    allSubjectsLabel: 'सभी विषय',
    resourceTypeHeading: 'नोट्स और प्रश्नपत्र',
    allTypesLabel: 'सभी प्रकार',
    questionPapersLabel: 'पिछले वर्ष के प्रश्न पत्र',
    notesLabel: 'नोट्स',
    emptyLiveHint:
      'लाइव मोड में केवल वही कोर्स दिखते हैं जिनमें अध्ययन सामग्री उपलब्ध है। एडमिन पैनल से नोट्स जोड़ते ही वह कोर्स यहाँ दिखने लगेगा।',
    backToAllLabel: 'सभी श्रेणियाँ',
  },
  materials: {
    title: 'प्रमुख अध्ययन सामग्री',
    subtitle: 'अध्याय नोट्स, फ़ॉर्मूला शीट, रिवीज़न गाइड और अभ्यास सेट — तुरंत रीडर व्यू के साथ।',
    showingPrefix: 'प्रदर्शित',
    resourceSingular: 'संसाधन',
    resourcePlural: 'संसाधन',
    readPreview: 'पढ़ें / खोलें',
    download: 'डाउनलोड',
    pdfShort: 'PDF',
    backToCleanHome: 'वापस',
    shareWhatsApp: 'व्हाट्सएप',
    noResultsTitle: 'कोई मिलती-जुलती अध्ययन सामग्री नहीं मिली',
    noResultsDesc:
      'कृपया कुछ फ़िल्टर हटाकर या खोज शब्द बदलकर फिर प्रयास करें। आप Admin Panel से नई PDF या सामग्री जोड़ सकते हैं।',
    resetFilters: 'सभी फ़िल्टर रीसेट करें',
    studyMediumPrefix: 'माध्यम',
    topicsLabel: 'प्रमुख विषय',
    pdfLinked: 'PDF संलग्न',
    booksTextbooksLabel: 'पुस्तकें (Books)',
    openOfficialBook: 'आधिकारिक पुस्तक खोलें',
    officialBookBadge: 'आधिकारिक NCERT / बोर्ड लिंक',
    studySmartTitle: 'स्मार्ट अध्ययन कैसे करें',
    studySmartStep1Label: '1. पहले अवधारणा:',
    studySmartStep1Text: 'पिछले वर्ष के प्रश्न पत्र हल करने से पहले अध्याय सारांश और मुख्य सूत्र ध्यान से पढ़ें।',
    studySmartStep2Label: '2. दृश्य समझ:',
    studySmartStep2Text: 'इंटरैक्टिव ग्राफ़र में समीकरण जांचें और NCERT विज्ञान चित्रों पर क्लिक कर समझें।',
    studySmartStep3Label: '3. स्व-मूल्यांकन:',
    studySmartStep3Text: 'समयबद्ध अभ्यास क्विज़ देकर अपनी कमज़ोर कड़ियां तुरंत पहचानें।',
  },
  viewer: {
    overview: 'पाठ सारांश',
    keyConcepts: 'शामिल प्रमुख अवधारणाएं',
    originalLangNote: 'मूल अध्ययन भाषा सुरक्षित',
    resourceTypeLabel: 'सामग्री प्रकार',
    lessonTab: 'पाठ नोट्स एवं चित्र',
    pdfTab: 'इन-साइट PDF प्रीव्यू',
    openPdfTab: 'नए टैब में खोलें',
    downloadPdf: 'PDF डाउनलोड करें',
    downloadSheet: 'PDF डाउनलोड / सेव करें',
    printSavePdf: 'प्रिंट / PDF सेव करें',
    save: 'सहेजें',
    saved: 'सहेजा गया',
    copyInfo: 'जानकारी कॉपी करें',
    copyDirectLink: 'लिंक कॉपी करें',
    copied: 'कॉपी हो गया',
    linkCopied: 'लिंक कॉपी हुआ',
    embeddedDrive: 'एम्बेडेड Google Drive PDF प्रीव्यू',
    externalPdf: 'इन-साइट PDF दस्तावेज़ प्रीव्यू',
    figureLabel: 'चित्र',
  },
  recommendations: {
    breadcrumbHome: 'होम',
    moreForPrefix: '',
    moreForSuffix: 'के लिए अन्य स्टडी मटेरियल',
    otherSubjectsHeading: 'अन्य विषय —',
    pyqHeading: 'पिछले वर्ष के प्रश्न पत्र एवं सैंपल पेपर',
    booksHeading: 'पाठ्यपुस्तकें एवं आधिकारिक NCERT / बोर्ड किताबें',
    quizFormulaHeading: 'अभ्यास क्विज़ एवं फ़ॉर्मूला शीट',
    availableMediumsLabel: 'बोर्ड माध्यम',
    startQuizBtn: 'अभ्यास क्विज़ शुरू करें',
    openBookPortalBtn: 'आधिकारिक पुस्तक पोर्टल',
    questionsCountLabel: 'MCQ उपलब्ध',
    lookingForPrefix: 'क्या आप खोज रहे हैं:',
    lookingForSuffix: '?',
    lookingForSub:
      'इस खोज के लिए अभी सीमित सटीक सामग्री उपलब्ध है। नीचे सबसे नजदीकी अध्ययन सामग्री देखें, अन्य संबंधित बोर्ड चुनें या इस पेपर का अनुरोध भेजें।',
    nearestMatchesHeading: 'सबसे मिलती-जुलती अध्ययन सामग्री',
    neighborBoardsHeading: 'संबंधित बोर्ड एवं परीक्षा ट्रैक देखें',
    officialFallbackHeading: 'आधिकारिक NCERT एवं बोर्ड पुस्तक पोर्टल',
    requestThisPaperBtn: 'इस पेपर / नोट्स का अनुरोध करें',
    browseBoardBtn: 'बोर्ड सामग्री देखें',
    exploreSubjectHint: 'इस बोर्ड की सामग्री देखने के लिए कोई भी विषय चुनें:',
  },
  lab: {
    title: 'इंटरैक्टिव लर्निंग लैब',
    subtitle:
      'स्लाइडर बदलकर द्विघात समीकरणों के ग्राफ़ देखें और क्लिकेबल NCERT विज्ञान चित्रों से अवधारणाएं समझें।',
    tabGraph: 'द्विघात एवं रैखिक ग्राफ़र',
    tabBiology: 'इंटरैक्टिव विज्ञान चित्र',
    reset: 'रीसेट',
    hoverPrompt: '(x, y) देखने के लिए ग्राफ़ पर कर्सर ले जाएं',
    quadraticMode: 'द्विघात (ax²+bx+c)',
    linearMode: 'रैखिक (mx+c)',
    presetsLabel: 'निर्देशित NCERT / JEE उदाहरण:',
    natureOfRoots: 'मूलों की प्रकृति',
    discriminantLabel: 'विविक्तकर (b² - 4ac)',
    vertexLabel: 'शीर्ष बिंदु (h, k)',
    realRootsLabel: 'वास्तविक मूल (x-अंतःखंड)',
    curveBehaviorLabel: 'वक्र का स्वरूप',
    heartDiagramBtn: 'मानव हृदय (कक्षा 10 NCERT)',
    plantDiagramBtn: 'पादप कोशिका एवं प्रकाश संश्लेषण',
    pauseFlow: 'रक्त प्रवाह रोकें',
    resumeFlow: 'रक्त प्रवाह चलाएं',
    sunlightLabel: 'सूर्यप्रकाश',
    clickMarkerHint:
      'कार्य और परीक्षा नोट देखने के लिए चित्र के किसी भी नंबर बिंदु या दाईं सूची पर क्लिक करें।',
    allStructuresLabel: 'सभी नामांकित संरचनाएं',
  },
  quiz: {
    title: 'त्वरित अभ्यास क्विज़ इंजन',
    subtitle: 'टाइमर, तुरंत उत्तर व्याख्या और स्कोर कार्ड के साथ अपनी तैयारी जांचें।',
    soundOn: 'ध्वनि चालू',
    soundOff: 'ध्वनि बंद',
    startQuiz: 'अभ्यास शुरू करें',
    nextQuestion: 'अगला प्रश्न',
    finishQuiz: 'स्कोर कार्ड देखें',
    retryQuiz: 'फिर से अभ्यास करें',
    changeTopic: 'विषय बदलें',
    exit: 'बाहर निकलें',
    correct: 'सही उत्तर',
    incorrect: 'सही नहीं है',
    timeUp: 'समय समाप्त',
    correctOptionLabel: 'सही विकल्प',
    explanation: 'विस्तृत व्याख्या',
    scoreCardTitle: 'अभ्यास सत्र परिणाम',
    difficulty: 'कठिनाई स्तर',
    allDifficulties: 'सभी कठिनाई स्तर',
    allSubjects: 'सभी विषय',
    topic: 'विषय / परीक्षा',
    howItWorksTitle: 'अभ्यास मोड कैसे काम करता है',
    howItWorksDesc:
      'प्रत्येक प्रश्न का उत्तर देते ही उसकी विस्तृत व्याख्या तुरंत दिखाई देती है, जिससे आपकी अवधारणाएं उसी समय स्पष्ट हो जाती हैं।',
    howItWorksTip:
      'सुझाव: आप Admin Dashboard से कभी भी अपने स्वयं के CBSE, JEE, NEET या SSC प्रश्न जोड़ सकते हैं।',
    questionWord: 'प्रश्न',
    perQuestionNote: ' सेकंड प्रति प्रश्न · तुरंत व्याख्या',
    reviewTag: 'समीक्षा करें',
    correctTag: 'सही',
    answerLabel: 'उत्तर',
    step1Track: 'चरण 1: परीक्षा ट्रैक चुनें',
    step2Subject: 'चरण 2: विषय चुनें',
    trackBoardTitle: 'बोर्ड परीक्षाएं',
    trackBoardSub: 'कक्षा 10वीं एवं कक्षा 12वीं',
    trackCompTitle: 'प्रतियोगी एवं सरकारी परीक्षाएं',
    trackCompSub: 'SSC, रेलवे, बैंकिंग, JEE/NEET',
    allExamTracks: 'सभी परीक्षा ट्रैक',
    noQuizMatch: 'इस फ़िल्टर में अभी कोई प्रश्न नहीं है। "सभी विषय" चुनें या Admin Panel में प्रश्न जोड़ें।',
  },
  official: {
    title: 'आधिकारिक शैक्षणिक पोर्टल निर्देशिका',
    subtitle: 'आधिकारिक पाठ्यक्रम, पाठ्यपुस्तकें, परीक्षा तिथियां और सूचनाएं सीधे सरकारी पोर्टल पर सत्यापित करें।',
    visitPortal: 'आधिकारिक साइट खोलें',
    officialTag: 'आधिकारिक सरकारी / बोर्ड वेबसाइट',
    independenceNote:
      'StudyGrid एक स्वतंत्र शैक्षणिक मंच है और NCERT, CBSE, NTA, UPSC या किसी सरकारी संस्था से संबद्ध नहीं है।',
  },
  results: {
    widgetTitle: 'नवीनतम परिणाम एवं आधिकारिक लिंक',
    widgetSubtitle: 'हाल ही में घोषित बोर्ड, प्रवेश और सरकारी परीक्षा परिणाम पोर्टलों तक त्वरित पहुंच।',
    quickAccessTitle: 'परिणाम और एडमिट कार्ड',
    quickAccessDesc: 'CBSE, राज्य बोर्ड, JEE, NEET, CUET, SSC और UPSC के आधिकारिक लिंक वर्ष के अनुसार खोजें।',
    viewAllBtn: 'सभी परिणाम और एडमिट कार्ड देखें',
    newBadge: 'नया',
    sectionTitle: 'परीक्षा परिणाम और एडमिट कार्ड निर्देशिका',
    sectionSubtitle:
      'बोर्ड, कक्षा और वर्ष के अनुसार स्कूल बोर्ड परिणाम, प्रवेश परीक्षा स्कोरकार्ड और सरकारी भर्ती पोर्टल के सीधे आधिकारिक लिंक खोजें।',
    disclaimerBanner:
      'StudyGrid छात्रों की सुविधा के लिए आधिकारिक परीक्षा पोर्टल के सीधे लिंक प्रदान करता है। परिणाम सीधे संबंधित आधिकारिक सरकारी/बोर्ड वेबसाइटों पर खुलते हैं।',
    categoryAll: 'सभी श्रेणियां',
    categorySchool: 'स्कूल बोर्ड परिणाम',
    categoryEntrance: 'प्रवेश परीक्षाएं (JEE/NEET/CUET)',
    categoryGovt: 'सरकारी नौकरी परिणाम (SSC/UPSC/रेलवे)',
    boardLabel: 'बोर्ड / प्राधिकरण',
    classLabel: 'कक्षा / स्तर',
    yearLabel: 'वर्ष',
    allBoards: 'सभी बोर्ड एवं प्राधिकरण',
    allClasses: 'सभी कक्षाएं एवं स्तर',
    allYears: 'सभी वर्ष',
    searchPlaceholder: 'परिणाम या बोर्ड खोजें (जैसे CBSE Class 10, UP Board, JEE, SSC)...',
    clearFilters: 'फ़िल्टर हटाएं',
    showingPrefix: 'प्रदर्शित',
    linkSingular: 'आधिकारिक लिंक',
    linkPlural: 'आधिकारिक लिंक',
    statusDeclared: 'घोषित',
    statusActive: 'लिंक सक्रिय',
    statusUpcoming: 'अपेक्षित',
    typeResult: 'परिणाम',
    typeAdmitCard: 'एडमिट कार्ड',
    typeNotification: 'अधिसूचना',
    categoryCollege: 'कॉलेज एवं यूनिवर्सिटी',
    filterAllTypes: 'सभी',
    filterResults: 'परिणाम',
    filterAdmitCards: 'एडमिट कार्ड',
    filterNotifications: 'अधिसूचनाएं',
    checkOfficialResult: 'आधिकारिक परिणाम देखें',
    openAdmitCard: 'एडमिट कार्ड डाउनलोड करें',
    openNotification: 'अधिसूचना देखें',
    noResultsTitle: 'कोई मिलता-जुलता अपडेट नहीं मिला',
    noResultsDesc:
      'कृपया फ़िल्टर रीसेट करें। आप Admin Panel से नए परिणाम, एडमिट कार्ड और भर्ती सूचनाएं जोड़ सकते हैं।',
  },
  notifications: {
    bellLabel: 'ताज़ा अपडेट एवं सूचनाएं',
    title: "What's New & Updates | ताज़ा अपडेट",
    tabAll: 'सभी अपडेट',
    tabResults: 'परिणाम',
    tabAdmitCards: 'एडमिट कार्ड',
    tabMaterials: 'नई सामग्री',
    markAllRead: 'सभी पढ़ा चिह्नित करें',
    viewAllPast: 'सभी पुराने अपडेट देखें',
    emptyState: 'इस श्रेणी में अभी कोई अपडेट नहीं है।',
    tagResult: 'RESULT',
    tagAdmitCard: 'ADMIT CARD',
    tagNotification: 'NOTIFICATION',
    tagMaterial: 'NEW MATERIAL',
  },
  postDetail: {
    backToHome: 'वापस',
    copyLink: 'लिंक कॉपी करें',
    linkCopied: 'लिंक कॉपी हुआ',
    shareWhatsApp: 'WhatsApp पर शेयर करें',
    instructionsHeading: 'विस्तृत जानकारी एवं चेक करने के चरण',
    officialPortalBtn: 'आधिकारिक पोर्टल / डाउनलोड लिंक खोलें',
    downloadAdmitBtn: 'एडमिट कार्ड डाउनलोड करें (आधिकारिक पोर्टल)',
    openNotificationBtn: 'आधिकारिक अधिसूचना / आवेदन लिंक खोलें',
    openMaterialBtn: 'स्टडी मटेरियल / PDF रीडर खोलें',
    viewDetailsBtn: 'विवरण देखें',
    directLinkLabel: 'डायरेक्ट शेयर लिंक',
    portalHostLabel: 'आधिकारिक पोर्टल',
    categoryLabel: 'श्रेणी',
    publishedLabel: 'तिथि / वर्ष',
    statusLabel: 'स्थिति',
    disclaimerNote:
      'StudyGrid एक स्वतंत्र शैक्षणिक सूचना मंच है। अंतिम तिथियाँ, परिणाम व आधिकारिक दस्तावेज़ हमेशा संबंधित बोर्ड या सरकारी पोर्टल पर सत्यापित करें।',
  },
  trending: {
    title: 'ट्रेंडिंग विषय / नए अपडेट',
    subtitle: 'ताज़ा स्टडी नोट्स, PDF, परीक्षा सूचनाएं और प्रमुख अपडेट',
    viewAllBtn: 'और देखें (View More)',
    matchedForSearch: 'आपकी खोज के अनुसार प्राथमिकता',
    liveCountLabel: 'ताज़ा अपडेट',
  },
  footer: {
    about: 'हमारे बारे में',
    contact: 'संपर्क करें',
    privacy: 'गोपनीयता नीति',
    disclaimer: 'अस्वीकरण',
    terms: 'उपयोग की शर्तें',
    admin: 'Admin',
    requestNoteBtn: 'नोट्स / प्रश्नपत्र का अनुरोध करें',
    copyright: '© 2026 StudyGrid. स्वतंत्र भारतीय शैक्षणिक मंच।',
    taglineNote: 'सीखें • खोजें • अभ्यास करें • सफलता पाएं',
  },
  currentAffairs: {
    title: 'दैनिक करंट अफेयर्स एवं GK कैप्सूल',
    subtitle: 'SSC, UPSC, रेलवे और बैंकिंग के लिए राष्ट्रीय, अंतर्राष्ट्रीय, खेल, पुरस्कार व सरकारी योजनाओं के तिथि-वार संक्षिप्त बिंदु।',
    takeQuizBtn: '5-प्रश्न करंट अफेयर्स क्विज़ दें',
    allCategories: 'सभी विषय',
    catNational: 'राष्ट्रीय',
    catInternational: 'अंतर्राष्ट्रीय',
    catSports: 'खेल',
    catAwards: 'पुरस्कार',
    catSchemes: 'सरकारी योजनाएं',
    saveItem: 'सहेजें',
    savedItem: 'सहेजा गया',
    emptyState: 'इस श्रेणी में अभी कोई करंट अफेयर्स बिंदु नहीं है।',
    examNotePrefix: 'परीक्षा बिंदु',
  },
  studyTools: {
    modalTitle: 'छात्र स्टडी टूल्स',
    modalSubtitle: 'फ़ोकस टाइमर, CBSE प्रतिशत/CGPA कन्वर्टर और सटीक सरकारी परीक्षा आयु कैलकुलेटर।',
    tabPomodoro: 'पोमोडोरो टाइमर',
    tabPercentage: 'प्रतिशत एवं CGPA',
    tabAge: 'सरकारी परीक्षा आयु कैलकुलेटर',
    pomoStudy: 'अध्ययन (25 मिनट)',
    pomoBreak: 'विराम (5 मिनट)',
    pomoStart: 'शुरू करें',
    pomoPause: 'रोकें',
    pomoReset: 'रीसेट',
    pomoChimeOn: 'ध्वनि चालू',
    pomoChimeOff: 'ध्वनि बंद',
    pomoSessions: 'पूर्ण अध्ययन सत्र',
    pctMarksMode: 'अंक → प्रतिशत',
    pctCgpaMode: 'CBSE CGPA ↔ प्रतिशत',
    obtainedMarks: 'प्राप्तांक',
    totalMarks: 'कुल अंक',
    yourPercentage: 'कुल प्रतिशत',
    cgpaInput: 'CBSE CGPA दर्ज करें (0 – 10)',
    percentageInput: 'प्रतिशत दर्ज करें (0 – 100%)',
    cbseFormulaNote: 'मानक CBSE सूत्र: प्रतिशत = CGPA × 9.5',
    ageDobLabel: 'जन्म तिथि',
    ageCutoffLabel: 'परीक्षा कट-ऑफ तिथि',
    ageExactResult: 'कट-ऑफ तिथि पर सटीक आयु',
    ageYears: 'वर्ष',
    ageMonths: 'महीने',
    ageDays: 'दिन',
    ageInvalid: 'कट-ऑफ तिथि जन्म तिथि के बराबर या उसके बाद होनी चाहिए।',
    ageCutoffPreset: '1 अगस्त 2026 (SSC/UPSC)',
    ageTodayPreset: 'आज',
    ageEligibilityNote: 'संदर्भ सीमा: SSC MTS (18–25/27 वर्ष) · SSC CGL (18–30/32 वर्ष) · UPSC CSE (21–32 वर्ष, सामान्य)। आधिकारिक अधिसूचना में श्रेणी छूट अवश्य जांचें।',
  },
  savedLibrary: {
    title: 'मेरी सहेजी गई लाइब्रेरी',
    subtitle: 'आपके ब्राउज़र में ऑफ़लाइन सहेजे गए नोट्स, फ़ॉर्मूला शीट और करंट अफेयर्स बिंदु।',
    tabMaterials: 'अध्ययन सामग्री एवं सूत्र',
    tabCurrentAffairs: 'करंट अफेयर्स एवं GK',
    emptyMaterials: 'अभी कोई अध्ययन सामग्री बुकमार्क नहीं की गई है। किसी भी नोट्स पर बुकमार्क आइकन दबाकर यहाँ सहेजें।',
    emptyCa: 'अभी कोई करंट अफेयर्स बिंदु सहेजा नहीं गया है। त्वरित रिवीज़न के लिए महत्वपूर्ण GK बिंदु सहेजें।',
    remove: 'हटाएं',
    openMaterial: 'पढ़ें / खोलें',
    offlineHint: 'आपके ब्राउज़र (localStorage) में सुरक्षित — इस डिवाइस पर ऑफ़लाइन भी उपलब्ध।',
  },
  requestNote: {
    buttonLabel: 'नोट्स / प्रश्नपत्र का अनुरोध करें',
    modalTitle: 'अध्ययन नोट्स या प्रश्नपत्र का अनुरोध करें',
    modalSubtitle: 'बताएं कि आपको किस अध्याय के नोट्स, पिछले वर्ष के प्रश्न पत्र या पेपर की आवश्यकता है।',
    nameLabel: 'उपनाम / नाम (वैकल्पिक)',
    namePlaceholder: 'जैसे आरव, या खाली छोड़ें',
    boardLabel: 'बोर्ड / परीक्षा',
    boardPlaceholder: 'जैसे CBSE, UP Board, Bihar Board, SSC MTS...',
    classPostLabel: 'कक्षा / पद',
    classPostPlaceholder: 'जैसे कक्षा 10, कक्षा 12, CGL Tier-1, RRB NTPC...',
    subjectTopicLabel: 'आवश्यक विषय / अध्याय',
    subjectTopicPlaceholder: 'जैसे कक्षा 12 कार्बनिक रसायन नाम अभिक्रियाएं PDF...',
    submitBtn: 'अनुरोध सबमिट करें',
    whatsappBtn: 'व्हाट्सएप से भेजें',
    successTitle: 'अनुरोध सफलतापूर्वक सहेजा गया',
    successDesc: 'आपका अनुरोध StudyGrid सूची में दर्ज हो गया है। त्वरित सहायता के लिए आप इसे व्हाट्सएप पर भी भेज सकते हैं।',
    submitAnother: 'नया अनुरोध भेजें',
  },
  modals: {
    close: 'बंद करें',
    aboutTitle: 'StudyGrid के बारे में',
    contactTitle: 'StudyGrid से संपर्क करें',
    privacyTitle: 'StudyGrid गोपनीयता नीति (Privacy Policy)',
    disclaimerTitle: 'StudyGrid अस्वीकरण (Disclaimer)',
    termsTitle: 'उपयोग की शर्तें (Terms of Use)',
    contactName: 'आपका नाम',
    contactEmail: 'ईमेल पता',
    contactMessage: 'संदेश',
    sendMessage: 'संदेश भेजें',
    adminLoginTitle: 'StudyGrid एडमिन लॉगिन',
    adminLoginSub: 'फ़ायरबेस गूगल एडमिन कंसोल',
    adminPinLabel: 'एडमिन गूगल साइन-इन',
    adminPinPlaceholder: 'अधिकृत गूगल खाते से साइन इन करें',
    adminCancel: 'रद्द करें',
    adminUnlock: 'गूगल से साइन इन करें',
    adminWrongPin: 'Access Denied: Unauthorized Email',
  },
};


export function getUIStrings(lang: UILanguage): UIStrings {
  if (lang === 'hi') return HI_STRINGS;
  return EN_STRINGS;
}

export function formatClassLabel(classLevel: string, ui: UIStrings): string {
  return ui.schoolClasses.classLabels[classLevel] ?? classLevel;
}
