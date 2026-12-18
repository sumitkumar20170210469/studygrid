export type UILanguage = 'en' | 'hi';

export type StudyCategory = 'School' | 'Entrance' | 'Govt Jobs' | 'College';

export type BoardScope = 'National' | 'State';

export type GovtType = 'Central' | 'State';

export type JobGroup = 'Group A' | 'Group B' | 'Group C' | 'Group D';

export type AcademicStream = 'Science' | 'Commerce' | 'Arts';

export type CollegeStreamGroup =
  | 'Engineering & Tech'
  | 'Arts & Humanities'
  | 'Commerce, Finance & Management'
  | 'Science & Medical'
  | 'Law & Education';

export type CollegeUniversity =
  | 'IGNOU'
  | 'Delhi University (DU)'
  | 'Banaras Hindu University (BHU)'
  | 'University of Allahabad'
  | 'Lucknow University'
  | 'Patna University';

export type CollegeYearSemester =
  | 'Year 1 / Sem 1–2'
  | 'Year 2 / Sem 3–4'
  | 'Year 3 / Sem 5–6'
  | 'Year 4 / Sem 7–8';

export type CollegeDegreeTrack = 'Programme / General' | 'Honours';

export type StudyMedium = 'English' | 'Hindi';

export type ResourceType =
  | 'Syllabus & Blueprint'
  | 'Books / Textbooks'
  | 'Notes'
  | 'MCQs'
  | 'Sample Paper'
  | 'PYQ'
  | 'Formula Sheet'
  | 'Revision Guide'
  | 'Assignment Question Paper'
  | 'Solved Assignment / Answer Key';

export type SchoolMaterialCardId =
  | 'books'
  | 'notes'
  | 'pyq'
  | 'sample-papers'
  | 'syllabus'
  | 'board-results';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface MaterialSection {
  heading: string;
  body: string;
  formula?: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  category: StudyCategory;
  scope: BoardScope;
  boardOrExam: string;
  govtType?: GovtType;
  govtState?: string;
  jobGroup?: JobGroup;
  govtPost?: string;
  classLevel: string; // "Class 1" .. "Class 12" or "N/A"
  stream?: AcademicStream; // "Science" | "Commerce" | "Arts" for Class 11 & 12 / CUET
  university?: CollegeUniversity;
  collegeGroup?: CollegeStreamGroup;
  collegeTrack?: CollegeDegreeTrack;
  yearSemester?: CollegeYearSemester;
  medium: StudyMedium;
  subject: string;
  resourceType: ResourceType;
  bookTitle?: string;
  chapterNumber?: number;
  chapterTitle?: string;
  year: string;
  verifiedLabel: string;
  isOfficialLink?: boolean;
  pdfUrl?: string;
  summary: string;
  articleContent?: string;
  diagramUrls?: string[];
  keyTopics: string[];
  sections?: MaterialSection[];
  estimatedReadMin?: number;
  isPublished?: boolean;
  createdAt?: number; // epoch ms
  isUserAdded?: boolean;
}

export type QuizExamGroup = 'Board Exams' | 'Competitive & Govt Exams';

export type QuizExamTrack =
  | 'Class 10'
  | 'Class 11'
  | 'Class 12'
  | 'SSC MTS / CGL / Clerk'
  | 'Railway NTPC / Group D'
  | 'Banking'
  | 'UPSC / State PSC'
  | 'State Govt Exams'
  | 'JEE / NEET'
  | 'College / University';

export interface QuizQuestion {
  id: string;
  examGroup: QuizExamGroup;
  examTrack: QuizExamTrack;
  stream?: AcademicStream;
  collegeCourse?: string;
  yearSemester?: CollegeYearSemester;
  govtType?: GovtType;
  govtState?: string;
  jobGroup?: JobGroup;
  govtExamName?: string;
  subject: string;
  subjectTag: string;
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  createdAt?: number; // epoch ms
  isUserAdded?: boolean;
  isEdited?: boolean;
}

export type CurrentAffairsCategory =
  | 'National'
  | 'International'
  | 'Sports'
  | 'Awards'
  | 'Govt Schemes';

export interface CurrentAffairsItem {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: CurrentAffairsCategory;
  summary: string;
  examTip?: string;
  createdAt?: number; // epoch ms
  isUserAdded?: boolean;
}

export interface NoteRequestItem {
  id: string;
  studentName: string;
  boardOrExam: string;
  classOrPost: string;
  subjectOrTopic: string;
  createdAt: string;
  status: 'Pending' | 'Fulfilled';
}

export type ResultCategory = 'School Board' | 'Entrance Exam' | 'Govt Job' | 'College';

export type ResultStatus = 'Declared' | 'Active' | 'Upcoming';

export type ResultItemType = 'Result' | 'Admit Card' | 'Notification';

export interface ExamResultItem {
  id: string;
  slug?: string;
  title: string;
  category: ResultCategory;
  university?: CollegeUniversity;
  boardOrExam: string;
  govtType?: GovtType;
  govtState?: string;
  govtPost?: string;
  classLevel: string;
  year: string;
  officialUrl: string;
  status: ResultStatus;
  itemType?: ResultItemType;
  isNew?: boolean;
  updatedNote?: string;
  publishedDate?: string;
  description?: string;
  createdAt?: number; // epoch ms
  isUserAdded?: boolean;
}

export type NotificationTag = 'Result' | 'Admit Card' | 'Job Notification' | 'Study Material';

export type TrendingBadgeType =
  | 'SCHOOL RESULT'
  | 'GOVT EXAM RESULT'
  | 'GOVT JOB'
  | 'STUDY MATERIAL'
  | 'RAILWAY UPDATE'
  | 'COLLEGE RESULT'
  | 'ENTRANCE';

export type TrendingExpiryDuration = '24h' | '48h' | '72h' | '7d' | 'manual';

export interface LiveNotificationItem {
  id: string;
  slug?: string;
  title: string;
  tag: NotificationTag;
  targetCategory: StudyCategory;
  date: string; // YYYY-MM-DD
  linkUrl?: string;
  actionLabel?: string;
  materialId?: string;
  description?: string;
  publishedToBell: boolean;
  showInTrending?: boolean;
  trendingBadge?: TrendingBadgeType;
  trendingOrder?: number;
  expiryDuration?: TrendingExpiryDuration;
  createdAt?: number; // epoch ms
  expiresAt?: number | null; // epoch ms, null = manual (no auto-expiry)
  isUserAdded?: boolean;
}

export interface NoticeItem {
  id: string;
  text: string;
  category: string;
  dateLabel: string;
  active: boolean;
  targetSection?: 'materials' | 'quiz' | 'lab' | 'official' | 'results' | 'current-affairs';
  externalUrl?: string;
  createdAt?: number; // epoch ms
}

export interface FilterState {
  search: string;
  scope: 'All' | BoardScope;
  category: 'All' | StudyCategory;
  govtType: 'All' | GovtType;
  govtState: string;
  jobGroup: 'All' | JobGroup;
  govtPost: string;
  boardOrExam: string;
  classLevel: string;
  stream: 'All' | AcademicStream;
  university: 'All' | CollegeUniversity;
  collegeGroup: 'All' | CollegeStreamGroup;
  collegeTrack: 'All' | CollegeDegreeTrack;
  yearSemester: 'All' | CollegeYearSemester;
  medium: 'All' | StudyMedium;
  subject: string;
  resourceType: 'All' | ResourceType;
  bookmarkedOnly: boolean;
}

export type GraphSubjectId = 'mathematics' | 'economics';

export type StudyMotiveId = 'school' | 'college' | 'competitive' | 'all';

export type GraphSchoolClass = 'Class 9' | 'Class 10' | 'Class 11' | 'Class 12';

export type GraphCollegeYear = '1st Year' | '2nd Year' | '3rd Year / Honours';

export type ScienceBranchId = 'physics' | 'chemistry' | 'biology' | 'general-science';

export type GraphPlotterTemplateId =
  | 'linear'
  | 'quadratic'
  | 'trig'
  | 'math-conics'
  | 'math-calculus'
  | 'econ-sectors-poverty'
  | 'econ-money-gdp'
  | 'demand-supply'
  | 'ppc'
  | 'cost-curves'
  | 'indifference'
  | 'econ-ad-as'
  | 'econ-lorenz'
  | 'velocity-time'
  | 'ohms-law'
  | 'boyles-law'
  | 'titration-ph'
  | 'enzyme-activity'
  | 'population-growth'
  | 'climograph'
  | 'population-pyramid'
  | 'atmosphere-layers'
  | 'earth-interior'
  | 'rock-cycle-tectonics'
  | 'custom-figure';

export interface InteractiveGraphItem {
  id: string;
  title: string;
  subtitle: string;
  destination: 'interactive-graphs' | 'science' | 'geography-charts';
  graphSubject?: GraphSubjectId;
  studyMotive?: StudyMotiveId;
  schoolClasses?: GraphSchoolClass[];
  collegeYears?: GraphCollegeYear[];
  scienceBranch?: Exclude<ScienceBranchId, 'general-science'>;
  figureKind?: 'interactive-graph' | 'figure-diagram' | '3d-model';
  plotterPreset: GraphPlotterTemplateId;
  formulaLabel?: string;
  diagramImageUrl?: string;
  model3dUrl?: string;
  keyPoints?: string[];
  schoolNote?: string;
  collegeNote?: string;
  competitiveNote?: string;
  generalNote?: string;
  externalUrl?: string;
  isUserAdded?: boolean;
}

export type LegalModalType = 'about' | 'contact' | 'privacy' | 'disclaimer' | 'terms' | null;

export interface AdSenseConfig {
  publisherId: string; // e.g., ca-pub-1234567890123456
  enabled: boolean;
  slots: {
    homeBanner: boolean;
    inFeedMaterials: boolean;
    readerFooter: boolean;
    labFooter: boolean;
  };
  slotIds: {
    homeBanner: string;
    inFeedMaterials: string;
    readerFooter: string;
    labFooter: string;
  };
}

export type ComputerGuideResourceKind =
  | 'Syllabus'
  | 'Books'
  | 'Notes'
  | 'MCQs'
  | 'Sample Papers'
  | 'Previous Year Question Paper';

export interface ComputerSkillGuide {
  id: string;
  slug?: string;
  title: string;
  topicName: string; // Custom Topic Name (e.g., "NIELIT CCC", "SSC & Govt Typing Test", "MS Office Shortcuts")
  resourceKind?: ComputerGuideResourceKind;
  summary: string;
  keywords: string[]; // Search Keywords / Tags for dynamic search-intent matching
  articleContent: string;
  examOrTarget?: string;
  difficulty?: Difficulty;
  estimatedReadMin?: number;
  updatedDate: string; // YYYY-MM-DD
  pdfUrl?: string;
  isUserAdded?: boolean;
}

export interface SiteVisibilitySettings {
  hideEmptySections: boolean;
  hiddenItemIds: string[];
}

export interface StudyGridStoreBackup {
  version: number;
  exportedAt: string;
  materials: StudyMaterial[];
  quizzes: QuizQuestion[];
  notices: NoticeItem[];
  results?: ExamResultItem[];
  currentAffairs?: CurrentAffairsItem[];
  noteRequests?: NoteRequestItem[];
  liveNotifications?: LiveNotificationItem[];
  customGraphs?: InteractiveGraphItem[];
  computerGuides?: ComputerSkillGuide[];
  adsenseConfig?: AdSenseConfig;
  siteSettings?: SiteVisibilitySettings;
  pdfs?: Record<string, { dataUrl: string; fileName?: string }>;
}
