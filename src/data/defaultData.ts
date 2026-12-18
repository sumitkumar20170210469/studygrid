import {
  AcademicStream,
  CollegeDegreeTrack,
  CollegeStreamGroup,
  CollegeUniversity,
  CollegeYearSemester,
  CurrentAffairsItem,
  ExamResultItem,
  FilterState,
  GovtType,
  JobGroup,
  LiveNotificationItem,
  NoticeItem,
  QuizExamTrack,
  QuizQuestion,
  StudyMaterial,
} from '../types';

export const BOARD_QUIZ_TRACKS: QuizExamTrack[] = ['Class 10', 'Class 11', 'Class 12'];

export const COMPETITIVE_QUIZ_TRACKS: QuizExamTrack[] = [
  'SSC MTS / CGL / Clerk',
  'Railway NTPC / Group D',
  'Banking',
  'UPSC / State PSC',
  'State Govt Exams',
  'JEE / NEET',
  'College / University',
];

export const BOARD_QUIZ_SUBJECTS: string[] = [
  'Mathematics',
  'Science',
  'Social Science',
  'English',
  'Hindi',
];

export const COMPETITIVE_QUIZ_SUBJECTS: string[] = [
  'General Knowledge (GK/GS)',
  'Reasoning & Mental Ability',
  'Quantitative Aptitude (Maths)',
  'English Language',
  'Computer Knowledge',
  'Hindi Grammar',
  'Current Affairs',
];

export interface SchoolBoardOption {
  id: string;
  name: string;
  subtitle: string;
  scope: 'National' | 'State';
  aliases: string[];
}

export const NCERT_CURRICULUM_NAME = 'NCERT (Common Curriculum)' as const;

export const SCHOOL_BOARD_OPTIONS: readonly SchoolBoardOption[] = [
  {
    id: 'ncert',
    name: 'NCERT (Common Curriculum)',
    subtitle: 'Textbooks, Solutions & Exemplar (All India)',
    scope: 'National',
    aliases: ['NCERT', 'NCERT (Common Curriculum)', 'NCERT Common'],
  },
  {
    id: 'cbse',
    name: 'CBSE',
    subtitle: 'Central Board • Papers, Notes & Results',
    scope: 'National',
    aliases: ['CBSE', 'Central Board of Secondary Education'],
  },
  {
    id: 'up-board',
    name: 'UP Board (UPMSP)',
    subtitle: 'Uttar Pradesh Board',
    scope: 'State',
    aliases: ['UP Board', 'UP Board (UPMSP)', 'UPMSP', 'Uttar Pradesh Board'],
  },
  {
    id: 'bihar-board',
    name: 'Bihar Board (BSEB)',
    subtitle: 'Bihar School Examination Board',
    scope: 'State',
    aliases: ['Bihar Board', 'Bihar Board (BSEB)', 'BSEB'],
  },
  {
    id: 'mp-board',
    name: 'MP Board (MPBSE)',
    subtitle: 'Madhya Pradesh Board',
    scope: 'State',
    aliases: ['MP Board', 'MP Board (MPBSE)', 'MPBSE', 'Madhya Pradesh Board'],
  },
  {
    id: 'rajasthan-board',
    name: 'Rajasthan Board (RBSE)',
    subtitle: 'Rajasthan Board',
    scope: 'State',
    aliases: ['Rajasthan Board', 'Rajasthan Board (RBSE)', 'RBSE', 'BSER'],
  },
  {
    id: 'haryana-board',
    name: 'Haryana Board (HBSE)',
    subtitle: 'Haryana Board',
    scope: 'State',
    aliases: ['Haryana Board', 'Haryana Board (HBSE)', 'HBSE', 'BSEH'],
  },
  {
    id: 'other-state',
    name: 'Other State Boards',
    subtitle: 'NCERT-Based Common Study Material',
    scope: 'State',
    aliases: [
      'Other State Boards',
      'Maharashtra Board',
      'ICSE / ISC',
      'ICSE',
      'ISC',
      'Tamil Nadu Board',
      'Gujarat Board',
      'West Bengal Board',
      'Punjab Board',
      'Karnataka Board',
      'State Board',
    ],
  },
] as const;

export function normalizeSchoolBoardName(rawBoard: string): string {
  const clean = (rawBoard || '').trim();
  if (!clean || clean === 'All') return clean;
  const lower = clean.toLowerCase();
  for (const opt of SCHOOL_BOARD_OPTIONS) {
    if (opt.name.toLowerCase() === lower) return opt.name;
    if (opt.aliases.some((alias) => alias.toLowerCase() === lower)) return opt.name;
  }
  if (lower.includes('ncert')) return NCERT_CURRICULUM_NAME;
  if (lower.includes('cbse')) return 'CBSE';
  if (lower.includes('upmsp') || lower.includes('up board') || lower.includes('uttar pradesh')) {
    return 'UP Board (UPMSP)';
  }
  if (lower.includes('bseb') || lower.includes('bihar')) return 'Bihar Board (BSEB)';
  if (lower.includes('mpbse') || lower.includes('mp board') || lower.includes('madhya pradesh')) {
    return 'MP Board (MPBSE)';
  }
  if (lower.includes('rbse') || lower.includes('rajasthan')) return 'Rajasthan Board (RBSE)';
  if (lower.includes('hbse') || lower.includes('bseh') || lower.includes('haryana')) {
    return 'Haryana Board (HBSE)';
  }
  return 'Other State Boards';
}

export function isNcertSharedBookMaterial(m: StudyMaterial): boolean {
  if (m.category !== 'School') return false;
  if (normalizeSchoolBoardName(m.boardOrExam) !== NCERT_CURRICULUM_NAME) return false;
  return m.resourceType === 'Books / Textbooks' || Boolean(m.bookTitle?.trim());
}

export function materialMatchesSchoolBoard(
  m: StudyMaterial,
  selectedBoard: string,
  includeSharedNcert = true
): boolean {
  if (!selectedBoard || selectedBoard === 'All') return true;
  if (m.category !== 'School') return m.boardOrExam === selectedBoard;
  const normalizedTarget = normalizeSchoolBoardName(selectedBoard);
  const normalizedMaterial = normalizeSchoolBoardName(m.boardOrExam);
  if (normalizedMaterial === normalizedTarget) return true;
  if (includeSharedNcert && isNcertSharedBookMaterial(m)) {
    // Share uploaded NCERT books automatically with CBSE and all State Boards
    return SCHOOL_BOARD_OPTIONS.some((opt) => opt.name === normalizedTarget);
  }
  return false;
}

export const BOARDS_AND_EXAMS = [
  ...SCHOOL_BOARD_OPTIONS.map((b) => ({
    name: b.name,
    scope: b.scope,
    category: 'School' as const,
  })),
  { name: 'JEE Main & Adv', scope: 'National' as const, category: 'Entrance' as const },
  { name: 'NEET UG', scope: 'National' as const, category: 'Entrance' as const },
  { name: 'CUET UG', scope: 'National' as const, category: 'Entrance' as const },
  { name: 'IELTS', scope: 'National' as const, category: 'Entrance' as const },
  { name: 'GATE', scope: 'National' as const, category: 'Entrance' as const },
  { name: 'UPSC CSE', scope: 'National' as const, category: 'Govt Jobs' as const },
  { name: 'SSC MTS / CGL', scope: 'National' as const, category: 'Govt Jobs' as const },
  { name: 'IBPS / Banking', scope: 'National' as const, category: 'Govt Jobs' as const },
  { name: 'RRB Railway', scope: 'National' as const, category: 'Govt Jobs' as const },
  { name: 'Defence (NDA / CDS / Agniveer)', scope: 'National' as const, category: 'Govt Jobs' as const },
  { name: 'Central Teaching (CTET / KVS)', scope: 'National' as const, category: 'Govt Jobs' as const },
  { name: 'DSSSB', scope: 'State' as const, category: 'Govt Jobs' as const },
  { name: 'UPPSC / UPSSSC', scope: 'State' as const, category: 'Govt Jobs' as const },
  { name: 'MPPSC / MPESB', scope: 'State' as const, category: 'Govt Jobs' as const },
  { name: 'HPSC / HSSC', scope: 'State' as const, category: 'Govt Jobs' as const },
  { name: 'MPSC / Maharashtra Police', scope: 'State' as const, category: 'Govt Jobs' as const },
  // College & University (All Post-12th Courses)
  { name: 'BA', scope: 'National' as const, category: 'College' as const },
  { name: 'B.Sc', scope: 'National' as const, category: 'College' as const },
  { name: 'B.Com', scope: 'National' as const, category: 'College' as const },
  { name: 'BCA', scope: 'National' as const, category: 'College' as const },
  { name: 'MA', scope: 'National' as const, category: 'College' as const },
  { name: 'M.Sc', scope: 'National' as const, category: 'College' as const },
  { name: 'M.Com', scope: 'National' as const, category: 'College' as const },
  { name: 'B.Tech / B.E.', scope: 'National' as const, category: 'College' as const },
  { name: 'B.Sc (IT / Computer Science)', scope: 'National' as const, category: 'College' as const },
  { name: 'Polytechnic Diploma', scope: 'State' as const, category: 'College' as const },
  { name: 'BFA', scope: 'National' as const, category: 'College' as const },
  { name: 'BJMC (Journalism)', scope: 'National' as const, category: 'College' as const },
  { name: 'BBA', scope: 'National' as const, category: 'College' as const },
  { name: 'MBA', scope: 'National' as const, category: 'College' as const },
  { name: 'CA (Foundation / Inter / Final)', scope: 'National' as const, category: 'College' as const },
  { name: 'CS', scope: 'National' as const, category: 'College' as const },
  { name: 'CMA', scope: 'National' as const, category: 'College' as const },
  { name: 'MBBS', scope: 'National' as const, category: 'College' as const },
  { name: 'BAMS / BHMS', scope: 'National' as const, category: 'College' as const },
  { name: 'B.Pharma', scope: 'National' as const, category: 'College' as const },
  { name: 'B.Sc Nursing', scope: 'National' as const, category: 'College' as const },
  { name: 'BA LLB / LLB', scope: 'National' as const, category: 'College' as const },
  { name: 'B.Ed', scope: 'State' as const, category: 'College' as const },
  { name: 'D.El.Ed / BTC', scope: 'State' as const, category: 'College' as const },
];

export const COLLEGE_STREAM_GROUPS: readonly CollegeStreamGroup[] = [
  'Engineering & Tech',
  'Arts & Humanities',
  'Commerce, Finance & Management',
  'Science & Medical',
  'Law & Education',
] as const;

export const COLLEGE_YEAR_SEMESTERS: readonly CollegeYearSemester[] = [
  'Year 1 / Sem 1–2',
  'Year 2 / Sem 3–4',
  'Year 3 / Sem 5–6',
  'Year 4 / Sem 7–8',
] as const;

export interface CollegeUniversityDef {
  id: string;
  name: CollegeUniversity;
  subtitle: string;
  scope: 'National' | 'State';
}

export const COLLEGE_UNIVERSITIES: readonly CollegeUniversityDef[] = [
  {
    id: 'ignou',
    name: 'IGNOU',
    subtitle: 'National Open University · BA, B.Sc, B.Com, BCA, MA · Syllabus, Assignments & Previous Year Question Papers',
    scope: 'National',
  },
  {
    id: 'du',
    name: 'Delhi University (DU)',
    subtitle: 'DU Regular, SOL & NCWEB · CBCS / NEP Syllabus, Books, Notes & Previous Year Question Papers',
    scope: 'National',
  },
  {
    id: 'bhu',
    name: 'Banaras Hindu University (BHU)',
    subtitle: 'Central University · UG & PG Semester Syllabus, Books, Notes & Previous Year Question Papers',
    scope: 'National',
  },
  {
    id: 'allahabad-university',
    name: 'University of Allahabad',
    subtitle: 'Central University · BA, B.Sc, B.Com, LLB & MA Syllabus, Notes & Previous Year Question Papers',
    scope: 'National',
  },
  {
    id: 'lucknow-university',
    name: 'Lucknow University',
    subtitle: 'NEP 2020 Semester Syllabus, Books, Notes, Sample Papers & Previous Year Question Papers',
    scope: 'State',
  },
  {
    id: 'patna-university',
    name: 'Patna University',
    subtitle: 'UG & PG Semester Syllabus, Books, Notes, Previous Year Question Papers & Exam Pattern',
    scope: 'State',
  },
];

export interface CollegeExamRulesDef {
  evaluationSplit: string;
  examCycle: string;
  passingCriteria: string;
  paperPattern: string;
  assignmentOrInternalRule: string;
  mediumInfo: string;
}

export const COLLEGE_EXAM_RULES: Record<CollegeUniversity, CollegeExamRulesDef> = {
  IGNOU: {
    evaluationSplit: '70% Term-End Exam (TEE) + 30% Tutor Marked Assignments (TMA)',
    examCycle: 'Conducted twice a year — June TEE & December TEE (3 Hours / 100 Marks per 6–8 credit paper)',
    passingCriteria: 'Minimum 35% (UG) / 40% (PG) separately in both Assignments and Term-End Theory exam',
    paperPattern: 'Section I: Long Descriptive (400–500 words) · Section II: Medium Answers (250 words) · Short Notes (100 words)',
    assignmentOrInternalRule: 'Handwritten TMA submission at Study Centre / Regional portal is mandatory before appearing in TEE',
    mediumInfo: 'Available in both English Medium & Hindi Medium across BA, B.Sc, B.Com, BCA, MA & MBA programmes',
  },
  'Delhi University (DU)': {
    evaluationSplit: '75% End-Semester Theory Exam + 25% Internal Assessment / Continuous Assessment (NEP UGCF)',
    examCycle: 'Semester system (Odd Sem: Nov–Dec · Even Sem: May–June) across Regular, SOL & NCWEB',
    passingCriteria: 'Minimum 40% aggregate in Theory + Internal Assessment with required NEP credit progression',
    paperPattern: 'Core DSC / DSE / GE papers (90 Marks · 3 Hours) with choice-based analytical & long-answer questions',
    assignmentOrInternalRule: 'Internal Assessment includes class tests, written assignments/tutorials & attendance weightage (SOL uses online MCQ IA)',
    mediumInfo: 'Study material & question papers bilingual — available in English Medium & Hindi Medium',
  },
  'Banaras Hindu University (BHU)': {
    evaluationSplit: '70% End-Semester Written Exam + 30% Sessional Tests, Assignments & Attendance',
    examCycle: 'Credit-based Semester system (Odd & Even Semesters) under NEP 2020 Honours framework',
    passingCriteria: 'Minimum 40% marks in each paper and minimum SGPA/CGPA required for semester promotion',
    paperPattern: 'Section A: Objective / Short Compulsory Questions · Section B: Unit-wise Long Descriptive Questions (5 Units)',
    assignmentOrInternalRule: 'Two Sessional Tests / Assignments per semester evaluated internally by department faculty',
    mediumInfo: 'Question papers printed bilingually (English & Hindi) for Arts, Science, Commerce & Law courses',
  },
  'University of Allahabad': {
    evaluationSplit: '75%–100% Annual / Semester Theory Examination (Practical courses include 25% Lab evaluation)',
    examCycle: 'Annual (UG Part I–III) & Semester (NEP UG / PG / LLB / BCA) academic calendar',
    passingCriteria: 'Minimum 33%–36% per subject paper (40% for PG & Professional courses) to clear the year/semester',
    paperPattern: 'Unit-structured descriptive paper: Compulsory short notes + 4 long analytical questions with internal choice',
    assignmentOrInternalRule: 'Practical viva, project work & sessional tests conducted prior to final university written exams',
    mediumInfo: 'Available in both English Medium & Hindi Medium across BA, B.Sc, B.Com, LLB & MA',
  },
  'Lucknow University': {
    evaluationSplit: '75% End-Semester University Exam + 25% Internal Assessment (NEP 2020 CBCS Pattern)',
    examCycle: 'Semester system (6/8 Semesters for UG, 4 Semesters for PG) — Odd & Even Semester exams',
    passingCriteria: 'Minimum 33% in External Theory and 40% overall aggregate (Theory + Internal) per paper',
    paperPattern: 'Odd Semesters: Subjective Descriptive (10 short + 4 unit-wise long questions) · Even Semesters: MCQ / OMR or Descriptive as notified',
    assignmentOrInternalRule: 'Internal 25 marks comprise Mid-Term Test (15), Assignment/Presentation (5), and Attendance (5)',
    mediumInfo: 'Course notes, NEP textbooks & university question papers supported in English & Hindi Medium',
  },
  'Patna University': {
    evaluationSplit: '70% End-Semester University Theory + 30% Continuous Internal Assessment (CIA — 4-Year CBCS UG)',
    examCycle: 'Choice Based Credit System (CBCS) Semester exams for BA, B.Sc, B.Com, BCA & PG programmes',
    passingCriteria: 'Minimum 45% aggregate (minimum 30%–35% in CIA & ESE separately) under Bihar Raj Bhavan CBCS norms',
    paperPattern: 'Part A: 10 Compulsory Objective MCQs (20 Marks) · Part B: 4 Short Questions (20 Marks) · Part C: 3 Long Questions (30 Marks)',
    assignmentOrInternalRule: 'CIA (30 Marks) covers mid-semester written test, seminar/assignment & regular class attendance',
    mediumInfo: 'Bilingual question papers and study resources available in English Medium & Hindi Medium',
  },
};

export interface CollegeCourseDef {
  name: string;
  group: CollegeStreamGroup;
  subtitle: string;
  subjects: string[];
}

export const COLLEGE_COURSES: CollegeCourseDef[] = [
  // Engineering & Tech
  {
    name: 'B.Tech / B.E.',
    group: 'Engineering & Tech',
    subtitle: 'CSE · ECE · Mechanical · Civil · Electrical',
    subjects: [
      'Computer Science',
      'Data Structures & Algorithms',
      'Engineering Mathematics',
      'Operating Systems',
      'DBMS',
      'Digital Electronics',
      'Engineering Physics',
      'Mechanical Engineering',
      'Civil Engineering',
    ],
  },
  {
    name: 'BCA',
    group: 'Engineering & Tech',
    subtitle: 'Programming · DBMS · Web Dev · Networking',
    subjects: [
      'Computer Science',
      'Data Structures & Algorithms',
      'DBMS',
      'Operating Systems',
      'Web Development',
      'Computer Networks',
      'Mathematics',
    ],
  },
  {
    name: 'B.Sc (IT / Computer Science)',
    group: 'Engineering & Tech',
    subtitle: 'IT · Software Systems · Python · Data Science',
    subjects: [
      'Computer Science',
      'Data Structures & Algorithms',
      'DBMS',
      'Computer Networks',
      'Operating Systems',
      'Mathematics',
      'Statistics',
    ],
  },
  {
    name: 'Polytechnic Diploma',
    group: 'Engineering & Tech',
    subtitle: 'Applied Engg · Workshop · Civil · Electrical · Mech',
    subjects: [
      'Applied Mathematics',
      'Applied Physics',
      'Engineering Drawing',
      'Electrical Engineering',
      'Mechanical Engineering',
      'Civil Engineering',
      'Computer Science',
    ],
  },

  // Arts & Humanities
  {
    name: 'BA',
    group: 'Arts & Humanities',
    subtitle: 'History · Pol. Science · Geography · Hindi · English · Sociology · Economics',
    subjects: [
      'History',
      'Political Science',
      'Geography',
      'Hindi',
      'English',
      'Sociology',
      'Economics',
      'Psychology',
    ],
  },
  {
    name: 'MA',
    group: 'Arts & Humanities',
    subtitle: 'Postgraduate · Political Science · History · English · Sociology · Economics',
    subjects: [
      'Political Science',
      'History',
      'English',
      'Hindi',
      'Sociology',
      'Economics',
      'Public Administration',
      'Psychology',
    ],
  },
  {
    name: 'BFA',
    group: 'Arts & Humanities',
    subtitle: 'Fine Arts · Art History · Painting · Applied Arts',
    subjects: ['History of Art', 'Drawing & Painting', 'Applied Arts', 'Sculpture', 'Aesthetics'],
  },
  {
    name: 'BJMC (Journalism)',
    group: 'Arts & Humanities',
    subtitle: 'Mass Comm · Reporting · Editing · Media Laws',
    subjects: [
      'Mass Communication',
      'Reporting & Editing',
      'Media Laws & Ethics',
      'Digital Journalism',
      'Advertising & PR',
      'English',
      'Hindi',
    ],
  },

  // Commerce, Finance & Management
  {
    name: 'B.Com',
    group: 'Commerce, Finance & Management',
    subtitle: 'Programme / General & Honours · Accounting · Corporate Law · Tax',
    subjects: [
      'Financial Accounting',
      'Accountancy',
      'Corporate Law',
      'Cost Accounting',
      'Income Tax',
      'Business Economics',
      'Auditing',
      'Business Studies',
    ],
  },
  {
    name: 'M.Com',
    group: 'Commerce, Finance & Management',
    subtitle: 'Postgraduate · Financial Management · Corporate Accounting · Taxes',
    subjects: [
      'Financial Management',
      'Corporate Accounting',
      'Business Economics',
      'Marketing Management',
      'International Business',
      'Research Methodology',
      'Direct & Indirect Taxes',
    ],
  },
  {
    name: 'BBA',
    group: 'Commerce, Finance & Management',
    subtitle: 'Management · Marketing · Finance · HR · Business Law',
    subjects: [
      'Principles of Management',
      'Marketing Management',
      'Financial Management',
      'Human Resource Management',
      'Business Economics',
      'Business Law',
      'Accountancy',
    ],
  },
  {
    name: 'MBA',
    group: 'Commerce, Finance & Management',
    subtitle: 'Strategy · Corporate Finance · Marketing · Operations',
    subjects: [
      'Strategic Management',
      'Corporate Finance',
      'Marketing Management',
      'Operations Management',
      'Organizational Behavior',
      'Business Analytics',
      'Business Economics',
    ],
  },
  {
    name: 'CA (Foundation / Inter / Final)',
    group: 'Commerce, Finance & Management',
    subtitle: 'ICAI · Accounting · Tax · Law · Audit · Costing',
    subjects: [
      'Financial Accounting',
      'Business Laws',
      'Quantitative Aptitude',
      'Business Economics',
      'Taxation',
      'Auditing',
      'Cost & Management Accounting',
    ],
  },
  {
    name: 'CS',
    group: 'Commerce, Finance & Management',
    subtitle: 'ICSI · Company Law · Governance · Securities Law',
    subjects: [
      'Company Law',
      'Jurisprudence & General Laws',
      'Tax Laws',
      'Corporate Governance',
      'Economic & Commercial Laws',
      'Financial Accounting',
    ],
  },
  {
    name: 'CMA',
    group: 'Commerce, Finance & Management',
    subtitle: 'ICMAI · Costing · Financial Accounting · Tax · Ops',
    subjects: [
      'Cost & Management Accounting',
      'Financial Accounting',
      'Direct & Indirect Taxation',
      'Operations Management',
      'Corporate Laws',
      'Business Economics',
    ],
  },

  // Science & Medical
  {
    name: 'B.Sc',
    group: 'Science & Medical',
    subtitle: 'Programme / General & Honours · Physics · Chemistry · Maths · Biology',
    subjects: [
      'Physics',
      'Chemistry',
      'Mathematics',
      'Biology',
      'Botany',
      'Zoology',
      'Statistics',
    ],
  },
  {
    name: 'M.Sc',
    group: 'Science & Medical',
    subtitle: 'Postgraduate · Physics · Chemistry · Mathematics · Botany · Zoology',
    subjects: [
      'Physics',
      'Chemistry',
      'Mathematics',
      'Botany',
      'Zoology',
      'Statistics',
      'Computer Science',
    ],
  },
  {
    name: 'MBBS',
    group: 'Science & Medical',
    subtitle: 'Anatomy · Physiology · Biochemistry · Pathology · Pharma',
    subjects: [
      'Anatomy',
      'Physiology',
      'Biochemistry',
      'Pathology',
      'Pharmacology',
      'Microbiology',
      'General Medicine',
    ],
  },
  {
    name: 'BAMS / BHMS',
    group: 'Science & Medical',
    subtitle: 'Ayurveda · Homeopathy · Anatomy · Materia Medica',
    subjects: [
      'Anatomy',
      'Physiology',
      'Materia Medica',
      'Pathology',
      'Ayurvedic / Homeopathic Principles',
      'Pharmacology',
    ],
  },
  {
    name: 'B.Pharma',
    group: 'Science & Medical',
    subtitle: 'Pharmaceutics · Pharma Chemistry · Pharmacology',
    subjects: [
      'Pharmaceutics',
      'Pharmaceutical Chemistry',
      'Pharmacology',
      'Pharmacognosy',
      'Human Anatomy & Physiology',
      'Biochemistry',
    ],
  },
  {
    name: 'B.Sc Nursing',
    group: 'Science & Medical',
    subtitle: 'Nursing Foundations · Med-Surg · Community Health',
    subjects: [
      'Anatomy & Physiology',
      'Nursing Foundations',
      'Medical-Surgical Nursing',
      'Community Health Nursing',
      'Pharmacology',
      'Microbiology',
    ],
  },

  // Law & Education
  {
    name: 'BA LLB / LLB',
    group: 'Law & Education',
    subtitle: 'Constitutional Law · Contract · Criminal Law · Torts',
    subjects: [
      'Constitutional Law',
      'Law of Contracts',
      'Criminal Law (BNS / IPC)',
      'Law of Torts',
      'Family Law',
      'Jurisprudence',
      'Political Science',
    ],
  },
  {
    name: 'B.Ed',
    group: 'Law & Education',
    subtitle: 'Pedagogy · Learning & Teaching · Assessment · Education',
    subjects: [
      'Child Development & Pedagogy',
      'Contemporary India & Education',
      'Learning & Teaching',
      'Assessment for Learning',
      'Language Across Curriculum',
      'Pedagogy of School Subjects',
    ],
  },
  {
    name: 'D.El.Ed / BTC',
    group: 'Law & Education',
    subtitle: 'Elementary Education · CDP · Teaching Methods',
    subjects: [
      'Child Development & Pedagogy',
      'Teaching Methodology',
      'Mathematics Pedagogy',
      'Hindi',
      'English',
      'Environmental Studies',
    ],
  },
];

export const PRIMARY_COLLEGE_DEGREES = [
  'BA',
  'B.Sc',
  'B.Com',
  'BCA',
  'MA',
  'M.Sc',
  'M.Com',
] as const;

export const COLLEGE_TRACK_SUPPORTED_DEGREES = ['BA', 'B.Com', 'B.Sc'] as const;

export const COLLEGE_DEGREE_TRACKS: readonly CollegeDegreeTrack[] = [
  'Programme / General',
  'Honours',
] as const;

export const COLLEGE_HONOURS_SUBJECTS: Record<string, string[]> = {
  BA: [
    'History Honours',
    'Geography Honours',
    'Economics Honours',
    'Political Science Honours',
    'Sociology Honours',
    'English Honours',
    'Hindi Honours',
  ],
  'B.Com': [
    'Financial Accounting',
    'Corporate Law',
    'Cost Accounting',
    'Income Tax',
    'Business Economics',
    'Auditing',
    'Financial Management',
  ],
  'B.Sc': [
    'Physics Honours',
    'Chemistry Honours',
    'Mathematics Honours',
    'Botany Honours',
    'Zoology Honours',
    'Statistics Honours',
    'Computer Science Honours',
  ],
};

export const COLLEGE_PROGRAMME_SUBJECTS: Record<string, string[]> = {
  BA: [
    'History',
    'Geography',
    'Economics',
    'Political Science',
    'Sociology',
    'English',
    'Hindi',
    'Psychology',
  ],
  'B.Com': [
    'Financial Accounting',
    'Accountancy',
    'Corporate Law',
    'Cost Accounting',
    'Income Tax',
    'Business Economics',
    'Business Studies',
  ],
  'B.Sc': [
    'Physics',
    'Chemistry',
    'Mathematics',
    'Biology',
    'Botany',
    'Zoology',
    'Statistics',
  ],
};

export function isCollegeTrackSupportedDegree(courseName: string): boolean {
  const normalized = normalizeCollegeCourseName(courseName);
  return (COLLEGE_TRACK_SUPPORTED_DEGREES as readonly string[]).includes(normalized);
}

export function formatCollegeDegreeWithTrack(
  courseName: string,
  track?: 'All' | CollegeDegreeTrack
): string {
  const normalized = normalizeCollegeCourseName(courseName);
  if (!track || track === 'All' || !isCollegeTrackSupportedDegree(normalized)) {
    return normalized;
  }
  return `${normalized} (${track})`;
}

export function normalizeCollegeCourseName(rawCourse: string): string {
  const clean = (rawCourse || '').trim();
  const lower = clean.toLowerCase();
  if (!clean) return 'BA';
  if (lower === 'b.tech / b.sc' || lower === 'b.tech' || lower === 'btech' || lower === 'b.e.' || lower === 'be') {
    return 'B.Tech / B.E.';
  }
  const exact = COLLEGE_COURSES.find((c) => c.name.toLowerCase() === lower);
  if (exact) return exact.name;
  if (lower.includes('b.tech') || lower.includes('btech')) return 'B.Tech / B.E.';
  if (lower.includes('polytechnic') || lower.includes('diploma')) return 'Polytechnic Diploma';
  if (lower.includes('bca')) return 'BCA';
  if (lower.includes('m.sc') || lower === 'msc' || lower.startsWith('m.sc ')) return 'M.Sc';
  if (lower.includes('m.com') || lower === 'mcom' || lower.startsWith('m.com ')) return 'M.Com';
  if (lower.includes('b.sc') && (lower.includes('it') || lower.includes('computer') || lower.includes('cs'))) {
    return 'B.Sc (IT / Computer Science)';
  }
  if (lower.includes('nursing')) return 'B.Sc Nursing';
  if (lower.includes('b.sc') || lower === 'bsc') return 'B.Sc';
  if (lower.includes('bjmc') || lower.includes('journalism')) return 'BJMC (Journalism)';
  if (lower.includes('bfa')) return 'BFA';
  if (lower.includes('llb') || lower.includes('law')) return 'BA LLB / LLB';
  if (lower === 'ma' || lower.startsWith('m.a') || lower.includes('master of arts')) return 'MA';
  if (lower === 'ba' || lower.startsWith('ba ') || lower.startsWith('ba(') || lower.startsWith('b.a')) return 'BA';
  if (lower.includes('b.com') || lower.includes('bcom')) return 'B.Com';
  if (lower.includes('bba')) return 'BBA';
  if (lower.includes('mba')) return 'MBA';
  if (lower.startsWith('ca ') || lower === 'ca' || lower.includes('chartered accountant')) {
    return 'CA (Foundation / Inter / Final)';
  }
  if (lower === 'cs' || lower.includes('company secretary')) return 'CS';
  if (lower === 'cma' || lower.includes('cost accountant')) return 'CMA';
  if (lower.includes('mbbs')) return 'MBBS';
  if (lower.includes('bams') || lower.includes('bhms')) return 'BAMS / BHMS';
  if (lower.includes('pharma')) return 'B.Pharma';
  if (lower.includes('b.ed') || lower.includes('bed')) return 'B.Ed';
  if (lower.includes('d.el.ed') || lower.includes('deled') || lower.includes('btc')) return 'D.El.Ed / BTC';
  return clean;
}

export function inferCollegeUniversityFromText(
  rawText: string,
  explicit?: CollegeUniversity | string,
  scope?: 'National' | 'State'
): CollegeUniversity {
  if (explicit) {
    if (explicit === 'IGNOU (All India)' || explicit === 'IGNOU') return 'IGNOU';
    if (explicit === 'Delhi University (DU)') return 'Delhi University (DU)';
    if (explicit === 'Banaras Hindu University (BHU)') return 'Banaras Hindu University (BHU)';
    if (explicit === 'University of Allahabad') return 'University of Allahabad';
    if (explicit === 'Lucknow University') return 'Lucknow University';
    if (explicit === 'Patna University') return 'Patna University';
  }
  const hay = (rawText || '').toLowerCase();
  if (hay.includes('ignou') || hay.includes('indira gandhi national open') || /\b(tee|bpsc|bhic|begc|bcoc|becc|bcs-\d|mcs-\d)\b/.test(hay)) {
    return 'IGNOU';
  }
  if (hay.includes('delhi university') || hay.includes('du.ac.in') || hay.includes('du sol') || hay.includes('ncweb') || /\bdu\b/.test(hay)) {
    return 'Delhi University (DU)';
  }
  if (hay.includes('bhu') || hay.includes('banaras hindu')) {
    return 'Banaras Hindu University (BHU)';
  }
  if (hay.includes('allahabad') || hay.includes('prayagraj')) {
    return 'University of Allahabad';
  }
  if (hay.includes('patna university') || hay.includes('patna')) {
    return 'Patna University';
  }
  if (
    scope === 'State' ||
    hay.includes('lucknow') ||
    hay.includes('aktu') ||
    hay.includes('ccsu') ||
    hay.includes('state universit')
  ) {
    return 'Lucknow University';
  }
  return 'IGNOU';
}

export function resolveMaterialCollegeMeta(m: StudyMaterial): {
  university: CollegeUniversity;
  collegeGroup: CollegeStreamGroup;
  courseName: string;
  collegeTrack?: CollegeDegreeTrack;
  yearSemester?: CollegeYearSemester;
} {
  const courseName = normalizeCollegeCourseName(m.boardOrExam);
  const matched = COLLEGE_COURSES.find((c) => c.name === courseName);
  const collegeGroup: CollegeStreamGroup = m.collegeGroup ?? matched?.group ?? 'Engineering & Tech';
  const university = inferCollegeUniversityFromText(
    `${m.title} ${m.boardOrExam} ${m.summary} ${m.pdfUrl ?? ''} ${m.bookTitle ?? ''}`,
    m.university,
    m.scope
  );

  let collegeTrack = m.collegeTrack;
  if (!collegeTrack && isCollegeTrackSupportedDegree(courseName)) {
    const subLower = (m.subject || '').toLowerCase();
    const titleLower = `${m.title} ${m.boardOrExam}`.toLowerCase();
    const mentionsHons = /\b(honours|hons\.?)\b/.test(subLower) || (/\b(honours|hons\.?)\b/.test(titleLower) && !/\bprog/.test(titleLower));
    const mentionsProg = /\b(programme|general|bag|bcomg|bscg)\b/.test(titleLower) && !mentionsHons;
    if (mentionsHons) collegeTrack = 'Honours';
    else if (mentionsProg) collegeTrack = 'Programme / General';
  }

  let yearSemester = m.yearSemester;
  if (!yearSemester) {
    const text = `${m.title} ${m.summary}`.toLowerCase();
    if (/\b(year 1|1st year|first year|sem 1|sem 2|semester 1|semester 2)\b/.test(text)) {
      yearSemester = 'Year 1 / Sem 1–2';
    } else if (/\b(year 2|2nd year|second year|sem 3|sem 4|semester 3|semester 4)\b/.test(text)) {
      yearSemester = 'Year 2 / Sem 3–4';
    } else if (/\b(year 3|3rd year|third year|sem 5|sem 6|semester 5|semester 6)\b/.test(text)) {
      yearSemester = 'Year 3 / Sem 5–6';
    } else if (/\b(year 4|4th year|fourth year|sem 7|sem 8|semester 7|semester 8)\b/.test(text)) {
      yearSemester = 'Year 4 / Sem 7–8';
    }
  }

  return { university, collegeGroup, courseName, collegeTrack, yearSemester };
}

export function materialMatchesCollegeTrack(
  m: StudyMaterial,
  selectedTrack: 'All' | CollegeDegreeTrack
): boolean {
  if (selectedTrack === 'All') return true;
  const meta = resolveMaterialCollegeMeta(m);
  // Shared/untagged degree materials stay accessible in both Programme/General and Honours
  if (!meta.collegeTrack) return true;
  return meta.collegeTrack === selectedTrack;
}

export function resolveResultCollegeUniversity(item: ExamResultItem): CollegeUniversity {
  return inferCollegeUniversityFromText(
    `${item.title} ${item.boardOrExam} ${item.officialUrl} ${item.updatedNote ?? ''}`,
    item.university
  );
}

export function getCollegeCourseSubjects(
  courseName?: string,
  collegeGroup?: 'All' | CollegeStreamGroup,
  collegeTrack?: 'All' | CollegeDegreeTrack
): string[] {
  if (courseName && courseName !== 'All') {
    const normalized = normalizeCollegeCourseName(courseName);
    if (collegeTrack === 'Honours' && COLLEGE_HONOURS_SUBJECTS[normalized]) {
      return COLLEGE_HONOURS_SUBJECTS[normalized];
    }
    if (collegeTrack === 'Programme / General' && COLLEGE_PROGRAMME_SUBJECTS[normalized]) {
      return COLLEGE_PROGRAMME_SUBJECTS[normalized];
    }
    const found = COLLEGE_COURSES.find((c) => c.name === normalized);
    if (found) return found.subjects;
  }
  if (collegeGroup && collegeGroup !== 'All') {
    return Array.from(
      new Set(COLLEGE_COURSES.filter((c) => c.group === collegeGroup).flatMap((c) => c.subjects))
    );
  }
  return Array.from(new Set(COLLEGE_COURSES.flatMap((c) => c.subjects)));
}

export const JOB_GROUPS: readonly JobGroup[] = ['Group A', 'Group B', 'Group C', 'Group D'] as const;

export type GovtExamBodyId =
  | 'ssc'
  | 'railways'
  | 'upsc'
  | 'banking'
  | 'police-defence'
  | 'teaching';

export interface GovtPostOption {
  id: string;
  name: string;
  subtitle: string;
  defaultJobGroup: JobGroup;
}

export interface GovtExamRuleDef {
  selectionStages: string;
  examMode: string;
  markingScheme: string;
  eligibility: string;
  ageLimit: string;
  coreSubjects: string[];
}

export interface GovtExamBodyDef {
  id: GovtExamBodyId;
  name: string;
  centralLabel: string;
  stateLabel?: string;
  boardKey: string;
  subtitle: string;
  stateSubtitle?: string;
  govtType: GovtType;
  scopes: readonly GovtType[];
  posts: readonly GovtPostOption[];
  centralRules: GovtExamRuleDef;
  stateRules?: GovtExamRuleDef;
}

export const FOCUS_GOVT_STATES: readonly string[] = [
  'Uttar Pradesh',
  'Bihar',
  'Madhya Pradesh',
  'Rajasthan',
  'Haryana',
  'Delhi',
] as const;

export const STATE_TRACK_OVERRIDES: Record<
  string,
  Partial<Record<GovtExamBodyId, { label: string; subtitle: string; officialExamName: string }>>
> = {
  'Uttar Pradesh': {
    upsc: {
      label: 'UPPSC (State PSC)',
      subtitle: 'UPPCS Upper Subordinate · RO / ARO · BEO & Judicial Services',
      officialExamName: 'UPPSC PCS / RO-ARO',
    },
    ssc: {
      label: 'UPSSSC / State Clerk',
      subtitle: 'UPSSSC PET · Lekhpal · Junior Assistant · VDO & Clerk',
      officialExamName: 'UPSSSC PET / Lekhpal',
    },
    'police-defence': {
      label: 'UP Police (SI & Constable)',
      subtitle: 'UPPRPB Constable · Sub-Inspector (UPSI) · PAC & Jail Warder',
      officialExamName: 'UP Police SI / Constable',
    },
    teaching: {
      label: 'UPTET & Super TET',
      subtitle: 'UP Primary & Upper Primary TET · Super TET · UP TGT / PGT',
      officialExamName: 'UPTET / Super TET',
    },
  },
  Bihar: {
    upsc: {
      label: 'BPSC (State PSC)',
      subtitle: 'BPSC Combined Competitive (CCE) · CDPO · Auditor & Admin Posts',
      officialExamName: 'BPSC CCE',
    },
    ssc: {
      label: 'BSSC / State Clerk',
      subtitle: 'BSSC Inter Level (10+2) · Graduate Level CGL · Revenue Clerk',
      officialExamName: 'BSSC Inter / CGL',
    },
    'police-defence': {
      label: 'Bihar Police (SI & Constable)',
      subtitle: 'BPSSC Sub-Inspector (Daroga) · CSBC Bihar Police Constable',
      officialExamName: 'Bihar Police SI / Constable',
    },
    teaching: {
      label: 'Bihar TET, STET & TRE',
      subtitle: 'BPSC TRE Teacher Recruitment · Bihar STET Paper I & II · BTET',
      officialExamName: 'Bihar STET / BPSC TRE',
    },
  },
  'Madhya Pradesh': {
    upsc: {
      label: 'MPPSC (State PSC)',
      subtitle: 'MP State Service Exam (SSE) · State Forest Service · Assistant Prof.',
      officialExamName: 'MPPSC SSE',
    },
    ssc: {
      label: 'MPESB / Patwari & Clerk',
      subtitle: 'MP Patwari · Group 2 Sub-Group 4 · Vanrakshak & State Clerk',
      officialExamName: 'MPESB / MP Patwari',
    },
    'police-defence': {
      label: 'MP Police (SI & Constable)',
      subtitle: 'MPESB Police Constable GD · Sub-Inspector (MPSI) · Excise',
      officialExamName: 'MP Police SI / Constable',
    },
    teaching: {
      label: 'MPTET (Varg 1, 2 & 3)',
      subtitle: 'MP Primary, Middle & High School Teacher Eligibility & Selection',
      officialExamName: 'MPTET Varg 1/2/3',
    },
  },
  Rajasthan: {
    upsc: {
      label: 'RPSC / RAS (State PSC)',
      subtitle: 'RAS / RTS Combined Exam · 1st & 2nd Grade Gazetted Services',
      officialExamName: 'RPSC RAS',
    },
    ssc: {
      label: 'RSMSSB / Patwari & LDC',
      subtitle: 'Rajasthan CET · Patwari · VDO · LDC / Junior Assistant Clerk',
      officialExamName: 'RSMSSB CET / Patwari / LDC',
    },
    'police-defence': {
      label: 'Rajasthan Police (SI & Constable)',
      subtitle: 'RPSC Sub-Inspector · Rajasthan Police Constable · RAC & Home Guard',
      officialExamName: 'Rajasthan Police SI / Constable',
    },
    teaching: {
      label: 'REET & 3rd Grade Teacher',
      subtitle: 'REET Level 1 & Level 2 · RPSC 1st / 2nd Grade · RSMSSB 3rd Grade',
      officialExamName: 'REET / Rajasthan Teaching',
    },
  },
  Haryana: {
    upsc: {
      label: 'HPSC (State PSC)',
      subtitle: 'HCS (Ex. Br.) & Allied Services · Assistant Engineer & Officer Posts',
      officialExamName: 'HPSC HCS',
    },
    ssc: {
      label: 'HSSC CET / Group C & D Clerk',
      subtitle: 'HSSC CET · Clerk · Patwari · Gram Sachiv · Group D Recruitment',
      officialExamName: 'HSSC CET / Clerk',
    },
    'police-defence': {
      label: 'Haryana Police (SI & Constable)',
      subtitle: 'HSSC Haryana Police Constable GD · Sub-Inspector (Male & Female)',
      officialExamName: 'Haryana Police SI / Constable',
    },
    teaching: {
      label: 'HTET & HPSC / HSSC Teaching',
      subtitle: 'HTET Level 1 (PRT), Level 2 (TGT), Level 3 (PGT) & Screening',
      officialExamName: 'HTET / Haryana Teaching',
    },
  },
  Delhi: {
    upsc: {
      label: 'Delhi Admin & Civil Services',
      subtitle: 'DANICS / DANIPS · DSSSB Grade-I (DASS) & Officer Cadre',
      officialExamName: 'Delhi Civil / DASS',
    },
    ssc: {
      label: 'DSSSB Clerk / LDC / JSA',
      subtitle: 'DSSSB LDC · Junior Assistant · Grade-IV DASS · Stenographer',
      officialExamName: 'DSSSB LDC / Clerk',
    },
    'police-defence': {
      label: 'Delhi Police (SI & Constable)',
      subtitle: 'Delhi Police Constable (Executive) · Head Constable · SI via SSC CPO',
      officialExamName: 'Delhi Police SI / Constable',
    },
    teaching: {
      label: 'DSSSB Teaching (PRT / TGT / PGT)',
      subtitle: 'Delhi Govt School Primary Teacher · TGT · PGT & Special Educator',
      officialExamName: 'DSSSB PRT / TGT / PGT',
    },
  },
};

export const GOVT_EXAM_BODIES: readonly GovtExamBodyDef[] = [
  {
    id: 'ssc',
    name: 'SSC / Clerk',
    centralLabel: 'SSC / Clerk (CGL, CHSL, MTS)',
    stateLabel: 'State SSC / Clerk & Patwari',
    boardKey: 'SSC MTS / CGL',
    subtitle: 'SSC CGL · CHSL (10+2) · MTS & Havaldar · Stenographer · Clerk',
    stateSubtitle: 'State Subordinate Commission · CET · Patwari · LDC / Junior Assistant',
    govtType: 'Central',
    scopes: ['Central', 'State'],
    posts: [
      {
        id: 'ssc-cgl',
        name: 'SSC CGL (Graduate Level)',
        subtitle: 'Inspector, ASO, Auditor & Officer Posts',
        defaultJobGroup: 'Group B',
      },
      {
        id: 'ssc-chsl',
        name: 'SSC CHSL (10+2 Level)',
        subtitle: 'LDC, JSA & Data Entry Operator',
        defaultJobGroup: 'Group C',
      },
      {
        id: 'ssc-mts',
        name: 'SSC MTS & Havaldar (10th Level)',
        subtitle: 'Multi-Tasking & CBIC/CBN Posts',
        defaultJobGroup: 'Group C',
      },
      {
        id: 'ssc-steno',
        name: 'SSC Stenographer (Grade C & D)',
        subtitle: 'Central Ministries & Secretariat Posts',
        defaultJobGroup: 'Group C',
      },
    ],
    centralRules: {
      selectionStages: 'Tier-1 (Objective CBT Qualifying) → Tier-2 (Merit CBT + Computer Knowledge & Typing/DEST)',
      examMode: 'Online Computer Based Test (CBT) · Tier-1: 60 Mins (100 Qs / 200 Marks)',
      markingScheme: '+2 Marks per right answer · −0.50 Negative Marking in Tier-1 (−1 in Tier-2 Section I/II)',
      eligibility: '10th Pass (MTS) · 12th Pass (CHSL/Steno) · Graduation in any stream (CGL)',
      ageLimit: '18–27 Years (CHSL/MTS) · 18–30/32 Years (CGL) with standard Govt category relaxations',
      coreSubjects: ['Quantitative Aptitude', 'Reasoning & Aptitude', 'English', 'General Awareness', 'Computer Knowledge'],
    },
    stateRules: {
      selectionStages: 'Preliminary / CET Screening Test → Main Written Exam → Typing / Skill Test (for Clerk/LDC)',
      examMode: 'Offline OMR or Online CBT (2 Hours · 100–150 Objective Questions)',
      markingScheme: 'Standard +1 or +2 per question · −1/4th (0.25) or −1/3rd negative marking as per state board',
      eligibility: '10+2 / Graduation + CCC or State-recognized Computer Certificate for Clerical & Patwari posts',
      ageLimit: '18–40 Years (UP/MP/Rajasthan/Bihar) · 18–42 Years (Haryana) · 18–27/30 Years (Delhi DSSSB)',
      coreSubjects: ['General Awareness', 'Hindi', 'Reasoning & Aptitude', 'Quantitative Aptitude', 'State GK & Computer Knowledge'],
    },
  },
  {
    id: 'railways',
    name: 'Railways',
    centralLabel: 'Railways (RRB / RRC)',
    boardKey: 'RRB Railway',
    subtitle: 'RRB NTPC · ALP & Technician · RRB JE · RRC Group D (Level-1)',
    govtType: 'Central',
    scopes: ['Central'],
    posts: [
      {
        id: 'rrb-ntpc',
        name: 'Group C — RRB NTPC',
        subtitle: 'Graduate & 10+2 Non-Technical Posts',
        defaultJobGroup: 'Group C',
      },
      {
        id: 'rrb-alp',
        name: 'Group C — ALP & Technician',
        subtitle: 'Assistant Loco Pilot & Technical',
        defaultJobGroup: 'Group C',
      },
      {
        id: 'rrb-je-rpf',
        name: 'Group C — RRB JE & Technical',
        subtitle: 'Junior Engineer & Depot Material Supt.',
        defaultJobGroup: 'Group C',
      },
      {
        id: 'rrc-group-d',
        name: 'Group D (Level-1 Posts)',
        subtitle: 'RRC Group D Track Maintainer & Helper',
        defaultJobGroup: 'Group D',
      },
    ],
    centralRules: {
      selectionStages: 'CBT-1 Screening → CBT-2 Merit (NTPC/ALP/JE) → CBAT / Typing / PET → Document Verification & Medical',
      examMode: 'Online Computer Based Test (CBT) · 90 Minutes (100 Qs in CBT-1 / 120 Qs in NTPC CBT-2)',
      markingScheme: '+1 Mark per correct answer · −1/3rd (0.33) Negative Marking for every wrong answer',
      eligibility: '10th / ITI (Group D & ALP) · 12th / Graduation (NTPC) · Diploma / B.Tech (RRB JE)',
      ageLimit: '18–33 Years (Group D / NTPC Undergrad) · 18–36 Years (NTPC Grad / JE) with relaxation',
      coreSubjects: ['Quantitative Aptitude', 'Reasoning & Aptitude', 'General Science', 'General Awareness', 'Current Affairs'],
    },
  },
  {
    id: 'upsc',
    name: 'UPSC / State PSC',
    centralLabel: 'UPSC (Civil Services)',
    stateLabel: 'State PSC (Civil Services)',
    boardKey: 'UPSC CSE',
    subtitle: 'UPSC CSE (IAS, IPS, IFS) · ESE / IES · EPFO · Combined Medical',
    stateSubtitle: 'State Civil Services (SDM / DSP) · Prelims, Mains & Interview',
    govtType: 'Central',
    scopes: ['Central', 'State'],
    posts: [
      {
        id: 'upsc-cse',
        name: 'Civil Services (CSE)',
        subtitle: 'IAS, IPS, IFS & Central Services',
        defaultJobGroup: 'Group A',
      },
      {
        id: 'state-psc',
        name: 'State PSC (UPPSC, BPSC, MPPSC, RAS, HPSC)',
        subtitle: 'State Civil & Administrative Services',
        defaultJobGroup: 'Group A',
      },
      {
        id: 'upsc-ese-epfo',
        name: 'ESE / IES & EPFO',
        subtitle: 'Engineering Services & Enforcement Officer',
        defaultJobGroup: 'Group A',
      },
    ],
    centralRules: {
      selectionStages: 'Stage 1: Prelims (GS Paper-I + CSAT Qualifying 33%) → Stage 2: Mains (9 Descriptive Papers · 1750 Marks) → Stage 3: Interview (275 Marks)',
      examMode: 'Offline OMR (Prelims: 2 Hours each) & Pen-and-Paper Descriptive (Mains: 3 Hours each)',
      markingScheme: 'Prelims GS-I: 100 Qs / 200 Marks (−1/3rd negative) · CSAT: 80 Qs / 200 Marks (33% qualifying)',
      eligibility: 'Bachelor’s Degree in any discipline from a recognized university (Final year students may apply)',
      ageLimit: '21–32 Years (General: 6 attempts · OBC: 35 yrs / 9 attempts · SC/ST: 37 yrs / unlimited)',
      coreSubjects: ['Indian Polity & Economy', 'History', 'Geography', 'General Science', 'General Awareness', 'Reasoning & Aptitude'],
    },
    stateRules: {
      selectionStages: 'Stage 1: State Prelims (GS + CSAT/Aptitude) → Stage 2: Written Mains (GS Papers + State Special + Hindi/Essay) → Stage 3: Personality Test',
      examMode: 'Offline OMR Prelims (2 Hours per paper) & Descriptive Mains Examination',
      markingScheme: 'Prelims: 150–200 Marks · Negative marking −1/3rd in UPPSC/BPSC/RPSC (No negative marking in MPPSC Prelims)',
      eligibility: 'Graduation in any discipline from a recognized Indian university',
      ageLimit: '21–40 Years (UPPSC / MPPSC / RPSC) · 20/21–37 Years (BPSC) · 21–42 Years (HPSC)',
      coreSubjects: ['Indian Polity & Economy', 'History', 'Geography', 'State Special GK', 'General Science', 'Hindi'],
    },
  },
  {
    id: 'banking',
    name: 'Banking',
    centralLabel: 'Banking & Insurance',
    boardKey: 'IBPS / Banking',
    subtitle: 'IBPS PO & Clerk · SBI PO & Clerk · IBPS RRB · RBI Grade B',
    govtType: 'Central',
    scopes: ['Central'],
    posts: [
      {
        id: 'ibps-po-clerk',
        name: 'IBPS PO & Clerk',
        subtitle: 'Public Sector Bank Officer & Clerical',
        defaultJobGroup: 'Group B',
      },
      {
        id: 'sbi-po-clerk',
        name: 'SBI PO & Clerk',
        subtitle: 'State Bank of India Recruitment',
        defaultJobGroup: 'Group B',
      },
      {
        id: 'ibps-rrb',
        name: 'IBPS RRB (Gramin Bank)',
        subtitle: 'Officer Scale-I & Office Assistant',
        defaultJobGroup: 'Group B',
      },
      {
        id: 'rbi-grade-b',
        name: 'RBI Grade B & Assistant',
        subtitle: 'Reserve Bank of India Exams',
        defaultJobGroup: 'Group A',
      },
    ],
    centralRules: {
      selectionStages: 'Prelims (Speed CBT) → Mains (Objective + Descriptive Letter/Essay for PO) → Interview (PO / Scale-I only)',
      examMode: 'Online CBT with Sectional Timing · Prelims: 60 Mins (100 Qs) · Mains: 160–180 Mins',
      markingScheme: '+1 Mark per correct answer · −0.25 (1/4th) Negative Marking · Sectional & Overall cutoffs apply',
      eligibility: 'Graduation in any stream from a recognized university + basic working computer proficiency',
      ageLimit: '20–28 Years (Clerk / Office Assistant) · 20–30 Years (PO / RBI Grade B) with category relaxations',
      coreSubjects: ['Quantitative Aptitude', 'Reasoning & Aptitude', 'English', 'Banking & General Awareness', 'Computer Knowledge'],
    },
  },
  {
    id: 'police-defence',
    name: 'Police / Defence',
    centralLabel: 'Defence & CAPF (NDA, CDS, SSC GD)',
    stateLabel: 'State Police (SI & Constable)',
    boardKey: 'Police / Defence',
    subtitle: 'NDA & CDS · CAPF Assistant Commandant · SSC GD Constable · RPF',
    stateSubtitle: 'State Police Sub-Inspector (SI) & Constable Written + Physical (PET/PST)',
    govtType: 'Central',
    scopes: ['Central', 'State'],
    posts: [
      {
        id: 'defence-nda-cds',
        name: 'NDA & CDS (Defence)',
        subtitle: 'Army, Navy & Air Force Academy',
        defaultJobGroup: 'Group A',
      },
      {
        id: 'ssc-gd-capf',
        name: 'SSC GD, CPO & CAPF',
        subtitle: 'CAPF AC, Delhi Police SI & GD Constable',
        defaultJobGroup: 'Group C',
      },
      {
        id: 'state-police-si-constable',
        name: 'State Police (SI & Constable)',
        subtitle: 'State Police Recruitment Boards',
        defaultJobGroup: 'Group C',
      },
    ],
    centralRules: {
      selectionStages: 'Written / CBT Exam → SSB Interview (NDA/CDS) or Physical Efficiency & Standard Test PET/PST (CAPF/SSC GD/CPO) → Medical',
      examMode: 'UPSC OMR (NDA/CDS/CAPF) or Online CBT (SSC GD: 60 Mins / 80 Qs · SSC CPO: 120 Mins / 200 Qs)',
      markingScheme: 'NDA/CDS: −1/3rd negative · SSC GD: +2 / −0.25 negative · SSC CPO: +1 / −0.25 negative',
      eligibility: '10th Pass (SSC GD) · 12th Pass (NDA) · Graduation (CDS, CAPF AC, SSC CPO SI)',
      ageLimit: '16.5–19.5 Years (NDA) · 18–23 Years (SSC GD) · 20–25 Years (CDS / CAPF / CPO)',
      coreSubjects: ['General Awareness', 'Reasoning & Aptitude', 'Quantitative Aptitude', 'General Science', 'English', 'Hindi'],
    },
    stateRules: {
      selectionStages: 'Stage 1: Written Exam (OMR / CBT) → Stage 2: Document Verification & PST (Height/Chest) → Stage 3: Running / PET → Medical',
      examMode: 'Offline OMR or CBT (2 Hours · 100 to 160 Objective Questions)',
      markingScheme: 'State-specific: e.g. UP Police (+2 / −0.50), Delhi Police (+1 / −0.25), Bihar/MP/Haryana Police (No negative marking in Constable)',
      eligibility: '12th Pass (Constable) · Graduation in any stream (Sub-Inspector / Daroga)',
      ageLimit: '18–22/25 Years (Constable) · 21–28 Years (Sub-Inspector) with state category relaxations',
      coreSubjects: ['General Awareness', 'Reasoning & Aptitude', 'Quantitative Aptitude', 'Hindi', 'State GK & Law / Constitution'],
    },
  },
  {
    id: 'teaching',
    name: 'Teaching',
    centralLabel: 'Central Teaching (CTET, KVS, NVS)',
    stateLabel: 'State TET & Teacher Recruitment',
    boardKey: 'Teaching (CTET / TET)',
    subtitle: 'CTET Paper I & II · KVS PRT/TGT/PGT · NVS · EMRS Teaching',
    stateSubtitle: 'State TET Eligibility & Primary / TGT / PGT Teacher Selection',
    govtType: 'Central',
    scopes: ['Central', 'State'],
    posts: [
      {
        id: 'central-ctet',
        name: 'CTET (Paper I & II)',
        subtitle: 'Central Teacher Eligibility Test (Class 1–8)',
        defaultJobGroup: 'Group B',
      },
      {
        id: 'central-kvs-nvs',
        name: 'KVS / NVS / EMRS Teacher',
        subtitle: 'Kendriya & Navodaya Vidyalaya PRT/TGT/PGT',
        defaultJobGroup: 'Group B',
      },
      {
        id: 'state-tet-teacher',
        name: 'State TET & Super TET / REET / DSSSB',
        subtitle: 'State Primary, TGT & PGT Recruitment',
        defaultJobGroup: 'Group B',
      },
    ],
    centralRules: {
      selectionStages: 'CTET: Single Eligibility Paper (Lifetime Validity) · KVS/NVS: Written CBT (180 Marks) + Demo Teaching & Interview',
      examMode: 'Offline OMR (CTET: 150 Mins · 150 MCQs) · Online CBT (KVS / NVS: 180 Mins)',
      markingScheme: 'CTET: +1 Mark per question · ZERO Negative Marking (Qualifying: 60% General / 55% Reserved)',
      eligibility: '12th + D.El.Ed / B.El.Ed (Paper I / PRT) · Graduation + B.Ed (Paper II / TGT) · PG + B.Ed (PGT)',
      ageLimit: 'No upper age limit for CTET · Up to 30 (PRT), 35 (TGT), 40 (PGT) for KVS / NVS (with relaxations)',
      coreSubjects: ['Child Development & Pedagogy', 'Mathematics', 'Science', 'English', 'Hindi', 'General Awareness'],
    },
    stateRules: {
      selectionStages: 'Eligibility Test (UPTET / REET / HTET / STET / MPTET) → Main Teacher Selection Exam (Super TET / BPSC TRE / DSSSB)',
      examMode: 'Offline OMR or Online CBT (2.5 Hours · 150 Objective Questions)',
      markingScheme: 'State TETs carry ZERO Negative Marking (60% qualifying) · Recruitment exams (DSSSB / TRE) follow board-specific marking',
      eligibility: 'D.El.Ed / BTC / B.Ed with Graduation/PG as per NCTE & State Education Dept norms',
      ageLimit: '18/21–40 Years for State Teacher Recruitment (DSSSB: 30–36 Years) with category relaxations',
      coreSubjects: ['Child Development & Pedagogy', 'Hindi', 'English', 'Mathematics', 'Science', 'General Awareness'],
    },
  },
];

export function getGovtBodyByKey(rawBoardOrId: string): GovtExamBodyDef | undefined {
  const clean = (rawBoardOrId || '').trim().toLowerCase();
  if (!clean || clean === 'all') return undefined;
  if (clean === 'state-jobs' || clean.includes('state jobs')) {
    return GOVT_EXAM_BODIES.find((b) => b.id === 'upsc');
  }
  return GOVT_EXAM_BODIES.find(
    (b) =>
      b.id === clean ||
      b.name.toLowerCase() === clean ||
      b.centralLabel.toLowerCase() === clean ||
      (b.stateLabel && b.stateLabel.toLowerCase() === clean) ||
      b.boardKey.toLowerCase() === clean
  );
}

export function resolveGovtBodyId(
  boardOrExam: string,
  title = '',
  _govtType?: GovtType
): GovtExamBodyId {
  const hay = `${boardOrExam} ${title}`.toLowerCase();
  if (
    hay.includes('ctet') ||
    hay.includes('tet') ||
    hay.includes('reet') ||
    hay.includes('teaching') ||
    hay.includes('teacher') ||
    hay.includes('kvs') ||
    hay.includes('nvs') ||
    hay.includes('tgt') ||
    hay.includes('pgt') ||
    hay.includes('prt')
  ) {
    return 'teaching';
  }
  if (
    hay.includes('police') ||
    hay.includes('constable') ||
    hay.includes('sub inspector') ||
    hay.includes('daroga') ||
    hay.includes('defence') ||
    hay.includes('nda') ||
    hay.includes('cds') ||
    hay.includes('capf') ||
    hay.includes('agniveer') ||
    hay.includes('ssc gd') ||
    hay.includes('ssc cpo') ||
    hay.includes('rpf')
  ) {
    return 'police-defence';
  }
  if (
    hay.includes('railway') ||
    hay.includes('rrb') ||
    hay.includes('rrc') ||
    hay.includes('ntpc') ||
    hay.includes('loco pilot') ||
    hay.includes('irms')
  ) {
    if (hay.includes('ibps rrb') || hay.includes('gramin bank')) return 'banking';
    return 'railways';
  }
  if (
    hay.includes('ibps') ||
    hay.includes('sbi') ||
    hay.includes('rbi') ||
    hay.includes('bank') ||
    hay.includes('insurance') ||
    hay.includes('lic') ||
    hay.includes('nabard')
  ) {
    return 'banking';
  }
  if (
    hay.includes('upsc') ||
    hay.includes('uppsc') ||
    hay.includes('uppcs') ||
    hay.includes('bpsc') ||
    hay.includes('mppsc') ||
    hay.includes('rpsc') ||
    hay.includes('ras ') ||
    hay.includes('hpsc') ||
    hay.includes('hcs ') ||
    hay.includes('state psc') ||
    hay.includes('pcs') ||
    hay.includes('ese') ||
    hay.includes('ies') ||
    hay.includes('epfo')
  ) {
    return 'upsc';
  }
  if (
    hay.includes('ssc') ||
    hay.includes('upsssc') ||
    hay.includes('bssc') ||
    hay.includes('mpesb') ||
    hay.includes('vyapam') ||
    hay.includes('rsmssb') ||
    hay.includes('hssc') ||
    hay.includes('dsssb') ||
    hay.includes('patwari') ||
    hay.includes('lekhpal') ||
    hay.includes('clerk') ||
    hay.includes('ldc')
  ) {
    return 'ssc';
  }
  return 'ssc';
}

export function resolveGovtPostName(
  rawText: string,
  bodyId: GovtExamBodyId,
  explicitPost?: string,
  jobGroup?: JobGroup
): string {
  const body = GOVT_EXAM_BODIES.find((b) => b.id === bodyId) ?? GOVT_EXAM_BODIES[0];
  if (explicitPost?.trim()) {
    const matched = body.posts.find(
      (p) => p.name.toLowerCase() === explicitPost.trim().toLowerCase()
    );
    if (matched) return matched.name;
    return explicitPost.trim();
  }
  const hay = (rawText || '').toLowerCase();

  if (bodyId === 'railways') {
    if (hay.includes('alp') || hay.includes('technician') || hay.includes('loco pilot')) {
      return 'Group C — ALP & Technician';
    }
    if (hay.includes('rrb je') || hay.includes('junior engineer')) {
      return 'Group C — RRB JE & Technical';
    }
    if (hay.includes('group d') || hay.includes('level-1') || hay.includes('level 1') || hay.includes('rrc') || jobGroup === 'Group D') {
      return 'Group D (Level-1 Posts)';
    }
    return 'Group C — RRB NTPC';
  }

  if (bodyId === 'ssc') {
    if (hay.includes('chsl') || hay.includes('ldc') || hay.includes('jsa')) {
      return 'SSC CHSL (10+2 Level)';
    }
    if (hay.includes('stenographer') || hay.includes('steno')) {
      return 'SSC Stenographer (Grade C & D)';
    }
    if (hay.includes('mts') || hay.includes('havaldar')) {
      return 'SSC MTS & Havaldar (10th Level)';
    }
    return 'SSC CGL (Graduate Level)';
  }

  if (bodyId === 'upsc') {
    if (
      hay.includes('uppsc') ||
      hay.includes('uppcs') ||
      hay.includes('bpsc') ||
      hay.includes('mppsc') ||
      hay.includes('rpsc') ||
      hay.includes('hpsc') ||
      hay.includes('state psc') ||
      hay.includes('pcs')
    ) {
      return 'State PSC (UPPSC, BPSC, MPPSC, RAS, HPSC)';
    }
    if (hay.includes('ese') || hay.includes('ies') || hay.includes('epfo')) {
      return 'ESE / IES & EPFO';
    }
    return 'Civil Services (CSE)';
  }

  if (bodyId === 'banking') {
    if (hay.includes('rbi') || hay.includes('reserve bank')) {
      return 'RBI Grade B & Assistant';
    }
    if (hay.includes('gramin') || hay.includes('ibps rrb') || hay.includes('office assistant')) {
      return 'IBPS RRB (Gramin Bank)';
    }
    if (hay.includes('sbi') && !hay.includes('ibps')) {
      return 'SBI PO & Clerk';
    }
    return 'IBPS PO & Clerk';
  }

  if (bodyId === 'police-defence') {
    if (hay.includes('nda') || hay.includes('cds') || hay.includes('defence')) {
      return 'NDA & CDS (Defence)';
    }
    if (hay.includes('gd') || hay.includes('capf') || hay.includes('cpo')) {
      return 'SSC GD, CPO & CAPF';
    }
    return 'State Police (SI & Constable)';
  }

  // teaching
  if (hay.includes('kvs') || hay.includes('nvs') || hay.includes('emrs')) {
    return 'KVS / NVS / EMRS Teacher';
  }
  if (hay.includes('ctet')) {
    return 'CTET (Paper I & II)';
  }
  return 'State TET & Super TET / REET / DSSSB';
}

export const CENTRAL_GOVT_EXAMS: Array<{
  name: string;
  subtitle: string;
  groups: JobGroup[];
}> = [
  { name: 'SSC MTS / CGL', subtitle: 'CGL · CHSL · MTS · Stenographer & Clerk', groups: ['Group B', 'Group C'] },
  { name: 'RRB Railway', subtitle: 'NTPC · ALP & Tech · RRB JE · Group D', groups: ['Group C', 'Group D'] },
  { name: 'UPSC CSE', subtitle: 'CSE (IAS/IPS) · ESE/IES & EPFO', groups: ['Group A'] },
  { name: 'IBPS / Banking', subtitle: 'IBPS PO/Clerk · SBI · IBPS RRB · RBI Grade B', groups: ['Group A', 'Group B', 'Group C'] },
  { name: 'Police / Defence', subtitle: 'NDA & CDS · CAPF · SSC GD · RPF', groups: ['Group A', 'Group B', 'Group C'] },
  { name: 'Teaching (CTET / TET)', subtitle: 'CTET Paper I & II · KVS · NVS', groups: ['Group B'] },
];

export const PRIORITY_INDIAN_STATES: readonly string[] = [
  'Uttar Pradesh',
  'Bihar',
  'Madhya Pradesh',
  'Rajasthan',
  'Haryana',
  'Delhi',
] as const;

export const PRIORITY_STATE_DISPLAY_HINTS: Record<string, string> = {
  'Uttar Pradesh': 'UPPSC · UPSSSC · UP Police · UPTET',
  Bihar: 'BPSC · BSSC · Bihar Police · Bihar STET',
  'Madhya Pradesh': 'MPPSC · MPESB / Patwari · MP Police · MPTET',
  Rajasthan: 'RPSC / RAS · RSMSSB · Rajasthan Police · REET',
  Haryana: 'HPSC · HSSC CET · Haryana Police · HTET',
  Delhi: 'DSSSB Clerk & Teaching · Delhi Police',
};

export const OTHER_INDIAN_STATES_AND_UTS: readonly string[] = [
  'Maharashtra',
  'Gujarat',
  'West Bengal',
  'Punjab',
  'Tamil Nadu',
  'Karnataka',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Chhattisgarh',
  'Goa',
  'Himachal Pradesh',
  'Jharkhand',
  'Kerala',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Sikkim',
  'Telangana',
  'Tripura',
  'Uttarakhand',
  'Chandigarh',
  'Jammu & Kashmir',
  'Ladakh',
  'Puducherry',
  'Andaman & Nicobar',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Lakshadweep',
] as const;

export const ALL_INDIAN_STATES: readonly string[] = [
  ...PRIORITY_INDIAN_STATES,
  ...OTHER_INDIAN_STATES_AND_UTS,
];

export const STATE_GOVT_EXAMS_BY_STATE: Record<string, string[]> = {
  'Uttar Pradesh': ['UPPSC', 'UPSSSC PET / Lekhpal', 'UP Police', 'UPTET'],
  Bihar: ['BPSC', 'BSSC', 'Bihar Police', 'Bihar STET / TRE'],
  'Madhya Pradesh': ['MPPSC', 'MPESB / Patwari', 'MP Police', 'MPTET'],
  Rajasthan: ['RPSC / RAS', 'RSMSSB / Patwari', 'Rajasthan Police', 'REET'],
  Haryana: ['HPSC', 'HSSC CET', 'Haryana Police', 'HTET'],
  Delhi: ['DSSSB', 'Delhi Police', 'Delhi Teaching'],
};

export const STATE_GOVT_EXAM_SUGGESTIONS: string[] = [
  'DSSSB',
  'Delhi Police',
  'UPPSC',
  'UPSSSC',
  'UP Police',
  'MPPSC',
  'MPESB / Vyapam',
  'HPSC',
  'HSSC CET',
  'MPSC',
  'Maharashtra Police',
  'BPSC',
  'RPSC',
  'GPSC',
  'WBPSC',
  'TNPSC',
  'KPSC',
  'State PSC',
  'State Police',
  'State Clerk / Patwari',
  'State TET',
];

export function resolveMaterialGovtMeta(m: StudyMaterial): {
  govtType: GovtType;
  govtState?: string;
  jobGroup: JobGroup;
  bodyId: GovtExamBodyId;
  govtPost: string;
} {
  const b = (m.boardOrExam || '').toLowerCase();
  const t = (m.title || '').toLowerCase();

  let govtState = m.govtState;
  if (!govtState) {
    if (b.includes('dsssb') || b.includes('delhi')) govtState = 'Delhi';
    else if (b.includes('uppsc') || b.includes('upsssc') || b.includes('uptet') || b.includes('up police') || b.includes('uttar pradesh')) govtState = 'Uttar Pradesh';
    else if (b.includes('mppsc') || b.includes('mpesb') || b.includes('vyapam') || b.includes('mp ') || b.includes('madhya pradesh')) govtState = 'Madhya Pradesh';
    else if (b.includes('hssc') || b.includes('hpsc') || b.includes('htet') || b.includes('haryana')) govtState = 'Haryana';
    else if (b.includes('mpsc') || b.includes('talathi') || b.includes('maharashtra') || b.includes('mumbai')) govtState = 'Maharashtra';
    else if (b.includes('bpsc') || b.includes('bssc') || b.includes('bihar')) govtState = 'Bihar';
    else if (b.includes('rpsc') || b.includes('rsmssb') || b.includes('reet') || b.includes('rajasthan')) govtState = 'Rajasthan';
    else if (b.includes('gpsc') || b.includes('gsssb') || b.includes('gujarat')) govtState = 'Gujarat';
    else if (b.includes('wbpsc') || b.includes('west bengal')) govtState = 'West Bengal';
    else if (b.includes('ppsc') || b.includes('psssb') || b.includes('punjab')) govtState = 'Punjab';
    else if (b.includes('tnpsc') || b.includes('tamil nadu')) govtState = 'Tamil Nadu';
    else if (b.includes('kpsc') || b.includes('karnataka')) govtState = 'Karnataka';
  }

  const govtType: GovtType =
    m.govtType ?? (m.scope === 'State' || Boolean(govtState) || b.includes('state ') ? 'State' : 'Central');

  let jobGroup: JobGroup;
  if (m.jobGroup) {
    jobGroup = m.jobGroup;
  } else if (b.includes('upsc') || b.includes('ies') || t.includes('group a') || t.includes('gazetted')) {
    jobGroup = 'Group A';
  } else if (b.includes('group d') || t.includes('group d') || t.includes('peon') || t.includes('support staff')) {
    jobGroup = 'Group D';
  } else if (
    b.includes('ibps') ||
    b.includes('bank') ||
    b.includes('psc') ||
    b.includes('pcs') ||
    b.includes('ctet') ||
    b.includes('kvs') ||
    t.includes('group b') ||
    t.includes('officer') ||
    (t.includes('cgl') && !t.includes('mts'))
  ) {
    jobGroup = 'Group B';
  } else {
    jobGroup = 'Group C';
  }

  const bodyId = resolveGovtBodyId(m.boardOrExam, m.title, govtType);
  const govtPost = resolveGovtPostName(
    `${m.boardOrExam} ${m.title} ${m.summary}`,
    bodyId,
    m.govtPost,
    jobGroup
  );

  return { govtType, govtState, jobGroup, bodyId, govtPost };
}

export function resolveResultGovtMeta(item: ExamResultItem): {
  bodyId: GovtExamBodyId;
  govtPost: string;
  govtType: GovtType;
  govtState?: string;
} {
  const hay = `${item.boardOrExam} ${item.title} ${item.updatedNote ?? ''}`.toLowerCase();
  let govtState = item.govtState;
  if (!govtState) {
    if (hay.includes('dsssb') || hay.includes('delhi')) govtState = 'Delhi';
    else if (hay.includes('uppsc') || hay.includes('upsssc') || hay.includes('uptet') || hay.includes('up police') || hay.includes('uttar pradesh')) govtState = 'Uttar Pradesh';
    else if (hay.includes('bpsc') || hay.includes('bssc') || hay.includes('bihar')) govtState = 'Bihar';
    else if (hay.includes('mppsc') || hay.includes('mpesb') || hay.includes('vyapam') || hay.includes('madhya pradesh')) govtState = 'Madhya Pradesh';
    else if (hay.includes('rpsc') || hay.includes('rsmssb') || hay.includes('reet') || hay.includes('rajasthan')) govtState = 'Rajasthan';
    else if (hay.includes('hpsc') || hay.includes('hssc') || hay.includes('htet') || hay.includes('haryana')) govtState = 'Haryana';
  }
  const govtType: GovtType = item.govtType ?? (govtState ? 'State' : 'Central');
  const bodyId = resolveGovtBodyId(item.boardOrExam, item.title, govtType);
  const govtPost = resolveGovtPostName(
    `${item.boardOrExam} ${item.title} ${item.updatedNote ?? ''}`,
    bodyId,
    item.govtPost
  );
  return { bodyId, govtPost, govtType, govtState };
}

export const SCHOOL_CLASS_LEVELS = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
] as const;

export const CLASS_LEVELS: string[] = [...SCHOOL_CLASS_LEVELS, 'N/A'];

/**
 * Canonical ascending class order rank:
 * Class 1 (0) -> Class 2 (1) ... Class 12 (11),
 * followed by non-school / exam-level tracks (1000+).
 */
export function getClassOrderRank(classLevel?: string): number {
  const clean = (classLevel || '').trim();
  if (!clean || clean.toLowerCase() === 'n/a') return 1000;
  const exactIdx = (SCHOOL_CLASS_LEVELS as readonly string[]).indexOf(clean);
  if (exactIdx !== -1) return exactIdx;
  const lower = clean.toLowerCase();
  const match =
    lower.match(/\bclass\s*(\d{1,2})\b/) ?? lower.match(/^(\d{1,2})(?:st|nd|rd|th)?$/);
  if (match) {
    const num = parseInt(match[1], 10);
    if (!Number.isNaN(num) && num >= 1 && num <= 12) return num - 1;
  }
  return 1000;
}

export function compareClassLevels(a?: string, b?: string): number {
  const rankA = getClassOrderRank(a);
  const rankB = getClassOrderRank(b);
  if (rankA !== rankB) return rankA - rankB;
  return (a || '').localeCompare(b || '', undefined, { numeric: true });
}

export const ACADEMIC_STREAMS: readonly AcademicStream[] = [
  'Science',
  'Commerce',
  'Arts',
] as const;

export const STREAM_SUBJECTS_MAP: Record<AcademicStream, string[]> = {
  Science: [
    'Physics',
    'Chemistry',
    'Mathematics',
    'Biology',
    'Computer Science',
    'English',
  ],
  Commerce: [
    'Accountancy',
    'Business Studies',
    'Economics',
    'Mathematics',
    'English',
  ],
  Arts: [
    'History',
    'Political Science',
    'Geography',
    'Economics',
    'Sociology',
    'Psychology',
    'Hindi',
    'English',
  ],
};

export function hasSchoolSubjectInteractiveGraphs(
  classLevel: string,
  subject: string
): boolean {
  if (!classLevel || classLevel === 'All' || !subject || subject === 'All') return false;
  const s = subject.trim().toLowerCase();
  if (classLevel === 'Class 9' || classLevel === 'Class 10') {
    return (
      s === 'mathematics' ||
      s === 'maths' ||
      s === 'applied mathematics' ||
      s === 'science' ||
      s === 'social science'
    );
  }
  if (classLevel === 'Class 11' || classLevel === 'Class 12') {
    return (
      s === 'mathematics' ||
      s === 'maths' ||
      s === 'applied mathematics' ||
      s === 'economics' ||
      s === 'geography' ||
      s === 'biology'
    );
  }
  return false;
}

export function hasSchoolStreamInteractiveGraphs(
  classLevel: string,
  stream: AcademicStream
): boolean {
  if (classLevel !== 'Class 11' && classLevel !== 'Class 12') return false;
  return STREAM_SUBJECTS_MAP[stream].some((sub) =>
    hasSchoolSubjectInteractiveGraphs(classLevel, sub)
  );
}

export function hasSchoolClassInteractiveGraphs(classLevel: string): boolean {
  return (
    classLevel === 'Class 9' ||
    classLevel === 'Class 10' ||
    classLevel === 'Class 11' ||
    classLevel === 'Class 12'
  );
}

export const SCHOOL_PRIMARY_SUBJECTS: string[] = [
  'Mathematics',
  'Science',
  'English',
  'Hindi',
  'Social Science',
  'General Knowledge',
];

export const SCHOOL_SECONDARY_SUBJECTS: string[] = [
  'Mathematics',
  'Science',
  'Social Science',
  'English',
  'Hindi',
  'Computer Science',
];

export const ENTRANCE_EXAM_SUBJECTS: Record<string, string[]> = {
  'JEE Main & Adv': ['Physics', 'Chemistry', 'Mathematics'],
  'NEET UG': ['Physics', 'Chemistry', 'Biology'],
  'CUET UG': [
    'English',
    'Hindi',
    'General Knowledge',
    'Reasoning & Aptitude',
    'Physics',
    'Chemistry',
    'Mathematics',
    'Biology',
    'Accountancy',
    'Business Studies',
    'Economics',
    'History',
    'Political Science',
    'Geography',
    'Sociology',
    'Psychology',
  ],
  IELTS: ['Listening', 'Reading', 'Writing', 'Speaking'],
};

export const CUET_SECTION_SUBJECTS = {
  language: ['English', 'Hindi'],
  generalTest: ['General Knowledge', 'Reasoning & Aptitude'],
  domains: STREAM_SUBJECTS_MAP,
};

export function isSeniorSecondaryClass(classLevel?: string): boolean {
  return classLevel === 'Class 11' || classLevel === 'Class 12';
}

export function getSchoolClassSubjects(classLevel: string, stream?: 'All' | AcademicStream): string[] {
  if (isSeniorSecondaryClass(classLevel)) {
    if (stream && stream !== 'All') {
      return STREAM_SUBJECTS_MAP[stream];
    }
    return Array.from(
      new Set([
        ...STREAM_SUBJECTS_MAP.Science,
        ...STREAM_SUBJECTS_MAP.Commerce,
        ...STREAM_SUBJECTS_MAP.Arts,
      ])
    );
  }
  if (
    classLevel === 'Class 1' ||
    classLevel === 'Class 2' ||
    classLevel === 'Class 3' ||
    classLevel === 'Class 4' ||
    classLevel === 'Class 5'
  ) {
    return SCHOOL_PRIMARY_SUBJECTS;
  }
  return SCHOOL_SECONDARY_SUBJECTS;
}

export function getGovtExamSyllabusSubjects(boardOrExam: string, govtType?: 'All' | GovtType): string[] {
  const b = (boardOrExam || '').toLowerCase();
  if (b.includes('ssc')) {
    return [
      'General Awareness',
      'Reasoning & Aptitude',
      'Quantitative Aptitude',
      'English',
      'Hindi',
      'Computer Knowledge',
    ];
  }
  if (b.includes('railway') || b.includes('rrb') || b.includes('ntpc') || b.includes('group d')) {
    return [
      'General Awareness',
      'Reasoning & Aptitude',
      'Quantitative Aptitude',
      'General Science',
      'Current Affairs',
    ];
  }
  if (b.includes('bank') || b.includes('ibps') || b.includes('sbi')) {
    return [
      'Quantitative Aptitude',
      'Reasoning & Aptitude',
      'English',
      'Banking & General Awareness',
      'Computer Knowledge',
    ];
  }
  if (b.includes('upsc') || b.includes('psc') || b.includes('pcs')) {
    return [
      'Indian Polity & Economy',
      'History',
      'Geography',
      'General Science',
      'General Awareness',
      'Reasoning & Aptitude',
      'English',
      'Hindi',
    ];
  }
  if (b.includes('tet') || b.includes('ctet') || b.includes('kvs') || b.includes('teaching')) {
    return [
      'Child Development & Pedagogy',
      'Mathematics',
      'Science',
      'English',
      'Hindi',
      'General Awareness',
    ];
  }
  if (b.includes('defence') || b.includes('nda') || b.includes('cds') || b.includes('agniveer')) {
    return [
      'Mathematics',
      'General Awareness',
      'General Science',
      'English',
      'Reasoning & Aptitude',
    ];
  }
  if (
    b.includes('police') ||
    b.includes('patwari') ||
    b.includes('talathi') ||
    b.includes('dsssb') ||
    b.includes('upsssc') ||
    b.includes('hssc') ||
    b.includes('clerk') ||
    govtType === 'State'
  ) {
    return [
      'General Awareness',
      'Reasoning & Aptitude',
      'Quantitative Aptitude',
      'Hindi',
      'English',
      'Computer Knowledge',
    ];
  }
  return [
    'General Awareness',
    'Reasoning & Aptitude',
    'Quantitative Aptitude',
    'English',
    'Hindi',
    'Computer Knowledge',
    'Indian Polity & Economy',
  ];
}

export function inferStreamFromText(subjectOrText: string): AcademicStream | undefined {
  const s = (subjectOrText || '').toLowerCase();
  if (
    /\b(accountancy|accounts|business studies|applied mathematics|applied maths|informatics practices|commerce|book keeping|b\.?com)\b/.test(
      s
    )
  ) {
    return 'Commerce';
  }
  if (
    /\b(history|political science|pol science|polity|geography|sociology|psychology|humanities|arts|civics)\b/.test(
      s
    )
  ) {
    return 'Arts';
  }
  if (/\b(physics|chemistry|biology|computer science|pcm|pcb)\b/.test(s)) {
    return 'Science';
  }
  if (/\beconomics\b/.test(s)) {
    return s.includes('commerce') ? 'Commerce' : 'Arts';
  }
  if (/\b(mathematics|maths)\b/.test(s) && !s.includes('applied')) {
    return 'Science';
  }
  return undefined;
}

export function resolveMaterialStream(m: StudyMaterial): AcademicStream | undefined {
  if (m.stream) return m.stream;
  if (!isSeniorSecondaryClass(m.classLevel) && m.boardOrExam !== 'CUET UG') {
    return undefined;
  }
  const fromSubject = inferStreamFromText(m.subject);
  if (fromSubject) return fromSubject;
  return inferStreamFromText(`${m.title} ${m.keyTopics.join(' ')}`);
}

function stripHonoursSuffix(raw: string): string {
  return raw.replace(/\s*\(?\b(honours|hons\.?)\b\)?\s*$/i, '').trim();
}

export function subjectMatchesFilter(materialSubject: string, selectedSubject: string): boolean {
  if (selectedSubject === 'All') return true;
  const matSub = (materialSubject || '').trim().toLowerCase();
  const selSub = (selectedSubject || '').trim().toLowerCase();
  if (matSub === selSub) return true;

  const matBase = stripHonoursSuffix(matSub);
  const selBase = stripHonoursSuffix(selSub);
  if (matBase && selBase && matBase === selBase) return true;

  if (selBase === 'science' || selBase === 'general science') {
    return ['science', 'general science', 'physics', 'chemistry', 'biology'].includes(matBase);
  }
  if (
    selBase === 'general knowledge' ||
    selBase === 'general awareness' ||
    selBase === 'banking & general awareness'
  ) {
    return [
      'general knowledge',
      'general awareness',
      'banking & general awareness',
      'indian polity & economy',
      'social science',
      'current affairs',
    ].includes(matBase);
  }
  if (selBase === 'quantitative aptitude') {
    return ['quantitative aptitude', 'mathematics', 'reasoning & aptitude'].includes(matBase);
  }
  if (selBase === 'computer knowledge' || selBase === 'computer science') {
    return ['computer knowledge', 'computer science', 'informatics practices'].includes(matBase);
  }
  if (selBase === 'applied mathematics') {
    return ['applied mathematics', 'mathematics'].includes(matBase);
  }
  if (selBase === 'political science') {
    return ['political science', 'indian polity & economy'].includes(matBase);
  }
  return false;
}

export function getContextualSubjectsForFilters(filters: FilterState): string[] {
  if (filters.category === 'Entrance') {
    if (filters.boardOrExam === 'JEE Main & Adv') return ENTRANCE_EXAM_SUBJECTS['JEE Main & Adv'];
    if (filters.boardOrExam === 'NEET UG') return ENTRANCE_EXAM_SUBJECTS['NEET UG'];
    if (filters.boardOrExam === 'CUET UG') {
      if (filters.stream !== 'All') {
        return Array.from(
          new Set([
            ...CUET_SECTION_SUBJECTS.language,
            ...CUET_SECTION_SUBJECTS.generalTest,
            ...STREAM_SUBJECTS_MAP[filters.stream],
          ])
        );
      }
      return ENTRANCE_EXAM_SUBJECTS['CUET UG'];
    }
    return ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'General Knowledge'];
  }

  if (filters.category === 'Govt Jobs') {
    return getGovtExamSyllabusSubjects(filters.boardOrExam, filters.govtType);
  }

  if (filters.category === 'College') {
    return getCollegeCourseSubjects(
      filters.boardOrExam,
      filters.collegeGroup,
      filters.collegeTrack
    );
  }

  if (filters.classLevel !== 'All' && filters.classLevel !== 'N/A') {
    return getSchoolClassSubjects(filters.classLevel, filters.stream);
  }

  if (filters.stream !== 'All') {
    return STREAM_SUBJECTS_MAP[filters.stream];
  }

  return SUBJECTS_LIST;
}

export const SUBJECTS_LIST = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Science',
  'Social Science',
  'English',
  'Hindi',
  'Accountancy',
  'Business Studies',
  'Economics',
  'Applied Mathematics',
  'Informatics Practices',
  'History',
  'Political Science',
  'Geography',
  'Sociology',
  'Psychology',
  'Computer Science',
  'Computer Knowledge',
  'General Knowledge',
  'General Awareness',
  'Banking & General Awareness',
  'General Science',
  'Quantitative Aptitude',
  'Reasoning & Aptitude',
  'Indian Polity & Economy',
  'Child Development & Pedagogy',
  'Current Affairs',
];

export const DEFAULT_NOTICES: NoticeItem[] = [];

export const DEFAULT_MATERIALS: StudyMaterial[] = [];

export const DEFAULT_QUIZZES: QuizQuestion[] = [
  // === TRACK A: BOARD EXAMS (CLASS 10 & CLASS 12) ===
  {
    id: 'q-board-math-1',
    examGroup: 'Board Exams',
    examTrack: 'Class 10',
    subject: 'Mathematics',
    subjectTag: 'Class 10 · Mathematics',
    difficulty: 'Easy',
    question:
      'For the quadratic equation 2x² - 4x + 2 = 0, what is the nature of its roots based on the discriminant (b² - 4ac)?',
    options: [
      'Two distinct real roots',
      'Two equal real roots',
      'No real roots (complex conjugates)',
      'One positive and one negative root',
    ],
    correctIndex: 1,
    explanation:
      'Here a = 2, b = -4, c = 2. Discriminant D = b² - 4ac = (-4)² - 4(2)(2) = 16 - 16 = 0. When D = 0, the equation has two equal real roots (x = 1, 1).',
  },
  {
    id: 'q-board-math-2',
    examGroup: 'Board Exams',
    examTrack: 'Class 12',
    subject: 'Mathematics',
    subjectTag: 'Class 12 · Mathematics',
    difficulty: 'Medium',
    question: 'If y = sin(x²), what is the derivative dy/dx using the chain rule?',
    options: ['cos(x²)', '2x · cos(x²)', '-2x · cos(x²)', '2x · sin(x²)'],
    correctIndex: 1,
    explanation:
      'By the chain rule, d/dx [sin(u)] = cos(u) · du/dx. With u = x², du/dx = 2x, so dy/dx = 2x · cos(x²).',
  },
  {
    id: 'q-board-sci-1',
    examGroup: 'Board Exams',
    examTrack: 'Class 10',
    subject: 'Science',
    subjectTag: 'Class 10 · Science (Physics)',
    difficulty: 'Easy',
    question:
      'What is the SI unit of the power of a lens, and what is the power of a convex lens with a focal length of +50 cm?',
    options: [
      'Watt; +0.5 W',
      'Dioptre; +2.0 D',
      'Dioptre; -2.0 D',
      'Meter⁻¹; +0.02 D',
    ],
    correctIndex: 1,
    explanation:
      'Power P = 1 / f (with f in meters). Since f = +50 cm = +0.5 m, P = 1 / 0.5 = +2.0 Dioptre (D). Convex lenses have positive focal length and positive power.',
  },
  {
    id: 'q-board-sci-2',
    examGroup: 'Board Exams',
    examTrack: 'Class 10',
    subject: 'Science',
    subjectTag: 'Class 10 · Science (Biology)',
    difficulty: 'Medium',
    question:
      'In the human double circulatory system, which blood vessel carries oxygenated blood from the lungs directly into the left atrium of the heart?',
    options: [
      'Pulmonary Artery',
      'Superior Vena Cava',
      'Pulmonary Vein',
      'Dorsal Aorta',
    ],
    correctIndex: 2,
    explanation:
      'The Pulmonary Vein carries oxygenated blood from the lungs to the left atrium, while the Pulmonary Artery carries deoxygenated blood from the right ventricle to the lungs.',
  },
  {
    id: 'q-board-sci-3',
    examGroup: 'Board Exams',
    examTrack: 'Class 12',
    subject: 'Science',
    subjectTag: 'Class 12 · Science (Chemistry)',
    difficulty: 'Medium',
    question:
      'According to the Modern Periodic Table, how do atomic radius and electronegativity generally change from left to right across a period?',
    options: [
      'Atomic radius increases; electronegativity decreases',
      'Both atomic radius and electronegativity increase',
      'Atomic radius decreases; electronegativity increases',
      'Both remain constant across a period',
    ],
    correctIndex: 2,
    explanation:
      'Across a period, effective nuclear charge rises while electrons enter the same shell, pulling valence electrons closer (smaller radius) and raising electronegativity.',
  },
  {
    id: 'q-board-sst-1',
    examGroup: 'Board Exams',
    examTrack: 'Class 10',
    subject: 'Social Science',
    subjectTag: 'Class 10 · Social Science',
    difficulty: 'Easy',
    question:
      'In which historic session of the Indian National Congress (December 1929) was the demand for "Purna Swaraj" (Complete Independence) formally adopted?',
    options: ['Nagpur Session', 'Calcutta Session', 'Lahore Session', 'Madras Session'],
    correctIndex: 2,
    explanation:
      'Under the presidency of Jawaharlal Nehru, the Lahore Session of December 1929 formalised the demand for Purna Swaraj and declared 26 January 1930 as Independence Day.',
  },
  {
    id: 'q-board-sst-2',
    examGroup: 'Board Exams',
    examTrack: 'Class 12',
    subject: 'Social Science',
    subjectTag: 'Class 12 · Social Science',
    difficulty: 'Medium',
    question:
      'Which schedule of the Indian Constitution divides legislative subjects into the Union List, State List, and Concurrent List?',
    options: ['Fifth Schedule', 'Seventh Schedule', 'Eighth Schedule', 'Tenth Schedule'],
    correctIndex: 1,
    explanation:
      'The Seventh Schedule (Article 246) specifies the federal distribution of powers between the Union and State legislatures across three lists.',
  },
  {
    id: 'q-board-eng-1',
    examGroup: 'Board Exams',
    examTrack: 'Class 10',
    subject: 'English',
    subjectTag: 'Class 10 · English',
    difficulty: 'Easy',
    question:
      'Choose the grammatically correct Indirect Speech for: The teacher said, "The Earth revolves around the Sun."',
    options: [
      'The teacher said that the Earth revolved around the Sun.',
      'The teacher said that the Earth revolves around the Sun.',
      'The teacher told that the Earth is revolving around the Sun.',
      'The teacher asked if the Earth revolves around the Sun.',
    ],
    correctIndex: 1,
    explanation:
      'Universal truths and scientific facts do not change tense when converted from Direct to Indirect Speech. Hence "revolves" remains in simple present tense.',
  },
  {
    id: 'q-board-eng-2',
    examGroup: 'Board Exams',
    examTrack: 'Class 12',
    subject: 'English',
    subjectTag: 'Class 12 · English',
    difficulty: 'Medium',
    question:
      'Identify the poetic device used in the line: "The thunder grumbled angrily across the dark valley."',
    options: ['Simile', 'Personification', 'Oxymoron', 'Alliteration'],
    correctIndex: 1,
    explanation:
      'Giving human qualities ("grumbled angrily") to a non-human natural phenomenon ("thunder") is Personification.',
  },
  {
    id: 'q-board-hin-1',
    examGroup: 'Board Exams',
    examTrack: 'Class 10',
    subject: 'Hindi',
    subjectTag: 'Class 10 · Hindi',
    difficulty: 'Easy',
    question: 'निम्नलिखित में से "हिमालय" शब्द में कौन-सी संधि है?',
    options: ['गुण स्वर संधि', 'दीर्घ स्वर संधि', 'यण स्वर संधि', 'व्यंजन संधि'],
    correctIndex: 1,
    explanation:
      'हिम + आलय = हिमालय। यहाँ अ + आ मिलकर दीर्घ "आ" बनते हैं, इसलिए यह दीर्घ स्वर संधि का उदाहरण है।',
  },
  {
    id: 'q-board-hin-2',
    examGroup: 'Board Exams',
    examTrack: 'Class 12',
    subject: 'Hindi',
    subjectTag: 'Class 12 · Hindi',
    difficulty: 'Medium',
    question: '"नीलकमल" शब्द में कौन-सा समास प्रयुक्त हुआ है?',
    options: ['द्वंद्व समास', 'द्विगु समास', 'कर्मधारय समास', 'अव्ययीभाव समास'],
    correctIndex: 2,
    explanation:
      'नीलकमल का विग्रह "नीला है जो कमल" होता है। इसमें पहला पद विशेषण और दूसरा पद विशेष्य है, अतः यह कर्मधारय समास है।',
  },

  // === TRACK B: COMPETITIVE & GOVT EXAMS ===
  {
    id: 'q-comp-gk-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'General Knowledge (GK/GS)',
    subjectTag: 'SSC / UPSC · General Knowledge (GK/GS)',
    difficulty: 'Medium',
    question:
      'Which Article of the Constitution of India empowers the Supreme Court to issue writs for enforcing Fundamental Rights, called the "heart and soul of the Constitution" by Dr. B.R. Ambedkar?',
    options: ['Article 19', 'Article 21', 'Article 32', 'Article 226'],
    correctIndex: 2,
    explanation:
      'Article 32 guarantees the Right to Constitutional Remedies before the Supreme Court (Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto). Article 226 applies to High Courts.',
  },
  {
    id: 'q-comp-gk-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Railway NTPC / Group D',
    subject: 'General Knowledge (GK/GS)',
    subjectTag: 'Railway NTPC · General Knowledge (GK/GS)',
    difficulty: 'Easy',
    question:
      'Which major peninsular river of India flows westward through a rift valley into the Arabian Sea and forms an estuary rather than a delta?',
    options: ['Godavari', 'Krishna', 'Narmada', 'Mahanadi'],
    correctIndex: 2,
    explanation:
      'The Narmada (along with the Tapi) flows westward through the structural rift valley between the Vindhya and Satpura ranges and forms an estuary at the Gulf of Khambhat.',
  },
  {
    id: 'q-comp-reason-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'Reasoning & Mental Ability',
    subjectTag: 'SSC MTS / CGL · Reasoning & Mental Ability',
    difficulty: 'Easy',
    question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
    options: ['125', '127', '129', '131'],
    correctIndex: 1,
    explanation:
      'Each term follows the pattern (previous term × 2) + 1: 3×2+1=7, 7×2+1=15, 15×2+1=31, 31×2+1=63, so 63×2+1 = 127.',
  },
  {
    id: 'q-comp-reason-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Banking',
    subject: 'Reasoning & Mental Ability',
    subjectTag: 'Banking · Reasoning & Mental Ability',
    difficulty: 'Medium',
    question:
      'In a certain code language, "STUDY" is written as "TUVEZ". How will "PAPER" be written in the same code?',
    options: ['QBQFS', 'QBRFS', 'QBPFS', 'QBQFT'],
    correctIndex: 0,
    explanation:
      'Every letter is shifted forward by +1 position in the English alphabet: P→Q, A→B, P→Q, E→F, R→S ⇒ QBQFS.',
  },
  {
    id: 'q-comp-quant-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'Quantitative Aptitude (Maths)',
    subjectTag: 'SSC / Banking · Quantitative Aptitude (Maths)',
    difficulty: 'Easy',
    question:
      'A shopkeeper offers two successive discounts of 20% and 10% on a textbook marked at ₹500. What is the single equivalent discount percentage?',
    options: ['30%', '28%', '26%', '32%'],
    correctIndex: 1,
    explanation:
      'Using successive discount formula: x + y - (xy/100) = 20 + 10 - (20 × 10)/100 = 30 - 2 = 28%. Selling price = ₹500 × 0.72 = ₹360.',
  },
  {
    id: 'q-comp-quant-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Railway NTPC / Group D',
    subject: 'Quantitative Aptitude (Maths)',
    subjectTag: 'Railway NTPC · Quantitative Aptitude (Maths)',
    difficulty: 'Medium',
    question:
      'A train 180 meters long crosses a stationary telegraph pole in 9 seconds. What is the speed of the train in km/h?',
    options: ['60 km/h', '64 km/h', '72 km/h', '80 km/h'],
    correctIndex: 2,
    explanation:
      'Speed = Distance / Time = 180 / 9 = 20 m/s. To convert m/s to km/h, multiply by 18/5: 20 × (18/5) = 72 km/h.',
  },
  {
    id: 'q-comp-eng-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'English Language',
    subjectTag: 'SSC / Banking · English Language',
    difficulty: 'Easy',
    question: 'Select the most appropriate SYNONYM of the word "METICULOUS":',
    options: ['Careless', 'Thorough', 'Hasty', 'Vague'],
    correctIndex: 1,
    explanation:
      '"Meticulous" means showing extreme attention to detail and precision. Its closest synonym is "Thorough".',
  },
  {
    id: 'q-comp-eng-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Banking',
    subject: 'English Language',
    subjectTag: 'Banking · English Language',
    difficulty: 'Medium',
    question:
      'Choose the correct preposition to complete the sentence: "Neither the candidate nor the observers were aware ___ the revised schedule."',
    options: ['with', 'for', 'of', 'from'],
    correctIndex: 2,
    explanation:
      'The adjective "aware" is always followed by the preposition "of" ("aware of the revised schedule").',
  },
  {
    id: 'q-comp-cpu-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'Computer Knowledge',
    subjectTag: 'SSC / Banking · Computer Knowledge',
    difficulty: 'Easy',
    question: 'Which keyboard shortcut is used to permanently delete a selected file in Windows without sending it to the Recycle Bin?',
    options: ['Ctrl + Delete', 'Shift + Delete', 'Alt + Delete', 'Ctrl + Shift + D'],
    correctIndex: 1,
    explanation:
      'Pressing Shift + Delete bypasses the Recycle Bin and permanently removes the selected file after confirmation.',
  },
  {
    id: 'q-comp-cpu-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Banking',
    subject: 'Computer Knowledge',
    subjectTag: 'Banking / Clerk · Computer Knowledge',
    difficulty: 'Medium',
    question: 'In networking, which protocol is responsible for securely encrypting web traffic between a browser and a website (HTTPS)?',
    options: ['FTP', 'SMTP', 'TLS / SSL', 'Telnet'],
    correctIndex: 2,
    explanation:
      'HTTPS layers HTTP over TLS (Transport Layer Security, successor to SSL) to encrypt data in transit and authenticate the server.',
  },
  {
    id: 'q-comp-hingram-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'Hindi Grammar',
    subjectTag: 'SSC GD / State Exams · Hindi Grammar',
    difficulty: 'Easy',
    question: '"आँख का तारा होना" मुहावरे का सही अर्थ क्या है?',
    options: ['बहुत क्रोधित होना', 'अत्यंत प्रिय होना', 'धोखा देना', 'बहुत दूर चले जाना'],
    correctIndex: 1,
    explanation:
      '"आँख का तारा होना" एक प्रसिद्ध हिंदी मुहावरा है जिसका अर्थ होता है — बहुत अधिक प्यारा या अत्यंत प्रिय होना।',
  },
  {
    id: 'q-comp-hingram-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Railway NTPC / Group D',
    subject: 'Hindi Grammar',
    subjectTag: 'State Govt / Clerk · Hindi Grammar',
    difficulty: 'Medium',
    question: 'निम्नलिखित में से शुद्ध वर्तनी वाला शब्द कौन-सा है?',
    options: ['कवयित्री', 'कवियत्री', 'कवीयत्री', 'कवयत्री'],
    correctIndex: 0,
    explanation:
      '"कवि" का स्त्रीलिंग रूप और शुद्ध वर्तनी "कवयित्री" होता है, जो SSC GD, UP Police और राज्य क्लर्क परीक्षाओं में बार-बार पूछा जाता है।',
  },
  {
    id: 'q-comp-jeeneet-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'JEE / NEET',
    subject: 'Quantitative Aptitude (Maths)',
    subjectTag: 'JEE Main · Mathematics',
    difficulty: 'Hard',
    question:
      'For the parabola y = -2x² + 8x - 5, what are the coordinates of its vertex and its maximum value?',
    options: [
      'Vertex (2, 3); Maximum value = 3',
      'Vertex (-2, -29); Minimum value = -29',
      'Vertex (4, -5); Maximum value = -5',
      'Vertex (2, 11); Maximum value = 11',
    ],
    correctIndex: 0,
    explanation:
      'For y = ax² + bx + c, vertex x-coordinate h = -b/(2a) = -8/(2×-2) = 2, and k = -2(4) + 8(2) - 5 = 3. Since a < 0, the parabola opens downward with maximum value 3.',
  },
  {
    id: 'q-comp-jeeneet-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'JEE / NEET',
    subject: 'General Knowledge (GK/GS)',
    subjectTag: 'NEET UG · Biology',
    difficulty: 'Hard',
    question:
      'During photosynthesis inside a plant chloroplast, where do the light-dependent reactions and the Calvin cycle occur respectively?',
    options: [
      'Stroma and Outer Membrane',
      'Thylakoid membranes (Grana) and Stroma',
      'Mitochondrial cristae and Cytoplasm',
      'Vacuole sap and Thylakoid lumen',
    ],
    correctIndex: 1,
    explanation:
      'Chlorophyll in the thylakoid membranes drives light-dependent reactions (ATP, NADPH, O₂), while carbon fixation via the Calvin cycle takes place in the stroma.',
  },

  // === 5-QUESTION CURRENT AFFAIRS & GK QUIZ SET ===
  {
    id: 'q-ca-1',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'Current Affairs',
    subjectTag: 'Current Affairs · National & Space',
    difficulty: 'Easy',
    question:
      'What is the name of India’s first dedicated solar observatory mission launched by ISRO and placed at the Sun–Earth Lagrange Point L1?',
    options: ['Chandrayaan-3', 'Aditya-L1', 'Gaganyaan-1', 'XPoSat'],
    correctIndex: 1,
    explanation:
      'Aditya-L1 is India’s first space-based solar observatory mission positioned in a halo orbit around the L1 point (~1.5 million km from Earth) to study the solar corona and solar winds.',
  },
  {
    id: 'q-ca-2',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Railway NTPC / Group D',
    subject: 'Current Affairs',
    subjectTag: 'Current Affairs · Govt Schemes',
    difficulty: 'Easy',
    question:
      'Under the PM-Surya Ghar: Muft Bijli Yojana, how many units of free electricity per month are targeted for eligible households installing rooftop solar panels?',
    options: ['Up to 100 units', 'Up to 200 units', 'Up to 300 units', 'Up to 500 units'],
    correctIndex: 2,
    explanation:
      'PM-Surya Ghar: Muft Bijli Yojana aims to install rooftop solar across 1 crore households in India, providing up to 300 units of free electricity per month along with direct capital subsidy.',
  },
  {
    id: 'q-ca-3',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Banking',
    subject: 'Current Affairs',
    subjectTag: 'Current Affairs · Digital Economy',
    difficulty: 'Medium',
    question:
      'Which Indian organization developed and operates the Unified Payments Interface (UPI) that is now expanding internationally across Asia and Europe?',
    options: ['SEBI', 'NPCI', 'NABARD', 'SIDBI'],
    correctIndex: 1,
    explanation:
      'The National Payments Corporation of India (NPCI) built and operates UPI, RuPay, IMPS, and FASTag, and drives international UPI linkages via NIPL.',
  },
  {
    id: 'q-ca-4',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'SSC MTS / CGL / Clerk',
    subject: 'Current Affairs',
    subjectTag: 'Current Affairs · Awards & Honours',
    difficulty: 'Easy',
    question:
      'Which is India’s highest sporting honour awarded annually by the Ministry of Youth Affairs and Sports for outstanding performance over a four-year period?',
    options: [
      'Arjuna Award',
      'Dronacharya Award',
      'Major Dhyan Chand Khel Ratna Award',
      'Dhyan Chand Award for Lifetime Achievement',
    ],
    correctIndex: 2,
    explanation:
      'The Major Dhyan Chand Khel Ratna Award is India’s highest sporting honour, recognizing spectacular and consistent international athletic performance.',
  },
  {
    id: 'q-ca-5',
    examGroup: 'Competitive & Govt Exams',
    examTrack: 'Railway NTPC / Group D',
    subject: 'Current Affairs',
    subjectTag: 'Current Affairs · International & Environment',
    difficulty: 'Medium',
    question:
      'Where is the headquarters of the International Solar Alliance (ISA), a treaty-based intergovernmental coalition co-founded by India and France?',
    options: ['Geneva, Switzerland', 'Gurugram, India', 'Nairobi, Kenya', 'Paris, France'],
    correctIndex: 1,
    explanation:
      'The International Solar Alliance (ISA) is headquartered in Gurugram (Haryana), India — making it the first major international treaty organization headquartered in India.',
  },
];

export const OFFICIAL_RESOURCES = [
  {
    id: 'off-ncert',
    name: 'NCERT Official Portal',
    shortCode: 'NCERT',
    role: 'National Curriculum & Free e-Textbooks (Classes 1–12)',
    url: 'https://ncert.nic.in',
    highlights: 'Official PDF textbooks, exemplar problems, and syllabus documents.',
  },
  {
    id: 'off-diksha',
    name: 'DIKSHA Platform',
    shortCode: 'DIKSHA',
    role: 'National Digital Infrastructure for School Education',
    url: 'https://diksha.gov.in',
    highlights: 'QR-coded NCERT & State Board video lessons across Indian languages.',
  },
  {
    id: 'off-epathshala',
    name: 'ePathshala',
    shortCode: 'ePathshala',
    role: 'Joint Initiative of MoE & NCERT',
    url: 'https://epathshala.nic.in',
    highlights: 'Flipbooks, audio-visual resources, and periodicals for students & teachers.',
  },
  {
    id: 'off-nta',
    name: 'National Testing Agency',
    shortCode: 'NTA',
    role: 'Official Entrance Exam Body (JEE Main, NEET UG, CUET)',
    url: 'https://nta.ac.in',
    highlights: 'Information bulletins, exam calendars, admit cards, and official mock links.',
  },
  {
    id: 'off-cbse',
    name: 'CBSE Academic',
    shortCode: 'CBSE',
    role: 'Central Board of Secondary Education — Academics',
    url: 'https://cbseacademic.nic.in',
    highlights: 'Curriculum circulars, official sample question papers, and marking schemes.',
  },
  {
    id: 'off-upsc',
    name: 'UPSC Official Website',
    shortCode: 'UPSC',
    role: 'Union Public Service Commission',
    url: 'https://upsc.gov.in',
    highlights: 'Official annual exam calendar, notifications, syllabus, and archived papers.',
  },
];

export const RESULT_BOARD_SUGGESTIONS: string[] = [
  'CBSE',
  'ICSE / ISC',
  'Maharashtra Board',
  'UP Board',
  'Bihar Board',
  'NTA (JEE Main)',
  'NTA (NEET UG)',
  'NTA (CUET UG)',
  'IELTS',
  'SSC',
  'UPSC',
  'Railway (RRB)',
  'Banking (IBPS / SBI)',
  'Delhi Police',
  'UPSSSC',
  'Delhi University (DU)',
];

export const RESULT_CLASS_LEVELS: string[] = [
  'Class 10',
  'Class 12',
  'Class 10 & 12',
  'UG / PG',
  'Recruitment',
  'N/A',
];

export const DEFAULT_RESULTS: ExamResultItem[] = [];

export const DEFAULT_LIVE_NOTIFICATIONS: LiveNotificationItem[] = [];

export const DEFAULT_CURRENT_AFFAIRS: CurrentAffairsItem[] = [];
