import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  FileClock,
  FileText,
  Layers,
  ListChecks,
  Scale,
} from 'lucide-react';
import {
  ACADEMIC_STREAMS,
  BOARDS_AND_EXAMS,
  CUET_SECTION_SUBJECTS,
  ENTRANCE_EXAM_SUBJECTS,
  STREAM_SUBJECTS_MAP,
  subjectMatchesFilter,
} from '../data/defaultData';
import { UIStrings } from '../data/translations';
import { AcademicStream, ExamResultItem, StudyMaterial } from '../types';
import {
  COMPACT_BACK_BTN_CLASS,
  COMPACT_GRID_2COL,
  COMPACT_GRID_2COL_THREE,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';
import {
  isAdmitCardOrNotificationResult,
  matchesTrackMaterialCard,
  TrackMaterialCardId,
} from '../utils/yearSort';
import { InlineResultsList } from './InlineResultsList';
import { SectionEmptyState } from './SectionEmptyState';
import { BreadcrumbSegment, ViewNavHeader } from './ViewNavHeader';

export type ExamTrackCategory = 'Entrance' | 'Govt Jobs';

interface ExamTracksGridProps {
  ui: UIStrings;
  category: ExamTrackCategory;
  selectedTrack: string;
  selectedStream?: 'All' | AcademicStream;
  selectedSubject?: string;
  selectedMaterialType?: 'All' | TrackMaterialCardId;
  trackCounts: Record<string, number>;
  entranceMaterials?: StudyMaterial[];
  entranceResults?: ExamResultItem[];
  extraTracks?: string[];
  showEmptySections: boolean;
  onSelectTrack: (trackName: string) => void;
  onSelectStream?: (stream: 'All' | AcademicStream) => void;
  onSelectSubject?: (subject: string) => void;
  onSelectMaterialType?: (typeId: 'All' | TrackMaterialCardId) => void;
  onOpenResultDetail?: (item: ExamResultItem) => void;
  onOpenResultsHub?: (examName: string) => void;
  onResetCategory?: () => void;
  variant?: 'section' | 'drawer';
}

const TRACK_SUBTITLES: Record<string, string> = {
  'JEE Main & Adv': 'Physics · Chemistry · Mathematics',
  'NEET UG': 'Physics · Chemistry · Biology',
  'CUET UG': 'Language · Domain · General Test',
  'SSC MTS / CGL': 'MTS · CGL · CHSL · Clerk',
  'UPSC CSE': 'IAS · IPS · Prelims & Mains',
  'RRB Railway': 'NTPC · Group D · ALP',
  'IBPS / Banking': 'PO · Clerk · SBI · RBI',
};

interface EntranceExamRulesDef {
  conductingBody: string;
  examMode: string;
  durationAndQuestions: string;
  markingScheme: string;
  eligibility: string;
  coreSubjects: string[];
}

const ENTRANCE_EXAM_RULES: Record<string, EntranceExamRulesDef> = {
  'JEE Main & Adv': {
    conductingBody: 'NTA (JEE Main) · IITs (JEE Advanced)',
    examMode: 'Computer-Based Test (CBT) — 3 Hours (Paper 1: B.E./B.Tech)',
    durationAndQuestions: '75 Questions (25 each in Physics, Chemistry & Mathematics — 300 Marks)',
    markingScheme: '+4 for every correct answer, −1 negative marking for MCQs & Numericals',
    eligibility: 'Class 12 / equivalent passed or appearing with Physics, Chemistry & Mathematics (PCM)',
    coreSubjects: ['Physics', 'Chemistry', 'Mathematics'],
  },
  'NEET UG': {
    conductingBody: 'National Testing Agency (NTA) / NMC',
    examMode: 'Pen & Paper OMR Offline Mode — 3 Hours (180 Minutes)',
    durationAndQuestions: '180 Compulsory MCQs (45 Physics, 45 Chemistry, 90 Biology — 720 Marks)',
    markingScheme: '+4 marks for each correct response, −1 mark deducted for every incorrect answer',
    eligibility: 'Class 12 passed/appearing with Physics, Chemistry, Biology/Biotech & English (Min age 17 years)',
    coreSubjects: ['Biology', 'Chemistry', 'Physics'],
  },
  'CUET UG': {
    conductingBody: 'National Testing Agency (NTA) for Central & Participating Universities',
    examMode: 'Computer-Based Test (CBT) — 60 Minutes per chosen test paper',
    durationAndQuestions: '50 Compulsory MCQs per subject (Language + Domain Subjects + General Test)',
    markingScheme: '+5 marks for every correct answer, −1 negative marking for each wrong response',
    eligibility: 'Class 12 passed or appearing from a recognised board (check university-specific domain mapping)',
    coreSubjects: ['English', 'General Test', 'Domain Subjects (Science / Commerce / Arts)'],
  },
  GATE: {
    conductingBody: 'IISc / IITs (National Coordination Board — GATE)',
    examMode: 'Computer-Based Test (CBT) — 3 Hours (65 Questions · 100 Marks)',
    durationAndQuestions: '10 General Aptitude (15 Marks) + 55 Core Engineering/Science MCQs, MSQs & NATs (85 Marks)',
    markingScheme: '1-mark MCQ: −1/3 negative; 2-mark MCQ: −2/3 negative; No negative marking for MSQ & NAT',
    eligibility: '3rd year or final year undergraduate / degree holders in Engineering, Technology, Science or Architecture',
    coreSubjects: ['General Aptitude', 'Engineering Mathematics', 'Core Discipline Paper'],
  },
  CAT: {
    conductingBody: 'Indian Institutes of Management (IIMs)',
    examMode: 'Computer-Based Test (CBT) — 2 Hours (40 Minutes sectional timer × 3 sections)',
    durationAndQuestions: '66–68 Questions across VARC, DILR, and Quantitative Ability (QA)',
    markingScheme: '+3 for correct answer, −1 for wrong MCQ; Zero negative marking for TITA (Non-MCQ) questions',
    eligibility: 'Bachelor’s degree with at least 50% marks (45% for SC/ST/PwD) or final-year graduation students',
    coreSubjects: ['VARC', 'DILR', 'Quantitative Ability'],
  },
};

const DEFAULT_ENTRANCE_RULES: EntranceExamRulesDef = {
  conductingBody: 'Recognised National / University Entrance Authority',
  examMode: 'Computer-Based Test (CBT) or OMR Objective Test (2–3 Hours)',
  durationAndQuestions: 'Objective Multiple Choice Questions (MCQs) covering core syllabus sections',
  markingScheme: 'Positive marks per correct MCQ; check official brochure for sectional negative marking rules',
  eligibility: 'Class 12 or Graduation (as specified in the latest official admission notification)',
  coreSubjects: ['Core Domain Subjects', 'Quantitative & Logical Reasoning', 'Language & Comprehension'],
};

const ENTRANCE_MATERIAL_CARDS: Array<{
  id: TrackMaterialCardId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'syllabus',
    title: 'Syllabus',
    subtitle: 'Official unit-wise syllabus & weightage',
    icon: ListChecks,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    id: 'books',
    title: 'Books',
    subtitle: 'NCERT & standard reference textbooks',
    icon: BookOpen,
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'notes',
    title: 'Notes',
    subtitle: 'Chapter summaries & formula sheets',
    icon: FileText,
    accent: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'mcqs',
    title: 'MCQs',
    subtitle: 'Chapter-wise objective question banks',
    icon: CheckSquare,
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'sample-papers',
    title: 'Sample Papers',
    subtitle: 'Latest pattern mock practice papers',
    icon: ClipboardList,
    accent: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'pyq',
    title: 'Previous Year Question Paper',
    subtitle: 'Year-wise solved shift & exam papers',
    icon: FileClock,
    accent: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'exam-pattern',
    title: 'Rules & Exam Pattern',
    subtitle: 'Marking scheme, negative marking & eligibility',
    icon: Scale,
    accent: 'text-[#7C3AED] dark:text-[#A78BFA]',
  },
  {
    id: 'admit-cards',
    title: 'Admit Cards & Notices',
    subtitle: 'Hall tickets, city slips & dates',
    icon: Bell,
    accent: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'results',
    title: 'Exam Results',
    subtitle: 'Official scorecards & rank lists',
    icon: Award,
    accent: 'text-rose-600 dark:text-rose-400',
  },
];

function resultMatchesEntranceTrack(res: ExamResultItem, trackName: string): boolean {
  const hay = `${res.boardOrExam} ${res.title}`.toLowerCase();
  const norm = trackName.toLowerCase();
  if (hay.includes(norm)) return true;
  if (norm.includes('jee') && hay.includes('jee')) return true;
  if (norm.includes('neet') && hay.includes('neet')) return true;
  if (norm.includes('cuet') && hay.includes('cuet')) return true;
  if (norm.includes('gate') && hay.includes('gate')) return true;
  if (norm.includes('cat') && /\bcat\b/.test(hay)) return true;
  return false;
}

export const ExamTracksGrid: React.FC<ExamTracksGridProps> = ({
  ui,
  category,
  selectedTrack,
  selectedStream = 'All',
  selectedSubject = 'All',
  selectedMaterialType = 'All',
  trackCounts,
  entranceMaterials = [],
  entranceResults = [],
  extraTracks = [],
  showEmptySections,
  onSelectTrack,
  onSelectStream,
  onSelectSubject,
  onSelectMaterialType,
  onOpenResultDetail,
  onOpenResultsHub,
  onResetCategory,
  variant = 'section',
}) => {
  const isDrawer = variant === 'drawer';
  const isEntrance = category === 'Entrance';

  const baseTracks = BOARDS_AND_EXAMS.filter((b) => b.category === category).map((b) => b.name);
  const resultTracks = isEntrance
    ? entranceResults.map((r) => {
        const hay = r.boardOrExam.toLowerCase();
        if (hay.includes('jee')) return 'JEE Main & Adv';
        if (hay.includes('neet')) return 'NEET UG';
        if (hay.includes('cuet')) return 'CUET UG';
        return r.boardOrExam;
      })
    : [];
  const allTracks = Array.from(new Set([...baseTracks, ...extraTracks, ...resultTracks]));

  // Live combined counts (materials + results/admit cards) per entrance exam
  const trackEntries = useMemo(() => {
    return allTracks
      .map((track) => {
        const matCount =
          entranceMaterials.filter((m) => m.boardOrExam === track).length ||
          (trackCounts[track] ?? 0);
        const resCount = entranceResults.filter((r) =>
          resultMatchesEntranceTrack(r, track)
        ).length;
        return {
          track,
          matCount,
          resCount,
          totalCount: matCount + resCount,
          subtitle: TRACK_SUBTITLES[track] ?? 'Papers, Notes & Results',
        };
      })
      .filter((entry) => showEmptySections || entry.totalCount > 0);
  }, [allTracks, entranceMaterials, trackCounts, entranceResults, showEmptySections]);

  // Materials & Results for selected Entrance Exam
  const trackMaterials = useMemo(
    () =>
      selectedTrack !== 'All'
        ? entranceMaterials.filter((m) => m.boardOrExam === selectedTrack)
        : [],
    [entranceMaterials, selectedTrack]
  );

  const trackExamResults = useMemo(
    () =>
      selectedTrack !== 'All'
        ? entranceResults.filter(
            (r) =>
              resultMatchesEntranceTrack(r, selectedTrack) && !isAdmitCardOrNotificationResult(r)
          )
        : [],
    [entranceResults, selectedTrack]
  );

  const trackAdmitCards = useMemo(
    () =>
      selectedTrack !== 'All'
        ? entranceResults.filter(
            (r) =>
              resultMatchesEntranceTrack(r, selectedTrack) && isAdmitCardOrNotificationResult(r)
          )
        : [],
    [entranceResults, selectedTrack]
  );

  // Step 2: Material / Update Type Cards (strictly auto-hiding empty cards publicly)
  const visibleMaterialTypeCards = useMemo(() => {
    if (selectedTrack === 'All') return [];
    return ENTRANCE_MATERIAL_CARDS.map((card) => {
      const count =
        card.id === 'exam-pattern'
          ? 1
          : card.id === 'results'
            ? trackExamResults.length
            : card.id === 'admit-cards'
              ? trackAdmitCards.length
              : trackMaterials.filter((m) => matchesTrackMaterialCard(m, card.id)).length;
      return { ...card, count };
    }).filter((entry) => entry.id === 'exam-pattern' || showEmptySections || entry.count > 0);
  }, [selectedTrack, trackExamResults, trackAdmitCards, trackMaterials, showEmptySections]);

  // Materials scoped to active Material Type (if chosen)
  const typeScopedMaterials = useMemo(() => {
    if (
      selectedMaterialType === 'exam-pattern' ||
      selectedMaterialType === 'results' ||
      selectedMaterialType === 'admit-cards'
    ) {
      return [];
    }
    if (selectedMaterialType === 'All') return trackMaterials;
    return trackMaterials.filter((m) => matchesTrackMaterialCard(m, selectedMaterialType));
  }, [trackMaterials, selectedMaterialType]);

  // Subject cards for JEE / NEET / Other Entrance Exams (excluding results/admit cards/rules views)
  const directExamSubjects = useMemo(() => {
    if (!isEntrance || selectedTrack === 'All' || selectedTrack === 'CUET UG') return [];
    if (
      selectedMaterialType === 'exam-pattern' ||
      selectedMaterialType === 'results' ||
      selectedMaterialType === 'admit-cards'
    ) {
      return [];
    }
    const baseList = ENTRANCE_EXAM_SUBJECTS[selectedTrack] ?? [];
    const extraSubjects = Array.from(new Set(typeScopedMaterials.map((m) => m.subject))).filter(
      (s) => !baseList.some((b) => subjectMatchesFilter(s, b))
    );
    return [...baseList, ...extraSubjects]
      .map((subj) => ({
        subject: subj,
        count: typeScopedMaterials.filter((m) => subjectMatchesFilter(m.subject, subj)).length,
      }))
      .filter((entry) => showEmptySections || entry.count > 0);
  }, [isEntrance, selectedTrack, selectedMaterialType, typeScopedMaterials, showEmptySections]);

  // CUET Streams & Subjects
  const cuetLanguageEntries = useMemo(() => {
    if (!isEntrance || selectedTrack !== 'CUET UG') return [];
    if (
      selectedMaterialType === 'exam-pattern' ||
      selectedMaterialType === 'results' ||
      selectedMaterialType === 'admit-cards'
    ) {
      return [];
    }
    return CUET_SECTION_SUBJECTS.language
      .map((subj) => ({
        subject: subj,
        count: typeScopedMaterials.filter((m) => subjectMatchesFilter(m.subject, subj)).length,
      }))
      .filter((e) => showEmptySections || e.count > 0);
  }, [isEntrance, selectedTrack, selectedMaterialType, typeScopedMaterials, showEmptySections]);

  const cuetGeneralTestEntries = useMemo(() => {
    if (!isEntrance || selectedTrack !== 'CUET UG') return [];
    if (
      selectedMaterialType === 'exam-pattern' ||
      selectedMaterialType === 'results' ||
      selectedMaterialType === 'admit-cards'
    ) {
      return [];
    }
    return CUET_SECTION_SUBJECTS.generalTest
      .map((subj) => ({
        subject: subj,
        count: typeScopedMaterials.filter((m) => subjectMatchesFilter(m.subject, subj)).length,
      }))
      .filter((e) => showEmptySections || e.count > 0);
  }, [isEntrance, selectedTrack, selectedMaterialType, typeScopedMaterials, showEmptySections]);

  const visibleCuetStreams = useMemo(() => {
    if (!isEntrance || selectedTrack !== 'CUET UG') return [];
    if (
      selectedMaterialType === 'exam-pattern' ||
      selectedMaterialType === 'results' ||
      selectedMaterialType === 'admit-cards'
    ) {
      return [];
    }
    return ACADEMIC_STREAMS.filter((st) => {
      if (showEmptySections) return true;
      return STREAM_SUBJECTS_MAP[st].some((subj) =>
        typeScopedMaterials.some((m) => subjectMatchesFilter(m.subject, subj))
      );
    });
  }, [isEntrance, selectedTrack, selectedMaterialType, showEmptySections, typeScopedMaterials]);

  const cuetDomainEntries = useMemo(() => {
    if (!isEntrance || selectedTrack !== 'CUET UG' || selectedStream === 'All') return [];
    if (selectedMaterialType === 'results' || selectedMaterialType === 'admit-cards') return [];
    return STREAM_SUBJECTS_MAP[selectedStream]
      .map((subj) => ({
        subject: subj,
        count: typeScopedMaterials.filter((m) => subjectMatchesFilter(m.subject, subj)).length,
      }))
      .filter((e) => showEmptySections || e.count > 0);
  }, [
    isEntrance,
    selectedTrack,
    selectedStream,
    selectedMaterialType,
    typeScopedMaterials,
    showEmptySections,
  ]);

  if (trackEntries.length === 0) {
    const emptyHeaderBreadcrumbs: BreadcrumbSegment[] = [
      ...(onResetCategory
        ? [{ label: ui.recommendations.breadcrumbHome, onClick: onResetCategory }]
        : []),
      {
        label: isEntrance ? ui.categories.items.entrance.title : ui.categories.items.govt.title,
      },
    ];
    return isDrawer ? (
      <SectionEmptyState
        contextLabel={isEntrance ? ui.categories.items.entrance.title : ui.categories.items.govt.title}
        onBack={onResetCategory}
      />
    ) : (
      <section
        id="category-tracks"
        aria-labelledby="category-tracks-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10"
      >
        <ViewNavHeader
          onBack={onResetCategory ?? (() => undefined)}
          backLabel="Back"
          breadcrumbs={emptyHeaderBreadcrumbs}
        />
        <SectionEmptyState
          contextLabel={isEntrance ? ui.categories.items.entrance.title : ui.categories.items.govt.title}
          onBack={onResetCategory}
        />
      </section>
    );
  }

  const currentStep: 1 | 2 = selectedTrack === 'All' ? 1 : 2;
  const Icon = isEntrance ? Award : Briefcase;

  const formatFileCount = (count: number) =>
    count > 0
      ? `${count} ${count === 1 ? ui.schoolClasses.fileSingular : ui.schoolClasses.filePlural}`
      : ui.schoolClasses.emptyHint;

  const formatUpdateCount = (count: number) =>
    `${count} ${count === 1 ? ui.schoolClasses.resultSingular : ui.schoolClasses.resultPlural}`;

  const activeMaterialCardTitle =
    selectedMaterialType !== 'All'
      ? ENTRANCE_MATERIAL_CARDS.find((c) => c.id === selectedMaterialType)?.title ??
        selectedMaterialType
      : null;

  const handleStepBack = () => {
    if (selectedSubject !== 'All' && onSelectSubject) {
      onSelectSubject('All');
      return;
    }
    if (selectedStream !== 'All' && onSelectStream) {
      onSelectStream('All');
      return;
    }
    if (selectedMaterialType !== 'All' && onSelectMaterialType) {
      onSelectMaterialType('All');
      return;
    }
    if (selectedTrack !== 'All') {
      onSelectMaterialType?.('All');
      onSelectTrack('All');
      return;
    }
    onResetCategory?.();
  };

  const examBreadcrumbs: BreadcrumbSegment[] = [
    ...(onResetCategory
      ? [{ label: ui.recommendations.breadcrumbHome, onClick: onResetCategory }]
      : []),
    {
      label: isEntrance ? ui.categories.items.entrance.title : ui.categories.items.govt.title,
      onClick:
        selectedTrack !== 'All'
          ? () => {
              onSelectMaterialType?.('All');
              onSelectTrack('All');
            }
          : undefined,
    },
    ...(selectedTrack !== 'All'
      ? [
          {
            label: selectedTrack,
            onClick:
              selectedMaterialType !== 'All' ||
              selectedStream !== 'All' ||
              selectedSubject !== 'All'
                ? () => {
                    onSelectMaterialType?.('All');
                    onSelectStream?.('All');
                    onSelectSubject?.('All');
                  }
                : undefined,
          },
        ]
      : []),
    ...(activeMaterialCardTitle
      ? [
          {
            label: activeMaterialCardTitle,
            onClick:
              selectedStream !== 'All' || selectedSubject !== 'All'
                ? () => {
                    onSelectStream?.('All');
                    onSelectSubject?.('All');
                  }
                : undefined,
          },
        ]
      : []),
    ...(selectedStream !== 'All'
      ? [
          {
            label: ui.streamHub.streamLabels[selectedStream].title,
            onClick: selectedSubject !== 'All' ? () => onSelectSubject?.('All') : undefined,
          },
        ]
      : []),
    ...(selectedSubject !== 'All' ? [{ label: selectedSubject }] : []),
  ];

  const stepHeader = (
    <div className="mb-4 sm:mb-5">
      {!isDrawer && (
        <ViewNavHeader
          onBack={handleStepBack}
          backLabel="Back"
          breadcrumbs={examBreadcrumbs}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <Icon className="w-4.5 h-4.5" />
          </span>
          <div className="min-w-0">
            <h2
              id={isDrawer ? undefined : 'category-tracks-heading'}
              className="font-display font-bold text-base sm:text-xl text-[#102A56] dark:text-white leading-snug tracking-tight"
            >
              {currentStep === 1
                ? isEntrance
                  ? ui.examTracks.entranceTitle
                  : ui.examTracks.govtTitle
                : selectedTrack}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {currentStep === 1
                ? isEntrance
                  ? ui.examTracks.entranceSubtitle
                  : ui.examTracks.govtSubtitle
                : 'Choose Syllabus, Books, Notes, MCQs, Sample Papers, Previous Year Question Paper, or Rules & Exam Pattern'}
            </p>
          </div>
        </div>

        {isDrawer && currentStep > 1 && (
          <button type="button" onClick={handleStepBack} className={COMPACT_BACK_BTN_CLASS}>
            <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>Back</span>
          </button>
        )}
      </div>
    </div>
  );

  // === STEP 1: Select Entrance Exam (Unified 2-column compact dark-navy cards) ===
  const step1View = (
    <div className={isDrawer ? COMPACT_GRID_2COL : COMPACT_GRID_2COL_THREE}>
      {trackEntries.map((entry) => {
        const countLabel =
          entry.matCount > 0
            ? formatFileCount(entry.matCount)
            : entry.resCount > 0
              ? formatUpdateCount(entry.resCount)
              : ui.schoolClasses.emptyHint;

        return (
          <button
            key={entry.track}
            type="button"
            onClick={() => onSelectTrack(entry.track)}
            className={compactCardClass(false)}
          >
            <div className="w-full flex items-start justify-between gap-2 mb-2.5">
              <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
              <span className={compactCountClass(false)}>{countLabel}</span>
            </div>

            <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
              {entry.track}
            </h3>

            <p className={compactSubtitleClass(false)}>{entry.subtitle}</p>
          </button>
        );
      })}
    </div>
  );

  // === STEP 2: Strict Single-Step Material Type -> Stream/Subject -> MaterialsSection (Zero Stacked Panels) ===
  const step2View = (() => {
    // 2A. Material & Update Type Cards ONLY (hidden immediately once user selects a resource type)
    if (selectedMaterialType === 'All') {
      if (visibleMaterialTypeCards.length === 0) {
        return (
          <SectionEmptyState
            contextLabel={selectedTrack}
            onBack={handleStepBack}
          />
        );
      }
      return (
        <div className={isDrawer ? COMPACT_GRID_2COL : COMPACT_GRID_2COL_THREE}>
          {visibleMaterialTypeCards.map((card) => {
            const CardIcon = card.icon;
            const countText =
              card.id === 'exam-pattern'
                ? 'Exam Rules'
                : card.id === 'results' || card.id === 'admit-cards'
                  ? formatUpdateCount(card.count)
                  : formatFileCount(card.count);

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectMaterialType?.(card.id)}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, card.accent)}>
                    <CardIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>{countText}</span>
                </div>

                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-2">
                  {card.title}
                </h3>

                <p className={compactSubtitleClass(false)}>{card.subtitle}</p>
              </button>
            );
          })}
        </div>
      );
    }

    // 2A-Rules. Dedicated Rules & Exam Pattern Blueprint View
    if (selectedMaterialType === 'exam-pattern') {
      const rules = ENTRANCE_EXAM_RULES[selectedTrack] ?? DEFAULT_ENTRANCE_RULES;
      return (
        <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-[#7C3AED] dark:text-[#A78BFA] flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                  {selectedTrack} — Official Rules &amp; Exam Pattern
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {rules.conductingBody}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-violet-50 dark:bg-violet-950/50 text-[#6D28D9] dark:text-violet-300">
              Exam Blueprint
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Exam Mode &amp; Duration</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {rules.examMode}
              </p>
            </div>

            <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8] mb-1.5">
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Paper Structure</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {rules.durationAndQuestions}
              </p>
            </div>

            <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D97706] dark:text-[#FBBF24] mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Marking Scheme &amp; Negative Marking</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {rules.markingScheme}
              </p>
            </div>

            <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#16A34A] dark:text-[#4ADE80] mb-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>Eligibility</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {rules.eligibility}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              Core Syllabus Subjects
            </p>
            <div className="flex flex-wrap gap-2">
              {rules.coreSubjects.map((sub) => (
                <span
                  key={sub}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#102A56] dark:text-slate-200"
                >
                  {sub}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 2B. Inline Exam Results ONLY (replaces Material Type cards completely)
    if (selectedMaterialType === 'results') {
      return (
        <InlineResultsList
          ui={ui}
          heading={`${selectedTrack} — Exam Results`}
          items={trackExamResults}
          showEmptyState={true}
          onBack={() => onSelectMaterialType?.('All')}
          onOpenResultDetail={onOpenResultDetail}
          onOpenAllResultsHub={onOpenResultsHub ? () => onOpenResultsHub(selectedTrack) : undefined}
          allHubButtonLabel="View All Entrance Results"
        />
      );
    }

    // 2C. Inline Admit Cards & Notifications ONLY (replaces Material Type cards completely)
    if (selectedMaterialType === 'admit-cards') {
      return (
        <InlineResultsList
          ui={ui}
          heading={`${selectedTrack} — Admit Cards & Notifications`}
          items={trackAdmitCards}
          showEmptyState={true}
          onBack={() => onSelectMaterialType?.('All')}
          onOpenResultDetail={onOpenResultDetail}
          onOpenAllResultsHub={onOpenResultsHub ? () => onOpenResultsHub(selectedTrack) : undefined}
          allHubButtonLabel="View All Entrance Updates"
        />
      );
    }

    // 2D. Subject already chosen -> hide Subject/Stream cards so MaterialsSection renders directly at the top
    if (selectedSubject !== 'All') {
      return null;
    }

    // 2E. Direct Exam Subject Cards (JEE / NEET / GATE / CLAT / NDA)
    if (onSelectSubject && directExamSubjects.length > 0) {
      return (
        <div className="space-y-3">
          <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
            {selectedTrack} · {activeMaterialCardTitle} — {ui.streamHub.examSubjectsHeading}
          </h3>

          <div className={isDrawer ? COMPACT_GRID_2COL : COMPACT_GRID_2COL_THREE}>
            {directExamSubjects.map(({ subject, count }) => (
              <button
                key={subject}
                type="button"
                onClick={() => onSelectSubject(subject)}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                    <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>{formatFileCount(count)}</span>
                </div>

                <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {subject}
                </h4>
                <p className={compactSubtitleClass(false)}>{selectedTrack}</p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 2F. CUET UG Sections (Step A: Language/GT + Stream Cards; Step B once Stream chosen: ONLY Domain Subject Cards)
    if (
      isEntrance &&
      selectedTrack === 'CUET UG' &&
      onSelectSubject &&
      (cuetLanguageEntries.length > 0 ||
        cuetGeneralTestEntries.length > 0 ||
        visibleCuetStreams.length > 0)
    ) {
      if (selectedStream !== 'All') {
        return (
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
              CUET UG · {ui.streamHub.streamLabels[selectedStream].title} — {ui.streamHub.cuetDomainLabel}
            </h3>
            <div className={isDrawer ? COMPACT_GRID_2COL : COMPACT_GRID_2COL_THREE}>
              {cuetDomainEntries.map(({ subject, count }) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => onSelectSubject(subject)}
                  className={compactCardClass(false)}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span
                      className={compactIconBoxClass(false, 'text-emerald-600 dark:text-emerald-400')}
                    >
                      <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className={compactCountClass(false)}>{formatFileCount(count)}</span>
                  </div>
                  <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {subject}
                  </h4>
                  <p className={compactSubtitleClass(false)}>CUET Domain Subject</p>
                </button>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-5">
          {(cuetLanguageEntries.length > 0 || cuetGeneralTestEntries.length > 0) && (
            <div className="space-y-2.5">
              <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                {ui.streamHub.cuetLanguageLabel} &amp; {ui.streamHub.cuetGeneralTestLabel}
              </h3>
              <div className={isDrawer ? COMPACT_GRID_2COL : COMPACT_GRID_2COL_THREE}>
                {[...cuetLanguageEntries, ...cuetGeneralTestEntries].map(({ subject, count }) => (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => onSelectSubject(subject)}
                    className={compactCardClass(false)}
                  >
                    <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                      <span
                        className={compactIconBoxClass(false, 'text-[#0D9488] dark:text-[#2DD4BF]')}
                      >
                        <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                      </span>
                      <span className={compactCountClass(false)}>{formatFileCount(count)}</span>
                    </div>
                    <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                      {subject}
                    </h4>
                    <p className={compactSubtitleClass(false)}>CUET UG Section</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {onSelectStream && visibleCuetStreams.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                {ui.streamHub.cuetDomainLabel}
              </h3>
              <div className={isDrawer ? COMPACT_GRID_2COL : COMPACT_GRID_2COL_THREE}>
                {visibleCuetStreams.map((st) => {
                  const info = ui.streamHub.streamLabels[st];
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onSelectStream(st)}
                      className={compactCardClass(false)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span
                          className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}
                        >
                          <Layers className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                        {info.title}
                      </h4>
                      <p className={compactSubtitleClass(false)}>{info.subjectsHint}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    return null;
  })();

  const activeContent = (
    <>
      {stepHeader}
      {currentStep === 1 ? step1View : step2View}
    </>
  );

  if (isDrawer) {
    return <div className="space-y-3">{activeContent}</div>;
  }

  return (
    <section
      id="category-tracks"
      aria-labelledby="category-tracks-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10"
    >
      {activeContent}
    </section>
  );
};
