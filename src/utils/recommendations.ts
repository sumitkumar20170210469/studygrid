import {
  CUET_SECTION_SUBJECTS,
  ENTRANCE_EXAM_SUBJECTS,
  getCollegeCourseSubjects,
  getGovtExamSyllabusSubjects,
  getSchoolClassSubjects,
  inferStreamFromText,
  isSeniorSecondaryClass,
  OFFICIAL_RESOURCES,
  resolveMaterialCollegeMeta,
  resolveMaterialGovtMeta,
  resolveMaterialStream,
  STREAM_SUBJECTS_MAP,
  subjectMatchesFilter,
} from '../data/defaultData';
import {
  AcademicStream,
  FilterState,
  QuizExamGroup,
  QuizExamTrack,
  QuizQuestion,
  ResourceType,
  StudyMaterial,
  StudyMedium,
} from '../types';

export type MaterialScope = StudyMaterial['scope'];

export interface BoardContextInfo {
  boardName: string;
  scope: MaterialScope;
  stateName: string;
  recommendedSubjects: string[];
  recommendedMediums: StudyMedium[];
  neighborBoards: string[];
  officialPortal: {
    name: string;
    url: string;
    description: string;
  };
}

export interface ContextualSubjectOption {
  subject: string;
  availableCount: number;
}

export interface QuizRecommendationItem {
  id: string;
  title: string;
  examGroup: QuizExamGroup;
  examTrack: 'All' | QuizExamTrack;
  subject: string;
  questionCount: number;
}

export interface MaterialRecommendationsBundle {
  context: BoardContextInfo;
  lockedStream?: AcademicStream;
  contextualSubjects: ContextualSubjectOption[];
  otherSubjectMaterials: StudyMaterial[];
  pyqAndSampleMaterials: StudyMaterial[];
  textbookMaterials: StudyMaterial[];
  formulaAndGuideMaterials: StudyMaterial[];
  matchingQuizzes: QuizRecommendationItem[];
}

export interface ExtractedDeepLinkContext {
  rawToken: string;
  readableLabel: string;
  boardOrExam?: string;
  scope?: MaterialScope;
  classLevel?: string;
  stream?: AcademicStream;
  subject?: string;
  medium?: StudyMedium;
  resourceType?: ResourceType;
  year?: string;
  searchFallback: string;
}

export interface SearchFallbackBundle {
  queryLabel: string;
  detectedContext: BoardContextInfo;
  nearestMatches: StudyMaterial[];
  neighborBoardCards: Array<{
    boardName: string;
    stateName: string;
    count: number;
  }>;
  officialPortals: Array<{
    id: string;
    name: string;
    shortCode: string;
    role: string;
    url: string;
  }>;
  requestPrefill: {
    board: string;
    classLevel: string;
    subjectTopic: string;
  };
}

const BOARD_CONTEXT_MAP: Record<string, BoardContextInfo> = {
  CBSE: {
    boardName: 'CBSE',
    scope: 'National',
    stateName: 'Delhi / National',
    recommendedSubjects: [
      'Physics',
      'Chemistry',
      'Mathematics',
      'Biology',
      'Science',
      'English',
      'Hindi',
      'Social Science',
      'Commerce',
      'Humanities',
      'Computer Science',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['ICSE / ISC', 'UP Board', 'JEE Main & Adv', 'NEET UG'],
    officialPortal: {
      name: 'Official NCERT Textbooks & CBSE Academic',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Free Class 1–12 NCERT textbooks (English & Hindi) and CBSE sample papers.',
    },
  },
  'ICSE / ISC': {
    boardName: 'ICSE / ISC',
    scope: 'National',
    stateName: 'All India (CISCE)',
    recommendedSubjects: [
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'English',
      'Hindi',
      'Computer Science',
      'Commerce',
      'Humanities',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['CBSE', 'Maharashtra Board', 'JEE Main & Adv'],
    officialPortal: {
      name: 'NCERT & CISCE Reference Portal',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Official NCERT digital chapters and structured Indian school reference books.',
    },
  },
  'Maharashtra Board': {
    boardName: 'Maharashtra Board',
    scope: 'State',
    stateName: 'Maharashtra',
    recommendedSubjects: [
      'Mathematics',
      'Science',
      'Physics',
      'Chemistry',
      'Biology',
      'English',
      'Hindi',
      'Social Science',
      'Commerce',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['CBSE', 'ICSE / ISC', 'NEET UG'],
    officialPortal: {
      name: 'eBalbharati Official Maharashtra Textbooks',
      url: 'https://books.ebalbharati.in/',
      description: 'Official Maharashtra State Bureau textbooks for English & Hindi medium.',
    },
  },
  'UP Board': {
    boardName: 'UP Board',
    scope: 'State',
    stateName: 'Uttar Pradesh',
    recommendedSubjects: [
      'Mathematics',
      'Science',
      'Physics',
      'Chemistry',
      'Biology',
      'Hindi',
      'English',
      'Social Science',
      'Commerce',
    ],
    recommendedMediums: ['Hindi', 'English'],
    neighborBoards: ['CBSE', 'Bihar Board', 'Rajasthan Board'],
    officialPortal: {
      name: 'NCERT / UPMSP Official Textbooks',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'UP Board follows NCERT-aligned textbooks in Hindi & English medium.',
    },
  },
  'Bihar Board': {
    boardName: 'Bihar Board',
    scope: 'State',
    stateName: 'Bihar',
    recommendedSubjects: [
      'Mathematics',
      'Science',
      'Physics',
      'Chemistry',
      'Hindi',
      'English',
      'Social Science',
    ],
    recommendedMediums: ['Hindi', 'English'],
    neighborBoards: ['UP Board', 'CBSE', 'Rajasthan Board'],
    officialPortal: {
      name: 'NCERT / BSEB Official Textbooks',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Official NCERT-aligned digital textbooks for Bihar Board Classes 9–12.',
    },
  },
  'Rajasthan Board': {
    boardName: 'Rajasthan Board',
    scope: 'State',
    stateName: 'Rajasthan',
    recommendedSubjects: [
      'Mathematics',
      'Science',
      'Physics',
      'Chemistry',
      'Hindi',
      'English',
      'Social Science',
    ],
    recommendedMediums: ['Hindi', 'English'],
    neighborBoards: ['CBSE', 'UP Board', 'Bihar Board'],
    officialPortal: {
      name: 'NCERT / RBSE Official Textbooks',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Official NCERT textbooks adopted across RBSE Rajasthan schools.',
    },
  },
  'Tamil Nadu Board': {
    boardName: 'Tamil Nadu Board',
    scope: 'State',
    stateName: 'Tamil Nadu',
    recommendedSubjects: [
      'Mathematics',
      'Science',
      'Physics',
      'Chemistry',
      'Biology',
      'English',
      'Computer Science',
    ],
    recommendedMediums: ['English'],
    neighborBoards: ['CBSE', 'ICSE / ISC', 'NEET UG'],
    officialPortal: {
      name: 'DIKSHA & NCERT Official Portal',
      url: 'https://diksha.gov.in/',
      description: 'Digital QR-linked state and national school textbooks on DIKSHA.',
    },
  },
  'JEE Main & Adv': {
    boardName: 'JEE Main & Adv',
    scope: 'National',
    stateName: 'All India (NTA / IIT)',
    recommendedSubjects: ['Physics', 'Chemistry', 'Mathematics'],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['CBSE', 'NEET UG', 'CUET UG'],
    officialPortal: {
      name: 'NTA Official Exam & Mock Portal',
      url: 'https://www.nta.ac.in/',
      description: 'Official JEE Main syllabus, mock practice papers, and notices from NTA.',
    },
  },
  'NEET UG': {
    boardName: 'NEET UG',
    scope: 'National',
    stateName: 'All India (NTA Medical)',
    recommendedSubjects: ['Biology', 'Chemistry', 'Physics'],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['CBSE', 'Maharashtra Board', 'CUET UG'],
    officialPortal: {
      name: 'NCERT Class 11 & 12 Official Textbooks',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Core NCERT Biology, Chemistry & Physics textbooks recommended for NEET UG.',
    },
  },
  'CUET UG': {
    boardName: 'CUET UG',
    scope: 'National',
    stateName: 'All India (Central Univ.)',
    recommendedSubjects: [
      'English',
      'General Knowledge',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'Commerce',
      'Humanities',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['CBSE', 'JEE Main & Adv', 'NEET UG'],
    officialPortal: {
      name: 'NTA CUET Official Portal',
      url: 'https://www.nta.ac.in/',
      description: 'Official CUET UG domain syllabi, mock tests, and university notices.',
    },
  },
  'UPSC CSE': {
    boardName: 'UPSC CSE',
    scope: 'National',
    stateName: 'All India (Union Civil Services)',
    recommendedSubjects: [
      'Indian Polity & Economy',
      'General Knowledge',
      'Social Science',
      'Science',
      'English',
      'Hindi',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['SSC MTS / CGL', 'CBSE'],
    officialPortal: {
      name: 'UPSC Official Portal & NCERT Foundation',
      url: 'https://upsc.gov.in/',
      description: 'Official UPSC previous papers, syllabi, and exam calendar.',
    },
  },
  'SSC MTS / CGL': {
    boardName: 'SSC MTS / CGL',
    scope: 'National',
    stateName: 'All India (Staff Selection)',
    recommendedSubjects: [
      'Mathematics',
      'Reasoning & Aptitude',
      'General Knowledge',
      'English',
      'Hindi',
      'Computer Science',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['RRB Railway', 'IBPS / Banking', 'UPSC CSE'],
    officialPortal: {
      name: 'DIKSHA & Official NCERT Foundation',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Build strong Class 6–10 Maths, Science & GK fundamentals via NCERT.',
    },
  },
  'IBPS / Banking': {
    boardName: 'IBPS / Banking',
    scope: 'National',
    stateName: 'All India (Banking)',
    recommendedSubjects: [
      'Mathematics',
      'Reasoning & Aptitude',
      'English',
      'General Knowledge',
      'Computer Science',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['SSC MTS / CGL', 'RRB Railway'],
    officialPortal: {
      name: 'DIKSHA Skill & Foundation Portal',
      url: 'https://diksha.gov.in/',
      description: 'Free government e-learning modules for quantitative & language prep.',
    },
  },
  'RRB Railway': {
    boardName: 'RRB Railway',
    scope: 'National',
    stateName: 'All India (Railway)',
    recommendedSubjects: [
      'Mathematics',
      'Reasoning & Aptitude',
      'General Knowledge',
      'Science',
      'Hindi',
    ],
    recommendedMediums: ['Hindi', 'English'],
    neighborBoards: ['SSC MTS / CGL', 'IBPS / Banking'],
    officialPortal: {
      name: 'NCERT Class 9–10 Science & Maths Portal',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Official NCERT Science & Maths books aligned with RRB NTPC & Group D.',
    },
  },
  'B.Tech / B.Sc': {
    boardName: 'B.Tech / B.Sc',
    scope: 'National',
    stateName: 'All India (University)',
    recommendedSubjects: ['Computer Science', 'Mathematics', 'Physics', 'Chemistry'],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['JEE Main & Adv', 'CBSE'],
    officialPortal: {
      name: 'SWAYAM / DIKSHA University Portal',
      url: 'https://diksha.gov.in/',
      description: 'National digital learning resources for college STEM courses.',
    },
  },
};

export function getBoardContext(boardOrExam?: string, scope?: MaterialScope): BoardContextInfo {
  if (boardOrExam && BOARD_CONTEXT_MAP[boardOrExam]) {
    return BOARD_CONTEXT_MAP[boardOrExam];
  }
  const cleanName = boardOrExam && boardOrExam !== 'All' ? boardOrExam : 'CBSE';
  return {
    boardName: cleanName,
    scope: scope ?? 'National',
    stateName: scope === 'State' ? `${cleanName} State` : 'Delhi / National',
    recommendedSubjects: [
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'Science',
      'English',
      'Hindi',
      'Social Science',
    ],
    recommendedMediums: ['English', 'Hindi'],
    neighborBoards: ['CBSE', 'UP Board', 'Maharashtra Board', 'ICSE / ISC'],
    officialPortal: {
      name: 'Official NCERT Textbooks Portal',
      url: 'https://ncert.nic.in/textbook.php',
      description: 'Free Class 1–12 official NCERT textbooks and learning modules.',
    },
  };
}

/**
 * Extracts structured educational context (Board, Class, Subject, Medium, ResourceType, Year)
 * from deep-link URLs like /resource/cbse-class-11-physics-pyq-2025 or ?item=...
 */
export function parseDeepLinkContext(
  search: string,
  pathname: string,
  hash: string
): ExtractedDeepLinkContext | null {
  const params = new URLSearchParams(search);
  let rawToken = params.get('item') || params.get('resource') || params.get('material') || '';

  if (!rawToken) {
    const pathMatch = pathname.match(/\/resource\/([^/?#]+)/i);
    if (pathMatch?.[1]) rawToken = decodeURIComponent(pathMatch[1]);
  }
  if (!rawToken && hash) {
    const hashMatch = hash.match(/^#\/?resource\/([^/?#]+)/i);
    if (hashMatch?.[1]) rawToken = decodeURIComponent(hashMatch[1]);
  }

  const trimmed = rawToken.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase().replace(/[_/+]+/g, ' ').replace(/-/g, ' ');

  let boardOrExam: string | undefined;
  let scope: MaterialScope | undefined;
  if (/\b(cbse|ncert|delhi)\b/.test(lower)) {
    boardOrExam = 'CBSE';
    scope = 'National';
  } else if (/\b(maharashtra|mh|msbshse|balbharati)\b/.test(lower)) {
    boardOrExam = 'Maharashtra Board';
    scope = 'State';
  } else if (/\b(up board|upmsp|uttar pradesh)\b/.test(lower)) {
    boardOrExam = 'UP Board';
    scope = 'State';
  } else if (/\b(bihar|bseb)\b/.test(lower)) {
    boardOrExam = 'Bihar Board';
    scope = 'State';
  } else if (/\b(rajasthan|rbse)\b/.test(lower)) {
    boardOrExam = 'Rajasthan Board';
    scope = 'State';
  } else if (/\b(tamil nadu|tn board)\b/.test(lower)) {
    boardOrExam = 'Tamil Nadu Board';
    scope = 'State';
  } else if (/\b(icse|isc|cisce)\b/.test(lower)) {
    boardOrExam = 'ICSE / ISC';
    scope = 'National';
  } else if (/\b(jee)\b/.test(lower)) {
    boardOrExam = 'JEE Main & Adv';
    scope = 'National';
  } else if (/\b(neet)\b/.test(lower)) {
    boardOrExam = 'NEET UG';
    scope = 'National';
  } else if (/\b(cuet)\b/.test(lower)) {
    boardOrExam = 'CUET UG';
    scope = 'National';
  } else if (/\b(upsc|ias)\b/.test(lower)) {
    boardOrExam = 'UPSC CSE';
    scope = 'National';
  } else if (/\b(ssc|mts|cgl|chsl)\b/.test(lower)) {
    boardOrExam = 'SSC MTS / CGL';
    scope = 'National';
  } else if (/\b(rrb|railway|ntpc)\b/.test(lower)) {
    boardOrExam = 'RRB Railway';
    scope = 'National';
  } else if (/\b(ibps|banking|sbi)\b/.test(lower)) {
    boardOrExam = 'IBPS / Banking';
    scope = 'National';
  }

  let classLevel: string | undefined;
  const classMatch =
    lower.match(/\bclass\s*(1[0-2]|[1-9])\b/) || lower.match(/\b(10|11|12)(?:th)?\b/);
  if (classMatch?.[1]) {
    classLevel = `Class ${classMatch[1]}`;
  }

  let subject: string | undefined;
  const isSeniorLink = classLevel ? isSeniorSecondaryClass(classLevel) : false;
  const subjectMatchers: Array<[RegExp, string]> = [
    [/\b(applied mathematics|applied maths|applied math)\b/, 'Applied Mathematics'],
    [/\b(business studies|bst)\b/, 'Business Studies'],
    [/\b(informatics practices|ip)\b/, 'Informatics Practices'],
    [/\b(accountancy|accounts|accounting)\b/, 'Accountancy'],
    [/\b(political science|pol science|polity)\b/, isSeniorLink ? 'Political Science' : 'Indian Polity & Economy'],
    [/\b(sociology)\b/, 'Sociology'],
    [/\b(psychology)\b/, 'Psychology'],
    [/\b(economics|econ)\b/, 'Economics'],
    [/\b(history)\b/, isSeniorLink ? 'History' : 'Social Science'],
    [/\b(geography)\b/, isSeniorLink ? 'Geography' : 'Social Science'],
    [/\b(physics|phy)\b/, 'Physics'],
    [/\b(chemistry|chem)\b/, 'Chemistry'],
    [/\b(biology|bio)\b/, 'Biology'],
    [/\b(mathematics|maths|math)\b/, 'Mathematics'],
    [/\b(social science|sst|civics)\b/, 'Social Science'],
    [/\b(science|vigyan)\b/, 'Science'],
    [/\b(english)\b/, 'English'],
    [/\b(hindi)\b/, 'Hindi'],
    [/\b(computer|cs|dsa)\b/, 'Computer Science'],
    [/\b(economy)\b/, 'Indian Polity & Economy'],
    [/\b(gk|general knowledge|general awareness)\b/, 'General Knowledge'],
    [/\b(reasoning|aptitude)\b/, 'Reasoning & Aptitude'],
  ];
  for (const [regex, subName] of subjectMatchers) {
    if (regex.test(lower)) {
      subject = subName;
      break;
    }
  }

  const stream =
    isSeniorLink || /\b(science|commerce|arts|humanities|accountancy|business studies|history|political science|geography|sociology|psychology)\b/.test(lower)
      ? inferStreamFromText(`${trimmed} ${subject ?? ''}`)
      : undefined;

  let medium: StudyMedium | undefined;
  if (/\bhindi\b/.test(lower)) medium = 'Hindi';
  else if (/\benglish\b/.test(lower)) medium = 'English';

  let resourceType: ResourceType | undefined;
  if (/\b(syllabus|blueprint|curriculum)\b/.test(lower)) resourceType = 'Syllabus & Blueprint';
  else if (/\b(mcq|mcqs|objective)\b/.test(lower)) resourceType = 'MCQs';
  else if (/\b(pyq|pyqs|previous year|question paper)\b/.test(lower)) resourceType = 'PYQ';
  else if (/\b(sample paper|model paper)\b/.test(lower)) resourceType = 'Sample Paper';
  else if (/\b(book|books|textbook|textbooks|ncert book)\b/.test(lower)) resourceType = 'Books / Textbooks';
  else if (/\b(formula|formulas|formula sheet)\b/.test(lower)) resourceType = 'Formula Sheet';
  else if (/\b(revision|guide)\b/.test(lower)) resourceType = 'Revision Guide';
  else if (/\b(note|notes)\b/.test(lower)) resourceType = 'Notes';

  const yearMatch = lower.match(/\b(202[0-9])\b/);
  const year = yearMatch?.[1];

  const readableLabel = trimmed
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  return {
    rawToken: trimmed,
    readableLabel,
    boardOrExam,
    scope,
    classLevel,
    stream,
    subject,
    medium,
    resourceType,
    year,
    searchFallback: readableLabel,
  };
}

function mapSubjectToQuizSubject(subject: string, isBoard: boolean): string {
  const s = subject.toLowerCase();
  if (isBoard) {
    if (s.includes('math')) return 'Mathematics';
    if (s.includes('phy') || s.includes('chem') || s.includes('bio') || s.includes('sci')) return 'Science';
    if (s.includes('social') || s.includes('polity') || s.includes('geo')) return 'Social Science';
    if (s.includes('hindi')) return 'Hindi';
    if (s.includes('english')) return 'English';
    return 'All';
  }
  if (s.includes('math') || s.includes('quant')) return 'Quantitative Aptitude (Maths)';
  if (s.includes('reason')) return 'Reasoning & Mental Ability';
  if (s.includes('english')) return 'English Language';
  if (s.includes('computer')) return 'Computer Knowledge';
  if (s.includes('hindi')) return 'Hindi Grammar';
  if (s.includes('gk') || s.includes('polity') || s.includes('social') || s.includes('science')) {
    return 'General Knowledge (GK/GS)';
  }
  return 'All';
}

function scoreMaterialRelevance(candidate: StudyMaterial, target: StudyMaterial): number {
  let score = 0;
  if (candidate.boardOrExam === target.boardOrExam) score += 40;
  if (candidate.classLevel === target.classLevel && target.classLevel !== 'N/A') score += 30;
  if (candidate.category === target.category) score += 15;
  if (candidate.medium === target.medium) score += 10;
  if (candidate.scope === target.scope) score += 5;
  return score;
}

/**
 * Builds the 4 grouped dynamic recommendation subsections for an open StudyMaterial.
 */
export function buildMaterialRecommendations(
  material: StudyMaterial,
  allMaterials: StudyMaterial[],
  allQuizzes: QuizQuestion[]
): MaterialRecommendationsBundle {
  const context = getBoardContext(material.boardOrExam, material.scope);
  const isSeniorSchool =
    material.category === 'School' && isSeniorSecondaryClass(material.classLevel);
  const lockedStream: AcademicStream | undefined = isSeniorSchool
    ? resolveMaterialStream(material)
    : material.boardOrExam === 'CUET UG'
      ? material.stream ?? inferStreamFromText(`${material.subject} ${material.title}`)
      : undefined;

  // Strict contextual subject list locked to Class 11/12 Stream OR Entrance/Govt Exam syllabus
  let contextualSubjectList: string[] = context.recommendedSubjects;
  if (isSeniorSchool && lockedStream) {
    contextualSubjectList = STREAM_SUBJECTS_MAP[lockedStream];
  } else if (material.boardOrExam === 'JEE Main & Adv') {
    contextualSubjectList = ENTRANCE_EXAM_SUBJECTS['JEE Main & Adv'];
  } else if (material.boardOrExam === 'NEET UG') {
    contextualSubjectList = ENTRANCE_EXAM_SUBJECTS['NEET UG'];
  } else if (material.boardOrExam === 'CUET UG') {
    contextualSubjectList = Array.from(
      new Set([
        ...CUET_SECTION_SUBJECTS.language,
        ...CUET_SECTION_SUBJECTS.generalTest,
        ...(lockedStream
          ? STREAM_SUBJECTS_MAP[lockedStream]
          : [
              ...STREAM_SUBJECTS_MAP.Science,
              ...STREAM_SUBJECTS_MAP.Commerce,
              ...STREAM_SUBJECTS_MAP.Arts,
            ]),
      ])
    );
  } else if (material.category === 'Govt Jobs') {
    const gMeta = resolveMaterialGovtMeta(material);
    contextualSubjectList = getGovtExamSyllabusSubjects(material.boardOrExam, gMeta.govtType);
  } else if (material.category === 'College') {
    const cMeta = resolveMaterialCollegeMeta(material);
    contextualSubjectList = getCollegeCourseSubjects(cMeta.courseName, cMeta.collegeGroup);
  } else if (material.category === 'School' && material.classLevel !== 'N/A') {
    contextualSubjectList = getSchoolClassSubjects(material.classLevel);
  }

  // Strict stream & exam-syllabus guard so Arts never recommends Physics/Accountancy,
  // JEE never recommends Biology, NEET never recommends Maths, and Govt/College stay strictly scoped
  const isCandidateAllowed = (candidate: StudyMaterial): boolean => {
    if (isSeniorSchool && lockedStream) {
      if (candidate.category === 'Govt Jobs' || candidate.category === 'College') return false;
      if (candidate.category === 'Entrance') {
        if (candidate.boardOrExam === 'JEE Main & Adv' || candidate.boardOrExam === 'NEET UG') {
          if (lockedStream !== 'Science') return false;
        }
      }
      if (candidate.category === 'School' && isSeniorSecondaryClass(candidate.classLevel)) {
        const candStream = resolveMaterialStream(candidate);
        if (candStream && candStream !== lockedStream) return false;
      }
      return STREAM_SUBJECTS_MAP[lockedStream].some((sub) =>
        subjectMatchesFilter(candidate.subject, sub)
      );
    }

    if (material.boardOrExam === 'JEE Main & Adv') {
      if (candidate.category === 'Govt Jobs') return false;
      return ENTRANCE_EXAM_SUBJECTS['JEE Main & Adv'].some((sub) =>
        subjectMatchesFilter(candidate.subject, sub)
      );
    }

    if (material.boardOrExam === 'NEET UG') {
      if (candidate.category === 'Govt Jobs') return false;
      return ENTRANCE_EXAM_SUBJECTS['NEET UG'].some((sub) =>
        subjectMatchesFilter(candidate.subject, sub)
      );
    }

    if (material.category === 'Govt Jobs') {
      return candidate.category === 'Govt Jobs';
    }

    if (material.category === 'College') {
      return candidate.category === 'College';
    }

    if (material.category === 'School') {
      return candidate.category !== 'Govt Jobs' && candidate.category !== 'College';
    }

    return true;
  };

  const pool = allMaterials.filter((m) => m.id !== material.id && isCandidateAllowed(m));

  // 1. Contextual subjects adapted to this Board, Stream, or Exam Syllabus
  const contextualSubjects: ContextualSubjectOption[] = contextualSubjectList.map((subj) => {
    const count = allMaterials.filter((m) => {
      if (m.id !== material.id && !isCandidateAllowed(m)) return false;
      const boardMatch =
        m.boardOrExam === material.boardOrExam ||
        (material.classLevel !== 'N/A' && m.classLevel === material.classLevel) ||
        (material.category === 'Govt Jobs' && m.category === 'Govt Jobs');
      if (!boardMatch) return false;
      return subjectMatchesFilter(m.subject, subj);
    }).length;
    return { subject: subj, availableCount: count };
  });

  // 1B. Cards from OTHER subjects within the locked Stream / Exam Syllabus
  const otherSubjectMaterials = [...pool]
    .filter((m) => m.subject !== material.subject)
    .sort((a, b) => scoreMaterialRelevance(b, material) - scoreMaterialRelevance(a, material))
    .slice(0, 4);

  // 2. PYQs & Sample Papers for this exact class, stream & board (with smart fallback)
  const pyqCandidates = pool.filter(
    (m) => m.resourceType === 'PYQ' || m.resourceType === 'Sample Paper'
  );
  const pyqAndSampleMaterials = [...pyqCandidates]
    .sort((a, b) => {
      const aSub = a.subject === material.subject ? 20 : 0;
      const bSub = b.subject === material.subject ? 20 : 0;
      return (
        scoreMaterialRelevance(b, material) + bSub - (scoreMaterialRelevance(a, material) + aSub)
      );
    })
    .slice(0, 4);

  // 3. Textbooks & Official NCERT / Board Books
  const bookCandidates = pool.filter((m) => m.resourceType === 'Books / Textbooks');
  const textbookMaterials = [...bookCandidates]
    .sort((a, b) => scoreMaterialRelevance(b, material) - scoreMaterialRelevance(a, material))
    .slice(0, 3);

  // 4. Formula Sheets & Revision Guides
  const formulaCandidates = pool.filter(
    (m) => m.resourceType === 'Formula Sheet' || m.resourceType === 'Revision Guide'
  );
  const formulaAndGuideMaterials = [...formulaCandidates]
    .sort((a, b) => {
      const aSub = a.subject === material.subject ? 25 : 0;
      const bSub = b.subject === material.subject ? 25 : 0;
      return (
        scoreMaterialRelevance(b, material) + bSub - (scoreMaterialRelevance(a, material) + aSub)
      );
    })
    .slice(0, 3);

  // 4B. Live Practice Quizzes matching this Board/Exam, Stream & Subject
  const isBoardMaterial = material.category === 'School';
  const targetGroup: QuizExamGroup = isBoardMaterial ? 'Board Exams' : 'Competitive & Govt Exams';
  const targetQuizSubject = mapSubjectToQuizSubject(material.subject, isBoardMaterial);

  const matchingQuizzes: QuizRecommendationItem[] = [];

  if (isBoardMaterial) {
    const targetTrack: 'All' | QuizExamTrack =
      material.classLevel === 'Class 10'
        ? 'Class 10'
        : material.classLevel === 'Class 11'
          ? 'Class 11'
          : material.classLevel === 'Class 12'
            ? 'Class 12'
            : 'All';

    const streamQuizOk = (q: QuizQuestion) =>
      !lockedStream || !q.stream || q.stream === lockedStream;

    const exactSubjectCount = allQuizzes.filter(
      (q) =>
        q.examGroup === 'Board Exams' &&
        streamQuizOk(q) &&
        (targetTrack === 'All' || q.examTrack === targetTrack) &&
        (targetQuizSubject === 'All' || q.subject === targetQuizSubject)
    ).length;

    if (exactSubjectCount > 0) {
      matchingQuizzes.push({
        id: 'quiz-rec-exact',
        title: `${targetTrack === 'All' ? material.boardOrExam : targetTrack} · ${
          targetQuizSubject === 'All' ? 'Mixed Practice' : targetQuizSubject
        } Quiz`,
        examGroup: 'Board Exams',
        examTrack: targetTrack,
        subject: targetQuizSubject,
        questionCount: exactSubjectCount,
      });
    }

    const allBoardCount = allQuizzes.filter(
      (q) => q.examGroup === 'Board Exams' && streamQuizOk(q)
    ).length;
    if (allBoardCount > exactSubjectCount) {
      matchingQuizzes.push({
        id: 'quiz-rec-board-all',
        title: `${material.boardOrExam} Full Board MCQ Practice`,
        examGroup: 'Board Exams',
        examTrack: targetTrack,
        subject: 'All',
        questionCount: allBoardCount,
      });
    }
  } else {
    let targetTrack: 'All' | QuizExamTrack = 'All';
    if (material.boardOrExam.includes('JEE') || material.boardOrExam.includes('NEET')) {
      targetTrack = 'JEE / NEET';
    } else if (material.boardOrExam.includes('SSC')) {
      targetTrack = 'SSC MTS / CGL / Clerk';
    } else if (material.boardOrExam.includes('Railway')) {
      targetTrack = 'Railway NTPC / Group D';
    } else if (material.boardOrExam.includes('Banking')) {
      targetTrack = 'Banking';
    } else if (material.boardOrExam.includes('UPSC')) {
      targetTrack = 'UPSC / State PSC';
    } else if (material.category === 'Govt Jobs' && resolveMaterialGovtMeta(material).govtType === 'State') {
      targetTrack = 'State Govt Exams';
    }

    const trackSubjectCount = allQuizzes.filter(
      (q) =>
        q.examGroup === targetGroup &&
        (targetTrack === 'All' || q.examTrack === targetTrack) &&
        (targetQuizSubject === 'All' || q.subject === targetQuizSubject)
    ).length;

    if (trackSubjectCount > 0) {
      matchingQuizzes.push({
        id: 'quiz-rec-comp-exact',
        title: `${targetTrack === 'All' ? material.boardOrExam : targetTrack} · ${
          targetQuizSubject === 'All' ? 'Practice Set' : targetQuizSubject
        }`,
        examGroup: targetGroup,
        examTrack: targetTrack,
        subject: targetQuizSubject,
        questionCount: trackSubjectCount,
      });
    }

    const allCompCount = allQuizzes.filter((q) => q.examGroup === targetGroup).length;
    if (allCompCount > trackSubjectCount) {
      matchingQuizzes.push({
        id: 'quiz-rec-comp-all',
        title: `${material.boardOrExam} Full Competitive Quiz Hub`,
        examGroup: targetGroup,
        examTrack: targetTrack,
        subject: 'All',
        questionCount: allCompCount,
      });
    }
  }

  return {
    context,
    lockedStream,
    contextualSubjects,
    otherSubjectMaterials,
    pyqAndSampleMaterials,
    textbookMaterials,
    formulaAndGuideMaterials,
    matchingQuizzes,
  };
}

/**
 * Powers the Smart "No Material Found" Catch-all & limited-result fallback recommendations.
 */
export function buildSearchFallbackRecommendations(
  filters: FilterState,
  allMaterials: StudyMaterial[]
): SearchFallbackBundle {
  const parts: string[] = [];
  if (filters.search.trim()) parts.push(filters.search.trim());
  if (filters.boardOrExam !== 'All') parts.push(filters.boardOrExam);
  if (filters.classLevel !== 'All') parts.push(filters.classLevel);
  if (filters.stream !== 'All') parts.push(filters.stream);
  if (filters.collegeGroup !== 'All') parts.push(filters.collegeGroup);
  if (filters.yearSemester !== 'All') parts.push(filters.yearSemester);
  if (filters.subject !== 'All') parts.push(filters.subject);
  if (filters.medium !== 'All') parts.push(`${filters.medium} Medium`);
  if (filters.resourceType !== 'All') parts.push(filters.resourceType);

  const queryLabel = parts.length > 0 ? parts.join(' · ') : 'Study Materials';

  // Detect board context either from filter or from free-text search keywords
  const searchLower = filters.search.toLowerCase();
  let detectedBoard = filters.boardOrExam !== 'All' ? filters.boardOrExam : '';
  if (!detectedBoard) {
    if (searchLower.includes('maharashtra')) {
      detectedBoard = 'Maharashtra Board';
    } else if (searchLower.includes('up board') || searchLower.includes('upmsp')) {
      detectedBoard = 'UP Board';
    } else if (searchLower.includes('bihar')) {
      detectedBoard = 'Bihar Board';
    } else if (searchLower.includes('jee')) {
      detectedBoard = 'JEE Main & Adv';
    } else if (searchLower.includes('neet')) {
      detectedBoard = 'NEET UG';
    } else if (searchLower.includes('cuet')) {
      detectedBoard = 'CUET UG';
    } else if (searchLower.includes('ssc')) {
      detectedBoard = 'SSC MTS / CGL';
    } else if (searchLower.includes('upsc')) {
      detectedBoard = 'UPSC CSE';
    } else {
      detectedBoard = 'CBSE';
    }
  }

  const detectedContext = getBoardContext(
    detectedBoard,
    filters.scope !== 'All' ? filters.scope : undefined
  );

  // Detect locked stream or exam syllabus for fallback matching so Arts never falls back to Physics/Accountancy
  const activeFallbackStream: AcademicStream | undefined =
    filters.stream !== 'All'
      ? filters.stream
      : isSeniorSecondaryClass(filters.classLevel) ||
          /\b(class\s*1[12]|1[12]th|arts|humanities|commerce|accountancy|business studies|history|political science|geography|sociology|psychology)\b/i.test(
            `${filters.search} ${filters.subject}`
          )
        ? inferStreamFromText(`${filters.search} ${filters.subject}`)
        : undefined;

  const eligibleFallbackPool = allMaterials.filter((m) => {
    if (filters.boardOrExam === 'JEE Main & Adv') {
      return (
        m.category !== 'Govt Jobs' &&
        ENTRANCE_EXAM_SUBJECTS['JEE Main & Adv'].some((sub) => subjectMatchesFilter(m.subject, sub))
      );
    }
    if (filters.boardOrExam === 'NEET UG') {
      return (
        m.category !== 'Govt Jobs' &&
        ENTRANCE_EXAM_SUBJECTS['NEET UG'].some((sub) => subjectMatchesFilter(m.subject, sub))
      );
    }
    if (filters.category === 'Govt Jobs') {
      return m.category === 'Govt Jobs';
    }
    if (filters.category === 'College') {
      return m.category === 'College';
    }
    if (activeFallbackStream) {
      if (m.category === 'Govt Jobs' || m.category === 'College') return false;
      const candStream = resolveMaterialStream(m);
      if (candStream && candStream !== activeFallbackStream) return false;
      return STREAM_SUBJECTS_MAP[activeFallbackStream].some((sub) =>
        subjectMatchesFilter(m.subject, sub)
      );
    }
    return true;
  });

  const scoringPool = eligibleFallbackPool.length > 0 ? eligibleFallbackPool : [];

  // Score eligible materials to find nearest helpful matches
  const searchTokens = filters.search
    .toLowerCase()
    .split(/[^a-z0-9\u0900-\u097f]+/)
    .filter((t) => t.length >= 2);

  const scored = scoringPool
    .map((m) => {
      let score = 0;
      const hay =
        `${m.title} ${m.boardOrExam} ${m.classLevel} ${m.stream ?? ''} ${m.subject} ${m.medium} ${m.resourceType} ${m.category} ${m.summary} ${m.keyTopics.join(' ')}`.toLowerCase();

      for (const tok of searchTokens) {
        if (hay.includes(tok)) score += 18;
      }
      if (filters.boardOrExam !== 'All' && m.boardOrExam === filters.boardOrExam) score += 28;
      if (detectedContext.neighborBoards.includes(m.boardOrExam)) score += 12;
      if (filters.classLevel !== 'All' && m.classLevel === filters.classLevel) score += 22;
      if (activeFallbackStream && resolveMaterialStream(m) === activeFallbackStream) score += 24;
      if (filters.subject !== 'All' && subjectMatchesFilter(m.subject, filters.subject)) {
        score += 26;
      }
      if (filters.medium !== 'All' && m.medium === filters.medium) score += 14;
      if (filters.resourceType !== 'All' && m.resourceType === filters.resourceType) score += 16;
      if (filters.category !== 'All' && m.category === filters.category) score += 10;

      return { material: m, score };
    })
    .sort((a, b) => b.score - a.score);

  const nearestMatches = scored.slice(0, 4).map((entry) => entry.material);

  const neighborBoardCards = detectedContext.neighborBoards.map((bName) => {
    const ctx = getBoardContext(bName);
    const count = allMaterials.filter((m) => m.boardOrExam === bName).length;
    return {
      boardName: bName,
      stateName: ctx.stateName,
      count,
    };
  });

  // Curated official links (NCERT, CBSE Academic, DIKSHA, plus Maharashtra eBalbharati if MH)
  const officialPortals = [
    ...(detectedContext.boardName === 'Maharashtra Board'
      ? [
          {
            id: 'off-ebalbharati',
            name: 'eBalbharati Maharashtra Official Books',
            shortCode: 'MH BOARD',
            role: 'Free English & Hindi medium textbooks',
            url: 'https://books.ebalbharati.in/',
          },
        ]
      : []),
    ...OFFICIAL_RESOURCES.slice(0, 3).map((r) => ({
      id: r.id,
      name: r.name,
      shortCode: r.shortCode,
      role: r.role,
      url: r.url,
    })),
  ].slice(0, 3);

  return {
    queryLabel,
    detectedContext,
    nearestMatches,
    neighborBoardCards,
    officialPortals,
    requestPrefill: {
      board: filters.boardOrExam !== 'All' ? filters.boardOrExam : detectedContext.boardName,
      classLevel: filters.classLevel !== 'All' ? filters.classLevel : '',
      subjectTopic:
        filters.search.trim() ||
        [
          filters.subject !== 'All' ? filters.subject : '',
          filters.resourceType !== 'All' ? filters.resourceType : '',
          filters.medium !== 'All' ? `(${filters.medium} Medium)` : '',
        ]
          .filter(Boolean)
          .join(' '),
    },
  };
}
