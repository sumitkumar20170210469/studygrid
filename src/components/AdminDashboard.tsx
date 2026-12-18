import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Award,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Cloud,
  Copy,
  Database,
  Download,
  Edit3,
  Eye,
  FileJson,
  Flame,
  Inbox,
  LineChart,
  Link2,
  LogOut,
  Megaphone,
  Monitor,
  Newspaper,
  Pin,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BUILTIN_INTERACTIVE_GRAPHS,
  BUILTIN_SCIENCE_SIMULATORS,
  GRAPH_PLOTTER_TEMPLATES,
} from './GraphSimulators';
import {
  BUILTIN_GEOGRAPHY_ITEMS,
  GEOGRAPHY_PLOTTER_TEMPLATES,
} from './GeographyFiguresHub';
import { ManageContentTab } from './ManageContentTab';
import { formatResourceTypeLabel } from '../utils/yearSort';
import {
  ACADEMIC_STREAMS,
  BOARD_QUIZ_SUBJECTS,
  BOARD_QUIZ_TRACKS,
  BOARDS_AND_EXAMS,
  CENTRAL_GOVT_EXAMS,
  CLASS_LEVELS,
  COLLEGE_COURSES,
  COLLEGE_DEGREE_TRACKS,
  COLLEGE_STREAM_GROUPS,
  COLLEGE_UNIVERSITIES,
  COLLEGE_YEAR_SEMESTERS,
  COMPETITIVE_QUIZ_SUBJECTS,
  COMPETITIVE_QUIZ_TRACKS,
  ENTRANCE_EXAM_SUBJECTS,
  getCollegeCourseSubjects,
  getGovtExamSyllabusSubjects,
  getSchoolClassSubjects,
  GOVT_EXAM_BODIES,
  GovtExamBodyId,
  isCollegeTrackSupportedDegree,
  isSeniorSecondaryClass,
  JOB_GROUPS,
  NCERT_CURRICULUM_NAME,
  normalizeSchoolBoardName,
  OTHER_INDIAN_STATES_AND_UTS,
  PRIORITY_INDIAN_STATES,
  resolveMaterialCollegeMeta,
  resolveMaterialGovtMeta,
  resolveMaterialStream,
  resolveResultCollegeUniversity,
  resolveResultGovtMeta,
  RESULT_BOARD_SUGGESTIONS,
  RESULT_CLASS_LEVELS,
  SCHOOL_BOARD_OPTIONS,
  STATE_GOVT_EXAM_SUGGESTIONS,
  STATE_GOVT_EXAMS_BY_STATE,
  STREAM_SUBJECTS_MAP,
  SUBJECTS_LIST,
} from '../data/defaultData';
import {
  AcademicStream,
  AdSenseConfig,
  BoardScope,
  CollegeDegreeTrack,
  CollegeStreamGroup,
  CollegeUniversity,
  ComputerGuideResourceKind,
  CollegeYearSemester,
  ComputerSkillGuide,
  CurrentAffairsCategory,
  CurrentAffairsItem,
  Difficulty,
  ExamResultItem,
  GovtType,
  GraphPlotterTemplateId,
  GraphSubjectId,
  InteractiveGraphItem,
  JobGroup,
  LiveNotificationItem,
  NoteRequestItem,
  NoticeItem,
  NotificationTag,
  QuizExamGroup,
  QuizExamTrack,
  QuizQuestion,
  ResourceType,
  ResultCategory,
  ResultItemType,
  ResultStatus,
  SiteVisibilitySettings,
  StudyCategory,
  StudyMaterial,
  StudyMedium,
  StudyMotiveId,
  TrendingBadgeType,
  TrendingExpiryDuration,
} from '../types';
import {
  exportBackupJson,
  isLocalStorageWritable,
  isValidAdSensePublisherId,
  parseAndValidateBackup,
  triggerJsonFileDownload,
} from '../utils/storage';
import {
  exportAllIndexedDbPdfsAsDataUrls,
  fileLooksLikePdf,
  isIdbPdfUrl,
  restoreIndexedDbPdfsFromBackup,
} from '../utils/pdfIndexedDb';
import { dataService, getDataProviderStatus } from '../services/dataService';
import { MAX_ARTICLE_CONTENT_CHARS } from '../services/studyMaterialsFirestore';
import {
  computeExpiresAt,
  formatRemainingTime,
  inferTrendingBadge,
  isTrendingExpired,
  TRENDING_BADGE_OPTIONS,
  TRENDING_DURATION_OPTIONS,
} from '../utils/trending';
import {
  buildItemShareUrl,
  convertGoogleDriveShareToPreviewUrl,
  copyTextToClipboard,
  getPostSlug,
  isSafeHttpUrl,
  isSafePdfUrl,
  normalizeInputUrl,
} from '../utils/urlHelpers';
import { extractFirestoreErrorMessage } from '../firebase';

interface AdminDashboardProps {
  materials: StudyMaterial[];
  quizzes: QuizQuestion[];
  notices: NoticeItem[];
  liveNotifications: LiveNotificationItem[];
  results: ExamResultItem[];
  currentAffairs: CurrentAffairsItem[];
  noteRequests: NoteRequestItem[];
  customGraphs: InteractiveGraphItem[];
  computerGuides: ComputerSkillGuide[];
  onSaveMaterial: (material: StudyMaterial, isEdit: boolean) => Promise<StudyMaterial | void> | void;
  onDeleteMaterial: (id: string) => Promise<void> | void;
  onPreviewMaterial: (material: StudyMaterial) => void;
  onViewMaterialOnSite?: (material: StudyMaterial) => void;
  firebaseAdminEmail?: string | null;
  isFirebaseAdminReady?: boolean;
  onGoogleAdminSignIn?: () => Promise<{ ok: boolean; reason?: string }>;
  onSaveQuiz: (quiz: QuizQuestion, isEdit: boolean) => Promise<void> | void;
  onBulkAddQuizzes: (quizzes: QuizQuestion[]) => Promise<void> | void;
  onDeleteQuiz: (id: string) => Promise<void> | void;
  onClearAllQuizzes?: () => Promise<void> | void;
  onAddNotice: (notice: NoticeItem) => Promise<void> | void;
  onToggleNotice: (id: string) => Promise<void> | void;
  onDeleteNotice: (id: string) => Promise<void> | void;
  onClearAllNotices: () => Promise<void> | void;
  onSaveLiveNotification: (item: LiveNotificationItem, isEdit: boolean) => Promise<void> | void;
  onToggleLiveNotificationBell: (id: string) => Promise<void> | void;
  onToggleLiveNotificationTrending: (id: string) => Promise<void> | void;
  onReorderLiveNotification: (id: string, direction: 'up' | 'down') => Promise<void> | void;
  onRenewLiveNotificationTimer: (id: string, duration: TrendingExpiryDuration) => Promise<void> | void;
  onDeleteLiveNotification: (id: string) => Promise<void> | void;
  onClearAllLiveNotifications: () => Promise<void> | void;
  onSaveResult: (result: ExamResultItem, isEdit: boolean) => Promise<void> | void;
  onDeleteResult: (id: string) => Promise<void> | void;
  onClearAllResults: () => Promise<void> | void;
  onSaveCurrentAffairs: (item: CurrentAffairsItem, isEdit: boolean) => Promise<void> | void;
  onDeleteCurrentAffairs: (id: string) => Promise<void> | void;
  onClearAllCurrentAffairs: () => Promise<void> | void;
  onSaveGraph: (graph: InteractiveGraphItem, isEdit: boolean) => Promise<void> | void;
  onDeleteGraph: (id: string) => Promise<void> | void;
  onSaveComputerGuide: (guide: ComputerSkillGuide, isEdit: boolean) => Promise<void> | void;
  onDeleteComputerGuide: (id: string) => Promise<void> | void;
  onToggleRequestStatus: (id: string) => Promise<void> | void;
  onDeleteRequest: (id: string) => Promise<void> | void;
  onImportBackup: (data: {
    materials: StudyMaterial[];
    quizzes: QuizQuestion[];
    notices: NoticeItem[];
    results: ExamResultItem[];
    currentAffairs: CurrentAffairsItem[];
    noteRequests: NoteRequestItem[];
    liveNotifications: LiveNotificationItem[];
    customGraphs?: InteractiveGraphItem[];
    computerGuides?: ComputerSkillGuide[];
    adsenseConfig?: AdSenseConfig;
    siteSettings?: SiteVisibilitySettings;
    pdfs?: Record<string, { dataUrl: string; fileName?: string }>;
  }) => Promise<{
    succeeded: Array<{ label: string; count: number }>;
    failed: Array<{ label: string; error: string }>;
  } | void> | void;
  adsenseConfig: AdSenseConfig;
  onUpdateAdSenseConfig: (config: AdSenseConfig) => Promise<void> | void;
  siteSettings: SiteVisibilitySettings;
  onSaveSiteSettings: (next: SiteVisibilitySettings) => Promise<void>;
  showEmptySections: boolean;
  onToggleShowEmptySections: (enabled: boolean) => Promise<void> | void;
  onResetDefaults: () => Promise<{ skippedEditedQuizzes?: number } | void> | void;
  onLogout: () => void;
  registerAdminBack?: (fn: (() => { handled: boolean; hasMore: boolean }) | null) => void;
  onAdminBackStateChange?: (canGoBack: boolean) => void;
}

type AdminTab =
  | 'materials'
  | 'quizzes'
  | 'notices'
  | 'results'
  | 'current-affairs'
  | 'requests'
  | 'graphs'
  | 'computer-hub'
  | 'manage-content'
  | 'adsense-cloud';

function deriveExamGroup(track: QuizExamTrack): QuizExamGroup {
  return BOARD_QUIZ_TRACKS.includes(track) ? 'Board Exams' : 'Competitive & Govt Exams';
}

function normalizeBulkTrack(rawTrack: unknown): QuizExamTrack {
  const s = String(rawTrack ?? '').trim().toLowerCase();
  if (s.includes('class 10') || s === '10' || s === '10th' || s.includes('cbse 10')) {
    return 'Class 10';
  }
  if (s.includes('class 11') || s === '11' || s === '11th' || s.includes('cbse 11')) {
    return 'Class 11';
  }
  if (s.includes('class 12') || s === '12' || s === '12th' || s.includes('cbse 12')) {
    return 'Class 12';
  }
  if (s.includes('railway') || s.includes('ntpc') || s.includes('group d') || s.includes('rrb')) {
    return 'Railway NTPC / Group D';
  }
  if (s.includes('bank') || s.includes('ibps') || s.includes('sbi')) {
    return 'Banking';
  }
  if (s.includes('upsc') || s.includes('psc')) {
    return 'UPSC / State PSC';
  }
  if (s.includes('state') || s.includes('dsssb') || s.includes('upsssc') || s.includes('hssc') || s.includes('mpsc') || s.includes('patwari')) {
    return 'State Govt Exams';
  }
  if (s.includes('jee') || s.includes('neet')) {
    return 'JEE / NEET';
  }
  if (
    s.includes('college') ||
    s.includes('university') ||
    s.includes('b.tech') ||
    s.includes('btech') ||
    s.includes('bca') ||
    s.includes('b.com') ||
    s.includes('bcom') ||
    s.includes('bba') ||
    s.includes('mba') ||
    s.includes('mbbs') ||
    s.includes('llb') ||
    s.includes('b.ed') ||
    s.includes('b.sc') ||
    s.includes('bsc') ||
    s.includes('b.pharma') ||
    s.includes('polytechnic') ||
    s.includes('bjmc') ||
    s.includes('bfa') ||
    s.includes('bams') ||
    s.includes('bhms') ||
    s.includes('d.el.ed') ||
    s.includes('cma') ||
    s === 'ba' ||
    s.startsWith('ba ')
  ) {
    return 'College / University';
  }
  return 'SSC MTS / CGL / Clerk';
}

function isGovtQuizTrack(track: QuizExamTrack): boolean {
  return (
    track === 'SSC MTS / CGL / Clerk' ||
    track === 'Railway NTPC / Group D' ||
    track === 'Banking' ||
    track === 'UPSC / State PSC' ||
    track === 'State Govt Exams'
  );
}

function normalizeBulkSubject(rawSubject: unknown, group: QuizExamGroup): string {
  const clean = String(rawSubject ?? '').trim();
  const s = clean.toLowerCase();
  if (!clean) {
    return group === 'Board Exams' ? 'Mathematics' : 'General Knowledge (GK/GS)';
  }
  if (group === 'Board Exams') {
    if (s === 'math' || s === 'maths' || s === 'mathematics') return 'Mathematics';
    if (s === 'science' || s === 'physics' || s === 'chemistry' || s === 'biology') return 'Science';
    if (s === 'sst' || s.includes('social')) return 'Social Science';
    if (s.includes('english')) return 'English';
    if (s.includes('hindi')) return 'Hindi';
    return clean;
  }
  if (s === 'gk' || s === 'gs' || s === 'gk/gs' || s.includes('general knowledge')) {
    return 'General Knowledge (GK/GS)';
  }
  if (s.includes('reason') || s.includes('mental')) return 'Reasoning & Mental Ability';
  if (s.includes('quant') || s.includes('aptitude') || s === 'math' || s === 'maths' || s === 'mathematics') {
    return 'Quantitative Aptitude (Maths)';
  }
  if (s === 'english' || s.includes('english language')) return 'English Language';
  if (s.includes('computer')) return 'Computer Knowledge';
  if (s === 'hindi' || s.includes('hindi grammar')) return 'Hindi Grammar';
  if (s === 'ca' || s.includes('current affairs')) return 'Current Affairs';
  return clean;
}

const BULK_QUIZ_FORMAT_EXAMPLE = `[
  {
    "track": "SSC MTS",
    "subject": "GK",
    "question": "Which Article of the Indian Constitution abolishes Untouchability?",
    "options": ["Article 14", "Article 17", "Article 21", "Article 32"],
    "correctIndex": 1,
    "explanation": "Article 17 of the Indian Constitution abolishes Untouchability and forbids its practice in any form."
  },
  {
    "track": "Class 10",
    "subject": "Mathematics",
    "question": "What is the value of sin² 45° + cos² 45°?",
    "options": ["0", "1/2", "1", "2"],
    "correctIndex": 2,
    "explanation": "By the fundamental trigonometric identity sin²θ + cos²θ = 1 for every angle θ."
  }
]`;

function getTodayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

const EMPTY_MATERIAL_FORM = {
  id: '',
  title: '',
  category: 'School' as StudyCategory,
  scope: 'National' as BoardScope,
  boardOrExam: 'CBSE',
  university: 'IGNOU' as CollegeUniversity,
  collegeGroup: 'Arts & Humanities' as CollegeStreamGroup,
  collegeTrack: '' as '' | CollegeDegreeTrack,
  yearSemester: 'Year 1 / Sem 1–2' as '' | CollegeYearSemester,
  govtType: 'Central' as GovtType,
  govtState: 'Uttar Pradesh',
  jobGroup: 'Group B' as JobGroup,
  govtBodyId: 'ssc' as GovtExamBodyId,
  govtPost: 'SSC CGL (Graduate Level)',
  classLevel: 'Class 10',
  stream: 'Science' as AcademicStream,
  medium: 'English' as StudyMedium,
  subject: 'Mathematics',
  resourceType: '' as '' | ResourceType,
  bookTitle: '',
  chapterNumber: '',
  chapterTitle: '',
  year: '2026',
  pdfUrl: '',
  isOfficialLink: false,
  summary: '',
  articleContent: '',
  diagramUrlsText: '',
  keyTopicsText: '',
};

function formatPublishDestinationMessage(payload: StudyMaterial, isEdit: boolean): string {
  let classOrTrack: string;
  let sectionOrSubject: string;

  if (payload.category === 'School') {
    classOrTrack = payload.stream
      ? `${payload.classLevel} (${payload.stream})`
      : payload.classLevel;
    sectionOrSubject = `${payload.boardOrExam} · ${payload.subject}`;
  } else if (payload.category === 'Entrance') {
    classOrTrack = `Entrance Exams (${payload.boardOrExam})`;
    sectionOrSubject = payload.subject;
  } else if (payload.category === 'Govt Jobs') {
    classOrTrack = `Govt Job Exams (${payload.boardOrExam})`;
    sectionOrSubject = payload.govtPost
      ? `${payload.govtPost} · ${payload.subject}`
      : payload.subject;
  } else {
    classOrTrack = `College (${payload.boardOrExam}${payload.yearSemester ? ` · ${payload.yearSemester}` : ''})`;
    sectionOrSubject = payload.subject;
  }

  const actionText = isEdit ? 'अपडेट हो गया है' : 'सेव और लाइव हो गया है';
  return `बधाई हो! सफलतापूर्वक ${actionText} — स्थान: ${classOrTrack} → ${sectionOrSubject} (${payload.resourceType})`;
}

const TabStepGuide: React.FC<{ title: string; steps: [string, string, string] }> = ({
  title,
  steps,
}) => (
  <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/70 px-4 py-3 space-y-2">
    <p className="text-xs sm:text-sm font-bold text-[#102A56] dark:text-blue-100">
      {title}
    </p>
    <ol className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-700 dark:text-slate-200">
      {steps.map((step, idx) => (
        <li
          key={idx}
          className="flex items-start gap-2 rounded-lg bg-white/80 dark:bg-[#0B1324]/70 border border-blue-100 dark:border-blue-900/60 px-2.5 py-2 leading-relaxed"
        >
          <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            {idx + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  </div>
);

const FieldHelp: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{children}</p>
);

const EMPTY_QUIZ_FORM = {
  id: '',
  examTrack: 'Class 10' as QuizExamTrack,
  stream: 'Science' as AcademicStream,
  collegeCourse: 'B.Tech / B.E.',
  yearSemester: '' as '' | CollegeYearSemester,
  govtType: 'Central' as GovtType,
  govtState: 'Delhi',
  jobGroup: 'Group C' as JobGroup,
  govtExamName: 'SSC MTS / CGL',
  subject: 'Mathematics',
  subjectTag: '',
  difficulty: 'Medium' as Difficulty,
  question: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctIndex: 0 as 0 | 1 | 2 | 3,
  explanation: '',
};

const EMPTY_RESULT_FORM = {
  id: '',
  title: '',
  category: 'School Board' as ResultCategory,
  university: '' as '' | CollegeUniversity,
  boardOrExam: 'CBSE',
  govtType: 'Central' as GovtType,
  govtState: 'Delhi',
  govtBodyId: 'ssc' as GovtExamBodyId,
  govtPost: 'SSC CGL (Graduate Level)',
  classLevel: 'Class 10',
  year: '2026',
  officialUrl: '',
  status: 'Declared' as ResultStatus,
  itemType: 'Result' as ResultItemType,
  isNew: true,
  updatedNote: '',
  publishedDate: getTodayIsoDate(),
  description: '',
};

const EMPTY_LIVE_NOTIF_FORM = {
  id: '',
  title: '',
  tag: 'Result' as NotificationTag,
  targetCategory: 'School' as StudyCategory,
  date: getTodayIsoDate(),
  linkUrl: '',
  actionLabel: '',
  materialId: '',
  description: '',
  publishedToBell: true,
  showInTrending: true,
  trendingBadge: 'SCHOOL RESULT' as TrendingBadgeType,
  expiryDuration: '72h' as TrendingExpiryDuration,
};

const EMPTY_CA_FORM = {
  id: '',
  date: getTodayIsoDate(),
  title: '',
  category: 'National' as CurrentAffairsCategory,
  summary: '',
  examTip: '',
};

const EMPTY_GRAPH_FORM = {
  id: '',
  title: '',
  subtitle: '',
  destination: 'interactive-graphs' as 'interactive-graphs' | 'science' | 'geography-charts',
  graphSubject: 'mathematics' as GraphSubjectId,
  studyMotive: 'all' as StudyMotiveId,
  scienceBranch: 'physics' as 'physics' | 'chemistry' | 'biology',
  figureKind: 'interactive-graph' as 'interactive-graph' | 'figure-diagram' | '3d-model',
  plotterPreset: 'linear' as GraphPlotterTemplateId,
  formulaLabel: 'y = mx + c',
  diagramImageUrl: '',
  model3dUrl: '',
  keyPointsText: '',
  schoolNote: '',
  collegeNote: '',
  competitiveNote: '',
  generalNote: '',
  externalUrl: '',
};

const EMPTY_COMPUTER_GUIDE_FORM = {
  id: '',
  title: '',
  topicName: 'NIELIT CCC',
  resourceKind: 'Books' as ComputerGuideResourceKind,
  examOrTarget: '',
  difficulty: 'Easy' as Difficulty,
  keywordsText: '',
  summary: '',
  articleContent: '',
  pdfUrl: '',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  materials,
  quizzes,
  notices,
  liveNotifications,
  results,
  currentAffairs,
  noteRequests,
  customGraphs,
  computerGuides,
  onSaveMaterial,
  onDeleteMaterial,
  onPreviewMaterial,
  onViewMaterialOnSite,
  firebaseAdminEmail,
  isFirebaseAdminReady = false,
  onGoogleAdminSignIn,
  onSaveQuiz,
  onBulkAddQuizzes,
  onDeleteQuiz,
  onClearAllQuizzes,
  onAddNotice,
  onToggleNotice,
  onDeleteNotice,
  onClearAllNotices,
  onSaveLiveNotification,
  onToggleLiveNotificationBell,
  onToggleLiveNotificationTrending,
  onReorderLiveNotification,
  onRenewLiveNotificationTimer,
  onDeleteLiveNotification,
  onClearAllLiveNotifications,
  onSaveResult,
  onDeleteResult,
  onClearAllResults,
  onSaveCurrentAffairs,
  onDeleteCurrentAffairs,
  onClearAllCurrentAffairs,
  onSaveGraph,
  onDeleteGraph,
  onSaveComputerGuide,
  onDeleteComputerGuide,
  onToggleRequestStatus,
  onDeleteRequest,
  onImportBackup,
  adsenseConfig,
  onUpdateAdSenseConfig,
  siteSettings,
  onSaveSiteSettings,
  showEmptySections,
  onToggleShowEmptySections,
  onResetDefaults,
  onLogout,
  registerAdminBack,
  onAdminBackStateChange,
}) => {
  const ADMIN_PAGE_SIZE = 50;
  const [activeTab, setActiveTab] = useState<AdminTab>('materials');
  const [tabHistory, setTabHistory] = useState<AdminTab[]>([]);
  const [manageContentPopupOpen, setManageContentPopupOpen] = useState(false);
  const manageContentPopupBackRef = useRef<(() => boolean) | null>(null);
  const registerManageContentPopupBack = useCallback((fn: (() => boolean) | null) => {
    manageContentPopupBackRef.current = fn;
  }, []);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    msg: string;
    persistent?: boolean;
    actionMaterial?: StudyMaterial;
  } | null>(null);
  const [lastPublishedBanner, setLastPublishedBanner] = useState<{
    msg: string;
    material: StudyMaterial;
  } | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resettingDefaults, setResettingDefaults] = useState(false);
  const [dangerConfirmText, setDangerConfirmText] = useState('');
  const [clearAllConfirmModal, setClearAllConfirmModal] = useState<{
    title: string;
    count: number;
    clearing: boolean;
    error: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [singleDeleteConfirmModal, setSingleDeleteConfirmModal] = useState<{
    title: string;
    itemLabel: string;
    deleting: boolean;
    error: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [exportFallbackModal, setExportFallbackModal] = useState<{
    json: string;
    copied: boolean;
  } | null>(null);
  const [isExportingBackup, setIsExportingBackup] = useState(false);
  const [isSavingMaterial, setIsSavingMaterial] = useState(false);
  const [isSavingQuiz, setIsSavingQuiz] = useState(false);
  const [isSavingNotice, setIsSavingNotice] = useState(false);
  const [isSavingLiveNotif, setIsSavingLiveNotif] = useState(false);
  const [isSavingResult, setIsSavingResult] = useState(false);
  const [isSavingCa, setIsSavingCa] = useState(false);
  const [matVisibleCount, setMatVisibleCount] = useState(ADMIN_PAGE_SIZE);
  const [quizVisibleCount, setQuizVisibleCount] = useState(ADMIN_PAGE_SIZE);
  const [googleConnecting, setGoogleConnecting] = useState(false);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [storageWritable] = useState<boolean>(() => isLocalStorageWritable());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Tab 8: Computer & Skill Hub state
  const [compForm, setCompForm] = useState(EMPTY_COMPUTER_GUIDE_FORM);
  const [editingCompId, setEditingCompId] = useState<string | null>(null);
  const existingComputerTopics = Array.from(
    new Set([
      'NIELIT CCC',
      'SSC & Govt Typing Test',
      'MS Office Shortcuts',
      ...computerGuides.map((g) => g.topicName.trim()).filter(Boolean),
    ])
  );

  // Tab 9: AdSense & Cloud Adapter state
  const [adForm, setAdForm] = useState<AdSenseConfig>(adsenseConfig);
  const [cloudPushing, setCloudPushing] = useState(false);
  const cloudStatus = getDataProviderStatus();

  useEffect(() => {
    setAdForm(adsenseConfig);
  }, [adsenseConfig]);

  const handlePushLocalToCloud = async () => {
    if (cloudStatus.mode === 'local') {
      showToast(
        'error',
        'No cloud keys detected yet. Add VITE_FIREBASE_* or VITE_SUPABASE_* in your hosting environment variables first.'
      );
      return;
    }
    setCloudPushing(true);
    try {
      const res = await dataService.pushAllToCloud({
        materials,
        quizzes,
        notices,
        results,
        currentAffairs,
        noteRequests,
        liveNotifications,
        customGraphs,
        computerGuides,
        adsenseConfig,
      });
      if (res.ok) {
        showToast('success', `Synced ${res.syncedCount} content collections to ${res.providerLabel}.`);
      } else {
        showToast(
          'error',
          `Cloud sync completed with issues (${res.syncedCount} synced, ${res.failedCollections.length} failed). Check Firestore/Supabase permissions.`
        );
      }
    } catch {
      showToast('error', 'Could not reach cloud database. LocalStorage backup remains intact.');
    } finally {
      setCloudPushing(false);
    }
  };

  // Tab 1: Materials state
  const [matForm, setMatForm] = useState(EMPTY_MATERIAL_FORM);
  const [editingMatId, setEditingMatId] = useState<string | null>(null);
  const [matSearch, setMatSearch] = useState('');
  const [resourceTypeError, setResourceTypeError] = useState<string>('');
  const [matSaveError, setMatSaveError] = useState<string>('');
  const [quickEditModal, setQuickEditModal] = useState<{
    material: StudyMaterial;
    title: string;
    pdfUrl: string;
    subject: string;
    resourceType: '' | ResourceType;
    error: string;
    saving: boolean;
  } | null>(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    material: StudyMaterial;
    deleting: boolean;
    error: string;
  } | null>(null);
  const [moveModal, setMoveModal] = useState<{
    material: StudyMaterial;
    section: StudyCategory;
    classLevel: string;
    stream: AcademicStream;
    boardOrExam: string;
    error: string;
    saving: boolean;
  } | null>(null);

  // Tab 2: Quizzes state
  const [quizForm, setQuizForm] = useState(EMPTY_QUIZ_FORM);
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [bulkQuizJson, setBulkQuizJson] = useState('');
  const [bulkQuizError, setBulkQuizError] = useState<string | null>(null);
  const [copiedBulkExample, setCopiedBulkExample] = useState(false);

  // Tab 3: Live Notification Bell & Notice Ticker state
  const [liveNotifForm, setLiveNotifForm] = useState(EMPTY_LIVE_NOTIF_FORM);
  const [editingNotifId, setEditingNotifId] = useState<string | null>(null);
  const [noticeText, setNoticeText] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('Announcement');
  const [noticeTarget, setNoticeTarget] = useState<
    'materials' | 'quiz' | 'lab' | 'official' | 'results' | 'current-affairs'
  >('materials');
  const [noticeExternalUrl, setNoticeExternalUrl] = useState('');

  // Tab 4: Exam Results & Links state
  const [resultForm, setResultForm] = useState(EMPTY_RESULT_FORM);
  const [editingResultId, setEditingResultId] = useState<string | null>(null);
  const [resultSearch, setResultSearch] = useState('');

  // Tab 5: Daily Current Affairs state
  const [caForm, setCaForm] = useState(EMPTY_CA_FORM);
  const [editingCaId, setEditingCaId] = useState<string | null>(null);

  // Tab 7: Graphs & Simulators state
  const [graphForm, setGraphForm] = useState(EMPTY_GRAPH_FORM);
  const [editingGraphId, setEditingGraphId] = useState<string | null>(null);

  const showToast = (
    type: 'success' | 'error',
    msg: string,
    options?: { persistent?: boolean; actionMaterial?: StudyMaterial }
  ) => {
    setStatusBanner({
      type,
      msg,
      persistent: options?.persistent,
      actionMaterial: options?.actionMaterial,
    });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (!options?.persistent) {
      toastTimerRef.current = window.setTimeout(() => {
        setStatusBanner((prev) => (prev?.msg === msg ? null : prev));
      }, 5000);
    }
  };

  const scrollAdminToTop = () => {
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch {
      window.scrollTo(0, 0);
    }
  };

  const handleSelectTab = (nextTab: AdminTab) => {
    if (nextTab === 'adsense-cloud') {
      setAdForm(adsenseConfig);
    }
    if (nextTab === activeTab) return;
    setTabHistory((prev) => [...prev.slice(-24), activeTab]);
    setActiveTab(nextTab);
    scrollAdminToTop();
  };

  const hasOpenAdminPopup = Boolean(
    manageContentPopupOpen ||
      singleDeleteConfirmModal ||
      clearAllConfirmModal ||
      deleteConfirmModal ||
      moveModal ||
      quickEditModal ||
      resetConfirmOpen ||
      exportFallbackModal
  );

  useEffect(() => {
    onAdminBackStateChange?.(hasOpenAdminPopup || tabHistory.length > 0);
  }, [hasOpenAdminPopup, tabHistory.length, onAdminBackStateChange]);

  useEffect(() => {
    if (!registerAdminBack) return;
    registerAdminBack(() => {
      if (manageContentPopupBackRef.current && manageContentPopupBackRef.current()) {
        return {
          handled: true,
          hasMore:
            tabHistory.length > 0 ||
            Boolean(
              singleDeleteConfirmModal ||
                clearAllConfirmModal ||
                deleteConfirmModal ||
                moveModal ||
                quickEditModal ||
                resetConfirmOpen ||
                exportFallbackModal
            ),
        };
      }
      if (singleDeleteConfirmModal) {
        if (!singleDeleteConfirmModal.deleting) {
          setSingleDeleteConfirmModal(null);
        }
        return { handled: true, hasMore: singleDeleteConfirmModal.deleting || tabHistory.length > 0 };
      }
      if (clearAllConfirmModal) {
        if (!clearAllConfirmModal.clearing) {
          setClearAllConfirmModal(null);
          setDangerConfirmText('');
        }
        return { handled: true, hasMore: clearAllConfirmModal.clearing || tabHistory.length > 0 };
      }
      if (deleteConfirmModal) {
        if (!deleteConfirmModal.deleting) {
          setDeleteConfirmModal(null);
        }
        return { handled: true, hasMore: deleteConfirmModal.deleting || tabHistory.length > 0 };
      }
      if (moveModal) {
        if (!moveModal.saving) {
          setMoveModal(null);
        }
        return { handled: true, hasMore: moveModal.saving || tabHistory.length > 0 };
      }
      if (quickEditModal) {
        if (!quickEditModal.saving) {
          setQuickEditModal(null);
        }
        return { handled: true, hasMore: quickEditModal.saving || tabHistory.length > 0 };
      }
      if (resetConfirmOpen) {
        if (!resettingDefaults) {
          setResetConfirmOpen(false);
          setDangerConfirmText('');
        }
        return { handled: true, hasMore: resettingDefaults || tabHistory.length > 0 };
      }
      if (exportFallbackModal) {
        setExportFallbackModal(null);
        return { handled: true, hasMore: tabHistory.length > 0 };
      }
      if (tabHistory.length > 0) {
        const previousTab = tabHistory[tabHistory.length - 1];
        const remainingCount = tabHistory.length - 1;
        setTabHistory((prev) => prev.slice(0, -1));
        setActiveTab(previousTab);
        scrollAdminToTop();
        return { handled: true, hasMore: remainingCount > 0 };
      }
      return { handled: false, hasMore: false };
    });
    return () => registerAdminBack(null);
  }, [
    registerAdminBack,
    tabHistory,
    singleDeleteConfirmModal,
    clearAllConfirmModal,
    deleteConfirmModal,
    moveModal,
    quickEditModal,
    resetConfirmOpen,
    resettingDefaults,
    exportFallbackModal,
  ]);

  const handleMaterialFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();

    if (lowerName.endsWith('.txt') || lowerName.endsWith('.md') || file.type.startsWith('text/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result ?? '');
        if (!text.trim()) {
          showToast('error', 'चुनी हुई टेक्स्ट फ़ाइल खाली है। कृपया सही फ़ाइल चुनें।');
          return;
        }
        setMatForm((f) => ({
          ...f,
          title: f.title.trim() ? f.title : baseTitle,
          articleContent: text,
        }));
        const trimmedLen = text.trim().length;
        if (trimmedLen > MAX_ARTICLE_CONTENT_CHARS) {
          showToast(
            'error',
            `"${file.name}" में ${trimmedLen.toLocaleString()} अक्षर हैं, जो ${MAX_ARTICLE_CONTENT_CHARS.toLocaleString()} अक्षरों की सीमा से अधिक हैं। कृपया पाठ छोटा करें या भागों में बांटें।`,
            { persistent: true }
          );
        } else {
          showToast(
            'success',
            `"${file.name}" से पाठ लोड हो गया है। अब जानकारी जांचकर Add Study Material / Update Material दबाएं।`
          );
        }
      };
      reader.onerror = () => {
        showToast('error', 'चुनी हुई टेक्स्ट फ़ाइल पढ़ी नहीं जा सकी।');
      };
      reader.readAsText(file);
      return;
    }

    const isPdf = await fileLooksLikePdf(file);
    if (isPdf) {
      const msg =
        'कंप्यूटर या फोन की लोकल PDF सीधे प्रकाशित नहीं हो सकती क्योंकि वह दूसरों को नहीं दिखेगी। कृपया PDF को Google Drive पर अपलोड करें और उसका शेयर लिंक ऊपर "Google Drive Link" बॉक्स में पेस्ट करें।';
      setMatSaveError(msg);
      showToast('error', msg, { persistent: true });
      document.getElementById('m-pdf')?.focus();
      return;
    }

    showToast('error', 'यह फ़ाइल प्रकार मान्य नहीं है। कृपया .txt या .md फ़ाइल चुनें, या ऊपर Google Drive PDF लिंक पेस्ट करें।');
  };

  const handleBulkQuizFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setBulkQuizJson(content);
      setBulkQuizError(null);
      showToast('success', `"${file.name}" से सवाल बॉक्स में आ गए हैं। अब "Add All Questions Live" बटन दबाएं।`);
    };
    reader.onerror = () => {
      showToast('error', 'चुनी हुई JSON क्विज़ फ़ाइल पढ़ी नहीं जा सकी।');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyDirectLink = async (item: { id: string; title: string; slug?: string }) => {
    const shareUrl = buildItemShareUrl(item);
    const slug = getPostSlug(item);
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopiedLinkId(item.id);
      window.setTimeout(() => {
        setCopiedLinkId((curr) => (curr === item.id ? null : curr));
      }, 2200);
      showToast('success', `सीधा लिंक (?item=${slug}) कॉपी हो गया — अब शेयर कर सकते हैं।`);
    } else {
      showToast('error', `लिंक अपने-आप कॉपी नहीं हो सका। यह URL कॉपी करें: ${shareUrl}`);
    }
  };

  // === Handlers: Study Materials ===
  const handleMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingMaterial) return;
    setMatSaveError('');
    if (!matForm.resourceType) {
      setResourceTypeError('कृपया Resource Type चुनें');
      if (!matForm.title.trim() || !matForm.boardOrExam.trim() || !matForm.subject.trim()) {
        showToast('error', 'कृपया Title, Board/Exam, Subject भरें और Resource Type चुनें।');
      } else {
        showToast('error', 'कृपया Resource Type चुनें (जैसे Notes, Books, PYQ)');
        document.getElementById('m-type')?.focus();
      }
      return;
    }
    setResourceTypeError('');
    const selectedResourceType: ResourceType = matForm.resourceType;
    if (!matForm.title.trim() || !matForm.boardOrExam.trim() || !matForm.subject.trim()) {
      showToast('error', 'कृपया Title, Board/Exam और Subject जरूर भरें।');
      return;
    }
    const rawPdfInput = matForm.pdfUrl.trim();
    const isLocalOnlyPdfInput =
      Boolean(rawPdfInput) &&
      (isIdbPdfUrl(rawPdfInput) ||
        /^data:application\/pdf/i.test(rawPdfInput) ||
        /^blob:/i.test(rawPdfInput));
    if (isLocalOnlyPdfInput) {
      const localMsg =
        'लोकल PDF (idb-pdf://) वेबसाइट पर पब्लिश नहीं की जा सकती। कृपया इसे हटाकर Google Drive का शेयर लिंक पेस्ट करें (या सिर्फ टेक्स्ट नोट्स डालने के लिए यह बॉक्स खाली छोड़ें)।';
      setMatSaveError(localMsg);
      showToast('error', localMsg, { persistent: true });
      document.getElementById('m-pdf')?.focus();
      return;
    }

    const driveConverted = convertGoogleDriveShareToPreviewUrl(rawPdfInput);
    const normalizedPdf = driveConverted.url;
    const articleTrimmed = matForm.articleContent.trim();

    if (!normalizedPdf && !articleTrimmed) {
      const missingContentMsg =
        'कृपया Google Drive PDF लिंक पेस्ट करें, या नीचे Full Lesson / Article Content बॉक्स में नोट्स लिखें।';
      setMatSaveError(missingContentMsg);
      showToast('error', missingContentMsg);
      return;
    }
    if (normalizedPdf && !isSafeHttpUrl(normalizedPdf)) {
      const invalidUrlMsg =
        'Google Drive / PDF लिंक https:// या http:// से शुरू होना चाहिए (जैसे https://drive.google.com/file/d/.../view)।';
      setMatSaveError(invalidUrlMsg);
      showToast('error', invalidUrlMsg);
      return;
    }
    if (articleTrimmed.length > MAX_ARTICLE_CONTENT_CHARS) {
      const overLimitMsg = `नोट्स का पाठ ${articleTrimmed.length.toLocaleString()} अक्षरों का है, जो ${MAX_ARTICLE_CONTENT_CHARS.toLocaleString()} अक्षरों की सीमा से अधिक है। कृपया पाठ छोटा करें या अलग अध्याय में बांटें।`;
      setMatSaveError(overLimitMsg);
      showToast('error', overLimitMsg, { persistent: true });
      document.getElementById('m-article')?.focus();
      return;
    }

    const existing = editingMatId ? materials.find((m) => m.id === editingMatId) : null;
    const topics = matForm.keyTopicsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const rawDiagramTokens = matForm.diagramUrlsText
      .split(/[\n,]+/)
      .map((s) => normalizeInputUrl(s))
      .filter(Boolean);

    const invalidDiagram = rawDiagramTokens.find((u) => !isSafeHttpUrl(u));
    if (invalidDiagram) {
      showToast('error', `गलत डायग्राम लिंक "${invalidDiagram}"। लिंक https:// या http:// से शुरू होना चाहिए।`);
      return;
    }

    const wordCount = articleTrimmed ? articleTrimmed.split(/\s+/).length : 0;
    const computedReadMin = wordCount > 0 ? Math.max(2, Math.ceil(wordCount / 160)) : existing?.estimatedReadMin ?? 5;

    const isGovt = matForm.category === 'Govt Jobs';
    const isCollege = matForm.category === 'College';
    const isSchool = matForm.category === 'School';
    const canonicalBoard = isSchool
      ? normalizeSchoolBoardName(matForm.boardOrExam.trim())
      : matForm.boardOrExam.trim();
    const matchedSchoolBoard = isSchool
      ? SCHOOL_BOARD_OPTIONS.find((opt) => opt.name === canonicalBoard)
      : undefined;
    const effectiveScope: BoardScope = isGovt
      ? matForm.govtType === 'State'
        ? 'State'
        : 'National'
      : matchedSchoolBoard
        ? matchedSchoolBoard.scope
        : matForm.scope;

    const isSeniorSchoolMat =
      isSchool && isSeniorSecondaryClass(matForm.classLevel);

    const parsedChapterNum = Number.parseInt(matForm.chapterNumber.trim(), 10);
    const validChapterNumber =
      Number.isFinite(parsedChapterNum) && parsedChapterNum > 0 ? parsedChapterNum : undefined;
    const cleanBookTitle = matForm.bookTitle.trim() || undefined;
    const cleanChapterTitle = matForm.chapterTitle.trim() || undefined;

    const payload: StudyMaterial = {
      id: editingMatId ?? `mat-custom-${Date.now()}`,
      title: matForm.title.trim(),
      category: matForm.category,
      scope: effectiveScope,
      boardOrExam: canonicalBoard,
      university: isCollege ? matForm.university : undefined,
      collegeGroup: isCollege ? matForm.collegeGroup : undefined,
      collegeTrack:
        isCollege && isCollegeTrackSupportedDegree(canonicalBoard) && matForm.collegeTrack
          ? matForm.collegeTrack
          : undefined,
      yearSemester: isCollege && matForm.yearSemester ? matForm.yearSemester : undefined,
      govtType: isGovt ? matForm.govtType : undefined,
      govtState: isGovt && matForm.govtType === 'State' ? matForm.govtState : undefined,
      jobGroup: isGovt ? matForm.jobGroup : undefined,
      govtPost: isGovt && matForm.govtPost ? matForm.govtPost : undefined,
      classLevel: isGovt || matForm.category === 'Entrance' || isCollege ? 'N/A' : matForm.classLevel,
      stream: isSeniorSchoolMat ? matForm.stream : undefined,
      medium: matForm.medium,
      subject: matForm.subject.trim(),
      resourceType: selectedResourceType,
      bookTitle: cleanBookTitle,
      chapterNumber: validChapterNumber,
      chapterTitle: cleanChapterTitle,
      year: matForm.year.trim() || '2026',
      verifiedLabel: matForm.isOfficialLink
        ? 'Official NCERT / Board Link'
        : existing?.verifiedLabel && existing.verifiedLabel !== 'Official NCERT / Board Link'
          ? existing.verifiedLabel
          : 'Admin Added Lesson',
      isOfficialLink: matForm.isOfficialLink || undefined,
      pdfUrl: normalizedPdf || undefined,
      summary:
        matForm.summary.trim() ||
        `${canonicalBoard} ${matForm.subject.trim()} (${matForm.medium} Medium) — ${selectedResourceType} lesson added via StudyGrid Content Manager.`,
      articleContent: articleTrimmed || undefined,
      diagramUrls: rawDiagramTokens.length > 0 ? rawDiagramTokens : undefined,
      keyTopics:
        topics.length > 0
          ? topics
          : editingMatId
            ? []
            : [matForm.subject.trim(), selectedResourceType],
      sections: existing?.sections,
      estimatedReadMin: computedReadMin,
      isPublished: existing?.isPublished ?? true,
      isUserAdded: true,
    };

    setIsSavingMaterial(true);
    try {
      const savedResult = await onSaveMaterial(payload, Boolean(editingMatId));
      const finalSaved = savedResult || payload;
      if (normalizedPdf && !finalSaved.pdfUrl) {
        throw new Error(
          'Google Drive लिंक Firestore में सेव नहीं हो पाया। कृपया सही https:// Google Drive लिंक डालकर फिर से प्रयास करें।'
        );
      }
      const baseConfirmMsg = formatPublishDestinationMessage(finalSaved, Boolean(editingMatId));
      showToast('success', baseConfirmMsg, {
        persistent: true,
        actionMaterial: finalSaved,
      });
      setLastPublishedBanner({ msg: baseConfirmMsg, material: finalSaved });
      setMatForm(EMPTY_MATERIAL_FORM);
      setResourceTypeError('');
      setMatSaveError('');
      setEditingMatId(null);
    } catch (err) {
      const msg = extractFirestoreErrorMessage(
        err,
        'नोट्स सेव नहीं हो पाए। कृपया इंटरनेट और एडमिन लॉगिन जांचकर दोबारा प्रयास करें।'
      );
      setMatSaveError(msg);
      showToast('error', `सेव करने में त्रुटि: ${msg}`, { persistent: true });
    } finally {
      setIsSavingMaterial(false);
    }
  };

  const insertLessonSnippet = (snippet: string) => {
    setMatForm((f) => ({
      ...f,
      articleContent: f.articleContent
        ? `${f.articleContent.trimEnd()}\n\n${snippet}`
        : snippet,
    }));
  };

  const handleEditMaterial = (m: StudyMaterial) => {
    const inferredGovt = resolveMaterialGovtMeta(m);
    const inferredCollege = resolveMaterialCollegeMeta(m);
    setEditingMatId(m.id);
    setMatForm({
      id: m.id,
      title: m.title,
      category: m.category,
      scope: m.scope,
      boardOrExam:
        m.category === 'School'
          ? normalizeSchoolBoardName(m.boardOrExam)
          : m.category === 'College'
            ? inferredCollege.courseName
            : m.boardOrExam,
      university: inferredCollege.university,
      collegeGroup: inferredCollege.collegeGroup,
      collegeTrack: m.collegeTrack ?? inferredCollege.collegeTrack ?? '',
      yearSemester: inferredCollege.yearSemester ?? '',
      govtType: inferredGovt.govtType,
      govtState: inferredGovt.govtState ?? 'Delhi',
      jobGroup: inferredGovt.jobGroup,
      govtBodyId: inferredGovt.bodyId,
      govtPost: inferredGovt.govtPost,
      classLevel: m.classLevel,
      stream: m.stream ?? resolveMaterialStream(m) ?? 'Science',
      medium: m.medium,
      subject: m.subject,
      resourceType: m.resourceType,
      bookTitle: m.bookTitle ?? '',
      chapterNumber: m.chapterNumber ? String(m.chapterNumber) : '',
      chapterTitle: m.chapterTitle ?? '',
      year: m.year,
      pdfUrl: m.pdfUrl ?? '',
      isOfficialLink: Boolean(m.isOfficialLink),
      summary: m.summary,
      articleContent: m.articleContent ?? '',
      diagramUrlsText: (m.diagramUrls ?? []).join('\n'),
      keyTopicsText: m.keyTopics.join(', '),
    });
    setResourceTypeError('');
    setMatSaveError('');
    scrollAdminToTop();
    showToast('success', `"${m.title}" एडिट के लिए खुल गया है — बदलाव करके Update Material दबाएं।`);
  };

  // === Handlers: Quizzes ===
  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingQuiz) return;
    if (
      !quizForm.subject.trim() ||
      !quizForm.question.trim() ||
      !quizForm.optionA.trim() ||
      !quizForm.optionB.trim() ||
      !quizForm.optionC.trim() ||
      !quizForm.optionD.trim() ||
      !quizForm.explanation.trim()
    ) {
      showToast('error', 'कृपया Subject, Question, चारों Options (A–D) और Explanation जरूर भरें।');
      return;
    }

    const derivedGroup = deriveExamGroup(quizForm.examTrack);
    const isGovtQuiz = isGovtQuizTrack(quizForm.examTrack);
    const isCollegeQuiz = quizForm.examTrack === 'College / University';
    const isSeniorBoardQuiz = isSeniorSecondaryClass(quizForm.examTrack);
    const examLabel = quizForm.govtExamName.trim() || quizForm.examTrack;
    const defaultTag = isGovtQuiz
      ? `${examLabel} (${quizForm.govtType === 'State' ? quizForm.govtState : 'Central'} · ${quizForm.jobGroup}) · ${quizForm.subject.trim()}`
      : isCollegeQuiz
        ? `${quizForm.collegeCourse}${quizForm.yearSemester ? ` (${quizForm.yearSemester})` : ''} · ${quizForm.subject.trim()}`
        : isSeniorBoardQuiz
          ? `${quizForm.examTrack} (${quizForm.stream}) · ${quizForm.subject.trim()}`
          : `${quizForm.examTrack} · ${quizForm.subject.trim()}`;
    const computedTag = quizForm.subjectTag.trim() || defaultTag;

    const existingQuiz = editingQuizId ? quizzes.find((q) => q.id === editingQuizId) : undefined;

    const payload: QuizQuestion = {
      id: editingQuizId ?? `q-custom-${Date.now()}`,
      examGroup: derivedGroup,
      examTrack: quizForm.examTrack,
      stream: isSeniorBoardQuiz ? quizForm.stream : undefined,
      collegeCourse: isCollegeQuiz ? quizForm.collegeCourse : undefined,
      yearSemester: isCollegeQuiz && quizForm.yearSemester ? quizForm.yearSemester : undefined,
      govtType: isGovtQuiz ? quizForm.govtType : undefined,
      govtState: isGovtQuiz && quizForm.govtType === 'State' ? quizForm.govtState : undefined,
      jobGroup: isGovtQuiz ? quizForm.jobGroup : undefined,
      govtExamName: isGovtQuiz ? examLabel : undefined,
      subject: quizForm.subject.trim(),
      subjectTag: computedTag,
      difficulty: quizForm.difficulty,
      question: quizForm.question.trim(),
      options: [
        quizForm.optionA.trim(),
        quizForm.optionB.trim(),
        quizForm.optionC.trim(),
        quizForm.optionD.trim(),
      ],
      correctIndex: quizForm.correctIndex,
      explanation: quizForm.explanation.trim(),
      isUserAdded: existingQuiz?.isUserAdded ?? true,
      isEdited: editingQuizId ? true : existingQuiz?.isEdited,
    };

    setIsSavingQuiz(true);
    try {
      await onSaveQuiz(payload, Boolean(editingQuizId));
      showToast(
        'success',
        editingQuizId
          ? 'सवाल सफलतापूर्वक अपडेट हो गया है!'
          : `नया सवाल सफलतापूर्वक सेव हो गया: ${payload.collegeCourse ?? payload.examTrack} → ${payload.subject}।`
      );
      setQuizForm(EMPTY_QUIZ_FORM);
      setEditingQuizId(null);
    } catch (err) {
      showToast(
        'error',
        `सवाल सेव नहीं हो पाया: ${extractFirestoreErrorMessage(err, 'कृपया दोबारा प्रयास करें।')}`,
        { persistent: true }
      );
    } finally {
      setIsSavingQuiz(false);
    }
  };

  const handleEditQuiz = (q: QuizQuestion) => {
    setEditingQuizId(q.id);
    setQuizForm({
      id: q.id,
      examTrack: q.examTrack,
      stream: q.stream ?? 'Science',
      collegeCourse: q.collegeCourse ?? 'B.Tech / B.E.',
      yearSemester: q.yearSemester ?? '',
      govtType: q.govtType ?? (q.examTrack === 'State Govt Exams' ? 'State' : 'Central'),
      govtState: q.govtState ?? 'Delhi',
      jobGroup: q.jobGroup ?? 'Group C',
      govtExamName: q.govtExamName ?? q.examTrack,
      subject: q.subject,
      subjectTag: q.subjectTag,
      difficulty: q.difficulty,
      question: q.question,
      optionA: q.options[0],
      optionB: q.options[1],
      optionC: q.options[2],
      optionD: q.options[3],
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    });
    scrollAdminToTop();
    showToast('success', 'सवाल ऊपर बॉक्स में खुल गया है — बदलाव करके Update Question दबाएं।');
  };

  const handleCopyBulkExample = async () => {
    try {
      await navigator.clipboard.writeText(BULK_QUIZ_FORMAT_EXAMPLE);
      setCopiedBulkExample(true);
      window.setTimeout(() => setCopiedBulkExample(false), 2000);
    } catch {
      setBulkQuizJson(BULK_QUIZ_FORMAT_EXAMPLE);
      showToast('success', 'सैंपल JSON नीचे बॉक्स में भर दिया गया है।');
    }
  };

  const handleBulkQuizUpload = async () => {
    if (isSavingQuiz) return;
    setBulkQuizError(null);
    const trimmed = bulkQuizJson.trim();
    if (!trimmed) {
      setBulkQuizError('कृपया पहले प्रश्नों का JSON पेस्ट करें।');
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      setBulkQuizError(
        'JSON का फ़ॉर्मेट गलत है। कृपया ध्यान रखें कि सब कुछ [ ... ] के अंदर हो।'
      );
      return;
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      setBulkQuizError('JSON में कम से कम 1 सवाल होना जरूरी है: [ { ... } ]।');
      return;
    }

    const baseStamp = Date.now();
    const validQuestions: QuizQuestion[] = [];

    for (let i = 0; i < parsed.length; i++) {
      const row = parsed[i] as Record<string, unknown>;
      if (!row || typeof row !== 'object') {
        setBulkQuizError(`सवाल #${i + 1} सही फ़ॉर्मेट में नहीं है।`);
        return;
      }

      const qText = String(row.question ?? '').trim();
      const rawOpts = Array.isArray(row.options) ? row.options.map((o) => String(o ?? '').trim()) : [];
      const explanation = String(row.explanation ?? '').trim();

      let correctIdx: number = -1;
      if (typeof row.correctIndex === 'number' && Number.isInteger(row.correctIndex)) {
        correctIdx = row.correctIndex;
      } else if (typeof row.correctIndex === 'string') {
        const up = row.correctIndex.trim().toUpperCase();
        if (['A', 'B', 'C', 'D'].includes(up)) {
          correctIdx = ['A', 'B', 'C', 'D'].indexOf(up);
        } else if (/^[0-3]$/.test(up)) {
          correctIdx = Number(up);
        }
      }

      if (!qText) {
        setBulkQuizError(`सवाल #${i + 1} में "question" खाली है।`);
        return;
      }
      if (rawOpts.length !== 4 || rawOpts.some((o) => !o)) {
        setBulkQuizError(`सवाल #${i + 1} में "options" में पूरे 4 विकल्प होने चाहिए।`);
        return;
      }
      if (correctIdx < 0 || correctIdx > 3) {
        setBulkQuizError(`सवाल #${i + 1} में "correctIndex" गलत है (0, 1, 2 या 3 लिखें)।`);
        return;
      }
      if (!explanation) {
        setBulkQuizError(`सवाल #${i + 1} में "explanation" लिखना जरूरी है।`);
        return;
      }

      const examTrack = normalizeBulkTrack(row.examTrack ?? row.track);
      const examGroup = deriveExamGroup(examTrack);
      const subject = normalizeBulkSubject(row.subject, examGroup);
      const rawDiff = String(row.difficulty ?? 'Medium').trim();
      const difficulty: Difficulty =
        rawDiff === 'Easy' || rawDiff === 'Hard' ? rawDiff : 'Medium';

      validQuestions.push({
        id: `q-bulk-${baseStamp}-${i}`,
        examGroup,
        examTrack,
        subject,
        subjectTag:
          typeof row.subjectTag === 'string' && row.subjectTag.trim()
            ? row.subjectTag.trim()
            : `${examTrack} · ${subject}`,
        difficulty,
        question: qText,
        options: [rawOpts[0], rawOpts[1], rawOpts[2], rawOpts[3]],
        correctIndex: correctIdx as 0 | 1 | 2 | 3,
        explanation,
        isUserAdded: true,
      });
    }

    setIsSavingQuiz(true);
    try {
      await onBulkAddQuizzes(validQuestions);
      setBulkQuizJson('');
      setBulkQuizError(null);
      showToast(
        'success',
        `सफलतापूर्वक ${validQuestions.length} नए सवाल एक साथ लाइव जोड़ दिए गए हैं!`
      );
    } catch (err) {
      const msg = extractFirestoreErrorMessage(err, 'सवाल अपलोड नहीं हो सके।');
      setBulkQuizError(msg);
      showToast('error', `अपलोड में त्रुटि: ${msg}`, { persistent: true });
    } finally {
      setIsSavingQuiz(false);
    }
  };

  // === Handlers: Notices ===
  const handleNoticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingNotice) return;
    if (!noticeText.trim()) {
      showToast('error', 'कृपया नोटिस का संदेश (Announcement Message) लिखें।');
      return;
    }
    const normalizedNoticeUrl = normalizeInputUrl(noticeExternalUrl);
    if (normalizedNoticeUrl && !isSafeHttpUrl(normalizedNoticeUrl)) {
      showToast('error', 'लिंक https:// या http:// से शुरू होना चाहिए।');
      return;
    }

    const newNotice: NoticeItem = {
      id: `notice-${Date.now()}`,
      text: noticeText.trim(),
      category: noticeCategory.trim() || 'Update',
      dateLabel: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
      active: true,
      targetSection: noticeTarget,
      externalUrl: normalizedNoticeUrl || undefined,
    };

    setIsSavingNotice(true);
    try {
      await onAddNotice(newNotice);
      setNoticeText('');
      setNoticeExternalUrl('');
      showToast('success', 'नया नोटिस लाइव टिकर पट्टी पर जोड़ दिया गया है!');
    } catch (err) {
      showToast(
        'error',
        `नोटिस सेव नहीं हो पाया: ${extractFirestoreErrorMessage(err, 'कृपया दोबारा प्रयास करें।')}`,
        { persistent: true }
      );
    } finally {
      setIsSavingNotice(false);
    }
  };

  // === Handlers: Trending Slots & Live Bell Notifications ===
  const handleLiveNotifSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingLiveNotif) return;
    if (!liveNotifForm.title.trim()) {
      showToast('error', 'कृपया नोटिफिकेशन या ट्रेंडिंग अपडेट का शीर्षक (Title) लिखें।');
      return;
    }
    const normalizedLinkUrl = normalizeInputUrl(liveNotifForm.linkUrl);
    if (normalizedLinkUrl && !isSafeHttpUrl(normalizedLinkUrl)) {
      showToast('error', 'Important Link / PDF लिंक https:// या http:// से शुरू होना चाहिए।');
      return;
    }

    const defaultActionLabel =
      liveNotifForm.tag === 'Result'
        ? 'View Result'
        : liveNotifForm.tag === 'Admit Card'
          ? 'Download'
          : liveNotifForm.tag === 'Study Material'
            ? 'Open PDF'
            : 'View';

    const existing = editingNotifId
      ? liveNotifications.find((n) => n.id === editingNotifId)
      : undefined;
    const now = Date.now();
    const shouldRecomputeExpiry =
      !existing ||
      existing.expiryDuration !== liveNotifForm.expiryDuration ||
      (liveNotifForm.showInTrending && isTrendingExpired(existing, now)) ||
      existing.expiresAt === undefined;

    const computedExpiresAt = shouldRecomputeExpiry
      ? computeExpiresAt(liveNotifForm.expiryDuration, now)
      : existing.expiresAt;

    const payload: LiveNotificationItem = {
      id: editingNotifId ?? `notif-custom-${now}`,
      title: liveNotifForm.title.trim(),
      tag: liveNotifForm.tag,
      targetCategory: liveNotifForm.targetCategory,
      date: liveNotifForm.date || getTodayIsoDate(),
      linkUrl: normalizedLinkUrl || undefined,
      actionLabel: liveNotifForm.actionLabel.trim() || defaultActionLabel,
      materialId:
        liveNotifForm.tag === 'Study Material' && liveNotifForm.materialId
          ? liveNotifForm.materialId
          : undefined,
      description: liveNotifForm.description.trim() || undefined,
      publishedToBell: liveNotifForm.publishedToBell,
      showInTrending: liveNotifForm.showInTrending,
      trendingBadge: liveNotifForm.trendingBadge,
      trendingOrder: existing?.trendingOrder ?? 0,
      expiryDuration: liveNotifForm.expiryDuration,
      createdAt: existing?.createdAt ?? now,
      expiresAt: computedExpiresAt,
      isUserAdded: true,
    };

    setIsSavingLiveNotif(true);
    try {
      await onSaveLiveNotification(payload, Boolean(editingNotifId));
      const destinationParts: string[] = [];
      if (payload.showInTrending) destinationParts.push('होम पेज Trending');
      if (payload.publishedToBell) destinationParts.push('ऊपर वाली घंटी (Bell)');
      showToast(
        'success',
        editingNotifId
          ? `"${payload.title}" सफलतापूर्वक अपडेट हो गया!`
          : destinationParts.length > 0
            ? `"${payload.title}" लाइव हो गया: ${destinationParts.join(' और ')} पर!`
            : `"${payload.title}" ड्राफ्ट के रूप में सेव हो गया।`
      );
      setLiveNotifForm({ ...EMPTY_LIVE_NOTIF_FORM, date: getTodayIsoDate() });
      setEditingNotifId(null);
    } catch (err) {
      showToast(
        'error',
        `नोटिफिकेशन सेव नहीं हो पाया: ${extractFirestoreErrorMessage(err, 'कृपया दोबारा प्रयास करें।')}`,
        { persistent: true }
      );
    } finally {
      setIsSavingLiveNotif(false);
    }
  };

  const handleEditLiveNotif = (item: LiveNotificationItem) => {
    setEditingNotifId(item.id);
    setLiveNotifForm({
      id: item.id,
      title: item.title,
      tag: item.tag,
      targetCategory: item.targetCategory,
      date: item.date,
      linkUrl: item.linkUrl ?? '',
      actionLabel: item.actionLabel ?? '',
      materialId: item.materialId ?? '',
      description: item.description ?? '',
      publishedToBell: item.publishedToBell,
      showInTrending: item.showInTrending !== false,
      trendingBadge: inferTrendingBadge(item),
      expiryDuration: item.expiryDuration ?? '72h',
    });
    scrollAdminToTop();
    showToast('success', `"${item.title}" एडिट के लिए खुल गया — बदलाव करके Update Trending & Bell Entry दबाएं।`);
  };

  // === Handlers: Exam Results & Links ===
  const handleResultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingResult) return;
    const normalizedOfficialUrl = normalizeInputUrl(resultForm.officialUrl);
    if (!resultForm.title.trim() || !resultForm.boardOrExam.trim() || !normalizedOfficialUrl) {
      showToast('error', 'कृपया Result Title, Board/Exam और Official Result URL जरूर भरें।');
      return;
    }
    if (!isSafeHttpUrl(normalizedOfficialUrl)) {
      showToast('error', 'सरकारी / बोर्ड वेबसाइट का लिंक https:// या http:// से शुरू होना चाहिए।');
      return;
    }

    const isGovt = resultForm.category === 'Govt Job';
    const isCollegeRes = resultForm.category === 'College';
    const payload: ExamResultItem = {
      id: editingResultId ?? `res-custom-${Date.now()}`,
      title: resultForm.title.trim(),
      category: resultForm.category,
      university: isCollegeRes && resultForm.university ? resultForm.university : undefined,
      boardOrExam: resultForm.boardOrExam.trim(),
      govtType: isGovt ? resultForm.govtType : undefined,
      govtState: isGovt && resultForm.govtType === 'State' ? resultForm.govtState : undefined,
      govtPost: isGovt && resultForm.govtPost ? resultForm.govtPost : undefined,
      classLevel: isGovt ? 'Recruitment' : resultForm.classLevel.trim() || 'N/A',
      year: resultForm.year.trim() || '2026',
      officialUrl: normalizedOfficialUrl,
      status: resultForm.status,
      itemType: resultForm.itemType,
      isNew: resultForm.isNew,
      updatedNote: resultForm.updatedNote.trim() || 'Official Portal Link · Admin Added',
      publishedDate: resultForm.publishedDate.trim() || getTodayIsoDate(),
      description: resultForm.description.trim() || undefined,
      isUserAdded: true,
    };

    setIsSavingResult(true);
    try {
      await onSaveResult(payload, Boolean(editingResultId));
      showToast(
        'success',
        editingResultId
          ? `"${payload.title}" सफलतापूर्वक अपडेट हो गया!`
          : `"${payload.title}" रिज़ल्ट पेज पर लाइव जोड़ दिया गया है!`
      );
      setResultForm({ ...EMPTY_RESULT_FORM, publishedDate: getTodayIsoDate() });
      setEditingResultId(null);
    } catch (err) {
      showToast(
        'error',
        `रिज़ल्ट लिंक सेव नहीं हो पाया: ${extractFirestoreErrorMessage(err, 'कृपया दोबारा प्रयास करें।')}`,
        { persistent: true }
      );
    } finally {
      setIsSavingResult(false);
    }
  };

  const handleEditResult = (r: ExamResultItem) => {
    const inferredGovtRes = resolveResultGovtMeta(r);
    setEditingResultId(r.id);
    setResultForm({
      id: r.id,
      title: r.title,
      category: r.category,
      university: r.category === 'College' ? resolveResultCollegeUniversity(r) : '',
      boardOrExam: r.boardOrExam,
      govtType: r.govtType ?? (r.govtState ? 'State' : 'Central'),
      govtState: r.govtState ?? 'Delhi',
      govtBodyId: inferredGovtRes.bodyId,
      govtPost: inferredGovtRes.govtPost,
      classLevel: r.classLevel,
      year: r.year,
      officialUrl: r.officialUrl,
      status: r.status,
      itemType: r.itemType ?? 'Result',
      isNew: Boolean(r.isNew),
      updatedNote: r.updatedNote ?? '',
      publishedDate: r.publishedDate ?? getTodayIsoDate(),
      description: r.description ?? '',
    });
    scrollAdminToTop();
    showToast('success', `"${r.title}" एडिट के लिए खुल गया — बदलाव करके Update Result Link दबाएं।`);
  };

  // === Handlers: Daily Current Affairs ===
  const handleCaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingCa) return;
    if (!caForm.date.trim() || !caForm.title.trim() || !caForm.summary.trim()) {
      showToast('error', 'कृपया Date, Headline/Title और Summary जरूर भरें।');
      return;
    }

    const payload: CurrentAffairsItem = {
      id: editingCaId ?? `ca-custom-${Date.now()}`,
      date: caForm.date.trim(),
      title: caForm.title.trim(),
      category: caForm.category,
      summary: caForm.summary.trim(),
      examTip: caForm.examTip.trim() || undefined,
      isUserAdded: true,
    };

    setIsSavingCa(true);
    try {
      await onSaveCurrentAffairs(payload, Boolean(editingCaId));
      showToast(
        'success',
        editingCaId
          ? 'करंट अफेयर्स अपडेट हो गया है!'
          : 'नया करंट अफेयर्स सफलतापूर्वक प्रकाशित हो गया!'
      );
      setCaForm({ ...EMPTY_CA_FORM, date: getTodayIsoDate() });
      setEditingCaId(null);
    } catch (err) {
      showToast(
        'error',
        `करंट अफेयर्स सेव नहीं हो पाया: ${extractFirestoreErrorMessage(err, 'कृपया दोबारा प्रयास करें।')}`,
        { persistent: true }
      );
    } finally {
      setIsSavingCa(false);
    }
  };

  const handleEditCa = (item: CurrentAffairsItem) => {
    setEditingCaId(item.id);
    setCaForm({
      id: item.id,
      date: item.date,
      title: item.title,
      category: item.category,
      summary: item.summary,
      examTip: item.examTip ?? '',
    });
    scrollAdminToTop();
    showToast('success', `"${item.title}" एडिट के लिए खुल गया — बदलाव करके Update Current Affairs दबाएं।`);
  };

  // === Handlers: Interactive Graphs, Science Simulators & Geography Figures ===
  const handleGraphSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!graphForm.title.trim()) {
      showToast('error', 'कृपया Graph / Figure का Title लिखें।');
      return;
    }
    const normalizedExternalUrl = normalizeInputUrl(graphForm.externalUrl);
    if (normalizedExternalUrl && !isSafeHttpUrl(normalizedExternalUrl)) {
      showToast('error', 'External URL https:// या http:// से शुरू होना चाहिए।');
      return;
    }
    const normalizedDiagramImg = normalizeInputUrl(graphForm.diagramImageUrl);
    if (normalizedDiagramImg && !isSafeHttpUrl(normalizedDiagramImg)) {
      showToast('error', 'Diagram / Map Image URL https:// या http:// से शुरू होना चाहिए।');
      return;
    }
    const normalizedModel3dUrl = normalizeInputUrl(graphForm.model3dUrl);
    if (graphForm.figureKind === '3d-model') {
      if (
        !normalizedModel3dUrl ||
        !isSafeHttpUrl(normalizedModel3dUrl) ||
        !/^https:\/\//i.test(normalizedModel3dUrl)
      ) {
        showToast('error', '3D model के लिए https:// से शुरू होने वाला मान्य URL (.glb) डालना ज़रूरी है।');
        return;
      }
    }

    const isInteractive = graphForm.destination === 'interactive-graphs';
    const isGeography = graphForm.destination === 'geography-charts';
    const parsedKeyPoints = graphForm.keyPointsText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: InteractiveGraphItem = {
      id: editingGraphId ?? `graph-custom-${Date.now()}`,
      title: graphForm.title.trim(),
      subtitle:
        graphForm.subtitle.trim() ||
        (isInteractive
          ? `${graphForm.graphSubject === 'mathematics' ? 'Mathematics' : 'Economics'} interactive simulator`
          : isGeography
            ? 'Geography figure, map & branded PDF reference'
            : `${graphForm.scienceBranch.charAt(0).toUpperCase() + graphForm.scienceBranch.slice(1)} interactive simulator`),
      destination: graphForm.destination,
      graphSubject: isInteractive ? graphForm.graphSubject : undefined,
      studyMotive: isInteractive || isGeography ? graphForm.studyMotive : undefined,
      scienceBranch: graphForm.destination === 'science' ? graphForm.scienceBranch : undefined,
      figureKind:
        isGeography || graphForm.figureKind !== 'interactive-graph'
          ? graphForm.figureKind
          : undefined,
      plotterPreset: graphForm.plotterPreset,
      formulaLabel: graphForm.formulaLabel.trim() || undefined,
      diagramImageUrl:
        isGeography || graphForm.figureKind === '3d-model' || graphForm.figureKind === 'figure-diagram'
          ? normalizedDiagramImg || undefined
          : undefined,
      model3dUrl:
        graphForm.figureKind === '3d-model' ? normalizedModel3dUrl : undefined,
      keyPoints: isGeography && parsedKeyPoints.length > 0 ? parsedKeyPoints : undefined,
      schoolNote: isInteractive || isGeography ? graphForm.schoolNote.trim() || undefined : undefined,
      collegeNote: isInteractive || isGeography ? graphForm.collegeNote.trim() || undefined : undefined,
      competitiveNote:
        isInteractive || isGeography ? graphForm.competitiveNote.trim() || undefined : undefined,
      generalNote: graphForm.generalNote.trim() || undefined,
      externalUrl: normalizedExternalUrl || undefined,
      isUserAdded: true,
    };

    try {
      await onSaveGraph(payload, Boolean(editingGraphId));
      showToast(
        'success',
        editingGraphId
          ? 'ग्राफ / डायग्राम सफलतापूर्वक अपडेट हो गया!'
          : isInteractive
            ? `नया ग्राफ ${graphForm.graphSubject === 'mathematics' ? 'Maths' : 'Economics'} में लाइव हो गया!`
            : isGeography
              ? `नया Geography डायग्राम लाइव जोड़ दिया गया!`
              : `नया सिम्युलेटर Science (${graphForm.scienceBranch}) में लाइव हो गया!`
      );
      setGraphForm(EMPTY_GRAPH_FORM);
      setEditingGraphId(null);
    } catch (err) {
      showToast(
        'error',
        `ग्राफ सेव नहीं हो पाया: ${extractFirestoreErrorMessage(err, 'कृपया दोबारा प्रयास करें।')}`,
        { persistent: true }
      );
    }
  };

  const handleEditGraph = (g: InteractiveGraphItem) => {
    setEditingGraphId(g.id);
    setGraphForm({
      id: g.id,
      title: g.title,
      subtitle: g.subtitle,
      destination: g.destination,
      graphSubject: g.graphSubject ?? 'mathematics',
      studyMotive: g.studyMotive ?? 'all',
      scienceBranch: g.scienceBranch ?? 'physics',
      figureKind:
        g.figureKind ??
        (g.destination === 'geography-charts' ? 'figure-diagram' : 'interactive-graph'),
      plotterPreset: g.plotterPreset,
      formulaLabel: g.formulaLabel ?? '',
      diagramImageUrl: g.diagramImageUrl ?? '',
      model3dUrl: g.model3dUrl ?? '',
      keyPointsText: (g.keyPoints ?? []).join('\n'),
      schoolNote: g.schoolNote ?? '',
      collegeNote: g.collegeNote ?? '',
      competitiveNote: g.competitiveNote ?? '',
      generalNote: g.generalNote ?? '',
      externalUrl: g.externalUrl ?? '',
    });
    scrollAdminToTop();
    showToast('success', `"${g.title}" एडिट के लिए खुल गया — बदलाव करके Update Item दबाएं।`);
  };

  // === Handlers: Import / Export ===
  const handleExportBackup = async () => {
    if (isExportingBackup) return;
    setIsExportingBackup(true);
    try {
      const pdfsMap = await exportAllIndexedDbPdfsAsDataUrls(materials);
      const { jsonString, downloadTriggered } = exportBackupJson(
        materials,
        quizzes,
        notices,
        results,
        currentAffairs,
        noteRequests,
        liveNotifications,
        customGraphs,
        adsenseConfig,
        computerGuides,
        pdfsMap,
        siteSettings
      );
      const inIframe = typeof window !== 'undefined' && window.self !== window.top;
      if (!downloadTriggered || inIframe) {
        setExportFallbackModal({ json: jsonString, copied: false });
      }
      showToast(
        'success',
        downloadTriggered
          ? `बैकअप फ़ाइल (studygrid-backup.json) तैयार हो गई (${materials.length} नोट्स, ${liveNotifications.length} अलर्ट)।`
          : 'डाउनलोड अपने-आप नहीं हुआ — नीचे खुले बॉक्स से Copy JSON करके सेव कर लें।'
      );
    } catch {
      showToast('error', 'बैकअप फ़ाइल नहीं बन सकी। कृपया दोबारा प्रयास करें।');
    } finally {
      setIsExportingBackup(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const result = parseAndValidateBackup(String(reader.result ?? ''));
      if (result.ok) {
        try {
          const restoredPdfs = await restoreIndexedDbPdfsFromBackup(result.data.pdfs);
          const importReport = await onImportBackup(result.data);
          const draftCount = result.data.materials.filter((m) => m.isPublished === false).length;
          const draftSummary = draftCount > 0 ? ` (${draftCount} ड्राफ्ट सुरक्षित)` : '';

          if (importReport && importReport.failed.length > 0) {
            const okPart =
              importReport.succeeded.length > 0
                ? `सफल: ${importReport.succeeded.map((s) => `${s.label} (${s.count})`).join(', ')}। `
                : '';
            const failPart = `असफल: ${importReport.failed.map((f) => `${f.label} — ${f.error}`).join(' | ')}`;
            showToast('error', `बैकअप अधूरा इम्पोर्ट हुआ — ${okPart}${failPart}`, {
              persistent: true,
            });
          } else {
            showToast(
              'success',
              `बैकअप सफलतापूर्वक लोड हो गया: ${result.data.materials.length} नोट्स${draftSummary}, ${restoredPdfs} PDF, ${result.data.liveNotifications.length} अलर्ट, ${result.data.quizzes.length} सवाल।`
            );
          }
        } catch (err) {
          const msg = extractFirestoreErrorMessage(
            err,
            'बैकअप डेटा Firestore में सेव नहीं हो पाया।'
          );
          showToast('error', `इम्पोर्ट में त्रुटि: ${msg}`, { persistent: true });
        }
      } else {
        showToast('error', result.error);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.onerror = () => {
      showToast('error', 'चुनी हुई JSON बैकअप फ़ाइल पढ़ी नहीं जा सकी।');
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const existingBookTitles = Array.from(
    new Set(
      materials
        .map((m) => m.bookTitle?.trim())
        .filter((title): title is string => Boolean(title))
    )
  ).sort((a, b) => a.localeCompare(b));

  const filteredMaterials = materials.filter((m) => {
    const q = matSearch.trim().toLowerCase();
    if (!q) return true;
    return `${m.title} ${m.bookTitle ?? ''} ${m.chapterTitle ?? ''} ${m.boardOrExam} ${m.subject} ${m.medium} ${m.resourceType} ${m.classLevel}`
      .toLowerCase()
      .includes(q);
  });

  const visibleMaterialsAdmin = filteredMaterials.slice(0, matVisibleCount);
  const visibleQuizzesAdmin = quizzes.slice(0, quizVisibleCount);

  const filteredResultsAdmin = results.filter((r) => {
    const q = resultSearch.trim().toLowerCase();
    if (!q) return true;
    return `${r.title} ${r.boardOrExam} ${r.category} ${r.classLevel} ${r.year} ${r.status}`
      .toLowerCase()
      .includes(q);
  });

  const activeNoticesCount = notices.filter((n) => n.active).length;

  const inputClass =
    'w-full h-10 px-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]';

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1324] text-slate-900 dark:text-slate-100">
      {/* Top Admin Header */}
      <header className="relative z-20 sm:sticky sm:top-0 sm:z-40 bg-[#102A56] text-white border-b border-[#1D3E7A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF" />
                <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" fill="#14B8A6" />
                <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#93C5FD" />
                <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF" />
              </svg>
            </span>
            <div>
              <h1 className="font-display font-bold text-base sm:text-lg leading-tight">
                StudyGrid Admin Dashboard
              </h1>
              <p className="text-[11px] text-blue-200">
                Changes save immediately &amp; update the live site
              </p>
            </div>
          </div>

          {/* Portability, Preview Mode Switch & Logout Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Live Mode: Auto-Hide Empty Sections Toggle Switch (OFF = Preview/Testing, ON = Public Live Mode) */}
            <button
              type="button"
              role="switch"
              aria-checked={!showEmptySections}
              onClick={async () => {
                const nextShowEmpty = !showEmptySections;
                try {
                  await onToggleShowEmptySections(nextShowEmpty);
                  showToast(
                    'success',
                    nextShowEmpty
                      ? 'Live Mode बंद है (Preview Mode) — अब खाली सेक्शन और 0-फ़ाइल वाले कार्ड भी दिखेंगे।'
                      : 'Live Mode चालू है (Public Mode) — अब बिना फ़ाइल वाले खाली सेक्शन छात्रों को नहीं दिखेंगे।'
                  );
                } catch (err) {
                  showToast(
                    'error',
                    extractFirestoreErrorMessage(
                      err,
                      'सेटिंग Firestore में सेव नहीं हो सकी। कृपया दोबारा कोशिश करें।'
                    ),
                    { persistent: true }
                  );
                }
              }}
              className={`inline-flex items-center gap-2.5 px-3 min-h-[40px] py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${
                showEmptySections
                  ? 'bg-slate-800/80 border-slate-500/60 text-slate-100 hover:bg-slate-700/80'
                  : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/30'
              }`}
              title="Toggle Live Mode"
            >
              <span>
                Live Mode:{' '}
                <strong className={showEmptySections ? 'font-bold text-amber-300' : 'font-bold text-emerald-300'}>
                  {showEmptySections ? 'OFF' : 'ON'}
                </strong>
              </span>
              <span
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  !showEmptySections ? 'bg-emerald-400' : 'bg-slate-500/80'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                    !showEmptySections ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              disabled={isExportingBackup}
              onClick={() => {
                void handleExportBackup();
              }}
              className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-60 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExportingBackup ? 'बैकअप बन रहा है...' : 'बैकअप डाउनलोड (Export)'}</span>
            </button>

            <label className="relative inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation">
              <Upload className="w-3.5 h-3.5" />
              <span>बैकअप अपलोड (Import)</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf,application/json,.json,*/*"
                onChange={handleImportFile}
                className="sr-only"
                aria-label="Import StudyGrid JSON backup file"
              />
            </label>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>लॉगआउट व वेबसाइट देखें</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 pb-24 space-y-6">
        {/* Firebase Firestore Live Sync & Admin Auth Banner */}
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
            isFirebaseAdminReady
              ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Cloud className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {isFirebaseAdminReady ? (
                <>
                  <strong>Firestore Live Sync Active</strong> (collection:{' '}
                  <code className="font-mono">study_materials</code> · Verified Admin:{' '}
                  <span className="font-semibold">{firebaseAdminEmail || 'Google Admin'}</span>)
                </>
              ) : (
                <>
                  <strong>Firestore Read-Only Session:</strong> Sign in with your verified Google Admin account to publish, edit, or delete materials in{' '}
                  <code className="font-mono">study_materials</code>.
                </>
              )}
            </span>
          </div>
          {!isFirebaseAdminReady && onGoogleAdminSignIn && (
            <button
              type="button"
              disabled={googleConnecting}
              onClick={async () => {
                setGoogleConnecting(true);
                try {
                  const res = await onGoogleAdminSignIn();
                  if (res.ok) {
                    showToast('success', 'Google Admin जुड़ गया है — अब आप सभी चीज़ें सेव और बदल सकते हैं!');
                  } else {
                    showToast('error', res.reason || 'Google Admin लॉगिन पूरा नहीं हो पाया। कृपया दोबारा कोशिश करें।');
                  }
                } finally {
                  setGoogleConnecting(false);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shrink-0 disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{googleConnecting ? 'जुड़ रहा है...' : 'Google Admin लॉगिन करें'}</span>
            </button>
          )}
        </div>

        {!storageWritable && (
          <div
            role="status"
            className="rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex items-start gap-2.5 border bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Browser localStorage is restricted in this preview window — study materials sync live via Firestore, and UI settings use in-memory fallback.
            </span>
          </div>
        )}

        {/* Viewport-Pinned Toast Banner (Always Visible While Scrolled on Mobile & Desktop) */}
        {statusBanner && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-4 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-6 z-[70] sm:max-w-lg rounded-xl px-4 py-3.5 text-xs sm:text-sm font-semibold flex items-start justify-between gap-3 border shadow-2xl pointer-events-auto ${
              statusBanner.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-rose-600 text-white border-rose-500'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {statusBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="space-y-2 min-w-0">
                <p className="leading-snug">{statusBanner.msg}</p>
                {statusBanner.actionMaterial && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = statusBanner.actionMaterial;
                        if (!target) return;
                        if (onViewMaterialOnSite) {
                          onViewMaterialOnSite(target);
                        } else {
                          onPreviewMaterial(target);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-emerald-700 hover:bg-emerald-50 text-xs font-bold transition-colors cursor-pointer touch-manipulation shadow-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View on Site</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (statusBanner.actionMaterial) {
                          onPreviewMaterial(statusBanner.actionMaterial);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700/70 hover:bg-emerald-700 text-white border border-white/25 text-xs font-semibold transition-colors cursor-pointer touch-manipulation"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview PDF</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-white/20 shrink-0 cursor-pointer touch-manipulation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Live KPI Summary Strip */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Materials</p>
              <p className="font-display font-extrabold text-xl text-[#102A56] dark:text-white tabular-nums mt-0.5">
                {materials.length}
              </p>
            </div>
            <BookOpen className="w-5 h-5 text-[#2563EB] shrink-0" />
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Quiz MCQs</p>
              <p className="font-display font-extrabold text-xl text-[#102A56] dark:text-white tabular-nums mt-0.5">
                {quizzes.length}
              </p>
            </div>
            <ClipboardList className="w-5 h-5 text-[#14B8A6] shrink-0" />
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Live Bell Alerts</p>
              <p className="font-display font-extrabold text-xl text-[#102A56] dark:text-white tabular-nums mt-0.5">
                {liveNotifications.filter((n) => n.publishedToBell).length}/{liveNotifications.length}
              </p>
            </div>
            <Bell className="w-5 h-5 text-[#2563EB] shrink-0" />
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Exam Results</p>
              <p className="font-display font-extrabold text-xl text-[#102A56] dark:text-white tabular-nums mt-0.5">
                {results.length}
              </p>
            </div>
            <Award className="w-5 h-5 text-[#14B8A6] shrink-0" />
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Current Affairs</p>
              <p className="font-display font-extrabold text-xl text-[#102A56] dark:text-white tabular-nums mt-0.5">
                {currentAffairs.length}
              </p>
            </div>
            <Newspaper className="w-5 h-5 text-[#2563EB] shrink-0" />
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Requests</p>
              <p className="font-display font-extrabold text-xl text-[#102A56] dark:text-white tabular-nums mt-0.5">
                {noteRequests.filter((r) => r.status === 'Pending').length}/{noteRequests.length}
              </p>
            </div>
            <Inbox className="w-5 h-5 text-[#14B8A6] shrink-0" />
          </div>
        </div>

        {/* Navigation Tabs: 2-column grid on mobile, wrap row on desktop */}
        <div
          className="grid grid-cols-2 sm:flex sm:flex-wrap p-1.5 rounded-xl bg-slate-200/80 dark:bg-slate-800/90 gap-1.5"
          role="tablist"
          aria-label="Admin content management tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'materials'}
            onClick={() => handleSelectTab('materials')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'materials'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>नोट्स / PDF जोड़ें (Notes)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quizzes'}
            onClick={() => handleSelectTab('quizzes')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'quizzes'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>क्विज़ जोड़ें (Quizzes)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notices'}
            onClick={() => handleSelectTab('notices')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'notices'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span>नोटिस और अलर्ट (Alerts)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'results'}
            onClick={() => handleSelectTab('results')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'results'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>रिज़ल्ट लिंक (Results)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'current-affairs'}
            onClick={() => handleSelectTab('current-affairs')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'current-affairs'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <Newspaper className="w-4 h-4 shrink-0" />
            <span>करंट अफेयर्स (GK Updates)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'requests'}
            onClick={() => handleSelectTab('requests')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'requests'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <Inbox className="w-4 h-4 shrink-0" />
            <span>
              छात्रों की मांग (Requests · {noteRequests.filter((r) => r.status === 'Pending').length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'graphs'}
            onClick={() => handleSelectTab('graphs')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'graphs'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <LineChart className="w-4 h-4 shrink-0" />
            <span>
              ग्राफ और डायग्राम (Graphs · {BUILTIN_INTERACTIVE_GRAPHS.length + BUILTIN_SCIENCE_SIMULATORS.length + BUILTIN_GEOGRAPHY_ITEMS.length + customGraphs.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'computer-hub'}
            onClick={() => handleSelectTab('computer-hub')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'computer-hub'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <Monitor className="w-4 h-4 shrink-0" />
            <span>कंप्यूटर गाइड (Computer · {computerGuides.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'manage-content'}
            onClick={() => handleSelectTab('manage-content')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'manage-content'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>
              कंटेंट संभालें (Manage · {siteSettings.hiddenItemIds.length} छिपे)
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'adsense-cloud'}
            onClick={() => handleSelectTab('adsense-cloud')}
            className={`inline-flex items-center gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 text-left cursor-pointer touch-manipulation ${
              activeTab === 'adsense-cloud'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-[#102A56]'
            }`}
          >
            <Cloud className="w-4 h-4 shrink-0" />
            <span>सेटिंग्स और विज्ञापन (Settings)</span>
          </button>
        </div>

        {/* === TAB 1: MANAGE STUDY MATERIALS & PDFs === */}
        {activeTab === 'materials' && (
          <div className="space-y-6">
            <TabStepGuide
              title="नए नोट्स या PDF जोड़ने के 3 आसान चरण"
              steps={[
                'ऊपर शीर्षक (Title *), विषय (Subject *) और प्रकार (Resource Type *) चुनें।',
                'Google Drive लिंक पेस्ट करें (या केवल टेक्स्ट नोट्स के लिए नीचे पाठ लिखें)।',
                'नीचे "Add Study Material" (या "Update Material") बटन दबाकर वेबसाइट पर लाइव करें।',
              ]}
            />
            <form
              noValidate
              onSubmit={handleMaterialSubmit}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
                  {editingMatId ? 'नोट्स / PDF बदलें (Edit Material)' : 'नया स्टडी मटेरियल या PDF लिंक जोड़ें'}
                </h2>
                {editingMatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMatId(null);
                      setMatForm(EMPTY_MATERIAL_FORM);
                      setResourceTypeError('');
                      setMatSaveError('');
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    बदलाव रद्द करें (Cancel Edit)
                  </button>
                )}
              </div>

              {lastPublishedBanner && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-emerald-900 dark:text-emerald-100"
                >
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-snug">{lastPublishedBanner.msg}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (onViewMaterialOnSite) {
                          onViewMaterialOnSite(lastPublishedBanner.material);
                        } else {
                          onPreviewMaterial(lastPublishedBanner.material);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer touch-manipulation"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View on Site</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLastPublishedBanner(null)}
                      aria-label="Dismiss saved confirmation"
                      className="p-1.5 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900/50 cursor-pointer touch-manipulation"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="m-title" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Title *
                  </label>
                  <input
                    id="m-title"
                    type="text"
                    required
                    value={matForm.title}
                    onChange={(e) => setMatForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="उदा. CBSE Class 12 Physics — Ray Optics Formula Sheet"
                    className={inputClass}
                  />
                  <FieldHelp>छात्रों को कार्ड पर यही मुख्य नाम दिखेगा।</FieldHelp>
                </div>

                <div>
                  <label htmlFor="m-cat" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    id="m-cat"
                    value={matForm.category}
                    onChange={(e) => {
                      const nextCat = e.target.value as StudyCategory;
                      setMatForm((f) => ({
                        ...f,
                        category: nextCat,
                        scope:
                          nextCat === 'Govt Jobs'
                            ? f.govtType === 'State'
                              ? 'State'
                              : 'National'
                            : f.scope,
                        classLevel:
                          nextCat === 'School'
                            ? f.classLevel === 'N/A'
                              ? 'Class 10'
                              : f.classLevel
                            : 'N/A',
                        collegeGroup: nextCat === 'College' ? 'Engineering & Tech' : f.collegeGroup,
                        boardOrExam:
                          nextCat === 'Govt Jobs'
                            ? f.govtType === 'State'
                              ? STATE_GOVT_EXAMS_BY_STATE[f.govtState]?.[0] ?? 'DSSSB'
                              : 'SSC MTS / CGL'
                            : nextCat === 'Entrance'
                              ? 'JEE Main & Adv'
                              : nextCat === 'College'
                                ? 'B.Tech / B.E.'
                                : 'CBSE',
                        subject:
                          nextCat === 'College'
                            ? getCollegeCourseSubjects('B.Tech / B.E.', 'Engineering & Tech')[0]
                            : f.subject,
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="School">School Education</option>
                    <option value="Entrance">Entrance Exams (JEE / NEET / CUET)</option>
                    <option value="Govt Jobs">Govt Job Exams (Central / State)</option>
                    <option value="College">College &amp; University (Post-12th Courses)</option>
                  </select>
                  <FieldHelp>तय करें कि यह किस सेक्शन (School, Entrance, Govt Jobs या College) में दिखेगा।</FieldHelp>
                </div>

                {matForm.category === 'Govt Jobs' ? (
                  <div className="md:col-span-2 lg:col-span-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#102A56] dark:text-blue-200 mb-3">
                      Govt Job Exams — Exam Body → Post / Group → Material Type
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {/* 1. Exam Body */}
                      <div>
                        <label
                          htmlFor="m-govt-body"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          1. Exam Body *
                        </label>
                        <select
                          id="m-govt-body"
                          value={matForm.govtBodyId}
                          onChange={(e) => {
                            const nextBodyId = e.target.value as GovtExamBodyId;
                            const body =
                              GOVT_EXAM_BODIES.find((b) => b.id === nextBodyId) ??
                              GOVT_EXAM_BODIES[0];
                            const firstPost = body.posts[0];
                            const supportsCurrentScope = body.scopes.includes(matForm.govtType);
                            const nextGovtType: GovtType = supportsCurrentScope
                              ? matForm.govtType
                              : body.scopes[0];
                            setMatForm((f) => ({
                              ...f,
                              govtBodyId: nextBodyId,
                              govtType: nextGovtType,
                              scope: nextGovtType === 'State' ? 'State' : 'National',
                              boardOrExam: body.boardKey,
                              govtPost: firstPost.name,
                              jobGroup: firstPost.defaultJobGroup,
                            }));
                          }}
                          className={inputClass}
                        >
                          {GOVT_EXAM_BODIES.map((body) => (
                            <option key={body.id} value={body.id}>
                              {body.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 2. Govt Scope (Central vs State) */}
                      <div>
                        <label
                          htmlFor="m-govt-scope"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          2. Govt Level *
                        </label>
                        <select
                          id="m-govt-scope"
                          value={matForm.govtType}
                          onChange={(e) => {
                            const nextType = e.target.value as GovtType;
                            setMatForm((f) => ({
                              ...f,
                              govtType: nextType,
                              scope: nextType === 'State' ? 'State' : 'National',
                            }));
                          }}
                          className={inputClass}
                        >
                          <option value="Central">Central Govt (All-India)</option>
                          <option value="State">State Govt (6 Focus States)</option>
                        </select>
                      </div>

                      {/* 3. Post / Group */}
                      <div>
                        <label
                          htmlFor="m-govt-post"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          3. Post / Track *
                        </label>
                        <select
                          id="m-govt-post"
                          value={matForm.govtPost}
                          onChange={(e) => {
                            const nextPostName = e.target.value;
                            const body =
                              GOVT_EXAM_BODIES.find((b) => b.id === matForm.govtBodyId) ??
                              GOVT_EXAM_BODIES[0];
                            const matchedPost = body.posts.find((p) => p.name === nextPostName);
                            setMatForm((f) => ({
                              ...f,
                              govtPost: nextPostName,
                              jobGroup: matchedPost?.defaultJobGroup ?? f.jobGroup,
                            }));
                          }}
                          className={inputClass}
                        >
                          {(
                            GOVT_EXAM_BODIES.find((b) => b.id === matForm.govtBodyId)?.posts ?? []
                          ).map((post) => (
                            <option key={post.id} value={post.name}>
                              {post.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 4. Focus State (only when State Govt) */}
                      {matForm.govtType === 'State' && (
                        <div>
                          <label
                            htmlFor="m-govt-state"
                            className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                          >
                            4. Focus State
                          </label>
                          <select
                            id="m-govt-state"
                            value={matForm.govtState}
                            onChange={(e) =>
                              setMatForm((f) => ({ ...f, govtState: e.target.value }))
                            }
                            className={inputClass}
                          >
                            {PRIORITY_INDIAN_STATES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Job Group Tag */}
                      <div>
                        <label
                          htmlFor="m-job-group"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          Job Group
                        </label>
                        <select
                          id="m-job-group"
                          value={matForm.jobGroup}
                          onChange={(e) =>
                            setMatForm((f) => ({ ...f, jobGroup: e.target.value as JobGroup }))
                          }
                          className={inputClass}
                        >
                          <option value="Group A">Group A (Gazetted)</option>
                          <option value="Group B">Group B (Officer)</option>
                          <option value="Group C">Group C (Non-Gazetted / Clerical)</option>
                          <option value="Group D">Group D (Level-1 Support)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : matForm.category === 'College' ? (
                  <div className="md:col-span-2 lg:col-span-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#102A56] dark:text-blue-200 mb-3">
                      College &amp; University — Direct IGNOU &amp; Selected Major Universities (DU, BHU, Allahabad, Lucknow, Patna)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {/* 1. University / Institution */}
                      <div>
                        <label
                          htmlFor="m-college-uni"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          1. University / Institution *
                        </label>
                        <select
                          id="m-college-uni"
                          value={matForm.university}
                          onChange={(e) => {
                            const nextUni = e.target.value as CollegeUniversity;
                            const uniDef = COLLEGE_UNIVERSITIES.find((u) => u.name === nextUni);
                            setMatForm((f) => ({
                              ...f,
                              university: nextUni,
                              scope: uniDef?.scope ?? f.scope,
                            }));
                          }}
                          className={inputClass}
                        >
                          {COLLEGE_UNIVERSITIES.map((uni) => (
                            <option key={uni.id} value={uni.name}>
                              {uni.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 2. Degree Stream / Group */}
                      <div>
                        <label
                          htmlFor="m-college-group"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          2. Degree Stream *
                        </label>
                        <select
                          id="m-college-group"
                          value={matForm.collegeGroup}
                          onChange={(e) => {
                            const nextGroup = e.target.value as CollegeStreamGroup;
                            const firstCourse = COLLEGE_COURSES.find((c) => c.group === nextGroup);
                            const nextCourseName = firstCourse?.name ?? matForm.boardOrExam;
                            const nextSubjects = getCollegeCourseSubjects(nextCourseName, nextGroup);
                            setMatForm((f) => ({
                              ...f,
                              collegeGroup: nextGroup,
                              boardOrExam: nextCourseName,
                              subject: nextSubjects.includes(f.subject)
                                ? f.subject
                                : nextSubjects[0] ?? f.subject,
                            }));
                          }}
                          className={inputClass}
                        >
                          {COLLEGE_STREAM_GROUPS.map((grp) => (
                            <option key={grp} value={grp}>
                              {grp}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 2. Post-12th Course */}
                      <div>
                        <label
                          htmlFor="m-board"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          2. Course / Degree *
                        </label>
                        <select
                          id="m-board"
                          required
                          value={matForm.boardOrExam}
                          onChange={(e) => {
                            const nextCourse = e.target.value;
                            const matched = COLLEGE_COURSES.find((c) => c.name === nextCourse);
                            const nextGroup = matched?.group ?? matForm.collegeGroup;
                            const nextTrack = isCollegeTrackSupportedDegree(nextCourse)
                              ? matForm.collegeTrack
                              : '';
                            const nextSubjects = getCollegeCourseSubjects(
                              nextCourse,
                              nextGroup,
                              nextTrack || 'All'
                            );
                            setMatForm((f) => ({
                              ...f,
                              boardOrExam: nextCourse,
                              collegeGroup: nextGroup,
                              collegeTrack: nextTrack,
                              subject: nextSubjects.includes(f.subject)
                                ? f.subject
                                : nextSubjects[0] ?? f.subject,
                            }));
                          }}
                          className={inputClass}
                        >
                          {COLLEGE_STREAM_GROUPS.map((grp) => (
                            <optgroup key={grp} label={grp}>
                              {COLLEGE_COURSES.filter((c) => c.group === grp).map((course) => (
                                <option key={course.name} value={course.name}>
                                  {course.name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>

                      {/* 2b. Programme / General vs Honours (BA, B.Com, B.Sc) */}
                      {isCollegeTrackSupportedDegree(matForm.boardOrExam) && (
                        <div>
                          <label
                            htmlFor="m-college-track"
                            className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                          >
                            Programme / Honours Track
                          </label>
                          <select
                            id="m-college-track"
                            value={matForm.collegeTrack}
                            onChange={(e) => {
                              const nextTrack = e.target.value as '' | CollegeDegreeTrack;
                              const nextSubjects = getCollegeCourseSubjects(
                                matForm.boardOrExam,
                                matForm.collegeGroup,
                                nextTrack || 'All'
                              );
                              setMatForm((f) => ({
                                ...f,
                                collegeTrack: nextTrack,
                                subject: nextSubjects.includes(f.subject)
                                  ? f.subject
                                  : nextSubjects[0] ?? f.subject,
                              }));
                            }}
                            className={inputClass}
                          >
                            <option value="">Both (Programme / General &amp; Honours)</option>
                            {COLLEGE_DEGREE_TRACKS.map((trk) => (
                              <option key={trk} value={trk}>
                                {matForm.boardOrExam} ({trk})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* 3. Year / Semester */}
                      <div>
                        <label
                          htmlFor="m-year-sem"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          3. Year / Semester
                        </label>
                        <select
                          id="m-year-sem"
                          value={matForm.yearSemester}
                          onChange={(e) =>
                            setMatForm((f) => ({
                              ...f,
                              yearSemester: e.target.value as '' | CollegeYearSemester,
                            }))
                          }
                          className={inputClass}
                        >
                          <option value="">All Years / General</option>
                          {COLLEGE_YEAR_SEMESTERS.map((ys) => (
                            <option key={ys} value={ys}>
                              {ys}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 4. University Scope */}
                      <div>
                        <label
                          htmlFor="m-scope"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          4. University Scope
                        </label>
                        <select
                          id="m-scope"
                          value={matForm.scope}
                          onChange={(e) =>
                            setMatForm((f) => ({ ...f, scope: e.target.value as BoardScope }))
                          }
                          className={inputClass}
                        >
                          <option value="National">National / Central University</option>
                          <option value="State">State University</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <label htmlFor="m-board" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        {matForm.category === 'School'
                          ? 'Board / Curriculum (8 Options) *'
                          : 'Board / Exam *'}
                      </label>
                      {matForm.category === 'School' ? (
                        <select
                          id="m-board"
                          required
                          value={normalizeSchoolBoardName(matForm.boardOrExam)}
                          onChange={(e) => {
                            const nextBoard = e.target.value;
                            const opt = SCHOOL_BOARD_OPTIONS.find((b) => b.name === nextBoard);
                            setMatForm((f) => ({
                              ...f,
                              boardOrExam: nextBoard,
                              scope: opt ? opt.scope : f.scope,
                            }));
                          }}
                          className={inputClass}
                        >
                          {SCHOOL_BOARD_OPTIONS.map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <>
                          <input
                            id="m-board"
                            list="board-suggestions"
                            required
                            value={matForm.boardOrExam}
                            onChange={(e) =>
                              setMatForm((f) => ({ ...f, boardOrExam: e.target.value }))
                            }
                            placeholder="JEE Main & Adv, NEET UG, CUET UG..."
                            className={inputClass}
                          />
                          <datalist id="board-suggestions">
                            {BOARDS_AND_EXAMS.filter(
                              (b) => b.category === matForm.category
                            ).map((b) => (
                              <option key={b.name} value={b.name} />
                            ))}
                          </datalist>
                        </>
                      )}
                    </div>

                    {matForm.category === 'School' && (
                      <div>
                        <label htmlFor="m-class" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Class (Class 1–12)
                        </label>
                        <select
                          id="m-class"
                          value={matForm.classLevel}
                          onChange={(e) => {
                            const nextClass = e.target.value;
                            const nextSubjects = isSeniorSecondaryClass(nextClass)
                              ? STREAM_SUBJECTS_MAP[matForm.stream]
                              : getSchoolClassSubjects(nextClass);
                            setMatForm((f) => ({
                              ...f,
                              classLevel: nextClass,
                              subject:
                                nextSubjects.length > 0 && !nextSubjects.includes(f.subject)
                                  ? nextSubjects[0]
                                  : f.subject,
                            }));
                          }}
                          className={inputClass}
                        >
                          {CLASS_LEVELS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Class 11 & 12 Academic Stream Selector (Auto-shown before Subject) */}
                    {matForm.category === 'School' && isSeniorSecondaryClass(matForm.classLevel) && (
                      <div>
                        <label
                          htmlFor="m-stream"
                          className="block text-xs font-semibold mb-1 text-[#2563EB] dark:text-[#60A5FA]"
                        >
                          Stream (Class 11–12) *
                        </label>
                        <select
                          id="m-stream"
                          value={matForm.stream}
                          onChange={(e) => {
                            const nextStream = e.target.value as AcademicStream;
                            const streamSubs = STREAM_SUBJECTS_MAP[nextStream];
                            setMatForm((f) => ({
                              ...f,
                              stream: nextStream,
                              subject: streamSubs.includes(f.subject) ? f.subject : streamSubs[0],
                            }));
                          }}
                          className={`${inputClass} border-[#2563EB]/60`}
                        >
                          {ACADEMIC_STREAMS.map((st) => (
                            <option key={st} value={st}>
                              {st === 'Arts' ? 'Arts / Humanities' : st}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                )}

                <div>
                  <label htmlFor="m-subject" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Subject *
                  </label>
                  {matForm.category === 'School' ? (() => {
                    const schoolSubs = isSeniorSecondaryClass(matForm.classLevel)
                      ? STREAM_SUBJECTS_MAP[matForm.stream]
                      : getSchoolClassSubjects(matForm.classLevel);
                    const isPreset = schoolSubs.includes(matForm.subject);
                    return (
                      <div className="space-y-2">
                        <select
                          id={isPreset ? 'm-subject' : 'm-subject-preset'}
                          value={isPreset ? matForm.subject : '__custom__'}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === '__custom__') {
                              setMatForm((f) => ({ ...f, subject: '' }));
                            } else {
                              setMatForm((f) => ({ ...f, subject: val }));
                            }
                          }}
                          className={inputClass}
                        >
                          {schoolSubs.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                          <option value="__custom__">Other / Custom Subject...</option>
                        </select>
                        {!isPreset && (
                          <input
                            id="m-subject"
                            required
                            value={matForm.subject}
                            onChange={(e) =>
                              setMatForm((f) => ({ ...f, subject: e.target.value }))
                            }
                            placeholder="Enter custom subject name..."
                            className={inputClass}
                          />
                        )}
                      </div>
                    );
                  })() : (
                    <>
                      <input
                        id="m-subject"
                        list="subject-suggestions"
                        required
                        value={matForm.subject}
                        onChange={(e) => setMatForm((f) => ({ ...f, subject: e.target.value }))}
                        placeholder={
                          matForm.category === 'College'
                            ? getCollegeCourseSubjects(
                                matForm.boardOrExam,
                                matForm.collegeGroup,
                                matForm.collegeTrack || 'All'
                              )
                                .slice(0, 3)
                                .join(', ') + '...'
                            : 'Mathematics, Physics, GK...'
                        }
                        className={inputClass}
                      />
                      <datalist id="subject-suggestions">
                        {(matForm.category === 'Entrance' &&
                          ENTRANCE_EXAM_SUBJECTS[matForm.boardOrExam]
                          ? ENTRANCE_EXAM_SUBJECTS[matForm.boardOrExam]
                          : matForm.category === 'Govt Jobs'
                            ? getGovtExamSyllabusSubjects(matForm.boardOrExam, matForm.govtType)
                            : matForm.category === 'College'
                              ? getCollegeCourseSubjects(
                                  matForm.boardOrExam,
                                  matForm.collegeGroup,
                                  matForm.collegeTrack || 'All'
                                )
                              : SUBJECTS_LIST
                        ).map((s) => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
                    </>
                  )}
                  <FieldHelp>सही विषय चुनें या लिखें ताकि छात्र फ़िल्टर से आसानी से खोज सकें।</FieldHelp>
                </div>

                <div>
                  <label htmlFor="m-type" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Resource Type *
                  </label>
                  <select
                    id="m-type"
                    required
                    aria-invalid={Boolean(resourceTypeError)}
                    aria-describedby={resourceTypeError ? 'm-type-error' : undefined}
                    value={matForm.resourceType}
                    onChange={(e) => {
                      const val = e.target.value as '' | ResourceType;
                      setMatForm((f) => ({ ...f, resourceType: val }));
                      if (val) {
                        setResourceTypeError('');
                      }
                    }}
                    className={`${inputClass} ${
                      resourceTypeError
                        ? 'border-rose-500 dark:border-rose-500 focus:border-rose-500'
                        : !matForm.resourceType
                          ? 'text-slate-500 dark:text-slate-400'
                          : ''
                    }`}
                  >
                    <option value="" disabled>
                      -- Select Resource Type --
                    </option>
                    <option value="Syllabus & Blueprint">Syllabus</option>
                    <option value="Books / Textbooks">Books</option>
                    <option value="Notes">Notes</option>
                    <option value="MCQs">MCQs / Practice Set (Objective Exams)</option>
                    <option value="Sample Paper">Sample Papers / Practice Set</option>
                    <option value="PYQ">PYQ (Previous Year Question Paper)</option>
                    <option value="Formula Sheet">Formula Sheet</option>
                    <option value="Revision Guide">Revision Guide</option>
                    <option value="Assignment Question Paper">Assignment Question Paper</option>
                    <option value="Solved Assignment / Answer Key">Solved Assignment / Answer Key</option>
                  </select>
                  {resourceTypeError && (
                    <p
                      id="m-type-error"
                      role="alert"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{resourceTypeError}</span>
                    </p>
                  )}
                  <FieldHelp>बताएं कि यह नोट्स हैं, किताब है, पेपर (PYQ) है या MCQ सेट।</FieldHelp>
                </div>

                {/* Primary Required PDF / Notes Field: Google Drive Link */}
                <div className="md:col-span-2 lg:col-span-4 rounded-xl border border-[#2563EB]/35 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="m-pdf"
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#102A56] dark:text-white"
                    >
                      <Link2 className="w-4 h-4 text-[#2563EB]" />
                      <span>Google Drive Link {matForm.articleContent.trim() ? '(Optional if Lesson Text Added)' : '*'}</span>
                      <span className="px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-semibold uppercase tracking-wide">
                        {matForm.articleContent.trim() ? 'Text-Only Ready' : 'Primary · Required'}
                      </span>
                    </label>
                    {matForm.pdfUrl.trim() && (
                      <button
                        type="button"
                        onClick={() => setMatForm((f) => ({ ...f, pdfUrl: '' }))}
                        className="inline-flex items-center gap-1 px-2.5 min-h-[32px] py-1 rounded-lg border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer touch-manipulation"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Clear Link</span>
                      </button>
                    )}
                  </div>

                  <input
                    id="m-pdf"
                    type={
                      isIdbPdfUrl(matForm.pdfUrl) ||
                      matForm.pdfUrl.startsWith('data:application/pdf') ||
                      matForm.pdfUrl.startsWith('blob:')
                        ? 'text'
                        : 'url'
                    }
                    required={!matForm.articleContent.trim()}
                    value={matForm.pdfUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMatForm((f) => ({ ...f, pdfUrl: val }));
                      if (matSaveError) setMatSaveError('');
                    }}
                    onPaste={(e) => {
                      const pasted = e.clipboardData?.getData('text') || '';
                      if (!pasted.trim()) return;
                      const res = convertGoogleDriveShareToPreviewUrl(pasted);
                      if (res.isGoogleDrive) {
                        e.preventDefault();
                        setMatForm((f) => ({ ...f, pdfUrl: res.url }));
                        if (matSaveError) setMatSaveError('');
                        if (res.converted) {
                          showToast(
                            'success',
                            'Auto-converted Google Drive share link to direct /preview embed URL!'
                          );
                        }
                      }
                    }}
                    onBlur={() => {
                      const trimmed = matForm.pdfUrl.trim();
                      if (
                        !trimmed ||
                        isIdbPdfUrl(trimmed) ||
                        trimmed.startsWith('data:application/pdf') ||
                        trimmed.startsWith('blob:')
                      ) {
                        return;
                      }
                      const res = convertGoogleDriveShareToPreviewUrl(trimmed);
                      if (res.url !== matForm.pdfUrl) {
                        setMatForm((f) => ({ ...f, pdfUrl: res.url }));
                      }
                    }}
                    placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing (or leave blank for text-only notes)"
                    className={`${inputClass} border-[#2563EB]/40`}
                  />

                  {(() => {
                    const trimmed = matForm.pdfUrl.trim();
                    if (
                      !trimmed ||
                      isIdbPdfUrl(trimmed) ||
                      trimmed.startsWith('data:application/pdf') ||
                      trimmed.startsWith('blob:')
                    ) {
                      return null;
                    }
                    const previewInfo = convertGoogleDriveShareToPreviewUrl(trimmed);
                    if (!previewInfo.isGoogleDrive) return null;
                    return (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 px-3 py-2 text-[11px] text-emerald-800 dark:text-emerald-200">
                        <span className="inline-flex items-center gap-1.5 font-medium break-all">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>
                            Embed Preview Ready:{' '}
                            <code className="font-mono font-semibold">{previewInfo.url}</code>
                          </span>
                        </span>
                      </div>
                    );
                  })()}

                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Paste any Google Drive share link (e.g.{' '}
                    <code className="font-mono">drive.google.com/file/d/FILE_ID/view...</code>) — StudyGrid automatically converts it to{' '}
                    <code className="font-mono">/preview</code> for smooth in-site student viewing. You can also publish text-only notes without a PDF by writing Lesson Content below.
                  </p>

                  {/* Secondary / Optional Text Notes File Upload */}
                  <details className="pt-1 border-t border-blue-200/70 dark:border-blue-900/50">
                    <summary className="text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer select-none py-1 hover:text-[#2563EB] dark:hover:text-[#60A5FA]">
                      Optional: Import Lesson Text from Local File (.txt, .md)
                    </summary>
                    <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-lg bg-white/80 dark:bg-[#0B1324]/80 border border-slate-200 dark:border-slate-700 p-3">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        Load Markdown or plain text notes directly into Lesson Content below. For PDF files, upload to Google Drive and paste the share link above so students on all devices can open them.
                      </p>
                      <label className="relative inline-flex items-center justify-center gap-1.5 px-3 min-h-[36px] py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:border-[#2563EB] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer touch-manipulation shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Choose Text File</span>
                        <input
                          type="file"
                          accept="text/plain,.txt,.md,application/pdf,.pdf"
                          onChange={(e) => {
                            void handleMaterialFileUpload(e);
                          }}
                          className="sr-only"
                          aria-label="Import lesson text from .txt or .md file"
                        />
                      </label>
                    </div>
                  </details>
                </div>

                {/* Full Lesson / Article Content Rich Text Area */}
                <div className="md:col-span-2 lg:col-span-4 space-y-2 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="m-article"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      पूरा पाठ / टेक्स्ट नोट्स (Full Lesson Content — PDF न हो तो यहाँ लिखें)
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => insertLessonSnippet('## Section Heading')}
                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2563EB] hover:text-white transition-colors"
                      >
                        + Heading
                      </button>
                      <button
                        type="button"
                        onClick={() => insertLessonSnippet('### Subheading')}
                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2563EB] hover:text-white transition-colors"
                      >
                        + Subheading
                      </button>
                      <button
                        type="button"
                        onClick={() => insertLessonSnippet('- Key concept point 1\n- Key concept point 2')}
                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2563EB] hover:text-white transition-colors"
                      >
                        + Bullets
                      </button>
                      <button
                        type="button"
                        onClick={() => insertLessonSnippet('> Formula: E = mc²')}
                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2563EB] hover:text-white transition-colors"
                      >
                        + Formula Box
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          insertLessonSnippet(
                            '## Important Questions & Answers\nQ1: State the key theorem or concept.\nA1: Write a concise, exam-ready answer with steps.'
                          )
                        }
                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2563EB] hover:text-white transition-colors"
                      >
                        + Q&amp;A Block
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="m-article"
                    rows={6}
                    value={matForm.articleContent}
                    onChange={(e) => {
                      setMatForm((f) => ({ ...f, articleContent: e.target.value }));
                      if (matSaveError) setMatSaveError('');
                    }}
                    placeholder={`यहाँ पूरे अध्याय के नोट्स लिखें या पेस्ट करें...\n\n## 1. परिचय\nमुख्य नियम और बिंदु लिखें।`}
                    className={`w-full p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border text-sm leading-relaxed text-slate-900 dark:text-white focus:border-[#2563EB] font-sans ${
                      matForm.articleContent.trim().length > MAX_ARTICLE_CONTENT_CHARS
                        ? 'border-rose-500 dark:border-rose-500'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <p className="text-slate-500 dark:text-slate-400">
                      अगर Google Drive लिंक नहीं है तो यहाँ नोट्स लिखकर भी सीधे पब्लिश कर सकते हैं (अधिकतम {MAX_ARTICLE_CONTENT_CHARS.toLocaleString()} अक्षर)।
                    </p>
                    <span
                      className={`font-mono font-semibold ${
                        matForm.articleContent.trim().length > MAX_ARTICLE_CONTENT_CHARS
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {matForm.articleContent.trim().length.toLocaleString()} /{' '}
                      {MAX_ARTICLE_CONTENT_CHARS.toLocaleString()} chars
                    </span>
                  </div>
                  {matForm.articleContent.trim().length > MAX_ARTICLE_CONTENT_CHARS && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        पाठ {MAX_ARTICLE_CONTENT_CHARS.toLocaleString()} अक्षरों की सीमा से{' '}
                        {(
                          matForm.articleContent.trim().length - MAX_ARTICLE_CONTENT_CHARS
                        ).toLocaleString()}{' '}
                        अक्षर ज़्यादा है। कृपया इसे छोटा करें या दो अध्यायों में बाँटें।
                      </span>
                    </div>
                  )}
                </div>

                {/* Collapsible Advanced / Optional Fields */}
                <details
                  open={Boolean(
                    editingMatId &&
                      (matForm.bookTitle ||
                        matForm.summary ||
                        matForm.keyTopicsText ||
                        matForm.diagramUrlsText ||
                        matForm.isOfficialLink)
                  )}
                  className="md:col-span-2 lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1324]/70 p-4"
                >
                  <summary className="cursor-pointer select-none text-xs sm:text-sm font-bold text-[#102A56] dark:text-blue-200 hover:text-[#2563EB]">
                    More options / अधिक विकल्प (माध्यम, वर्ष, किताब व अध्याय, सारांश, डायग्राम)
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                    <div>
                      <label htmlFor="m-medium" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Study Medium
                      </label>
                      <select
                        id="m-medium"
                        value={matForm.medium}
                        onChange={(e) =>
                          setMatForm((f) => ({ ...f, medium: e.target.value as StudyMedium }))
                        }
                        className={inputClass}
                      >
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                      <FieldHelp>नोट्स या PDF की भाषा चुनें (English या Hindi)।</FieldHelp>
                    </div>

                    <div>
                      <label htmlFor="m-year" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Year
                      </label>
                      <input
                        id="m-year"
                        type="text"
                        value={matForm.year}
                        onChange={(e) => setMatForm((f) => ({ ...f, year: e.target.value }))}
                        placeholder="2026"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                      <FieldHelp>किस वर्ष का सिलेबस या पेपर है (जैसे 2026)।</FieldHelp>
                    </div>

                    {matForm.category !== 'Govt Jobs' && matForm.category !== 'College' && (
                      <div>
                        <label htmlFor="m-scope" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Scope
                        </label>
                        <select
                          id="m-scope"
                          value={matForm.scope}
                          onChange={(e) =>
                            setMatForm((f) => ({ ...f, scope: e.target.value as BoardScope }))
                          }
                          className={inputClass}
                        >
                          <option value="National">National</option>
                          <option value="State">State</option>
                        </select>
                        <FieldHelp>राष्ट्रीय बोर्ड के लिए National और राज्य बोर्ड के लिए State चुनें।</FieldHelp>
                      </div>
                    )}

                    <div className="md:col-span-2 lg:col-span-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#102A56] dark:text-blue-200">
                          Book &amp; Chapter Web Reader Manager (किताब और अध्याय जोड़ें)
                        </p>
                        {matForm.category === 'School' &&
                          normalizeSchoolBoardName(matForm.boardOrExam) === NCERT_CURRICULUM_NAME && (
                            <span className="text-[11px] font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
                              CBSE और सभी State Boards में अपने-आप दिखेगा
                            </span>
                          )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                        <div className="lg:col-span-2">
                          <label htmlFor="m-book-title" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200">
                            Book Title (किताब का नाम)
                          </label>
                          <input
                            id="m-book-title"
                            list="book-title-suggestions"
                            type="text"
                            value={matForm.bookTitle}
                            onChange={(e) => {
                              const nextBook = e.target.value;
                              const matchingChapters = materials.filter(
                                (m) =>
                                  m.bookTitle &&
                                  m.bookTitle.trim().toLowerCase() === nextBook.trim().toLowerCase()
                              );
                              const highestCh = matchingChapters.reduce(
                                (max, m) => Math.max(max, m.chapterNumber ?? 0),
                                0
                              );
                              setMatForm((f) => ({
                                ...f,
                                bookTitle: nextBook,
                                chapterNumber:
                                  !editingMatId && !f.chapterNumber && matchingChapters.length > 0
                                    ? String(highestCh + 1)
                                    : f.chapterNumber,
                              }));
                            }}
                            placeholder="उदा. NCERT Mathematics — Class 10"
                            className={inputClass}
                          />
                          <datalist id="book-title-suggestions">
                            {existingBookTitles.map((bt) => (
                              <option key={bt} value={bt} />
                            ))}
                          </datalist>
                          <FieldHelp>एक ही किताब के सभी अध्याय एक कार्ड में साथ दिखेंगे।</FieldHelp>
                        </div>
                        <div>
                          <label htmlFor="m-chapter-num" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200">
                            Chapter Number
                          </label>
                          <input
                            id="m-chapter-num"
                            type="number"
                            min={1}
                            max={200}
                            value={matForm.chapterNumber}
                            onChange={(e) =>
                              setMatForm((f) => ({ ...f, chapterNumber: e.target.value }))
                            }
                            placeholder="उदा. 1"
                            className={`${inputClass} font-mono tabular-nums`}
                          />
                          <FieldHelp>अध्याय की संख्या लिखें (जैसे 1, 2, 3)।</FieldHelp>
                        </div>
                        <div>
                          <label htmlFor="m-chapter-title" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200">
                            Chapter Title
                          </label>
                          <input
                            id="m-chapter-title"
                            type="text"
                            value={matForm.chapterTitle}
                            onChange={(e) =>
                              setMatForm((f) => ({ ...f, chapterTitle: e.target.value }))
                            }
                            placeholder="उदा. Real Numbers"
                            className={inputClass}
                          />
                          <FieldHelp>अध्याय का छोटा नाम लिखें।</FieldHelp>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 lg:col-span-4">
                      <label
                        htmlFor="m-official-link"
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-[#2563EB]/60 transition-colors"
                      >
                        <input
                          id="m-official-link"
                          type="checkbox"
                          checked={matForm.isOfficialLink}
                          onChange={(e) =>
                            setMatForm((f) => ({ ...f, isOfficialLink: e.target.checked }))
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
                        />
                        <span className="text-xs leading-relaxed">
                          <span className="block font-semibold text-[#102A56] dark:text-white">
                            Official NCERT / Board Link
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            सरकारी या बोर्ड की आधिकारिक वेबसाइट (जैसे ncert.nic.in) से लिंक होने पर इसे चुनें।
                          </span>
                        </span>
                      </label>
                    </div>

                    <div className="md:col-span-2">
                      <label htmlFor="m-summary" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Short Summary (छोटा परिचय)
                      </label>
                      <input
                        id="m-summary"
                        type="text"
                        value={matForm.summary}
                        onChange={(e) => setMatForm((f) => ({ ...f, summary: e.target.value }))}
                        placeholder="अध्याय के बारे में 1-2 लाइन लिखें..."
                        className={inputClass}
                      />
                      <FieldHelp>होमपेज और लिस्ट कार्ड पर छोटा विवरण दिखाने के लिए।</FieldHelp>
                    </div>

                    <div className="md:col-span-2">
                      <label htmlFor="m-topics" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Key Topics (मुख्य बिंदु, कॉमा से अलग)
                      </label>
                      <input
                        id="m-topics"
                        type="text"
                        value={matForm.keyTopicsText}
                        onChange={(e) => setMatForm((f) => ({ ...f, keyTopicsText: e.target.value }))}
                        placeholder="Ray Optics, Mirror Formula, Snell's Law"
                        className={inputClass}
                      />
                      <FieldHelp>सर्च में जल्दी मिलने के लिए ज़रूरी शब्द कॉमा (,) लगाकर लिखें।</FieldHelp>
                    </div>

                    <div className="md:col-span-2 lg:col-span-4 space-y-1.5">
                      <label htmlFor="m-diagrams" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Image / Diagram URLs (हर लाइन में एक https:// इमेज लिंक)
                      </label>
                      <textarea
                        id="m-diagrams"
                        rows={3}
                        value={matForm.diagramUrlsText}
                        onChange={(e) => setMatForm((f) => ({ ...f, diagramUrlsText: e.target.value }))}
                        placeholder={'https://example.com/ray-diagram.png\nhttps://example.com/lens-table.jpg'}
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-mono text-slate-900 dark:text-white focus:border-[#2563EB]"
                      />
                      <FieldHelp>यहाँ दिए गए चित्र नोट्स पढ़ते समय पाठ के बीच अपने-आप दिखेंगे।</FieldHelp>
                    </div>
                  </div>
                </details>
              </div>

              {matSaveError && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-4 py-3 flex items-start justify-between gap-3 text-rose-700 dark:text-rose-200"
                >
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold min-w-0">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-bold">सेव नहीं हो पाया — आपकी भरी हुई जानकारी सुरक्षित है</p>
                      <p className="text-xs font-medium break-words">{matSaveError}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMatSaveError('')}
                    aria-label="Dismiss save error"
                    className="p-1 rounded-lg text-rose-700 dark:text-rose-300 hover:bg-rose-200/60 dark:hover:bg-rose-900/50 shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={isSavingMaterial}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {isSavingMaterial
                      ? 'सेव हो रहा है...'
                      : editingMatId
                        ? 'Update Material'
                        : 'Add Study Material'}
                  </span>
                </button>
              </div>
            </form>

            {/* Existing Materials Table */}
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                  Existing Materials ({filteredMaterials.length})
                </h3>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={matSearch}
                    onChange={(e) => {
                      setMatSearch(e.target.value);
                      setMatVisibleCount(ADMIN_PAGE_SIZE);
                    }}
                    placeholder="Filter materials..."
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0E182D] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-4">Title &amp; Subject</th>
                      <th className="py-3 px-4">Board / Class</th>
                      <th className="py-3 px-4">Medium / Type</th>
                      <th className="py-3 px-4">Year</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredMaterials.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 px-4 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400"
                        >
                          {materials.length === 0
                            ? 'No study materials published yet. Use the form above to add notes, textbooks, or Google Drive PDF links.'
                            : `No materials matched "${matSearch.trim()}". Clear the search box to view all ${materials.length} items.`}
                        </td>
                      </tr>
                    ) : (
                      visibleMaterialsAdmin.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-semibold text-[#102A56] dark:text-white line-clamp-1">
                              {m.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span>{m.subject}</span>
                              {m.bookTitle && (
                                <span className="text-[#2563EB] dark:text-[#60A5FA] font-medium">
                                  · Book: {m.bookTitle}
                                  {m.chapterNumber ? ` (Ch. ${m.chapterNumber})` : ''}
                                </span>
                              )}
                              {Boolean(m.articleContent?.trim()) && (
                                <span className="text-[#0F766E] dark:text-[#5EEAD4] font-medium">
                                  · Full Lesson
                                </span>
                              )}
                              {m.diagramUrls && m.diagramUrls.length > 0 && (
                                <span className="text-slate-600 dark:text-slate-300 font-medium">
                                  · {m.diagramUrls.length} Diagram{m.diagramUrls.length > 1 ? 's' : ''}
                                </span>
                              )}
                              {m.isOfficialLink && (
                                <span className="text-[#0F766E] dark:text-[#5EEAD4] font-semibold">
                                  · Official NCERT / Board Link
                                </span>
                              )}
                              {m.pdfUrl && isSafePdfUrl(m.pdfUrl) && (
                                <span className="inline-flex items-center gap-1 text-[#2563EB] dark:text-[#60A5FA] font-medium">
                                  · <ExternalLink className="w-3 h-3" />{' '}
                                  {m.resourceType === 'Books / Textbooks' ? 'Book Portal Linked' : 'PDF Linked'}
                                </span>
                              )}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                            {m.boardOrExam}
                            <span className="block text-slate-500 dark:text-slate-400">
                              {m.category === 'College'
                                ? m.yearSemester
                                  ? `${m.collegeGroup ?? 'College'} · ${m.yearSemester}`
                                  : m.collegeGroup ?? 'College & University'
                                : `${m.classLevel}${m.stream ? ` · ${m.stream}` : ''}`}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                            {m.medium}
                            <span className="block text-slate-500 dark:text-slate-400">
                              {formatResourceTypeLabel(m.resourceType)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {m.year}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyDirectLink(m)}
                                title="Copy Direct Shareable URL (?item=...)"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
                              >
                                {copiedLinkId === m.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Link2 className="w-3.5 h-3.5" />
                                    <span>Copy Link</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onPreviewMaterial(m)}
                                title="Preview Material"
                                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2563EB]"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setQuickEditModal({
                                    material: m,
                                    title: m.title,
                                    pdfUrl: m.pdfUrl ?? '',
                                    subject: m.subject,
                                    resourceType: m.resourceType,
                                    error: '',
                                    saving: false,
                                  })
                                }
                                title="Quick Edit Material (Title, Drive URL, Subject, Resource Type)"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer touch-manipulation"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setMoveModal({
                                    material: m,
                                    section: m.category,
                                    classLevel:
                                      m.category === 'School' && m.classLevel !== 'N/A'
                                        ? m.classLevel
                                        : 'Class 10',
                                    stream: m.stream ?? resolveMaterialStream(m) ?? 'Science',
                                    boardOrExam: m.boardOrExam,
                                    error: '',
                                    saving: false,
                                  })
                                }
                                title="Move Material to Another Class or Section"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer touch-manipulation"
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5" />
                                <span>Move</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteConfirmModal({
                                    material: m,
                                    deleting: false,
                                    error: '',
                                  })
                                }
                                title="Delete Material"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer touch-manipulation"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {filteredMaterials.length > visibleMaterialsAdmin.length && (
                <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2">
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    Showing {visibleMaterialsAdmin.length} of {filteredMaterials.length} materials
                  </p>
                  <button
                    type="button"
                    onClick={() => setMatVisibleCount((c) => c + ADMIN_PAGE_SIZE)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-white transition-colors cursor-pointer"
                  >
                    <span>
                      Load More ({filteredMaterials.length - visibleMaterialsAdmin.length} remaining)
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* === TAB 2: MANAGE PRACTICE QUIZZES === */}
        {activeTab === 'quizzes' && (
          <div className="space-y-6">
            <TabStepGuide
              title="नया क्विज़ प्रश्न जोड़ने के 3 आसान चरण"
              steps={[
                'ऊपर परीक्षा (Exam Track *) और विषय (Subject *) चुनें।',
                'सवाल, चारों विकल्प (Option A–D *), सही उत्तर (*) और व्याख्या लिखें।',
                'नीचे "Add Quiz Question" दबाएँ — या एक साथ कई सवाल के लिए "Add All Questions Live" दबाएँ।',
              ]}
            />
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <form
                noValidate
                onSubmit={handleQuizSubmit}
                className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
                    {editingQuizId ? 'क्विज़ प्रश्न बदलें (Edit MCQ)' : 'नया क्विज़ प्रश्न जोड़ें'}
                  </h2>
                  {editingQuizId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuizId(null);
                        setQuizForm(EMPTY_QUIZ_FORM);
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      बदलाव रद्द करें (Cancel Edit)
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="q-track" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Exam Track *
                  </label>
                  <select
                    id="q-track"
                    value={quizForm.examTrack}
                    onChange={(e) => {
                      const nextTrack = e.target.value as QuizExamTrack;
                      const nextGroup = deriveExamGroup(nextTrack);
                      const validSubjects = isSeniorSecondaryClass(nextTrack)
                        ? STREAM_SUBJECTS_MAP[quizForm.stream]
                        : nextTrack === 'College / University'
                          ? getCollegeCourseSubjects(quizForm.collegeCourse)
                          : nextGroup === 'Board Exams'
                            ? BOARD_QUIZ_SUBJECTS
                            : COMPETITIVE_QUIZ_SUBJECTS;
                      const nextGovtType: GovtType =
                        nextTrack === 'State Govt Exams' ? 'State' : 'Central';
                      const nextJobGroup: JobGroup =
                        nextTrack === 'UPSC / State PSC'
                          ? 'Group A'
                          : nextTrack === 'Banking'
                            ? 'Group B'
                            : 'Group C';
                      const nextExamName =
                        nextTrack === 'State Govt Exams'
                          ? STATE_GOVT_EXAMS_BY_STATE[quizForm.govtState]?.[0] ?? 'DSSSB'
                          : nextTrack === 'UPSC / State PSC'
                            ? 'UPSC CSE'
                            : nextTrack === 'Railway NTPC / Group D'
                              ? 'RRB Railway'
                              : nextTrack === 'Banking'
                                ? 'IBPS / Banking'
                                : 'SSC MTS / CGL';
                      setQuizForm((f) => ({
                        ...f,
                        examTrack: nextTrack,
                        govtType: nextGovtType,
                        jobGroup: nextJobGroup,
                        govtExamName: nextExamName,
                        subject: validSubjects.includes(f.subject) ? f.subject : validSubjects[0],
                      }));
                    }}
                    className={inputClass}
                  >
                    <optgroup label="Board Exams">
                      {BOARD_QUIZ_TRACKS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Govt Job, Competitive &amp; College Exams">
                      {COMPETITIVE_QUIZ_TRACKS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  <FieldHelp>चुनें कि यह सवाल किस कक्षा या परीक्षा के लिए है।</FieldHelp>
                </div>

                {/* Class 11 & 12 Stream Dropdown (Auto-shown before Subject) */}
                {isSeniorSecondaryClass(quizForm.examTrack) && (
                  <div>
                    <label
                      htmlFor="q-stream"
                      className="block text-xs font-semibold mb-1 text-[#2563EB] dark:text-[#60A5FA]"
                    >
                      Stream (Class 11–12) *
                    </label>
                    <select
                      id="q-stream"
                      value={quizForm.stream}
                      onChange={(e) => {
                        const nextStream = e.target.value as AcademicStream;
                        const streamSubs = STREAM_SUBJECTS_MAP[nextStream];
                        setQuizForm((f) => ({
                          ...f,
                          stream: nextStream,
                          subject: streamSubs.includes(f.subject) ? f.subject : streamSubs[0],
                        }));
                      }}
                      className={`${inputClass} border-[#2563EB]/60`}
                    >
                      {ACADEMIC_STREAMS.map((st) => (
                        <option key={st} value={st}>
                          {st === 'Arts' ? 'Arts / Humanities' : st}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="q-subject" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Subject *
                  </label>
                  <input
                    id="q-subject"
                    list="quiz-subject-options"
                    required
                    value={quizForm.subject}
                    onChange={(e) => setQuizForm((f) => ({ ...f, subject: e.target.value }))}
                    placeholder={
                      isSeniorSecondaryClass(quizForm.examTrack)
                        ? STREAM_SUBJECTS_MAP[quizForm.stream].slice(0, 3).join(', ') + '...'
                        : quizForm.examTrack === 'College / University'
                          ? getCollegeCourseSubjects(quizForm.collegeCourse).slice(0, 3).join(', ') + '...'
                          : 'Mathematics, General Knowledge, Reasoning...'
                    }
                    className={inputClass}
                  />
                  <datalist id="quiz-subject-options">
                    {(isSeniorSecondaryClass(quizForm.examTrack)
                      ? STREAM_SUBJECTS_MAP[quizForm.stream]
                      : quizForm.examTrack === 'College / University'
                        ? getCollegeCourseSubjects(quizForm.collegeCourse)
                        : deriveExamGroup(quizForm.examTrack) === 'Board Exams'
                          ? BOARD_QUIZ_SUBJECTS
                          : COMPETITIVE_QUIZ_SUBJECTS
                    ).map((subj) => (
                      <option key={subj} value={subj} />
                    ))}
                  </datalist>
                  <FieldHelp>विषय चुनें या नया नाम लिखें (जैसे Mathematics, GK, Science)।</FieldHelp>
                </div>

                {/* Cascading Govt Job Classification Dropdowns for Govt Job Quiz Tracks */}
                {isGovtQuizTrack(quizForm.examTrack) && (
                  <div className="md:col-span-2 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#102A56] dark:text-blue-200 mb-2.5">
                      Govt Job Quiz Classification (Central / State · Group A–D)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="q-govt-type"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          1. Govt Type
                        </label>
                        <select
                          id="q-govt-type"
                          value={quizForm.govtType}
                          onChange={(e) => {
                            const nextType = e.target.value as GovtType;
                            setQuizForm((f) => ({
                              ...f,
                              govtType: nextType,
                              govtExamName:
                                nextType === 'State'
                                  ? STATE_GOVT_EXAMS_BY_STATE[f.govtState]?.[0] ?? 'DSSSB'
                                  : 'SSC MTS / CGL',
                            }));
                          }}
                          className={inputClass}
                        >
                          <option value="Central">Central Govt</option>
                          <option value="State">State Govt</option>
                        </select>
                      </div>

                      {quizForm.govtType === 'State' && (
                        <div>
                          <label
                            htmlFor="q-govt-state"
                            className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                          >
                            2. State / UT
                          </label>
                          <select
                            id="q-govt-state"
                            value={quizForm.govtState}
                            onChange={(e) => {
                              const nextState = e.target.value;
                              const firstExam = STATE_GOVT_EXAMS_BY_STATE[nextState]?.[0];
                              setQuizForm((f) => ({
                                ...f,
                                govtState: nextState,
                                govtExamName: firstExam ?? f.govtExamName,
                              }));
                            }}
                            className={inputClass}
                          >
                            <optgroup label="6 Focus States">
                              {PRIORITY_INDIAN_STATES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </optgroup>
                          </select>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="q-job-group"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          {quizForm.govtType === 'State' ? '3. Job Group' : '2. Job Group'}
                        </label>
                        <select
                          id="q-job-group"
                          value={quizForm.jobGroup}
                          onChange={(e) =>
                            setQuizForm((f) => ({ ...f, jobGroup: e.target.value as JobGroup }))
                          }
                          className={inputClass}
                        >
                          {JOB_GROUPS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="q-govt-exam"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          {quizForm.govtType === 'State'
                            ? '4. Exam Name / Board'
                            : '3. Exam Name / Board'}
                        </label>
                        <input
                          id="q-govt-exam"
                          list="quiz-govt-exam-suggestions"
                          value={quizForm.govtExamName}
                          onChange={(e) =>
                            setQuizForm((f) => ({ ...f, govtExamName: e.target.value }))
                          }
                          placeholder="SSC, UPSC, Railway, UPSSSC, DSSSB, MPPSC, HSSC, MPSC..."
                          className={inputClass}
                        />
                        <datalist id="quiz-govt-exam-suggestions">
                          {(quizForm.govtType === 'Central'
                            ? CENTRAL_GOVT_EXAMS.map((e) => e.name)
                            : Array.from(
                                new Set([
                                  ...(STATE_GOVT_EXAMS_BY_STATE[quizForm.govtState] ?? []),
                                  ...STATE_GOVT_EXAM_SUGGESTIONS,
                                ])
                              )
                          ).map((name) => (
                            <option key={name} value={name} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cascading Post-12th College Course & Semester Selector for College / University Quizzes */}
                {quizForm.examTrack === 'College / University' && (
                  <div className="md:col-span-2 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#102A56] dark:text-blue-200 mb-2.5">
                      College &amp; University Quiz Classification (All 21 Post-12th Courses)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="q-college-course"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          1. Post-12th Course / Degree *
                        </label>
                        <select
                          id="q-college-course"
                          value={quizForm.collegeCourse}
                          onChange={(e) => {
                            const nextCourse = e.target.value;
                            const nextSubs = getCollegeCourseSubjects(nextCourse);
                            setQuizForm((f) => ({
                              ...f,
                              collegeCourse: nextCourse,
                              subject: nextSubs.includes(f.subject) ? f.subject : nextSubs[0] ?? f.subject,
                            }));
                          }}
                          className={inputClass}
                        >
                          {COLLEGE_STREAM_GROUPS.map((grp) => (
                            <optgroup key={grp} label={grp}>
                              {COLLEGE_COURSES.filter((c) => c.group === grp).map((course) => (
                                <option key={course.name} value={course.name}>
                                  {course.name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="q-year-sem"
                          className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                        >
                          2. Year / Semester
                        </label>
                        <select
                          id="q-year-sem"
                          value={quizForm.yearSemester}
                          onChange={(e) =>
                            setQuizForm((f) => ({
                              ...f,
                              yearSemester: e.target.value as '' | CollegeYearSemester,
                            }))
                          }
                          className={inputClass}
                        >
                          <option value="">All Years / General</option>
                          {COLLEGE_YEAR_SEMESTERS.map((ys) => (
                            <option key={ys} value={ys}>
                              {ys}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="q-stem" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                  Question Text *
                </label>
                <textarea
                  id="q-stem"
                  rows={2}
                  required
                  value={quizForm.question}
                  onChange={(e) => setQuizForm((f) => ({ ...f, question: e.target.value }))}
                  placeholder="सवाल साफ़ शब्दों में यहाँ लिखें..."
                  className="w-full p-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                />
                <FieldHelp>पूरा प्रश्न लिखें जो छात्रों को टेस्ट में दिखेगा।</FieldHelp>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="q-optA" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Option A *
                  </label>
                  <input
                    id="q-optA"
                    type="text"
                    required
                    value={quizForm.optionA}
                    onChange={(e) => setQuizForm((f) => ({ ...f, optionA: e.target.value }))}
                    className={inputClass}
                  />
                  <FieldHelp>पहला विकल्प लिखें।</FieldHelp>
                </div>
                <div>
                  <label htmlFor="q-optB" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Option B *
                  </label>
                  <input
                    id="q-optB"
                    type="text"
                    required
                    value={quizForm.optionB}
                    onChange={(e) => setQuizForm((f) => ({ ...f, optionB: e.target.value }))}
                    className={inputClass}
                  />
                  <FieldHelp>दूसरा विकल्प लिखें।</FieldHelp>
                </div>
                <div>
                  <label htmlFor="q-optC" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Option C *
                  </label>
                  <input
                    id="q-optC"
                    type="text"
                    required
                    value={quizForm.optionC}
                    onChange={(e) => setQuizForm((f) => ({ ...f, optionC: e.target.value }))}
                    className={inputClass}
                  />
                  <FieldHelp>तीसरा विकल्प लिखें।</FieldHelp>
                </div>
                <div>
                  <label htmlFor="q-optD" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Option D *
                  </label>
                  <input
                    id="q-optD"
                    type="text"
                    required
                    value={quizForm.optionD}
                    onChange={(e) => setQuizForm((f) => ({ ...f, optionD: e.target.value }))}
                    className={inputClass}
                  />
                  <FieldHelp>चौथा विकल्प लिखें।</FieldHelp>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="q-correct" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Correct Option *
                  </label>
                  <select
                    id="q-correct"
                    value={quizForm.correctIndex}
                    onChange={(e) =>
                      setQuizForm((f) => ({
                        ...f,
                        correctIndex: Number(e.target.value) as 0 | 1 | 2 | 3,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value={0}>Option A</option>
                    <option value={1}>Option B</option>
                    <option value={2}>Option C</option>
                    <option value={3}>Option D</option>
                  </select>
                  <FieldHelp>सही उत्तर वाला विकल्प चुनें।</FieldHelp>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="q-exp" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Detailed Concept Explanation *
                  </label>
                  <input
                    id="q-exp"
                    type="text"
                    required
                    value={quizForm.explanation}
                    onChange={(e) => setQuizForm((f) => ({ ...f, explanation: e.target.value }))}
                    placeholder="सही उत्तर क्यों सही है, 1-2 लाइन में समझाएँ..."
                    className={inputClass}
                  />
                  <FieldHelp>उत्तर चुनने के बाद छात्रों को यही व्याख्या दिखाई देगी।</FieldHelp>
                </div>
              </div>

              <details
                open={Boolean(editingQuizId && quizForm.subjectTag.trim())}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1324]/70 p-4"
              >
                <summary className="cursor-pointer select-none text-xs sm:text-sm font-bold text-[#102A56] dark:text-blue-200 hover:text-[#2563EB]">
                  More options / अधिक विकल्प (कठिनाई स्तर और लेबल)
                </summary>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3.5">
                  <div>
                    <label htmlFor="q-diff" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      Difficulty
                    </label>
                    <select
                      id="q-diff"
                      value={quizForm.difficulty}
                      onChange={(e) =>
                        setQuizForm((f) => ({ ...f, difficulty: e.target.value as Difficulty }))
                      }
                      className={inputClass}
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                    <FieldHelp>प्रश्न कितना कठिन है: Easy, Medium या Hard चुनें।</FieldHelp>
                  </div>

                  <div>
                    <label htmlFor="q-tag" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      Display Label (optional)
                    </label>
                    <input
                      id="q-tag"
                      type="text"
                      value={quizForm.subjectTag}
                      onChange={(e) => setQuizForm((f) => ({ ...f, subjectTag: e.target.value }))}
                      placeholder={`${quizForm.examTrack} · ${quizForm.subject}`}
                      className={inputClass}
                    />
                    <FieldHelp>कार्ड पर अलग टैग दिखाना चाहें तो लिखें, वरना खाली छोड़ें।</FieldHelp>
                  </div>
                </div>
              </details>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{editingQuizId ? 'Update Question' : 'Add Quiz Question'}</span>
              </button>
            </form>

            {/* Bulk Paste Questions (JSON) Uploader — Alongside Single Form on Desktop */}
            <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col gap-2.5">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white flex items-center gap-2">
                    <FileJson className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                    <span>Bulk Paste Questions (JSON)</span>
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Paste 20–50 questions at once and add them all to the live quiz bank in a single click.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyBulkExample}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    {copiedBulkExample ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                        <span>Copied Format</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Format</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBulkQuizJson(BULK_QUIZ_FORMAT_EXAMPLE);
                      setBulkQuizError(null);
                      showToast('success', 'नमूना (2 सवाल) बॉक्स में भर दिया गया है — अब आप इसे बदलकर जोड़ सकते हैं।');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2563EB]/30 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] transition-colors cursor-pointer touch-manipulation"
                  >
                    <span>Load 2-MCQ Sample</span>
                  </button>
                  <label className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer touch-manipulation">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload .json File</span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf,application/json,.json,*/*"
                      onChange={handleBulkQuizFileUpload}
                      className="sr-only"
                      aria-label="Upload bulk quiz JSON file"
                    />
                  </label>
                </div>
              </div>

              {/* Copyable Format Reference */}
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Copyable Format Example
                </p>
                <pre className="text-[11px] font-mono text-slate-700 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
{`[{"track":"SSC MTS","subject":"GK","question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]`}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="bulk-quiz-json"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Paste JSON Array Below
                  </label>
                  {(() => {
                    try {
                      const arr = bulkQuizJson.trim() ? JSON.parse(bulkQuizJson) : null;
                      if (Array.isArray(arr) && arr.length > 0) {
                        return (
                          <span className="text-[11px] font-mono font-semibold text-[#16A34A] dark:text-green-400 tabular-nums">
                            {arr.length} item{arr.length === 1 ? '' : 's'} detected
                          </span>
                        );
                      }
                    } catch {
                      // ignore until upload clicked
                    }
                    return null;
                  })()}
                </div>
                <textarea
                  id="bulk-quiz-json"
                  rows={10}
                  value={bulkQuizJson}
                  onChange={(e) => {
                    setBulkQuizJson(e.target.value);
                    if (bulkQuizError) setBulkQuizError(null);
                  }}
                  placeholder={BULK_QUIZ_FORMAT_EXAMPLE}
                  className="w-full p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 font-mono text-xs text-slate-900 dark:text-white focus:border-[#2563EB] leading-relaxed"
                />
              </div>

              {bulkQuizError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#DC2626] bg-[#FEF2F2] dark:bg-red-950/40 px-3.5 py-2.5 text-xs font-medium text-[#DC2626] dark:text-red-300 flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{bulkQuizError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleBulkQuizUpload}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-green-700 text-white text-sm font-semibold transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Add All Questions Live</span>
                </button>
                {bulkQuizJson.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setBulkQuizJson('');
                      setBulkQuizError(null);
                    }}
                    className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#2563EB]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            </div>

            {/* Existing Questions List */}
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                  मौजूदा क्विज़ प्रश्न ({quizzes.length})
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  सभी हटाने के लिए Settings → Danger Zone देखें
                </span>
              </div>

              {quizzes.length === 0 ? (
                <div className="p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  No practice quiz questions found. Add a single MCQ or paste a JSON array above to publish live questions.
                </div>
              ) : (
                <>
                  {visibleQuizzesAdmin.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-[#102A56] dark:text-white">
                            #{idx + 1}
                          </span>{' '}
                          · <span className="text-[#2563EB] dark:text-[#60A5FA]">{q.examTrack}</span> ·{' '}
                          <span className="font-semibold text-slate-700 dark:text-slate-200">{q.subject}</span> ·{' '}
                          <span>{q.difficulty}</span>
                        </p>
                        <p className="text-sm font-semibold text-[#102A56] dark:text-white">
                          {q.question}
                        </p>
                        <p className="text-xs text-emerald-700 dark:text-emerald-400">
                          Correct: {['A', 'B', 'C', 'D'][q.correctIndex]} — {q.options[q.correctIndex]}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditQuiz(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:bg-blue-50 dark:hover:bg-blue-950/50"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSingleDeleteConfirmModal({
                              title: 'Delete Quiz Question?',
                              itemLabel: q.question,
                              deleting: false,
                              error: '',
                              onConfirm: async () => {
                                await onDeleteQuiz(q.id);
                                if (editingQuizId === q.id) {
                                  setEditingQuizId(null);
                                  setQuizForm(EMPTY_QUIZ_FORM);
                                }
                                showToast('success', 'क्विज़ प्रश्न सफलतापूर्वक हटाया गया।');
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                  {quizzes.length > visibleQuizzesAdmin.length && (
                    <div className="p-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        Showing {visibleQuizzesAdmin.length} of {quizzes.length} questions
                      </p>
                      <button
                        type="button"
                        onClick={() => setQuizVisibleCount((c) => c + ADMIN_PAGE_SIZE)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-white transition-colors cursor-pointer"
                      >
                        <span>
                          Load More ({quizzes.length - visibleQuizzesAdmin.length} remaining)
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* === TAB 3: TRENDING SLOTS & LIVE NOTIFICATIONS MANAGER === */}
        {activeTab === 'notices' && (() => {
          const nowMs = Date.now();
          const activeTrendingIds = liveNotifications
            .filter((n) => n.showInTrending !== false && !isTrendingExpired(n, nowMs))
            .slice(0, 6)
            .map((n) => n.id);

          return (
            <div className="space-y-6">
              <TabStepGuide
                title="नया नोटिस या अलर्ट भेजने के 3 आसान चरण"
                steps={[
                  'ऊपर सूचना का शीर्षक (Title *), प्रकार (Bell Tag *) और लिंक डालें।',
                  'तय करें कि इसे Home Trending में दिखाना है या Bell (🔔) में भेजना है।',
                  'नीचे "Publish Update Live" दबाएँ — टिकर बार के लिए "Add Live Notice" दबाएँ।',
                ]}
              />
              {/* Dedicated Trending Slots & Live Notification Bell Manager */}
              <form
                noValidate
                onSubmit={handleLiveNotifSubmit}
                className="rounded-2xl bg-white dark:bg-[#111C33] border-2 border-[#2563EB]/30 dark:border-[#60A5FA]/30 p-5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                      <Flame className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
                        {editingNotifId
                          ? 'अलर्ट / ट्रेंडिंग पोस्ट बदलें (Edit Alert)'
                          : 'नया ट्रेंडिंग अपडेट या घंटी अलर्ट (Bell Alert) भेजें'}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        होमपेज की 6 ट्रेंडिंग जगहों और ऊपर घंटी (🔔) आइकन में तुरंत नया अपडेट भेजें।
                      </p>
                    </div>
                  </div>
                  {editingNotifId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNotifId(null);
                        setLiveNotifForm({ ...EMPTY_LIVE_NOTIF_FORM, date: getTodayIsoDate() });
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      बदलाव रद्द करें (Cancel Edit)
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="ln-title" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      Trending Topic / Notification Title *
                    </label>
                    <input
                      id="ln-title"
                      type="text"
                      required
                      value={liveNotifForm.title}
                      onChange={(e) => setLiveNotifForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="उदा. UP Board Class 10th & 12th Result 2026 Declared"
                      className={inputClass}
                    />
                    <FieldHelp>सूचना की मुख्य हेडलाइन लिखें जो छात्रों को सबसे पहले दिखेगी।</FieldHelp>
                  </div>

                  <div>
                    <label htmlFor="ln-tag" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      Bell Tag / Type *
                    </label>
                    <select
                      id="ln-tag"
                      value={liveNotifForm.tag}
                      onChange={(e) => {
                        const nextTag = e.target.value as NotificationTag;
                        setLiveNotifForm((f) => ({
                          ...f,
                          tag: nextTag,
                          trendingBadge: inferTrendingBadge({
                            tag: nextTag,
                            targetCategory: f.targetCategory,
                            title: f.title,
                          }),
                        }));
                      }}
                      className={inputClass}
                    >
                      <option value="Result">Result</option>
                      <option value="Admit Card">Admit Card</option>
                      <option value="Job Notification">Job Notification</option>
                      <option value="Study Material">Study Material</option>
                    </select>
                    <FieldHelp>चुनें कि यह रिज़ल्ट, एडमिट कार्ड, नौकरी या नोट्स किस बारे में है।</FieldHelp>
                  </div>

                  <div>
                    <label htmlFor="ln-cat" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      Target Category *
                    </label>
                    <select
                      id="ln-cat"
                      value={liveNotifForm.targetCategory}
                      onChange={(e) => {
                        const nextCat = e.target.value as StudyCategory;
                        setLiveNotifForm((f) => ({
                          ...f,
                          targetCategory: nextCat,
                          trendingBadge: inferTrendingBadge({
                            tag: f.tag,
                            targetCategory: nextCat,
                            title: f.title,
                          }),
                        }));
                      }}
                      className={inputClass}
                    >
                      <option value="School">School Education</option>
                      <option value="College">College &amp; University</option>
                      <option value="Entrance">Entrance Exams</option>
                      <option value="Govt Jobs">Govt Jobs</option>
                    </select>
                    <FieldHelp>यह अपडेट किस वर्ग के छात्रों के लिए है।</FieldHelp>
                  </div>

                  <div className="md:col-span-2 lg:col-span-4">
                    <label htmlFor="ln-url" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      Important Link / Official Portal / PDF URL
                    </label>
                    <input
                      id="ln-url"
                      type="url"
                      value={liveNotifForm.linkUrl}
                      onChange={(e) => setLiveNotifForm((f) => ({ ...f, linkUrl: e.target.value }))}
                      placeholder="https://upmsp.edu.in/ या Google Drive PDF लिंक"
                      className={inputClass}
                    />
                    <FieldHelp>क्लिक करने पर खुलने वाला लिंक यहाँ पेस्ट करें (वैकल्पिक)।</FieldHelp>
                  </div>

                  <details
                    open={Boolean(editingNotifId && (liveNotifForm.description || liveNotifForm.materialId || liveNotifForm.actionLabel))}
                    className="md:col-span-2 lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1324]/70 p-4"
                  >
                    <summary className="cursor-pointer select-none text-xs sm:text-sm font-bold text-[#102A56] dark:text-blue-200 hover:text-[#2563EB]">
                      More options / अधिक विकल्प (बैज, समय अवधि, तारीख, पूरा विवरण)
                    </summary>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                      <div>
                        <label htmlFor="ln-badge" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Trending Category Badge
                        </label>
                        <select
                          id="ln-badge"
                          value={liveNotifForm.trendingBadge}
                          onChange={(e) =>
                            setLiveNotifForm((f) => ({
                              ...f,
                              trendingBadge: e.target.value as TrendingBadgeType,
                            }))
                          }
                          className={inputClass}
                        >
                          {TRENDING_BADGE_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                        <FieldHelp>कार्ड पर दिखने वाला छोटा रंगीन टैग चुनें।</FieldHelp>
                      </div>

                      <div>
                        <label htmlFor="ln-duration" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Home Display Duration
                        </label>
                        <select
                          id="ln-duration"
                          value={liveNotifForm.expiryDuration}
                          onChange={(e) =>
                            setLiveNotifForm((f) => ({
                              ...f,
                              expiryDuration: e.target.value as TrendingExpiryDuration,
                            }))
                          }
                          className={inputClass}
                        >
                          {TRENDING_DURATION_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <FieldHelp>होमपेज पर यह कितने समय तक दिखेगा, चुनें।</FieldHelp>
                      </div>

                      <div>
                        <label htmlFor="ln-date" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Date
                        </label>
                        <input
                          id="ln-date"
                          type="date"
                          value={liveNotifForm.date}
                          onChange={(e) => setLiveNotifForm((f) => ({ ...f, date: e.target.value }))}
                          className={`${inputClass} font-mono`}
                        />
                        <FieldHelp>सूचना की तारीख (अपने-आप आज की रहती है)।</FieldHelp>
                      </div>

                      <div>
                        <label htmlFor="ln-action" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Button Label (optional)
                        </label>
                        <input
                          id="ln-action"
                          type="text"
                          value={liveNotifForm.actionLabel}
                          onChange={(e) => setLiveNotifForm((f) => ({ ...f, actionLabel: e.target.value }))}
                          placeholder="View Result / Download / Open PDF"
                          className={inputClass}
                        />
                        <FieldHelp>बटन पर लिखा नाम बदलें (जैसे Open PDF)।</FieldHelp>
                      </div>

                      {liveNotifForm.tag === 'Study Material' && (
                        <div className="md:col-span-2 lg:col-span-4">
                          <label htmlFor="ln-mat" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                            Link Directly to an Existing StudyGrid Material (optional)
                          </label>
                          <select
                            id="ln-mat"
                            value={liveNotifForm.materialId}
                            onChange={(e) => setLiveNotifForm((f) => ({ ...f, materialId: e.target.value }))}
                            className={inputClass}
                          >
                            <option value="">— बाहरी लिंक या पोस्ट पेज खोलें —</option>
                            {materials.map((m) => (
                              <option key={m.id} value={m.id}>
                                [{m.boardOrExam} · {m.subject}] {m.title}
                              </option>
                            ))}
                          </select>
                          <FieldHelp>किसी पहले से जुड़े नोट्स/PDF को सीधे जोड़ने के लिए चुनें।</FieldHelp>
                        </div>
                      )}

                      <div className="md:col-span-2 lg:col-span-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <label
                            htmlFor="ln-desc"
                            className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                          >
                            Detailed Description / Instructions (पूरा विवरण)
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setLiveNotifForm((f) => ({
                                ...f,
                                description: f.description
                                  ? `${f.description.trimEnd()}\n\n## How to Check / Steps\n1. Open the official portal link below.\n2. Enter your Roll Number / Registration ID and Date of Birth.\n3. Download and save a copy for your records.`
                                  : `Official update overview.\n\n## How to Check / Steps\n1. Open the official portal link below.\n2. Enter your Roll Number / Registration ID and Date of Birth.\n3. Download and save a copy for your records.\n\n> Keep your Admit Card / Registration Number ready before opening the portal.`,
                              }))
                            }
                            className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                          >
                            + Insert How-to-Check Template
                          </button>
                        </div>
                        <textarea
                          id="ln-desc"
                          rows={4}
                          value={liveNotifForm.description}
                          onChange={(e) => setLiveNotifForm((f) => ({ ...f, description: e.target.value }))}
                          placeholder="पूरी जानकारी, परीक्षा की तारीख या चेक करने के आसान चरण लिखें..."
                          className="w-full p-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:border-[#2563EB] leading-relaxed"
                        />
                        <FieldHelp>पोस्ट खुलने पर छात्रों को यह पूरी जानकारी दिखेगी।</FieldHelp>
                      </div>
                    </div>
                  </details>

                  {/* Dual Destination Checkboxes */}
                  <div className="md:col-span-2 lg:col-span-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label
                      htmlFor="ln-trending"
                      className="flex items-start gap-3 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60 cursor-pointer"
                    >
                      <input
                        id="ln-trending"
                        type="checkbox"
                        checked={liveNotifForm.showInTrending}
                        onChange={(e) =>
                          setLiveNotifForm((f) => ({ ...f, showInTrending: e.target.checked }))
                        }
                        className="h-4 w-4 mt-0.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
                      />
                      <span className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        <strong className="text-[#102A56] dark:text-white block">
                          Show in Home 6-Slot Trending Panel [✓]
                        </strong>
                        Displays below &ldquo;Explore Learning Tracks&rdquo; and auto-replaces cleanly once the timer expires.
                      </span>
                    </label>

                    <label
                      htmlFor="ln-bell"
                      className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 cursor-pointer"
                    >
                      <input
                        id="ln-bell"
                        type="checkbox"
                        checked={liveNotifForm.publishedToBell}
                        onChange={(e) =>
                          setLiveNotifForm((f) => ({ ...f, publishedToBell: e.target.checked }))
                        }
                        className="h-4 w-4 mt-0.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
                      />
                      <span className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        <strong className="text-[#102A56] dark:text-white block">
                          Send Live Notification to Header Bell (🔔) [✓]
                        </strong>
                        Immediately displays in &ldquo;What&apos;s New &amp; Updates&rdquo; and updates the red unread badge.
                      </span>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  <Flame className="w-4 h-4" />
                  <span>{editingNotifId ? 'Update Trending & Bell Entry' : 'Publish Update Live'}</span>
                </button>
              </form>

              {/* Trending Slots & Header Bell Queue Manager */}
              <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                      Home Trending Slots &amp; Live Bell Feed ({liveNotifications.length})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Use ↑ / ↓ to set the exact slot order. Expired slots auto-archive from Home and backfill with the next live item.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-semibold tabular-nums">
                      {activeTrendingIds.length}/6 Active on Home
                    </span>
                    <span className="px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] dark:text-[#60A5FA] font-semibold tabular-nums">
                      {liveNotifications.filter((n) => n.publishedToBell).length} Live on Bell
                    </span>
                  </div>
                </div>

                {liveNotifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                      No live bell notifications yet.
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Use the form above to publish updates directly to the Header Bell and Home Trending slots.
                    </p>
                  </div>
                ) : (
                  liveNotifications.map((item, idx) => {
                    const expired = isTrendingExpired(item, nowMs);
                    const pinnedToHome = item.showInTrending !== false;
                    const activeSlotIndex = activeTrendingIds.indexOf(item.id);
                    const badge = inferTrendingBadge(item);
                    const remainingLabel = formatRemainingTime(item.expiresAt, item.expiryDuration, nowMs);

                    return (
                      <div
                        key={item.id}
                        className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            {activeSlotIndex >= 0 ? (
                              <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 tabular-nums">
                                Home Slot #{activeSlotIndex + 1}
                              </span>
                            ) : pinnedToHome && expired ? (
                              <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                                Expired (Auto-Replaced)
                              </span>
                            ) : pinnedToHome ? (
                              <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                Trending Queue
                              </span>
                            ) : (
                              <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                Hidden from Home
                              </span>
                            )}

                            <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA]">
                              {badge}
                            </span>

                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
                              <Clock className="w-3 h-3" />
                              <span>{remainingLabel}</span>
                            </span>

                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-200">
                              {item.targetCategory}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{item.date}</span>
                          </div>

                          <p
                            className={`text-sm font-semibold mt-1.5 ${
                              item.publishedToBell || (pinnedToHome && !expired)
                                ? 'text-[#102A56] dark:text-white'
                                : 'text-slate-400 line-through'
                            }`}
                          >
                            {item.title}
                          </p>
                          {item.linkUrl && (
                            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {item.linkUrl}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {/* Reorder Up / Down */}
                          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={async () => {
                                try {
                                  await onReorderLiveNotification(item.id, 'up');
                                  showToast('success', `"${item.title}" को ऊपर किया गया।`);
                                } catch (err) {
                                  showToast(
                                    'error',
                                    extractFirestoreErrorMessage(err, 'क्रम बदलने में समस्या आई। कृपया फिर कोशिश करें।'),
                                    { persistent: true }
                                  );
                                }
                              }}
                              title="Move Up in Trending Order"
                              aria-label="Move Up"
                              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === liveNotifications.length - 1}
                              onClick={async () => {
                                try {
                                  await onReorderLiveNotification(item.id, 'down');
                                  showToast('success', `"${item.title}" को नीचे किया गया।`);
                                } catch (err) {
                                  showToast(
                                    'error',
                                    extractFirestoreErrorMessage(err, 'क्रम बदलने में समस्या आई। कृपया फिर कोशिश करें।'),
                                    { persistent: true }
                                  );
                                }
                              }}
                              title="Move Down in Trending Order"
                              aria-label="Move Down"
                              className="p-1.5 border-l border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {expired && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await onRenewLiveNotificationTimer(item.id, item.expiryDuration ?? '72h');
                                  showToast('success', `"${item.title}" का समय फिर से बढ़ाया गया।`);
                                } catch (err) {
                                  showToast(
                                    'error',
                                    extractFirestoreErrorMessage(err, 'समय बढ़ाने में समस्या आई।'),
                                    { persistent: true }
                                  );
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-950/80 transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Renew</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await onToggleLiveNotificationTrending(item.id);
                                showToast(
                                  'success',
                                  pinnedToHome
                                    ? `"${item.title}" को होम ट्रेंडिंग से हटाया गया।`
                                    : `"${item.title}" को होम ट्रेंडिंग में लगाया गया।`
                                );
                              } catch (err) {
                                showToast(
                                  'error',
                                  extractFirestoreErrorMessage(err, 'होम ट्रेंडिंग बदलने में समस्या आई।'),
                                  { persistent: true }
                                );
                              }
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              pinnedToHome
                                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <Pin className="w-3.5 h-3.5" />
                            <span>{pinnedToHome ? 'Pinned Home' : 'Pin Home'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await onToggleLiveNotificationBell(item.id);
                                showToast(
                                  'success',
                                  item.publishedToBell
                                    ? `"${item.title}" को घंटी अलर्ट से हटाया गया।`
                                    : `"${item.title}" को घंटी अलर्ट (🔔) में भेजा गया।`
                                );
                              } catch (err) {
                                showToast(
                                  'error',
                                  extractFirestoreErrorMessage(err, 'घंटी अलर्ट बदलने में समस्या आई।'),
                                  { persistent: true }
                                );
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              item.publishedToBell
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {item.publishedToBell ? 'Live on Bell' : 'Push to Bell'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyDirectLink(item)}
                            title="Copy Direct Shareable Post URL (?item=...)"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-950/70 transition-colors"
                          >
                            {copiedLinkId === item.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Link2 className="w-3.5 h-3.5" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditLiveNotif(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:bg-blue-50 dark:hover:bg-blue-950/50"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setSingleDeleteConfirmModal({
                                title: 'क्या यह अलर्ट हटाएँ?',
                                itemLabel: item.title,
                                deleting: false,
                                error: '',
                                onConfirm: async () => {
                                  await onDeleteLiveNotification(item.id);
                                  if (editingNotifId === item.id) {
                                    setEditingNotifId(null);
                                    setLiveNotifForm({
                                      ...EMPTY_LIVE_NOTIF_FORM,
                                      date: getTodayIsoDate(),
                                    });
                                  }
                                  showToast('success', 'अलर्ट सफलतापूर्वक हटाया गया।');
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

            <form
              noValidate
              onSubmit={handleNoticeSubmit}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA]" />
                <span>Add Announcement to Live Notice Ticker</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="md:col-span-2 lg:col-span-3">
                  <label htmlFor="n-text" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Announcement Message *
                  </label>
                  <input
                    id="n-text"
                    type="text"
                    required
                    value={noticeText}
                    onChange={(e) => setNoticeText(e.target.value)}
                    placeholder="उदा. CBSE Class 12 Chemistry Numericals PDF Uploaded!"
                    className={inputClass}
                  />
                  <FieldHelp>वेबसाइट के सबसे ऊपर चलती पट्टी (Notice Bar) में यही सूचना दिखेगी।</FieldHelp>
                </div>

                <div>
                  <label htmlFor="n-target" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    On-Click Section
                  </label>
                  <select
                    id="n-target"
                    value={noticeTarget}
                    onChange={(e) =>
                      setNoticeTarget(
                        e.target.value as
                          | 'materials'
                          | 'quiz'
                          | 'lab'
                          | 'official'
                          | 'results'
                          | 'current-affairs'
                      )
                    }
                    className={inputClass}
                  >
                    <option value="materials">Jump to Study Materials</option>
                    <option value="results">Jump to Results &amp; Admit Cards</option>
                    <option value="current-affairs">Jump to Daily Current Affairs</option>
                    <option value="quiz">Jump to Practice Quiz</option>
                    <option value="lab">Jump to Interactive Lab</option>
                    <option value="official">Jump to Official Directory</option>
                  </select>
                  <FieldHelp>सूचना पर क्लिक करने पर छात्र किस हिस्से में जाएं।</FieldHelp>
                </div>

                <details className="md:col-span-2 lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1324]/70 p-4">
                  <summary className="cursor-pointer select-none text-xs sm:text-sm font-bold text-[#102A56] dark:text-blue-200 hover:text-[#2563EB]">
                    More options / अधिक विकल्प (लेबल और बाहरी लिंक)
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3.5">
                    <div>
                      <label htmlFor="n-cat" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Label / Category
                      </label>
                      <input
                        id="n-cat"
                        type="text"
                        value={noticeCategory}
                        onChange={(e) => setNoticeCategory(e.target.value)}
                        placeholder="Exam Alert, New PDF..."
                        className={inputClass}
                      />
                      <FieldHelp>सूचना के आगे दिखने वाला छोटा लेबल लिखें।</FieldHelp>
                    </div>
                    <div>
                      <label htmlFor="n-url" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Optional External Link URL
                      </label>
                      <input
                        id="n-url"
                        type="url"
                        value={noticeExternalUrl}
                        onChange={(e) => setNoticeExternalUrl(e.target.value)}
                        placeholder="https://cbseacademic.nic.in"
                        className={inputClass}
                      />
                      <FieldHelp>अगर कोई बाहरी वेबसाइट खोलनी हो तो यहाँ लिंक डालें।</FieldHelp>
                    </div>
                  </div>
                </details>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Live Notice</span>
              </button>
            </form>

            {/* Existing Notices List */}
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                  सभी टिकर नोटिस ({notices.length})
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  सभी हटाने के लिए Settings → Danger Zone देखें
                </span>
              </div>

              {notices.length === 0 ? (
                <div className="p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  No ticker notices active. Add a live notice announcement above to display it in the top ticker bar.
                </div>
              ) : (
                notices.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                          {n.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{n.dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            n.active
                              ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                              : 'font-medium text-slate-400'
                          }
                        >
                          {n.active ? 'Active in Ticker' : 'Paused / Hidden'}
                        </span>
                      </div>
                      <p
                        className={`text-sm font-medium mt-1 ${
                          n.active
                            ? 'text-[#102A56] dark:text-white'
                            : 'text-slate-400 line-through'
                        }`}
                      >
                        {n.text}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await onToggleNotice(n.id);
                            showToast(
                              'success',
                              n.active ? 'नोटिस टिकर से रोका गया।' : 'नोटिस टिकर में चालू किया गया।'
                            );
                          } catch (err) {
                            showToast(
                              'error',
                              extractFirestoreErrorMessage(err, 'नोटिस की स्थिति बदलने में समस्या आई।'),
                              { persistent: true }
                            );
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          n.active
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {n.active ? 'Set Inactive' : 'Set Active'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSingleDeleteConfirmModal({
                            title: 'क्या यह नोटिस हटाएँ?',
                            itemLabel: n.text,
                            deleting: false,
                            error: '',
                            onConfirm: async () => {
                              await onDeleteNotice(n.id);
                              showToast('success', 'नोटिस सफलतापूर्वक हटाया गया।');
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            </div>
          );
        })()}

        {/* === TAB 4: MANAGE EXAM RESULTS & LINKS === */}
        {activeTab === 'results' && (
          <div className="space-y-6">
            <TabStepGuide
              title="परीक्षा परिणाम या एडमिट कार्ड लिंक जोड़ने के 3 आसान चरण"
              steps={[
                '1. सबसे पहले Result Title, Category, Board / Exam और Official Result URL भरें।',
                '2. अगर यह सरकारी नौकरी या कॉलेज से जुड़ा है तो उसका बोर्ड / पोस्ट चुनें।',
                '3. बाकी जानकारी वैकल्पिक है — सीधे नीचे नीले "Add Official Result Link" बटन पर क्लिक करें।',
              ]}
            />
            <form
              noValidate
              onSubmit={handleResultSubmit}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
                  {editingResultId ? 'रिज़ल्ट / एडमिट कार्ड लिंक बदलें' : 'नया आधिकारिक रिज़ल्ट या एडमिट कार्ड लिंक जोड़ें'}
                </h2>
                {editingResultId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingResultId(null);
                      setResultForm(EMPTY_RESULT_FORM);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    बदलाव रद्द करें (Cancel)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="r-title" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Result Title *
                  </label>
                  <input
                    id="r-title"
                    type="text"
                    required
                    value={resultForm.title}
                    onChange={(e) => setResultForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. CBSE Class 12th Board Result 2026"
                    className={inputClass}
                  />
                  <FieldHelp>छात्रों को दिखने वाला मुख्य शीर्षक लिखें।</FieldHelp>
                </div>

                <div>
                  <label htmlFor="r-cat" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    id="r-cat"
                    value={resultForm.category}
                    onChange={(e) =>
                      setResultForm((f) => ({ ...f, category: e.target.value as ResultCategory }))
                    }
                    className={inputClass}
                  >
                    <option value="School Board">School Board</option>
                    <option value="Entrance Exam">Entrance Exam</option>
                    <option value="Govt Job">Govt Job</option>
                    <option value="College">College &amp; University</option>
                  </select>
                  <FieldHelp>सही श्रेणी चुनें ताकि लिंक सही सेक्शन में दिखे।</FieldHelp>
                </div>

                <div>
                  <label htmlFor="r-board" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Board / Exam / Course *
                  </label>
                  <input
                    id="r-board"
                    list="result-board-suggestions"
                    required
                    value={resultForm.boardOrExam}
                    onChange={(e) => setResultForm((f) => ({ ...f, boardOrExam: e.target.value }))}
                    placeholder="CBSE, Delhi Police, UPSSSC, JEE Main..."
                    className={inputClass}
                  />
                  <datalist id="result-board-suggestions">
                    {RESULT_BOARD_SUGGESTIONS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                  <FieldHelp>बोर्ड या परीक्षा का नाम लिखें (जैसे CBSE, SSC, JEE)।</FieldHelp>
                </div>

                <div className="md:col-span-2 lg:col-span-4">
                  <label htmlFor="r-url" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Official Result URL *
                  </label>
                  <input
                    id="r-url"
                    type="url"
                    required
                    value={resultForm.officialUrl}
                    onChange={(e) => setResultForm((f) => ({ ...f, officialUrl: e.target.value }))}
                    placeholder="https://results.cbse.nic.in/"
                    className={inputClass}
                  />
                  <FieldHelp>केवल आधिकारिक सरकारी या बोर्ड वेबसाइट का https:// लिंक डालें।</FieldHelp>
                </div>

                {resultForm.category === 'Govt Job' ? (
                  <>
                    <div>
                      <label htmlFor="r-govt-body" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Exam Body *
                      </label>
                      <select
                        id="r-govt-body"
                        value={resultForm.govtBodyId}
                        onChange={(e) => {
                          const nextBodyId = e.target.value as GovtExamBodyId;
                          const body =
                            GOVT_EXAM_BODIES.find((b) => b.id === nextBodyId) ??
                            GOVT_EXAM_BODIES[0];
                          setResultForm((f) => ({
                            ...f,
                            govtBodyId: nextBodyId,
                            govtType: body.govtType,
                            boardOrExam: body.boardKey,
                            govtPost: body.posts[0].name,
                          }));
                        }}
                        className={inputClass}
                      >
                        {GOVT_EXAM_BODIES.map((body) => (
                          <option key={body.id} value={body.id}>
                            {body.name}
                          </option>
                        ))}
                      </select>
                      <FieldHelp>परीक्षा कराने वाली सरकारी संस्था चुनें।</FieldHelp>
                    </div>
                    <div>
                      <label htmlFor="r-govt-post" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Post / Group *
                      </label>
                      <select
                        id="r-govt-post"
                        value={resultForm.govtPost}
                        onChange={(e) =>
                          setResultForm((f) => ({ ...f, govtPost: e.target.value }))
                        }
                        className={inputClass}
                      >
                        {(
                          GOVT_EXAM_BODIES.find((b) => b.id === resultForm.govtBodyId)?.posts ?? []
                        ).map((post) => (
                          <option key={post.id} value={post.name}>
                            {post.name}
                          </option>
                        ))}
                      </select>
                      <FieldHelp>पद या ग्रुप का नाम चुनें।</FieldHelp>
                    </div>
                    <div>
                      <label htmlFor="r-govt-scope" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Govt Level
                      </label>
                      <select
                        id="r-govt-scope"
                        value={resultForm.govtType}
                        onChange={(e) =>
                          setResultForm((f) => ({ ...f, govtType: e.target.value as GovtType }))
                        }
                        className={inputClass}
                      >
                        <option value="Central">Central Govt</option>
                        <option value="State">State Govt (6 Focus States)</option>
                      </select>
                      <FieldHelp>केंद्र या राज्य स्तर चुनें।</FieldHelp>
                    </div>
                    {resultForm.govtType === 'State' && (
                      <div>
                        <label htmlFor="r-govt-state" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Focus State
                        </label>
                        <select
                          id="r-govt-state"
                          value={resultForm.govtState}
                          onChange={(e) =>
                            setResultForm((f) => ({ ...f, govtState: e.target.value }))
                          }
                          className={inputClass}
                        >
                          {PRIORITY_INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <FieldHelp>संबंधित राज्य चुनें।</FieldHelp>
                      </div>
                    )}
                  </>
                ) : resultForm.category === 'College' ? (
                  <>
                    <div>
                      <label htmlFor="r-college-uni" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        University / Institution
                      </label>
                      <select
                        id="r-college-uni"
                        value={resultForm.university}
                        onChange={(e) =>
                          setResultForm((f) => ({
                            ...f,
                            university: e.target.value as '' | CollegeUniversity,
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="">Auto-detect from Title / URL</option>
                        {COLLEGE_UNIVERSITIES.map((uni) => (
                          <option key={uni.id} value={uni.name}>
                            {uni.name}
                          </option>
                        ))}
                      </select>
                      <FieldHelp>विश्वविद्यालय चुनें या अपने-आप पहचानने दें।</FieldHelp>
                    </div>
                    <div>
                      <label htmlFor="r-class" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Courses Covered
                      </label>
                      <input
                        id="r-class"
                        list="result-class-suggestions"
                        value={resultForm.classLevel}
                        onChange={(e) => setResultForm((f) => ({ ...f, classLevel: e.target.value }))}
                        placeholder="BA / B.Com / B.Sc / BCA / MA / MBA"
                        className={inputClass}
                      />
                      <FieldHelp>किन कोर्स के लिए यह रिज़ल्ट है, लिखें।</FieldHelp>
                    </div>
                  </>
                ) : null}

                <details className="md:col-span-2 lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4">
                  <summary className="cursor-pointer select-none text-xs font-bold text-[#102A56] dark:text-white flex items-center justify-between gap-2">
                    <span>More options / अधिक विकल्प (Class, Year, Status Badge, Instructions)</span>
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      वैकल्पिक — ज़रूरत होने पर खोलें
                    </span>
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                    {resultForm.category !== 'Govt Job' && resultForm.category !== 'College' && (
                      <div>
                        <label htmlFor="r-class" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Class / Course
                        </label>
                        <input
                          id="r-class"
                          list="result-class-suggestions"
                          value={resultForm.classLevel}
                          onChange={(e) => setResultForm((f) => ({ ...f, classLevel: e.target.value }))}
                          placeholder="Class 10, Class 12, UG / PG, N/A"
                          className={inputClass}
                        />
                        <datalist id="result-class-suggestions">
                          {RESULT_CLASS_LEVELS.map((c) => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>
                        <FieldHelp>कक्षा या कोर्स का नाम लिखें (जैसे Class 10)।</FieldHelp>
                      </div>
                    )}

                    <div>
                      <label htmlFor="r-year" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Year
                      </label>
                      <input
                        id="r-year"
                        type="text"
                        value={resultForm.year}
                        onChange={(e) => setResultForm((f) => ({ ...f, year: e.target.value }))}
                        placeholder="2026"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                      <FieldHelp>परीक्षा का वर्ष (जैसे 2026)।</FieldHelp>
                    </div>

                    <div>
                      <label htmlFor="r-status" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Status Badge
                      </label>
                      <select
                        id="r-status"
                        value={resultForm.status}
                        onChange={(e) =>
                          setResultForm((f) => ({ ...f, status: e.target.value as ResultStatus }))
                        }
                        className={inputClass}
                      >
                        <option value="Declared">Declared</option>
                        <option value="Active">Link Active</option>
                        <option value="Upcoming">Upcoming / Expected</option>
                      </select>
                      <FieldHelp>रिज़ल्ट की ताज़ा स्थिति चुनें।</FieldHelp>
                    </div>

                    <div>
                      <label htmlFor="r-type" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Update Type
                      </label>
                      <select
                        id="r-type"
                        value={resultForm.itemType}
                        onChange={(e) =>
                          setResultForm((f) => ({ ...f, itemType: e.target.value as ResultItemType }))
                        }
                        className={inputClass}
                      >
                        <option value="Result">Result</option>
                        <option value="Admit Card">Admit Card</option>
                        <option value="Notification">Job / Exam Notification</option>
                      </select>
                      <FieldHelp>बताएँ यह Result, Admit Card या Notification है।</FieldHelp>
                    </div>

                    <div className="md:col-span-2 lg:col-span-4">
                      <label htmlFor="r-note" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Portal Note (optional)
                      </label>
                      <input
                        id="r-note"
                        type="text"
                        value={resultForm.updatedNote}
                        onChange={(e) => setResultForm((f) => ({ ...f, updatedNote: e.target.value }))}
                        placeholder="e.g. Official CBSE Portal · Server 1"
                        className={inputClass}
                      />
                      <FieldHelp>पोर्टल या सर्वर से जुड़ी कोई छोटी सूचना लिख सकते हैं।</FieldHelp>
                    </div>

                    <div className="md:col-span-2 lg:col-span-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <label
                          htmlFor="r-desc"
                          className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                        >
                          Detailed Description / Instructions (How-to-Check Steps)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setResultForm((f) => ({
                              ...f,
                              description: f.description
                                ? `${f.description.trimEnd()}\n\n## How to Check / Download\n1. Click the Official Portal button below.\n2. Enter your Roll Number / Application ID and Date of Birth.\n3. Verify details and download or print your copy.`
                                : `Official ${f.boardOrExam || 'Board / Exam'} ${f.year || '2026'} ${f.itemType} update.\n\n## How to Check / Download\n1. Click the Official Portal button below.\n2. Enter your Roll Number / Registration Number and Date of Birth.\n3. Verify your details and download or print your official copy.\n\n> Always verify final details directly on the official portal linked below.`,
                            }))
                          }
                          className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                        >
                          + Insert How-to-Check Steps
                        </button>
                      </div>
                      <textarea
                        id="r-desc"
                        rows={5}
                        value={resultForm.description}
                        onChange={(e) => setResultForm((f) => ({ ...f, description: e.target.value }))}
                        placeholder="Write detailed instructions, step-by-step How-to-Check guide, important exam dates, or vacancy details (supports ## Headings, 1. Steps, - Bullets, and > Callout notes)..."
                        className="w-full p-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:border-[#2563EB] leading-relaxed"
                      />
                      <FieldHelp>छात्रों के लिए रिज़ल्ट देखने के स्टेप्स या महत्वपूर्ण तारीखें लिखें।</FieldHelp>
                    </div>

                    <div className="md:col-span-2 lg:col-span-4">
                      <label
                        htmlFor="r-new"
                        className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-[#2563EB]/60 transition-colors"
                      >
                        <input
                          id="r-new"
                          type="checkbox"
                          checked={resultForm.isNew}
                          onChange={(e) => setResultForm((f) => ({ ...f, isNew: e.target.checked }))}
                          className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
                        />
                        <span className="text-xs text-slate-700 dark:text-slate-200">
                          <strong className="text-[#102A56] dark:text-white">&ldquo;NEW&rdquo; बैज के साथ दिखाएँ</strong> — होमपेज पर इस रिज़ल्ट को सबसे ऊपर प्राथमिकता देता है।
                        </span>
                      </label>
                    </div>
                  </div>
                </details>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingResultId ? 'Update Result Link' : 'Add Official Result Link'}</span>
                </button>
              </div>
            </form>

            {/* Existing Results Table */}
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                    Existing Result &amp; Admit Card Links ({filteredResultsAdmin.length})
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    एक साथ सभी रिज़ल्ट लिंक मिटाने के लिए सेटिंग्स &rarr; खतरनाक विकल्प (Danger Zone) का उपयोग करें।
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={resultSearch}
                      onChange={(e) => setResultSearch(e.target.value)}
                      placeholder="Filter results..."
                      className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0E182D] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-4">Title &amp; Portal URL</th>
                      <th className="py-3 px-4">Board / Category</th>
                      <th className="py-3 px-4">Class / Year</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredResultsAdmin.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 px-4 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400"
                        >
                          {results.length === 0
                            ? 'No exam result or admit card links published yet. Use the form above to add one.'
                            : `No result links matched "${resultSearch.trim()}". Clear the search box to view all ${results.length} links.`}
                        </td>
                      </tr>
                    ) : (
                      filteredResultsAdmin.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-semibold text-[#102A56] dark:text-white line-clamp-1">
                              {r.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2">
                              <span className="font-mono truncate max-w-[260px]">{r.officialUrl}</span>
                              {r.isNew && (
                                <span className="text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                                  · NEW
                                </span>
                              )}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                            {r.boardOrExam}
                            <span className="block text-slate-500 dark:text-slate-400">{r.category}</span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                            {r.classLevel}
                            <span className="block font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {r.year} · {r.itemType ?? 'Result'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
                            <span
                              className={
                                r.status === 'Declared'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : r.status === 'Active'
                                    ? 'text-[#2563EB] dark:text-[#60A5FA]'
                                    : 'text-amber-700 dark:text-amber-400'
                              }
                            >
                              {r.status === 'Active' ? 'Link Active' : r.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyDirectLink(r)}
                                title="Copy Direct Shareable Post URL (?item=...)"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
                              >
                                {copiedLinkId === r.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Link2 className="w-3.5 h-3.5" />
                                    <span>Copy Link</span>
                                  </>
                                )}
                              </button>
                              {isSafeHttpUrl(r.officialUrl) && (
                                <a
                                  href={r.officialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Test Official Link"
                                  className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2563EB]"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleEditResult(r)}
                                title="Edit Result Link"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:bg-blue-50 dark:hover:bg-blue-950/50"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setSingleDeleteConfirmModal({
                                    title: 'क्या यह रिज़ल्ट लिंक हटाएं?',
                                    itemLabel: r.title,
                                    deleting: false,
                                    error: '',
                                    onConfirm: async () => {
                                      await onDeleteResult(r.id);
                                      if (editingResultId === r.id) {
                                        setEditingResultId(null);
                                        setResultForm({
                                          ...EMPTY_RESULT_FORM,
                                          publishedDate: getTodayIsoDate(),
                                        });
                                      }
                                      showToast('success', `"${r.title}" हटा दिया गया है।`);
                                    },
                                  })
                                }
                                title="Delete Result Link"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* === TAB 5: MANAGE CURRENT AFFAIRS === */}
        {activeTab === 'current-affairs' && (
          <div className="space-y-6">
            <TabStepGuide
              title="दैनिक करंट अफेयर्स जोड़ने के 3 आसान चरण"
              steps={[
                '1. Date (तारीख), Category और Headline / Title भरें।',
                '2. Crisp One-Liner Summary बॉक्स में मुख्य समाचार 1-2 लाइन में लिखें।',
                '3. आखिर में नीचे नीले "Add Current Affairs Entry" बटन पर क्लिक करें।',
              ]}
            />
            <form
              noValidate
              onSubmit={handleCaSubmit}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
                  {editingCaId
                    ? 'करंट अफेयर्स अपडेट करें'
                    : 'नया करंट अफेयर्स / सामान्य ज्ञान (GK) जोड़ें'}
                </h2>
                {editingCaId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCaId(null);
                      setCaForm({ ...EMPTY_CA_FORM, date: getTodayIsoDate() });
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    बदलाव रद्द करें (Cancel)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="ca-date" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Date *
                  </label>
                  <input
                    id="ca-date"
                    type="date"
                    required
                    value={caForm.date}
                    onChange={(e) => setCaForm((f) => ({ ...f, date: e.target.value }))}
                    className={`${inputClass} font-mono`}
                  />
                  <FieldHelp>खबर या करंट अफेयर्स की तारीख चुनें।</FieldHelp>
                </div>

                <div>
                  <label htmlFor="ca-cat" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Category *
                  </label>
                  <select
                    id="ca-cat"
                    value={caForm.category}
                    onChange={(e) =>
                      setCaForm((f) => ({
                        ...f,
                        category: e.target.value as CurrentAffairsCategory,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="National">National</option>
                    <option value="International">International</option>
                    <option value="Sports">Sports</option>
                    <option value="Awards">Awards</option>
                    <option value="Govt Schemes">Govt Schemes</option>
                  </select>
                  <FieldHelp>खबर किस विषय से जुड़ी है, चुनें।</FieldHelp>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="ca-title" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Headline / Title *
                  </label>
                  <input
                    id="ca-title"
                    type="text"
                    required
                    value={caForm.title}
                    onChange={(e) => setCaForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. ISRO Completes Reusable Launch Vehicle Autonomous Landing"
                    className={inputClass}
                  />
                  <FieldHelp>छोटा और साफ मुख्य शीर्षक लिखें।</FieldHelp>
                </div>

                <div className="md:col-span-2 lg:col-span-4">
                  <label htmlFor="ca-summary" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Crisp One-Liner Summary *
                  </label>
                  <textarea
                    id="ca-summary"
                    rows={2}
                    required
                    value={caForm.summary}
                    onChange={(e) => setCaForm((f) => ({ ...f, summary: e.target.value }))}
                    placeholder="Write a clear, exam-focused factual summary..."
                    className="w-full p-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                  />
                  <FieldHelp>परीक्षा के लिए जरूरी जानकारी 1-2 आसान वाक्यों में लिखें।</FieldHelp>
                </div>

                <details className="md:col-span-2 lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4">
                  <summary className="cursor-pointer select-none text-xs font-bold text-[#102A56] dark:text-white flex items-center justify-between gap-2">
                    <span>More options / अधिक विकल्प (Exam Key / Static GK Link)</span>
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      वैकल्पिक — ज़रूरत होने पर खोलें
                    </span>
                  </summary>
                  <div className="mt-3">
                    <label htmlFor="ca-tip" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      Optional Exam Key / Static GK Link
                    </label>
                    <input
                      id="ca-tip"
                      type="text"
                      value={caForm.examTip}
                      onChange={(e) => setCaForm((f) => ({ ...f, examTip: e.target.value }))}
                      placeholder="e.g. Remember headquarters, ministry name, or year launched for SSC/UPSC."
                      className={inputClass}
                    />
                    <FieldHelp>UPSC / SSC परीक्षा के लिए कोई खास GK टिप या मुख्यालय लिखें।</FieldHelp>
                  </div>
                </details>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{editingCaId ? 'Update Current Affairs' : 'Add Current Affairs Entry'}</span>
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                    Published Current Affairs Capsules ({currentAffairs.length})
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    एक साथ सभी करंट अफेयर्स मिटाने के लिए सेटिंग्स &rarr; खतरनाक विकल्प (Danger Zone) में जाएं।
                  </p>
                </div>
              </div>

              {currentAffairs.length === 0 ? (
                <div className="p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  अभी कोई करंट अफेयर्स नहीं जुड़ा है। ऊपर दिए फॉर्म से नया अपडेट जोड़ें।
                </div>
              ) : (
                [...currentAffairs]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-[#102A56] dark:text-white">
                            {item.date}
                          </span>{' '}
                          ·{' '}
                          <span className="text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                            {item.category}
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-[#102A56] dark:text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditCa(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:bg-blue-50 dark:hover:bg-blue-950/50"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSingleDeleteConfirmModal({
                              title: 'क्या यह करंट अफेयर्स एंट्री हटाएं?',
                              itemLabel: item.title,
                              deleting: false,
                              error: '',
                              onConfirm: async () => {
                                await onDeleteCurrentAffairs(item.id);
                                if (editingCaId === item.id) {
                                  setEditingCaId(null);
                                  setCaForm({ ...EMPTY_CA_FORM, date: getTodayIsoDate() });
                                }
                                showToast('success', 'करंट अफेयर्स एंट्री हटा दी गई है।');
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {/* === TAB 6: STUDENT NOTE / PAPER REQUESTS === */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            <TabStepGuide
              title="छात्रों की नोट्स रिक्वेस्ट संभालने के 3 आसान चरण"
              steps={[
                '1. नीचे देखें कि छात्रों ने किस विषय, बोर्ड या परीक्षा के नोट्स मांगे हैं।',
                '2. नोट्स वेबसाइट पर डालने के बाद "Mark Fulfilled" बटन दबाकर स्थिति पूरी करें।',
                '3. पुरानी या गैर-जरूरी रिक्वेस्ट हटाने के लिए लाल "Delete" बटन दबाएँ।',
              ]}
            />
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                    छात्रों द्वारा मांगे गए नोट्स और पेपर ({noteRequests.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    वेबसाइट के &ldquo;Request Missing Notes / Paper&rdquo; फॉर्म से भेजी गई सभी मांगें यहाँ लाइव दिखती हैं।
                  </p>
                </div>
              </div>

              {noteRequests.length === 0 ? (
                <div className="p-10 text-center">
                  <Inbox className="w-9 h-9 text-slate-400 mx-auto mb-2.5" />
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    अभी किसी छात्र की नई रिक्वेस्ट नहीं आई है। छात्र द्वारा फॉर्म भरते ही यहाँ दिखने लगेगी।
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {noteRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#102A56] dark:text-white">
                            {req.studentName.trim() || 'Anonymous'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                            {req.boardOrExam}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{req.classOrPost}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{req.createdAt}</span>
                        </div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                          {req.subjectOrTopic}
                        </p>
                        <p
                          className={`text-xs font-semibold ${
                            req.status === 'Fulfilled'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          Status: {req.status}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await onToggleRequestStatus(req.id);
                              showToast(
                                'success',
                                req.status === 'Fulfilled'
                                  ? 'रिक्वेस्ट को दोबारा Pending कर दिया गया है।'
                                  : 'बहुत बढ़िया! रिक्वेस्ट Fulfilled (पूरी) मार्क हो गई।'
                              );
                            } catch (err) {
                              showToast(
                                'error',
                                extractFirestoreErrorMessage(
                                  err,
                                  'रिक्वेस्ट की स्थिति बदलने में त्रुटि हुई।'
                                ),
                                { persistent: true }
                              );
                            }
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            req.status === 'Fulfilled'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
                          }`}
                        >
                          {req.status === 'Fulfilled' ? 'Mark Pending' : 'Mark Fulfilled'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSingleDeleteConfirmModal({
                              title: 'क्या यह छात्र रिक्वेस्ट हटाएं?',
                              itemLabel: req.subjectOrTopic,
                              deleting: false,
                              error: '',
                              onConfirm: async () => {
                                await onDeleteRequest(req.id);
                                showToast('success', 'छात्र की रिक्वेस्ट सफलतापूर्वक हटा दी गई।');
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* === TAB 7: MANAGE INTERACTIVE GRAPHS, SCIENCE SIMULATORS & GEOGRAPHY FIGURES === */}
        {activeTab === 'graphs' && (
          <div className="space-y-6">
            <TabStepGuide
              title="नया ग्राफ़, साइंस सिमुलेटर या भूगोल चित्र जोड़ने के 3 आसान चरण"
              steps={[
                '1. Target Section, Subject/Branch और Plotter Engine चुनें।',
                '2. Graph / Simulator Title में छात्रों के लिए साफ नाम लिखें।',
                '3. आखिर में नीचे नीले "Publish" बटन पर क्लिक करें (बाकी विकल्प वैकल्पिक हैं)।',
              ]}
            />
            <form
              noValidate
              onSubmit={handleGraphSubmit}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
                    {editingGraphId
                      ? 'ग्राफ़ / भूगोल चित्र बदलें'
                      : 'नया ग्राफ़, साइंस सिमुलेटर या भूगोल चित्र जोड़ें'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    यह सीधे Interactive Graphs, Science Lab या Geography Charts सेक्शन में जुड़ेगा।
                  </p>
                </div>
                {editingGraphId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGraphId(null);
                      setGraphForm(EMPTY_GRAPH_FORM);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    बदलाव रद्द करें (Cancel)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="g-dest" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    Target Section *
                  </label>
                  <select
                    id="g-dest"
                    value={graphForm.destination}
                    onChange={(e) => {
                      const nextDest = e.target.value as
                        | 'interactive-graphs'
                        | 'science'
                        | 'geography-charts';
                      setGraphForm((f) => ({
                        ...f,
                        destination: nextDest,
                        plotterPreset:
                          nextDest === 'science'
                            ? 'velocity-time'
                            : nextDest === 'geography-charts'
                              ? 'custom-figure'
                              : 'linear',
                        figureKind:
                          nextDest === 'geography-charts'
                            ? f.figureKind === '3d-model'
                              ? '3d-model'
                              : 'figure-diagram'
                            : f.figureKind === '3d-model'
                              ? '3d-model'
                              : 'interactive-graph',
                        formulaLabel: nextDest === 'geography-charts' ? '' : f.formulaLabel,
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="interactive-graphs">Interactive Graphs (Maths / Economics)</option>
                    <option value="geography-charts">Charts &amp; Diagrams → Geography (Figures, Maps &amp; Graphs)</option>
                    <option value="science">Science Section (Physics / Chemistry / Biology)</option>
                  </select>
                  <FieldHelp>चुनें कि यह ग्राफ़ किस सेक्शन में दिखाना है।</FieldHelp>
                </div>

                {graphForm.destination === 'interactive-graphs' ? (
                  <>
                    <div>
                      <label htmlFor="g-subj" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Subject *
                      </label>
                      <select
                        id="g-subj"
                        value={graphForm.graphSubject}
                        onChange={(e) => {
                          const subj = e.target.value as GraphSubjectId;
                          setGraphForm((f) => ({
                            ...f,
                            graphSubject: subj,
                            plotterPreset: subj === 'mathematics' ? 'linear' : 'demand-supply',
                          }));
                        }}
                        className={inputClass}
                      >
                        <option value="mathematics">Mathematics Graphs</option>
                        <option value="economics">Economics Graphs</option>
                      </select>
                      <FieldHelp>गणित (Maths) या अर्थशास्त्र (Economics) चुनें।</FieldHelp>
                    </div>

                    <div>
                      <label htmlFor="g-motive" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Study Motive / Level *
                      </label>
                      <select
                        id="g-motive"
                        value={graphForm.studyMotive}
                        onChange={(e) =>
                          setGraphForm((f) => ({ ...f, studyMotive: e.target.value as StudyMotiveId }))
                        }
                        className={inputClass}
                      >
                        <option value="all">All Graphs (Visible in Every Level)</option>
                        <option value="school">School Education (Class 9–12)</option>
                        <option value="college">College &amp; University (BA / B.Sc)</option>
                        <option value="competitive">Competitive Exams (UPSC / SSC / JEE)</option>
                      </select>
                      <FieldHelp>किस कक्षा या परीक्षा स्तर के लिए है, चुनें।</FieldHelp>
                    </div>

                    <div>
                      <label htmlFor="g-graph-kind" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Item Format *
                      </label>
                      <select
                        id="g-graph-kind"
                        value={graphForm.figureKind === '3d-model' ? '3d-model' : 'interactive-graph'}
                        onChange={(e) =>
                          setGraphForm((f) => ({
                            ...f,
                            figureKind: e.target.value as 'interactive-graph' | '3d-model',
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="interactive-graph">Interactive Graph Simulator</option>
                        <option value="3d-model">3D Model (.glb)</option>
                      </select>
                      <FieldHelp>इंटरैक्टिव ग्राफ़ या 3D मॉडल चुनें।</FieldHelp>
                    </div>
                  </>
                ) : graphForm.destination === 'geography-charts' ? (
                  <>
                    <div>
                      <label htmlFor="g-geo-motive" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Study Motive Tag *
                      </label>
                      <select
                        id="g-geo-motive"
                        value={graphForm.studyMotive}
                        onChange={(e) =>
                          setGraphForm((f) => ({ ...f, studyMotive: e.target.value as StudyMotiveId }))
                        }
                        className={inputClass}
                      >
                        <option value="all">All Levels (School, College &amp; Competitive)</option>
                        <option value="school">School Education (Class 9–12 NCERT)</option>
                        <option value="college">College &amp; University (BA / B.Sc Geography)</option>
                        <option value="competitive">Competitive Exams (UPSC / SSC)</option>
                      </select>
                      <FieldHelp>स्कूल, कॉलेज या प्रतियोगी परीक्षा स्तर चुनें।</FieldHelp>
                    </div>

                    <div>
                      <label htmlFor="g-geo-kind" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Geography Item Group *
                      </label>
                      <select
                        id="g-geo-kind"
                        value={graphForm.figureKind}
                        onChange={(e) =>
                          setGraphForm((f) => ({
                            ...f,
                            figureKind: e.target.value as 'interactive-graph' | 'figure-diagram' | '3d-model',
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="figure-diagram">Structured Figure / Map / Diagram (Web + PDF)</option>
                        <option value="interactive-graph">Interactive Geography Graph</option>
                        <option value="3d-model">3D Model (.glb)</option>
                      </select>
                      <FieldHelp>चित्र / नक्शा, 3D मॉडल या इंटरैक्टिव ग्राफ़ चुनें।</FieldHelp>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label htmlFor="g-branch" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Science Branch *
                      </label>
                      <select
                        id="g-branch"
                        value={graphForm.scienceBranch}
                        onChange={(e) => {
                          const branch = e.target.value as 'physics' | 'chemistry' | 'biology';
                          setGraphForm((f) => ({
                            ...f,
                            scienceBranch: branch,
                            plotterPreset:
                              branch === 'physics'
                                ? 'velocity-time'
                                : branch === 'chemistry'
                                  ? 'boyles-law'
                                  : 'enzyme-activity',
                          }));
                        }}
                        className={inputClass}
                      >
                        <option value="physics">Physics</option>
                        <option value="chemistry">Chemistry</option>
                        <option value="biology">Biology</option>
                      </select>
                      <FieldHelp>विज्ञान की शाखा चुनें (Physics, Chemistry या Biology)।</FieldHelp>
                    </div>

                    <div>
                      <label htmlFor="g-sci-kind" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Science Item Format *
                      </label>
                      <select
                        id="g-sci-kind"
                        value={graphForm.figureKind}
                        onChange={(e) =>
                          setGraphForm((f) => ({
                            ...f,
                            figureKind: e.target.value as
                              | 'interactive-graph'
                              | 'figure-diagram'
                              | '3d-model',
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="interactive-graph">Interactive Simulator / Plot</option>
                        <option value="figure-diagram">Structured Figure / Diagram</option>
                        <option value="3d-model">3D Model (.glb)</option>
                      </select>
                      <FieldHelp>सिम्युलेटर, डायग्राम या 3D मॉडल चुनें।</FieldHelp>
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="g-engine" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    {graphForm.destination === 'geography-charts'
                      ? 'Visual Viewer / Simulator *'
                      : 'Interactive Plotter Engine *'}
                  </label>
                  <select
                    id="g-engine"
                    value={graphForm.plotterPreset}
                    onChange={(e) => {
                      const preset = e.target.value as GraphPlotterTemplateId;
                      if (graphForm.destination === 'geography-charts') {
                        const geoMeta = GEOGRAPHY_PLOTTER_TEMPLATES.find((t) => t.id === preset);
                        setGraphForm((f) => ({
                          ...f,
                          plotterPreset: preset,
                          figureKind: f.figureKind === '3d-model' ? '3d-model' : geoMeta?.kind ?? f.figureKind,
                        }));
                      } else {
                        const meta = GRAPH_PLOTTER_TEMPLATES.find((t) => t.id === preset);
                        setGraphForm((f) => ({
                          ...f,
                          plotterPreset: preset,
                          formulaLabel: f.formulaLabel || meta?.defaultFormula || '',
                        }));
                      }
                    }}
                    className={inputClass}
                  >
                    {graphForm.destination === 'geography-charts'
                      ? GEOGRAPHY_PLOTTER_TEMPLATES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))
                      : (['Mathematics', 'Economics', 'Physics', 'Chemistry', 'Biology'] as const).map(
                          (grp) => (
                            <optgroup key={grp} label={grp}>
                              {GRAPH_PLOTTER_TEMPLATES.filter((t) => t.group === grp).map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.label}
                                </option>
                              ))}
                            </optgroup>
                          )
                        )}
                  </select>
                  <FieldHelp>ग्राफ़ या चित्र दिखाने वाला इंजन टेम्पलेट चुनें।</FieldHelp>
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label htmlFor="g-title" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                    {graphForm.destination === 'geography-charts'
                      ? 'Geography Figure / Map / Graph Title *'
                      : 'Graph / Simulator Title *'}
                  </label>
                  <input
                    id="g-title"
                    type="text"
                    required
                    value={graphForm.title}
                    onChange={(e) => setGraphForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder={
                      graphForm.destination === 'geography-charts'
                        ? 'e.g. Indian Monsoon Wind System Map or River Drainage Patterns'
                        : 'e.g. Price Elasticity Demand Shift or Projectile Motion Simulator'
                    }
                    className={inputClass}
                  />
                  <FieldHelp>कार्ड पर दिखने वाला साफ और छोटा शीर्षक लिखें।</FieldHelp>
                </div>

                {graphForm.figureKind === '3d-model' && (
                  <div className="md:col-span-2 lg:col-span-4">
                    <label htmlFor="g-model3d-url" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                      3D model URL (.glb) *
                    </label>
                    <input
                      id="g-model3d-url"
                      type="url"
                      required={graphForm.figureKind === '3d-model'}
                      value={graphForm.model3dUrl}
                      onChange={(e) =>
                        setGraphForm((f) => ({ ...f, model3dUrl: e.target.value }))
                      }
                      placeholder="https://example.com/model.glb"
                      className={inputClass}
                    />
                    <FieldHelp>3D मॉडल (.glb) फ़ाइल का https:// लिंक डालें (अनिवार्य)।</FieldHelp>
                  </div>
                )}

                <details className="md:col-span-2 lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4">
                  <summary className="cursor-pointer select-none text-xs font-bold text-[#102A56] dark:text-white flex items-center justify-between gap-2">
                    <span>More options / अधिक विकल्प (Formula, Image URL, Subtitle &amp; Level Notes)</span>
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      वैकल्पिक — ज़रूरत होने पर खोलें
                    </span>
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                    <div className="md:col-span-2">
                      <label htmlFor="g-formula" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        {graphForm.destination === 'geography-charts'
                          ? 'Scale / Concept Badge'
                          : 'Formula / Badge Label'}
                      </label>
                      <input
                        id="g-formula"
                        type="text"
                        value={graphForm.formulaLabel}
                        onChange={(e) => setGraphForm((f) => ({ ...f, formulaLabel: e.target.value }))}
                        placeholder={
                          graphForm.destination === 'geography-charts'
                            ? 'e.g. Physical Geography · NCERT Ch. 4'
                            : 'e.g. V = IR or MRS = Px/Py'
                        }
                        className={inputClass}
                      />
                      <FieldHelp>कार्ड के ऊपर दिखने वाला सूत्र या छोटा बैज लिखें।</FieldHelp>
                    </div>

                    <div className="md:col-span-2">
                      <label htmlFor="g-url" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Optional External Reference URL
                      </label>
                      <input
                        id="g-url"
                        type="url"
                        value={graphForm.externalUrl}
                        onChange={(e) => setGraphForm((f) => ({ ...f, externalUrl: e.target.value }))}
                        placeholder="https://..."
                        className={inputClass}
                      />
                      <FieldHelp>यदि कोई बाहरी संदर्भ लिंक है तो यहाँ डालें।</FieldHelp>
                    </div>

                    {(graphForm.destination === 'geography-charts' ||
                      graphForm.figureKind === '3d-model' ||
                      graphForm.figureKind === 'figure-diagram') && (
                      <>
                        <div className="md:col-span-2">
                          <label htmlFor="g-img-url" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                            Diagram / Map Image URL
                          </label>
                          <input
                            id="g-img-url"
                            type="url"
                            value={graphForm.diagramImageUrl}
                            onChange={(e) =>
                              setGraphForm((f) => ({ ...f, diagramImageUrl: e.target.value }))
                            }
                            placeholder="https://example.com/indian-monsoon-map.png"
                            className={inputClass}
                          />
                          <FieldHelp>वेब और PDF में दिखने वाले नक्शे/चित्र (या 3D फ़ॉलबैक इमेज) का लिंक।</FieldHelp>
                        </div>
                        {graphForm.destination === 'geography-charts' && (
                          <div className="md:col-span-2">
                            <label htmlFor="g-kp" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                              Key Points (comma-separated)
                            </label>
                            <input
                              id="g-kp"
                              type="text"
                              value={graphForm.keyPointsText}
                              onChange={(e) =>
                                setGraphForm((f) => ({ ...f, keyPointsText: e.target.value }))
                              }
                              placeholder="ITCZ shift, Coriolis deflection, Western Ghats orographic rain"
                              className={inputClass}
                            />
                            <FieldHelp>कॉमा से अलग करके मुख्य बिंदु लिखें।</FieldHelp>
                          </div>
                        )}
                      </>
                    )}

                    <div className="md:col-span-2 lg:col-span-4">
                      <label htmlFor="g-sub" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                        Short Card Subtitle
                      </label>
                      <input
                        id="g-sub"
                        type="text"
                        value={graphForm.subtitle}
                        onChange={(e) => setGraphForm((f) => ({ ...f, subtitle: e.target.value }))}
                        placeholder="Short 1-line description shown on the 2-column dark-navy card"
                        className={inputClass}
                      />
                      <FieldHelp>कार्ड पर टाइटल के नीचे 1 लाइन का परिचय लिखें।</FieldHelp>
                    </div>

                    {graphForm.destination === 'interactive-graphs' ||
                    graphForm.destination === 'geography-charts' ? (
                      <>
                        {graphForm.destination === 'geography-charts' && (
                          <div className="md:col-span-2 lg:col-span-4">
                            <label htmlFor="g-gnote" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                              Web Viewer &amp; Branded PDF Explanation Notes
                            </label>
                            <textarea
                              id="g-gnote"
                              rows={3}
                              value={graphForm.generalNote}
                              onChange={(e) =>
                                setGraphForm((f) => ({ ...f, generalNote: e.target.value }))
                              }
                              placeholder="Full structured explanation displayed in the Geography Web Viewer and exported to the Branded StudyGrid PDF..."
                              className="w-full p-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                            />
                            <FieldHelp>भूगोल व्यूअर और PDF के लिए पूरा विवरण लिखें।</FieldHelp>
                          </div>
                        )}
                        <div className="md:col-span-2">
                          <label htmlFor="g-snote" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                            School Education Note (Class 9–12 NCERT)
                          </label>
                          <textarea
                            id="g-snote"
                            rows={2}
                            value={graphForm.schoolNote}
                            onChange={(e) => setGraphForm((f) => ({ ...f, schoolNote: e.target.value }))}
                            placeholder="Key NCERT & board exam takeaway shown when School Education motive is active..."
                            className="w-full p-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label htmlFor="g-cnote" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                            College &amp; University Note (BA / B.Sc)
                          </label>
                          <textarea
                            id="g-cnote"
                            rows={2}
                            value={graphForm.collegeNote}
                            onChange={(e) => setGraphForm((f) => ({ ...f, collegeNote: e.target.value }))}
                            placeholder="Higher-education concepts, models or academic theory note..."
                            className="w-full p-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                          />
                        </div>
                        <div className="md:col-span-2 lg:col-span-4">
                          <label htmlFor="g-compnote" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                            Competitive Exams Takeaway (UPSC / SSC / JEE)
                          </label>
                          <textarea
                            id="g-compnote"
                            rows={2}
                            value={graphForm.competitiveNote}
                            onChange={(e) => setGraphForm((f) => ({ ...f, competitiveNote: e.target.value }))}
                            placeholder="Exam-focused shortcut, MCQ trap & key graphical/map takeaway..."
                            className="w-full p-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="md:col-span-2 lg:col-span-4">
                        <label htmlFor="g-gnote" className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
                          Science Concept &amp; Exam Takeaway Note
                        </label>
                        <textarea
                          id="g-gnote"
                          rows={3}
                          value={graphForm.generalNote}
                          onChange={(e) => setGraphForm((f) => ({ ...f, generalNote: e.target.value }))}
                          placeholder="Explain the law, curve shape, and exam tips displayed right below the simulator..."
                          className="w-full p-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                        />
                      </div>
                    )}
                  </div>
                </details>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {editingGraphId
                      ? 'Update Item'
                      : graphForm.destination === 'geography-charts'
                        ? 'Publish Geography Figure / Graph'
                        : 'Publish Graph / Simulator'}
                  </span>
                </button>
              </div>
            </form>

            {/* Custom Admin-Added Graphs, Simulators & Geography Figures List */}
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                  Custom Added Graphs, Simulators &amp; Geography Figures ({customGraphs.length})
                </h3>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  + {BUILTIN_INTERACTIVE_GRAPHS.length} Maths/Econ · {BUILTIN_SCIENCE_SIMULATORS.length} Science · {BUILTIN_GEOGRAPHY_ITEMS.length} Geography Built-in
                </span>
              </div>

              {customGraphs.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                  अभी कोई कस्टम ग्राफ़ या चित्र नहीं जोड़ा गया है। ऊपर दिए फॉर्म से नया आइटम जोड़ें।
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {customGraphs.map((g) => (
                    <div key={g.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                          <span
                            className={`px-2 py-0.5 rounded ${
                              g.destination === 'geography-charts'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA]'
                            }`}
                          >
                            {g.destination === 'interactive-graphs'
                              ? `Interactive Graphs · ${g.graphSubject === 'mathematics' ? 'Maths' : 'Economics'} (${g.studyMotive ?? 'all'})`
                              : g.destination === 'geography-charts'
                                ? `Charts & Diagrams → Geography (${g.studyMotive ?? 'all'})`
                                : `Science · ${(g.scienceBranch ?? 'physics').toUpperCase()}`}
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            Viewer: {g.figureKind === '3d-model' ? '3D Model (.glb)' : g.plotterPreset}
                          </span>
                        </div>
                        <p className="font-semibold text-sm text-[#102A56] dark:text-white mt-1">
                          {g.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{g.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditGraph(g)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-950/50"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSingleDeleteConfirmModal({
                              title: 'क्या यह ग्राफ़ / सिमुलेटर हटाएं?',
                              itemLabel: g.title,
                              deleting: false,
                              error: '',
                              onConfirm: async () => {
                                await onDeleteGraph(g.id);
                                if (editingGraphId === g.id) {
                                  setEditingGraphId(null);
                                  setGraphForm(EMPTY_GRAPH_FORM);
                                }
                                showToast('success', 'कस्टम ग्राफ़/सिमुलेटर हटा दिया गया है।');
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* === TAB 8: COMPUTER & SKILL HUB (CCC, GOVT TYPING, MS OFFICE & CUSTOM TOPICS) === */}
        {activeTab === 'computer-hub' && (
          <div className="space-y-6">
            <TabStepGuide
              title="कंप्यूटर व टाइपिंग गाइड जोड़ने के 3 आसान चरण"
              steps={[
                '1. Guide Title (शीर्षक) और Custom Topic Name (जैसे NIELIT CCC या Tally) भरें।',
                '2. Full Guide Content बॉक्स में मुख्य नोट्स और शॉर्टकट लिखें।',
                '3. आखिर में नीचे नीले "Publish to Computer & Skill Hub" बटन पर क्लिक करें।',
              ]}
            />
            <form
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                const cleanTitle = compForm.title.trim();
                const cleanTopic = compForm.topicName.trim();
                const cleanContent = compForm.articleContent.trim();
                if (!cleanTitle || !cleanTopic || !cleanContent) {
                  showToast(
                    'error',
                    'कृपया Guide Title, Custom Topic Name और Full Guide Content जरूर भरें।'
                  );
                  return;
                }
                if (cleanContent.length > MAX_ARTICLE_CONTENT_CHARS) {
                  showToast(
                    'error',
                    `लेख बहुत लंबा है (${cleanContent.length.toLocaleString()} अक्षर)। कृपया इसे ${MAX_ARTICLE_CONTENT_CHARS.toLocaleString()} अक्षरों से कम रखें।`,
                    { persistent: true }
                  );
                  return;
                }
                const normalizedCompPdf = convertGoogleDriveShareToPreviewUrl(compForm.pdfUrl).url;
                if (normalizedCompPdf && !isSafePdfUrl(normalizedCompPdf)) {
                  showToast('error', 'PDF लिंक https:// या http:// से शुरू होना चाहिए।');
                  return;
                }
                const parsedKeywords = compForm.keywordsText
                  .split(',')
                  .map((k) => k.trim())
                  .filter(Boolean);
                const wordCount = cleanContent.split(/\s+/).length;
                const guideId = editingCompId ?? `comp-custom-${Date.now()}`;
                const guidePayload: ComputerSkillGuide = {
                  id: guideId,
                  slug: getPostSlug({ id: guideId, title: cleanTitle }),
                  title: cleanTitle,
                  topicName: cleanTopic,
                  resourceKind: compForm.resourceKind,
                  examOrTarget: compForm.examOrTarget.trim() || undefined,
                  difficulty: compForm.difficulty,
                  keywords:
                    parsedKeywords.length > 0
                      ? parsedKeywords
                      : [cleanTopic.toLowerCase(), cleanTitle.toLowerCase()],
                  summary:
                    compForm.summary.trim() ||
                    `${cleanTopic} structured study guide and exam rules published in StudyGrid Computer & Skill Hub.`,
                  articleContent: cleanContent,
                  estimatedReadMin: Math.max(2, Math.ceil(wordCount / 160)),
                  updatedDate: getTodayIsoDate(),
                  pdfUrl: normalizedCompPdf || undefined,
                  isUserAdded: true,
                };
                try {
                  await onSaveComputerGuide(guidePayload, Boolean(editingCompId));
                  showToast(
                    'success',
                    editingCompId
                      ? `"${cleanTitle}" सफलतापूर्वक अपडेट हो गया!`
                      : `"${cleanTitle}" (${cleanTopic}) वेबसाइट पर सफलतापूर्वक जुड़ गया!`
                  );
                  setCompForm(EMPTY_COMPUTER_GUIDE_FORM);
                  setEditingCompId(null);
                } catch (err) {
                  showToast(
                    'error',
                    extractFirestoreErrorMessage(
                      err,
                      'कंप्यूटर गाइड सेव नहीं हो सका। कृपया इंटरनेट जांचकर दोबारा कोशिश करें।'
                    ),
                    { persistent: true }
                  );
                }
              }}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-[#2563EB]" />
                    <span>
                      {editingCompId
                        ? 'कंप्यूटर गाइड में बदलाव करें'
                        : 'नया कंप्यूटर व स्किल गाइड जोड़ें'}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    नया Topic Name डालने पर वेबसाइट पर उसका कार्ड अपने-आप बन जाता है।
                  </p>
                </div>
                {editingCompId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCompId(null);
                      setCompForm(EMPTY_COMPUTER_GUIDE_FORM);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    बदलाव रद्द करें (Cancel)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="comp-title"
                    className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                  >
                    Guide Title *
                  </label>
                  <input
                    id="comp-title"
                    type="text"
                    required
                    value={compForm.title}
                    onChange={(e) => setCompForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g., NIELIT CCC LibreOffice Calc Top 30 Formulas & Shortcuts"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <FieldHelp>गाइड का मुख्य शीर्षक लिखें।</FieldHelp>
                </div>

                <div>
                  <label
                    htmlFor="comp-topic"
                    className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                  >
                    Custom Topic Name * (Auto-creates card)
                  </label>
                  <input
                    id="comp-topic"
                    type="text"
                    required
                    list="computer-hub-topic-suggestions"
                    value={compForm.topicName}
                    onChange={(e) => setCompForm((f) => ({ ...f, topicName: e.target.value }))}
                    placeholder="e.g., NIELIT CCC, SSC & Govt Typing Test, Tally Prime"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <datalist id="computer-hub-topic-suggestions">
                    {existingComputerTopics.map((topic) => (
                      <option key={topic} value={topic} />
                    ))}
                  </datalist>
                  <FieldHelp>विषय का नाम चुनें या नया नाम लिखें।</FieldHelp>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="comp-article"
                    className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                  >
                    Full Guide Content * (## हेडिंग और - बुलेट पॉइंट्स का उपयोग करें)
                  </label>
                  <textarea
                    id="comp-article"
                    rows={8}
                    required
                    value={compForm.articleContent}
                    onChange={(e) => setCompForm((f) => ({ ...f, articleContent: e.target.value }))}
                    placeholder={`## Key Rules & Overview\n- Rule 1...\n- Rule 2...\n\n## Important Shortcuts / Formulas\n1. ...`}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <FieldHelp>पूरा पाठ यहाँ लिखें — वेबसाइट पर इसकी सुंदर PDF अपने-आप बनेगी।</FieldHelp>
                </div>

                <details className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4">
                  <summary className="cursor-pointer select-none text-xs font-bold text-[#102A56] dark:text-white flex items-center justify-between gap-2">
                    <span>More options / अधिक विकल्प (Resource Type, Search Keywords, PDF URL, Summary)</span>
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      वैकल्पिक — ज़रूरत होने पर खोलें
                    </span>
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label
                        htmlFor="comp-kind"
                        className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                      >
                        Resource Type
                      </label>
                      <select
                        id="comp-kind"
                        value={compForm.resourceKind}
                        onChange={(e) =>
                          setCompForm((f) => ({
                            ...f,
                            resourceKind: e.target.value as ComputerGuideResourceKind,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      >
                        <option value="Syllabus">Syllabus</option>
                        <option value="Books">Books</option>
                        <option value="Notes">Notes</option>
                        <option value="MCQs">MCQs</option>
                        <option value="Sample Papers">Sample Papers</option>
                        <option value="Previous Year Question Paper">Previous Year Question Paper</option>
                      </select>
                      <FieldHelp>नोट्स, सिलेबस या MCQ में से प्रकार चुनें।</FieldHelp>
                    </div>

                    <div>
                      <label
                        htmlFor="comp-keywords"
                        className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                      >
                        Search Keywords / Tags (Comma-separated)
                      </label>
                      <input
                        id="comp-keywords"
                        type="text"
                        value={compForm.keywordsText}
                        onChange={(e) => setCompForm((f) => ({ ...f, keywordsText: e.target.value }))}
                        placeholder="e.g., nielit ccc, ccc syllabus, ssc typing speed, 35 wpm, libreoffice"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <FieldHelp>सर्च में जल्दी मिलने के लिए कॉमा लगाकर शब्द लिखें।</FieldHelp>
                    </div>

                    <div>
                      <label
                        htmlFor="comp-target"
                        className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                      >
                        Exam / Target Audience
                      </label>
                      <input
                        id="comp-target"
                        type="text"
                        value={compForm.examOrTarget}
                        onChange={(e) => setCompForm((f) => ({ ...f, examOrTarget: e.target.value }))}
                        placeholder="e.g., SSC CHSL / CGL DEST / UPSSSC / NIELIT CCC"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <FieldHelp>यह गाइड किस परीक्षा के छात्रों के लिए है।</FieldHelp>
                    </div>

                    <div>
                      <label
                        htmlFor="comp-pdf"
                        className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                      >
                        Optional Official PDF / Reference URL
                      </label>
                      <input
                        id="comp-pdf"
                        type="url"
                        value={compForm.pdfUrl}
                        onChange={(e) => setCompForm((f) => ({ ...f, pdfUrl: e.target.value }))}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <FieldHelp>यदि कोई बाहरी PDF लिंक है तो यहाँ डालें।</FieldHelp>
                    </div>

                    <div className="md:col-span-2">
                      <label
                        htmlFor="comp-summary"
                        className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                      >
                        Short Summary
                      </label>
                      <input
                        id="comp-summary"
                        type="text"
                        value={compForm.summary}
                        onChange={(e) => setCompForm((f) => ({ ...f, summary: e.target.value }))}
                        placeholder="Brief 1-2 line overview of what this guide covers..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <FieldHelp>सर्च परिणामों में दिखने वाला 1-2 लाइन का सारांश।</FieldHelp>
                    </div>
                  </div>
                </details>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingCompId ? 'Update Hub Guide' : 'Publish to Computer & Skill Hub'}</span>
                </button>
              </div>
            </form>

            {/* Published Computer & Skill Hub Guides */}
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                  Published Computer &amp; Typing Guides ({computerGuides.length})
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {existingComputerTopics.length} active topics
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {computerGuides.length === 0 ? (
                  <div className="py-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    अभी कोई कंप्यूटर गाइड प्रकाशित नहीं हुई है। ऊपर दिए फॉर्म से नई गाइड जोड़ें।
                  </div>
                ) : (
                  computerGuides.map((g) => (
                    <div
                      key={g.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                          {g.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                            {g.topicName}
                          </span>
                          {g.examOrTarget ? ` · ${g.examOrTarget}` : ''}
                          {' · '}Keywords: {g.keywords.slice(0, 5).join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCompId(g.id);
                            setCompForm({
                              id: g.id,
                              title: g.title,
                              topicName: g.topicName,
                              resourceKind: g.resourceKind || 'Notes',
                              examOrTarget: g.examOrTarget || '',
                              difficulty: g.difficulty || 'Easy',
                              keywordsText: g.keywords.join(', '),
                              summary: g.summary,
                              articleContent: g.articleContent,
                              pdfUrl: g.pdfUrl || '',
                            });
                            scrollAdminToTop();
                            showToast('success', `"${g.title}" एडिट के लिए ऊपर फॉर्म में खुल गया है।`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-950/50"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSingleDeleteConfirmModal({
                              title: 'क्या यह कंप्यूटर गाइड हटाएं?',
                              itemLabel: g.title,
                              deleting: false,
                              error: '',
                              onConfirm: async () => {
                                await onDeleteComputerGuide(g.id);
                                if (editingCompId === g.id) {
                                  setEditingCompId(null);
                                  setCompForm(EMPTY_COMPUTER_GUIDE_FORM);
                                }
                                showToast('success', 'कंप्यूटर गाइड सफलतापूर्वक हटा दी गई।');
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 8B: MANAGE BUILT-IN & ADDED CONTENT VISIBILITY === */}
        {activeTab === 'manage-content' && (
          <ManageContentTab
            quizzes={quizzes}
            computerGuides={computerGuides}
            customGraphs={customGraphs}
            siteSettings={siteSettings}
            isFirebaseAdminReady={isFirebaseAdminReady}
            onSaveSiteSettings={onSaveSiteSettings}
            onDeleteQuiz={onDeleteQuiz}
            onDeleteComputerGuide={onDeleteComputerGuide}
            onDeleteGraph={onDeleteGraph}
            registerPopupBack={registerManageContentPopupBack}
            onPopupOpenChange={setManageContentPopupOpen}
          />
        )}

        {/* === TAB 9: GOOGLE ADSENSE, SETTINGS & DANGER ZONE === */}
        {activeTab === 'adsense-cloud' && (
          <div className="space-y-6">
            <TabStepGuide
              title="AdSense और डेटा सेटिंग्स संभालने के 3 आसान चरण"
              steps={[
                '1. विज्ञापन चालू करने के लिए "Enable Google AdSense" पर टिक करें और अपना Publisher ID भरें।',
                '2. बदलाव सेव करने के लिए "Save AdSense Settings" बटन पर क्लिक करें।',
                '3. एक साथ कई चीज़ें मिटाने या डिफ़ॉल्ट वापस लाने के लिए सबसे नीचे लाल "Danger Zone" देखें।',
              ]}
            />
            {/* Google AdSense Configuration */}
            <form
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                const cleanPubId = adForm.publisherId.trim();
                if (cleanPubId && !isValidAdSensePublisherId(cleanPubId)) {
                  showToast(
                    'error',
                    'Publisher ID गलत है। यह ca-pub- और 16 अंकों का होना चाहिए (या विज्ञापन बंद रखते समय खाली छोड़ दें)।'
                  );
                  return;
                }
                if (adForm.enabled && !isValidAdSensePublisherId(cleanPubId)) {
                  showToast(
                    'error',
                    'विज्ञापन चालू करने से पहले सही Publisher ID (ca-pub-xxxxxxxxxxxxxxxx) डालें।'
                  );
                  return;
                }
                const sanitized: AdSenseConfig = {
                  ...adForm,
                  publisherId: cleanPubId,
                  slotIds: {
                    homeBanner: adForm.slotIds.homeBanner.trim(),
                    inFeedMaterials: adForm.slotIds.inFeedMaterials.trim(),
                    readerFooter: adForm.slotIds.readerFooter.trim(),
                    labFooter: adForm.slotIds.labFooter.trim(),
                  },
                };
                try {
                  await onUpdateAdSenseConfig(sanitized);
                  showToast(
                    'success',
                    sanitized.enabled
                      ? `AdSense सेटिंग्स सेव हो गईं और विज्ञापन चालू हो गए (${cleanPubId})।`
                      : 'AdSense सेटिंग्स सेव हो गईं (अभी विज्ञापन बंद रखे गए हैं)।'
                  );
                } catch (err) {
                  showToast(
                    'error',
                    extractFirestoreErrorMessage(
                      err,
                      'AdSense सेटिंग्स सेव नहीं हो सकीं। कृपया दोबारा कोशिश करें।'
                    ),
                    { persistent: true }
                  );
                }
              }}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-[#2563EB]" />
                    <span>Google AdSense Monetization</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    जब तक आप सही Publisher ID डालकर विज्ञापन चालू नहीं करेंगे, वेबसाइट पर खाली ऐड बॉक्स नहीं दिखेंगे।
                  </p>
                </div>

                <div>
                  <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] cursor-pointer">
                    <span className="text-xs font-semibold text-[#102A56] dark:text-white">
                      Enable Google AdSense
                    </span>
                    <input
                      type="checkbox"
                      checked={adForm.enabled}
                      onChange={(e) => setAdForm((prev) => ({ ...prev, enabled: e.target.checked }))}
                      className="h-4 w-4 accent-[#2563EB]"
                    />
                  </label>
                  <FieldHelp>विज्ञापन दिखाने के लिए इसे टिक करें।</FieldHelp>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label
                    htmlFor="adsense-pub-id"
                    className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300"
                  >
                    Google AdSense Publisher ID (Client ID)
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <input
                      id="adsense-pub-id"
                      type="text"
                      value={adForm.publisherId}
                      onChange={(e) =>
                        setAdForm((prev) => ({ ...prev, publisherId: e.target.value }))
                      }
                      placeholder="ca-pub-1234567890123456"
                      className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                    {adForm.publisherId.trim() && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                          isValidAdSensePublisherId(adForm.publisherId)
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {isValidAdSensePublisherId(adForm.publisherId)
                          ? 'सही फॉर्मेट (Valid)'
                          : 'ca-pub- के बाद 16 अंक लिखें'}
                      </span>
                    )}
                  </div>
                  <FieldHelp>Google AdSense से मिली अपनी ca-pub-... आईडी यहाँ पेस्ट करें।</FieldHelp>
                </div>

                <details className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4">
                  <summary className="cursor-pointer select-none text-xs font-bold text-[#102A56] dark:text-white flex items-center justify-between gap-2">
                    <span>More options / अधिक विकल्प (Ad Slot IDs और स्थान चुनें)</span>
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      वैकल्पिक — ज़रूरत होने पर खोलें
                    </span>
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {(
                      [
                        {
                          key: 'homeBanner',
                          label: 'Home Banner Slot',
                          hint: 'Shown cleanly below Trending Updates on Home',
                        },
                        {
                          key: 'inFeedMaterials',
                          label: 'Materials In-Feed Slot',
                          hint: 'Shown below filtered notes & PDF resource cards',
                        },
                        {
                          key: 'readerFooter',
                          label: 'Web Reader Footer Slot',
                          hint: 'Shown cleanly at the bottom of chapter notes',
                        },
                        {
                          key: 'labFooter',
                          label: 'Interactive Lab Footer Slot',
                          hint: 'Shown below Maths, Economics & Biology simulators',
                        },
                      ] as const
                    ).map((slot) => (
                      <div
                        key={slot.key}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-4 space-y-2.5"
                      >
                        <label className="flex items-start justify-between gap-3 cursor-pointer">
                          <div>
                            <p className="text-xs font-bold text-[#102A56] dark:text-white">
                              {slot.label}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {slot.hint}
                            </p>
                          </div>
                          <input
                            type="checkbox"
                            checked={adForm.slots[slot.key]}
                            onChange={(e) =>
                              setAdForm((prev) => ({
                                ...prev,
                                slots: { ...prev.slots, [slot.key]: e.target.checked },
                              }))
                            }
                            className="mt-0.5 h-4 w-4 accent-[#2563EB]"
                          />
                        </label>
                        <input
                          type="text"
                          value={adForm.slotIds[slot.key]}
                          onChange={(e) =>
                            setAdForm((prev) => ({
                              ...prev,
                              slotIds: { ...prev.slotIds, [slot.key]: e.target.value },
                            }))
                          }
                          placeholder="Optional numeric Ad Slot ID (e.g. 1234567890)"
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                      </div>
                    ))}
                  </div>
                </details>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  टिप: आप <code className="font-mono">VITE_ADSENSE_CLIENT_ID</code> होस्टिंग सेटिंग्स में भी जोड़ सकते हैं।
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>Save AdSense Settings</span>
                </button>
              </div>
            </form>

            {/* Cloud Database Adapter & Deployment Status */}
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#102A56] dark:text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-[#14B8A6]" />
                    <span>Cloud Database Adapter &amp; PWA Readiness</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    StudyGrid ऑफ़लाइन में भी काम करता है और Firebase Firestore से लाइव जुड़ा है।
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    cloudStatus.mode === 'local'
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-[#2563EB] dark:text-[#60A5FA]'
                      : 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{cloudStatus.label}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1324]/70 p-4 space-y-2">
                  <p className="text-xs font-bold text-[#102A56] dark:text-white">
                    Active Storage Backend (`dataService`)
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cloudStatus.description}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Endpoint: {cloudStatus.endpointSummary}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={cloudPushing}
                      onClick={handlePushLocalToCloud}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        cloudStatus.mode === 'local'
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                          : 'bg-[#14B8A6] hover:bg-[#0D9488] text-white'
                      }`}
                    >
                      <Cloud className="w-3.5 h-3.5" />
                      <span>
                        {cloudPushing
                          ? 'सिंक हो रहा है...'
                          : cloudStatus.mode === 'local'
                            ? 'Test Cloud Connection'
                            : 'Push Local Data to Cloud'}
                      </span>
                    </button>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {materials.length} items · {results.length} results · {computerGuides.length} guides · {liveNotifications.length} alerts
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1324]/70 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#102A56] dark:text-white">
                    Play Store TWA (PWABuilder) &amp; Cloud Env Keys
                  </p>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                    <li>
                      Admin gate: <code className="font-mono">VITE_ADMIN_EMAIL</code> (Firebase Google Sign-In)
                    </li>
                    <li>
                      Firebase Firestore: <code className="font-mono">VITE_FIREBASE_PROJECT_ID</code> &amp;{' '}
                      <code className="font-mono">VITE_FIREBASE_API_KEY</code>
                    </li>
                    <li>
                      Supabase Postgres: <code className="font-mono">VITE_SUPABASE_URL</code> &amp;{' '}
                      <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>
                    </li>
                    <li>
                      PWA <code className="font-mono">/manifest.json</code> (<code className="font-mono">#0b1324</code> standalone), 192/512px + maskable icons &amp; <code className="font-mono">/service-worker.js</code> are ready for PWABuilder Android <code className="font-mono">.aab</code> packaging.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Danger Zone: Reset Defaults & Clear All (Requires typing DELETE) */}
            <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/25 border-2 border-rose-300 dark:border-rose-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display font-bold text-lg text-rose-800 dark:text-rose-200">
                    खतरनाक विकल्प (Danger Zone)
                  </h2>
                  <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300 mt-0.5 leading-relaxed">
                    सावधानी से उपयोग करें! यहाँ से पूरा डेटा एक साथ मिटाया जा सकता है। गलती से डेटा न हटे इसके लिए हर बटन दबाने पर <code className="font-mono font-bold">DELETE</code> लिखकर पुष्टि करनी होगी।
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDangerConfirmText('');
                    setResetConfirmOpen(true);
                  }}
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#111C33] border border-rose-300 dark:border-rose-800 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      डिफ़ॉल्ट डेटा वापस लाएँ (Reset Defaults)
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      AdSense और Study Materials सुरक्षित रहेंगे।
                    </p>
                  </div>
                  <RotateCcw className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                </button>

                {onClearAllQuizzes && (
                  <button
                    type="button"
                    disabled={quizzes.length === 0}
                    onClick={() => {
                      setDangerConfirmText('');
                      setClearAllConfirmModal({
                        title: 'सभी क्विज़ प्रश्न मिटाएँ (Clear All Quizzes)?',
                        count: quizzes.length,
                        clearing: false,
                        error: '',
                        onConfirm: async () => {
                          await onClearAllQuizzes();
                          if (editingQuizId) {
                            setEditingQuizId(null);
                            setQuizForm(EMPTY_QUIZ_FORM);
                          }
                          showToast('success', 'सभी क्विज़ प्रश्न सफलतापूर्वक मिटा दिए गए।');
                        },
                      });
                    }}
                    className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#111C33] border border-rose-300 dark:border-rose-800 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                        सभी क्विज़ मिटाएँ ({quizzes.length})
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        Clear All Quizzes
                      </p>
                    </div>
                    <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  </button>
                )}

                <button
                  type="button"
                  disabled={liveNotifications.length === 0}
                  onClick={() => {
                    setDangerConfirmText('');
                    setClearAllConfirmModal({
                      title: 'सभी लाइव अलर्ट मिटाएँ (Clear All Alerts)?',
                      count: liveNotifications.length,
                      clearing: false,
                      error: '',
                      onConfirm: async () => {
                        await onClearAllLiveNotifications();
                        if (editingNotifId) {
                          setEditingNotifId(null);
                          setLiveNotifForm(EMPTY_LIVE_NOTIF_FORM);
                        }
                        showToast('success', 'सभी लाइव अलर्ट सफलतापूर्वक मिटा दिए गए।');
                      },
                    });
                  }}
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#111C33] border border-rose-300 dark:border-rose-800 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      सभी लाइव अलर्ट मिटाएँ ({liveNotifications.length})
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Clear All Live Notifications
                    </p>
                  </div>
                  <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                </button>

                <button
                  type="button"
                  disabled={notices.length === 0}
                  onClick={() => {
                    setDangerConfirmText('');
                    setClearAllConfirmModal({
                      title: 'सभी टिकर नोटिस मिटाएँ (Clear All Notices)?',
                      count: notices.length,
                      clearing: false,
                      error: '',
                      onConfirm: async () => {
                        await onClearAllNotices();
                        showToast('success', 'सभी टिकर नोटिस सफलतापूर्वक मिटा दिए गए।');
                      },
                    });
                  }}
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#111C33] border border-rose-300 dark:border-rose-800 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      सभी टिकर नोटिस मिटाएँ ({notices.length})
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Clear All Ticker Notices
                    </p>
                  </div>
                  <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                </button>

                <button
                  type="button"
                  disabled={results.length === 0}
                  onClick={() => {
                    setDangerConfirmText('');
                    setClearAllConfirmModal({
                      title: 'सभी रिज़ल्ट लिंक मिटाएँ (Clear All Results)?',
                      count: results.length,
                      clearing: false,
                      error: '',
                      onConfirm: async () => {
                        await onClearAllResults();
                        if (editingResultId) {
                          setEditingResultId(null);
                          setResultForm({ ...EMPTY_RESULT_FORM, publishedDate: getTodayIsoDate() });
                        }
                        showToast('success', 'सभी रिज़ल्ट और एडमिट कार्ड लिंक मिटा दिए गए।');
                      },
                    });
                  }}
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#111C33] border border-rose-300 dark:border-rose-800 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      सभी रिज़ल्ट लिंक मिटाएँ ({results.length})
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Clear All Result Links
                    </p>
                  </div>
                  <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                </button>

                <button
                  type="button"
                  disabled={currentAffairs.length === 0}
                  onClick={() => {
                    setDangerConfirmText('');
                    setClearAllConfirmModal({
                      title: 'सभी करंट अफेयर्स मिटाएँ (Clear All GK)?',
                      count: currentAffairs.length,
                      clearing: false,
                      error: '',
                      onConfirm: async () => {
                        await onClearAllCurrentAffairs();
                        if (editingCaId) {
                          setEditingCaId(null);
                          setCaForm({ ...EMPTY_CA_FORM, date: getTodayIsoDate() });
                        }
                        showToast('success', 'सभी करंट अफेयर्स सफलतापूर्वक मिटा दिए गए।');
                      },
                    });
                  }}
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#111C33] border border-rose-300 dark:border-rose-800 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      सभी करंट अफेयर्स मिटाएँ ({currentAffairs.length})
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Clear All Current Affairs
                    </p>
                  </div>
                  <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* In-App Confirmation Modal for Reset to Default Data (Requires DELETE) */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
          onClick={() => {
            if (!resettingDefaults) {
              setResetConfirmOpen(false);
              setDangerConfirmText('');
            }
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3
                  id="reset-confirm-title"
                  className="font-display font-bold text-base text-[#102A56] dark:text-white"
                >
                  क्या डिफ़ॉल्ट डेटा वापस लाएं?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  इससे डिफ़ॉल्ट क्विज़ (आपके एडिट किए गए क्विज़ सुरक्षित रहेंगे), नोटिस, अलर्ट, रिज़ल्ट, करंट अफेयर्स और कंप्यूटर गाइड वापस आ जाएंगे। <strong>आपके Study Materials और AdSense सेटिंग्स बिल्कुल सुरक्षित रहेंगे और नहीं बदलेंगे।</strong>
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="danger-reset-confirm"
                className="block text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                पुष्टि करने के लिए नीचे बड़े अक्षरों में <code className="font-mono font-bold">DELETE</code> लिखें:
              </label>
              <input
                id="danger-reset-confirm"
                type="text"
                autoComplete="off"
                value={dangerConfirmText}
                onChange={(e) => setDangerConfirmText(e.target.value)}
                placeholder="DELETE लिखें"
                className={inputClass}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={resettingDefaults}
                onClick={() => {
                  setResetConfirmOpen(false);
                  setDangerConfirmText('');
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                रद्द करें (Cancel)
              </button>
              <button
                type="button"
                disabled={resettingDefaults || dangerConfirmText.trim() !== 'DELETE'}
                onClick={async () => {
                  if (dangerConfirmText.trim() !== 'DELETE') return;
                  setResettingDefaults(true);
                  try {
                    const result = await onResetDefaults();
                    const skipped =
                      result && typeof result.skippedEditedQuizzes === 'number'
                        ? result.skippedEditedQuizzes
                        : 0;
                    setResetConfirmOpen(false);
                    setDangerConfirmText('');
                    showToast(
                      'success',
                      skipped > 0
                        ? `डिफ़ॉल्ट डेटा वापस आ गया (${skipped} एडिट किए गए क्विज़ सुरक्षित रखे गए)। AdSense सेटिंग्स और Study Materials बिल्कुल नहीं बदले गए।`
                        : 'डिफ़ॉल्ट डेटा वापस आ गया! AdSense सेटिंग्स और Study Materials बिल्कुल नहीं बदले गए।'
                    );
                  } catch (err) {
                    showToast(
                      'error',
                      extractFirestoreErrorMessage(err, 'डिफ़ॉल्ट डेटा वापस लाने में समस्या आई। कृपया दोबारा कोशिश करें।'),
                      { persistent: true }
                    );
                  } finally {
                    setResettingDefaults(false);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {resettingDefaults ? 'वापस आ रहा है...' : 'हाँ, डिफ़ॉल्ट वापस लाएँ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Copyable JSON Export Fallback Modal (for Preview Iframes & Offline Backup) */}
      {exportFallbackModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-fallback-title"
          onClick={() => setExportFallbackModal(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="export-fallback-title"
                  className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white"
                >
                  StudyGrid Backup JSON (studygrid-backup.json)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  फाइल डाउनलोड शुरू हो गई है। अगर डाउनलोड न हो तो नीचे से Copy JSON दबाकर सुरक्षित जगह सेव करें।
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportFallbackModal(null)}
                aria-label="Close backup modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              readOnly
              value={exportFallbackModal.json}
              onFocus={(e) => e.currentTarget.select()}
              rows={10}
              className="w-full rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 p-3 font-mono text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed"
              aria-label="Copyable StudyGrid backup JSON"
            />

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const ok = triggerJsonFileDownload(exportFallbackModal.json, 'studygrid-backup.json');
                  if (ok) {
                    showToast('success', 'बैकअप फाइल (studygrid-backup.json) डाउनलोड शुरू हो गई।');
                  } else {
                    showToast('error', 'यहाँ डाउनलोड ब्लॉक है — कृपया Copy JSON बटन का उपयोग करें।');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-xs font-semibold text-[#102A56] dark:text-slate-100 hover:border-[#2563EB] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyTextToClipboard(exportFallbackModal.json);
                  if (ok) {
                    setExportFallbackModal((prev) => (prev ? { ...prev, copied: true } : null));
                    showToast('success', 'पूरा बैकअप JSON कॉपी हो गया है!');
                  } else {
                    showToast('error', 'बॉक्स का टेक्स्ट चुनकर Ctrl+C से कॉपी करें।');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                {exportFallbackModal.copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>कॉपी हो गया!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Edit Material Modal (Pre-filled Title, Google Drive URL, Subject, Resource Type -> updateDoc) */}
      {quickEditModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-edit-modal-title"
          onClick={() => {
            if (!quickEditModal.saving) setQuickEditModal(null);
          }}
        >
          <form
            noValidate
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (quickEditModal.saving) return;

              const cleanTitle = quickEditModal.title.trim();
              const cleanSubject = quickEditModal.subject.trim();
              if (!cleanTitle || !cleanSubject) {
                setQuickEditModal((prev) =>
                  prev ? { ...prev, error: 'शीर्षक (Title) और विषय (Subject) भरना जरूरी है।' } : null
                );
                return;
              }
              if (!quickEditModal.resourceType) {
                setQuickEditModal((prev) =>
                  prev ? { ...prev, error: 'कृपया Resource Type चुनें।' } : null
                );
                return;
              }
              const rawQuickPdf = quickEditModal.pdfUrl.trim();
              if (
                rawQuickPdf &&
                (isIdbPdfUrl(rawQuickPdf) ||
                  /^data:application\/pdf/i.test(rawQuickPdf) ||
                  /^blob:/i.test(rawQuickPdf))
              ) {
                setQuickEditModal((prev) =>
                  prev
                    ? {
                        ...prev,
                        error:
                          'लोकल PDF (idb-pdf://) पब्लिश नहीं की जा सकती। कृपया इसे हटाकर Google Drive लिंक डालें।',
                      }
                    : null
                );
                return;
              }
              const converted = convertGoogleDriveShareToPreviewUrl(rawQuickPdf);
              const hasLessonText = Boolean(quickEditModal.material.articleContent?.trim());
              if (!converted.url && !hasLessonText) {
                setQuickEditModal((prev) =>
                  prev
                    ? {
                        ...prev,
                        error:
                          'जब पाठ (Lesson Text) खाली हो तो Google Drive लिंक डालना जरूरी है।',
                      }
                    : null
                );
                return;
              }
              if (converted.url && !isSafeHttpUrl(converted.url)) {
                setQuickEditModal((prev) =>
                  prev
                    ? {
                        ...prev,
                        error:
                          'Google Drive / PDF लिंक https:// या http:// से शुरू होना चाहिए।',
                      }
                    : null
                );
                return;
              }

              const updatedPayload: StudyMaterial = {
                ...quickEditModal.material,
                title: cleanTitle,
                pdfUrl: converted.url || undefined,
                subject: cleanSubject,
                resourceType: quickEditModal.resourceType,
              };

              setQuickEditModal((prev) => (prev ? { ...prev, saving: true, error: '' } : null));
              try {
                const savedResult = await onSaveMaterial(updatedPayload, true);
                const finalSaved = savedResult || updatedPayload;
                if (converted.url && !finalSaved.pdfUrl) {
                  throw new Error(
                    'Google Drive लिंक सेव नहीं हो सका। कृपया सही https:// लिंक डालकर दोबारा कोशिश करें।'
                  );
                }
                const msg = formatPublishDestinationMessage(finalSaved, true);
                showToast('success', msg, {
                  persistent: true,
                  actionMaterial: finalSaved,
                });
                setLastPublishedBanner({ msg, material: finalSaved });
                setQuickEditModal(null);
              } catch (err) {
                const msg = extractFirestoreErrorMessage(
                  err,
                  'सामग्री अपडेट नहीं हो सकी। कृपया दोबारा कोशिश करें।'
                );
                setQuickEditModal((prev) =>
                  prev ? { ...prev, saving: false, error: msg } : null
                );
                showToast('error', msg, { persistent: true });
              }
            }}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="quick-edit-modal-title"
                  className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4 text-[#2563EB]" />
                  <span>नोट्स / PDF में तुरंत बदलाव करें</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  सेव करते ही छात्रों को वेबसाइट पर नया बदलाव दिखने लगेगा।
                </p>
              </div>
              <button
                type="button"
                disabled={quickEditModal.saving}
                onClick={() => setQuickEditModal(null)}
                aria-label="Close edit modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="qe-title"
                  className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                >
                  Title *
                </label>
                <input
                  id="qe-title"
                  type="text"
                  required
                  value={quickEditModal.title}
                  onChange={(e) =>
                    setQuickEditModal((prev) =>
                      prev ? { ...prev, title: e.target.value, error: '' } : null
                    )
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="qe-drive"
                  className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                >
                  Google Drive Link {quickEditModal.material.articleContent?.trim() ? '(Optional if Lesson Text Exists)' : '*'}
                </label>
                <input
                  id="qe-drive"
                  type={
                    isIdbPdfUrl(quickEditModal.pdfUrl) ||
                    quickEditModal.pdfUrl.startsWith('data:application/pdf') ||
                    quickEditModal.pdfUrl.startsWith('blob:')
                      ? 'text'
                      : 'url'
                  }
                  required={!quickEditModal.material.articleContent?.trim()}
                  value={quickEditModal.pdfUrl}
                  onChange={(e) =>
                    setQuickEditModal((prev) =>
                      prev ? { ...prev, pdfUrl: e.target.value, error: '' } : null
                    )
                  }
                  onPaste={(e) => {
                    const pasted = e.clipboardData?.getData('text') || '';
                    const res = convertGoogleDriveShareToPreviewUrl(pasted);
                    if (res.isGoogleDrive) {
                      e.preventDefault();
                      setQuickEditModal((prev) =>
                        prev ? { ...prev, pdfUrl: res.url, error: '' } : null
                      );
                    }
                  }}
                  onBlur={() => {
                    const trimmed = quickEditModal.pdfUrl.trim();
                    if (
                      !trimmed ||
                      isIdbPdfUrl(trimmed) ||
                      trimmed.startsWith('data:application/pdf') ||
                      trimmed.startsWith('blob:')
                    ) {
                      return;
                    }
                    const res = convertGoogleDriveShareToPreviewUrl(trimmed);
                    if (res.url !== quickEditModal.pdfUrl) {
                      setQuickEditModal((prev) =>
                        prev ? { ...prev, pdfUrl: res.url } : null
                      );
                    }
                  }}
                  placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="qe-subject"
                    className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                  >
                    Subject *
                  </label>
                  <input
                    id="qe-subject"
                    type="text"
                    required
                    value={quickEditModal.subject}
                    onChange={(e) =>
                      setQuickEditModal((prev) =>
                        prev ? { ...prev, subject: e.target.value, error: '' } : null
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="qe-type"
                    className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                  >
                    Resource Type *
                  </label>
                  <select
                    id="qe-type"
                    required
                    value={quickEditModal.resourceType}
                    onChange={(e) =>
                      setQuickEditModal((prev) =>
                        prev
                          ? {
                              ...prev,
                              resourceType: e.target.value as '' | ResourceType,
                              error: '',
                            }
                          : null
                      )
                    }
                    className={inputClass}
                  >
                    <option value="" disabled>
                      -- Select Resource Type --
                    </option>
                    <option value="Syllabus & Blueprint">Syllabus</option>
                    <option value="Books / Textbooks">Books</option>
                    <option value="Notes">Notes</option>
                    <option value="MCQs">MCQs / Practice Set (Objective Exams)</option>
                    <option value="Sample Paper">Sample Papers / Practice Set</option>
                    <option value="PYQ">PYQ (Previous Year Question Paper)</option>
                    <option value="Formula Sheet">Formula Sheet</option>
                    <option value="Revision Guide">Revision Guide</option>
                    <option value="Assignment Question Paper">Assignment Question Paper</option>
                    <option value="Solved Assignment / Answer Key">
                      Solved Assignment / Answer Key
                    </option>
                  </select>
                </div>
              </div>

              {quickEditModal.error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{quickEditModal.error}</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={quickEditModal.saving}
                onClick={() => {
                  const mat = quickEditModal.material;
                  setQuickEditModal(null);
                  handleEditMaterial(mat);
                }}
                className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                Open Full Editor (Notes / Diagrams)
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={quickEditModal.saving}
                  onClick={() => setQuickEditModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={quickEditModal.saving}
                  className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  {quickEditModal.saving ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Custom In-App Delete Confirmation Modal (Safe for Mobile & Iframes -> deleteDoc) */}
      {deleteConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-material-confirm-title"
          onClick={() => {
            if (!deleteConfirmModal.deleting) setDeleteConfirmModal(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </span>
              <div>
                <h3
                  id="delete-material-confirm-title"
                  className="font-display font-bold text-base text-[#102A56] dark:text-white"
                >
                  क्या यह नोट्स / PDF हटाएं?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  क्या आप पक्का{' '}
                  <strong className="text-[#102A56] dark:text-white">
                    {deleteConfirmModal.material.title}
                  </strong>{' '}
                  को हमेशा के लिए हटाना चाहते हैं? हटाने के बाद यह वापस नहीं आएगा।
                </p>
              </div>
            </div>

            {deleteConfirmModal.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-bold">हटाया नहीं जा सका</p>
                  <p className="font-medium break-words">{deleteConfirmModal.error}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleteConfirmModal.deleting}
                onClick={() => setDeleteConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                रद्द करें (Cancel)
              </button>
              <button
                type="button"
                disabled={deleteConfirmModal.deleting}
                onClick={async () => {
                  const target = deleteConfirmModal.material;
                  setDeleteConfirmModal((prev) =>
                    prev ? { ...prev, deleting: true, error: '' } : null
                  );
                  try {
                    await onDeleteMaterial(target.id);
                    if (editingMatId === target.id) {
                      setEditingMatId(null);
                      setMatForm(EMPTY_MATERIAL_FORM);
                      setResourceTypeError('');
                      setMatSaveError('');
                    }
                    setDeleteConfirmModal(null);
                    showToast('success', `"${target.title}" सफलतापूर्वक हटा दिया गया है।`);
                  } catch (err) {
                    const msg = extractFirestoreErrorMessage(
                      err,
                      'सामग्री हटाने में त्रुटि हुई। कृपया दोबारा कोशिश करें।'
                    );
                    setDeleteConfirmModal((prev) =>
                      prev ? { ...prev, deleting: false, error: msg } : null
                    );
                    showToast('error', msg, { persistent: true });
                  }
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {deleteConfirmModal.deleting ? 'हट रहा है...' : 'हाँ, हमेशा के लिए हटाएँ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Move Selector Modal (Change classLevel and/or section -> Immediate updateDoc) */}
      {moveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="move-material-modal-title"
          onClick={() => {
            if (!moveModal.saving) setMoveModal(null);
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (moveModal.saving) return;

              const isSchool = moveModal.section === 'School';
              const isSenior = isSchool && isSeniorSecondaryClass(moveModal.classLevel);
              const nextScope: BoardScope =
                moveModal.section === 'Govt Jobs'
                  ? moveModal.material.scope
                  : isSchool
                    ? SCHOOL_BOARD_OPTIONS.find((b) => b.name === moveModal.boardOrExam)?.scope ??
                      'National'
                    : 'National';

              const movedPayload: StudyMaterial = {
                ...moveModal.material,
                category: moveModal.section,
                scope: nextScope,
                classLevel: isSchool ? moveModal.classLevel : 'N/A',
                stream: isSenior ? moveModal.stream : undefined,
                boardOrExam: moveModal.boardOrExam.trim() || moveModal.material.boardOrExam,
                university: moveModal.section === 'College' ? moveModal.material.university : undefined,
                collegeGroup: moveModal.section === 'College' ? moveModal.material.collegeGroup : undefined,
                collegeTrack: moveModal.section === 'College' ? moveModal.material.collegeTrack : undefined,
                yearSemester: moveModal.section === 'College' ? moveModal.material.yearSemester : undefined,
                govtType: moveModal.section === 'Govt Jobs' ? moveModal.material.govtType : undefined,
                govtState: moveModal.section === 'Govt Jobs' ? moveModal.material.govtState : undefined,
                jobGroup: moveModal.section === 'Govt Jobs' ? moveModal.material.jobGroup : undefined,
                govtPost: moveModal.section === 'Govt Jobs' ? moveModal.material.govtPost : undefined,
              };

              setMoveModal((prev) => (prev ? { ...prev, saving: true, error: '' } : null));
              try {
                const savedResult = await onSaveMaterial(movedPayload, true);
                const finalSaved = savedResult || movedPayload;
                const msg = formatPublishDestinationMessage(finalSaved, true);
                showToast('success', msg, {
                  persistent: true,
                  actionMaterial: finalSaved,
                });
                setLastPublishedBanner({ msg, material: finalSaved });
                setMoveModal(null);
              } catch (err) {
                const msg = extractFirestoreErrorMessage(
                  err,
                  'सामग्री दूसरी श्रेणी में शिफ्ट नहीं हो सकी।'
                );
                setMoveModal((prev) => (prev ? { ...prev, saving: false, error: msg } : null));
                showToast('error', msg, { persistent: true });
              }
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="move-material-modal-title"
                  className="font-display font-bold text-base text-[#102A56] dark:text-white flex items-center gap-2"
                >
                  <ArrowRightLeft className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>नोट्स को दूसरे सेक्शन / कक्षा में भेजें</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {moveModal.material.title}
                </p>
              </div>
              <button
                type="button"
                disabled={moveModal.saving}
                onClick={() => setMoveModal(null)}
                aria-label="Close move modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="mv-section"
                  className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                >
                  Target Section *
                </label>
                <select
                  id="mv-section"
                  value={moveModal.section}
                  onChange={(e) => {
                    const nextSection = e.target.value as StudyCategory;
                    setMoveModal((prev) => {
                      if (!prev) return null;
                      let nextBoard = prev.boardOrExam;
                      if (nextSection === 'School') {
                        nextBoard =
                          prev.material.category === 'School'
                            ? prev.material.boardOrExam
                            : 'CBSE';
                      } else if (nextSection === 'Entrance') {
                        nextBoard =
                          prev.material.category === 'Entrance'
                            ? prev.material.boardOrExam
                            : 'JEE Main & Adv';
                      } else if (nextSection === 'Govt Jobs') {
                        nextBoard =
                          prev.material.category === 'Govt Jobs'
                            ? prev.material.boardOrExam
                            : 'SSC MTS / CGL';
                      } else {
                        nextBoard =
                          prev.material.category === 'College'
                            ? prev.material.boardOrExam
                            : 'B.Tech / B.E.';
                      }
                      return {
                        ...prev,
                        section: nextSection,
                        classLevel:
                          nextSection === 'School'
                            ? prev.classLevel !== 'N/A'
                              ? prev.classLevel
                              : 'Class 10'
                            : 'N/A',
                        boardOrExam: nextBoard,
                      };
                    });
                  }}
                  className={inputClass}
                >
                  <option value="School">School Education</option>
                  <option value="Entrance">Entrance Exams (JEE / NEET / CUET)</option>
                  <option value="Govt Jobs">Govt Job Exams (Central / State)</option>
                  <option value="College">College &amp; University (Post-12th)</option>
                </select>
              </div>

              {moveModal.section === 'School' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="mv-class"
                      className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                    >
                      Target Class Level *
                    </label>
                    <select
                      id="mv-class"
                      value={moveModal.classLevel}
                      onChange={(e) =>
                        setMoveModal((prev) =>
                          prev ? { ...prev, classLevel: e.target.value } : null
                        )
                      }
                      className={inputClass}
                    >
                      {CLASS_LEVELS.filter((c) => c !== 'N/A').map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="mv-board"
                      className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                    >
                      School Board
                    </label>
                    <select
                      id="mv-board"
                      value={moveModal.boardOrExam}
                      onChange={(e) =>
                        setMoveModal((prev) =>
                          prev ? { ...prev, boardOrExam: e.target.value } : null
                        )
                      }
                      className={inputClass}
                    >
                      {SCHOOL_BOARD_OPTIONS.map((b) => (
                        <option key={b.name} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isSeniorSecondaryClass(moveModal.classLevel) && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="mv-stream"
                        className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                      >
                        Academic Stream (Class 11 &amp; 12)
                      </label>
                      <select
                        id="mv-stream"
                        value={moveModal.stream}
                        onChange={(e) =>
                          setMoveModal((prev) =>
                            prev ? { ...prev, stream: e.target.value as AcademicStream } : null
                          )
                        }
                        className={inputClass}
                      >
                        {ACADEMIC_STREAMS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="mv-track"
                    className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-200"
                  >
                    Target Exam / Course Track
                  </label>
                  <input
                    id="mv-track"
                    type="text"
                    value={moveModal.boardOrExam}
                    onChange={(e) =>
                      setMoveModal((prev) =>
                        prev ? { ...prev, boardOrExam: e.target.value } : null
                      )
                    }
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            {moveModal.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-bold">बदलाव सेव नहीं हो पाया — आपकी चुनी हुई श्रेणी सुरक्षित है</p>
                  <p className="font-medium break-words">{moveModal.error}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={moveModal.saving}
                onClick={() => setMoveModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                रद्द करें (Cancel)
              </button>
              <button
                type="submit"
                disabled={moveModal.saving}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {moveModal.saving ? 'बदल रहा है...' : 'शिफ्ट करके सेव करें'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Custom In-App Confirmation Modal Before Every "Clear All" Action (Requires DELETE) */}
      {clearAllConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-all-confirm-title"
          onClick={() => {
            if (!clearAllConfirmModal.clearing) {
              setClearAllConfirmModal(null);
              setDangerConfirmText('');
            }
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </span>
              <div>
                <h3
                  id="clear-all-confirm-title"
                  className="font-display font-bold text-base text-[#102A56] dark:text-white"
                >
                  {clearAllConfirmModal.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  क्या आप पक्का यह सभी {clearAllConfirmModal.count} आइटम हमेशा के लिए हटाना चाहते हैं? हटाने के बाद यह डेटा वापस नहीं आएगा।
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="danger-clear-confirm"
                className="block text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                पुष्टि करने के लिए नीचे बड़े अक्षरों में <code className="font-mono font-bold">DELETE</code> लिखें:
              </label>
              <input
                id="danger-clear-confirm"
                type="text"
                autoComplete="off"
                value={dangerConfirmText}
                onChange={(e) => setDangerConfirmText(e.target.value)}
                placeholder="DELETE लिखें"
                className={inputClass}
              />
            </div>

            {clearAllConfirmModal.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-bold">डेटा मिटाया नहीं जा सका</p>
                  <p className="font-medium break-words">{clearAllConfirmModal.error}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={clearAllConfirmModal.clearing}
                onClick={() => {
                  setClearAllConfirmModal(null);
                  setDangerConfirmText('');
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                रद्द करें (Cancel)
              </button>
              <button
                type="button"
                disabled={clearAllConfirmModal.clearing || dangerConfirmText.trim() !== 'DELETE'}
                onClick={async () => {
                  if (dangerConfirmText.trim() !== 'DELETE') return;
                  setClearAllConfirmModal((prev) =>
                    prev ? { ...prev, clearing: true, error: '' } : null
                  );
                  try {
                    await clearAllConfirmModal.onConfirm();
                    setClearAllConfirmModal(null);
                    setDangerConfirmText('');
                  } catch (err) {
                    const msg = extractFirestoreErrorMessage(
                      err,
                      'सभी आइटम हटाने में समस्या आई। कृपया दोबारा कोशिश करें।'
                    );
                    setClearAllConfirmModal((prev) =>
                      prev ? { ...prev, clearing: false, error: msg } : null
                    );
                    showToast('error', msg, { persistent: true });
                  }
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {clearAllConfirmModal.clearing ? 'हटाया जा रहा है...' : 'हाँ, सभी मिटाएँ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom In-App Confirmation Modal Before Every Single Item Delete */}
      {singleDeleteConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="single-delete-confirm-title"
          onClick={() => {
            if (!singleDeleteConfirmModal.deleting) setSingleDeleteConfirmModal(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h3
                  id="single-delete-confirm-title"
                  className="font-display font-bold text-base text-[#102A56] dark:text-white"
                >
                  {singleDeleteConfirmModal.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  क्या आप पक्का यह आइटम हटाना चाहते हैं? हटाने के बाद यह वापस नहीं आएगा।
                </p>
                {singleDeleteConfirmModal.itemLabel && (
                  <p className="text-xs font-semibold text-[#102A56] dark:text-slate-200 mt-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 line-clamp-2 break-words">
                    {singleDeleteConfirmModal.itemLabel}
                  </p>
                )}
              </div>
            </div>

            {singleDeleteConfirmModal.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-bold">हटाया नहीं जा सका</p>
                  <p className="font-medium break-words">{singleDeleteConfirmModal.error}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={singleDeleteConfirmModal.deleting}
                onClick={() => setSingleDeleteConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                रद्द करें (Cancel)
              </button>
              <button
                type="button"
                disabled={singleDeleteConfirmModal.deleting}
                onClick={async () => {
                  setSingleDeleteConfirmModal((prev) =>
                    prev ? { ...prev, deleting: true, error: '' } : null
                  );
                  try {
                    await singleDeleteConfirmModal.onConfirm();
                    setSingleDeleteConfirmModal(null);
                  } catch (err) {
                    const msg = extractFirestoreErrorMessage(
                      err,
                      'आइटम हटाने में समस्या आई। कृपया दोबारा कोशिश करें।'
                    );
                    setSingleDeleteConfirmModal((prev) =>
                      prev ? { ...prev, deleting: false, error: msg } : null
                    );
                    showToast('error', msg, { persistent: true });
                  }
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {singleDeleteConfirmModal.deleting ? 'हट रहा है...' : 'हाँ, हटाएँ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
