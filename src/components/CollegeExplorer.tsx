import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Globe,
  GraduationCap,
  IdCard,
  Languages,
  LineChart,
  ListChecks,
  Scale,
  Trophy,
} from 'lucide-react';
import {
  CollegeDegreeTrack,
  CollegeStreamGroup,
  CollegeUniversity,
  CollegeYearSemester,
  ExamResultItem,
  ResourceType,
  StudyMaterial,
  StudyMedium,
} from '../types';
import { UIStrings } from '../data/translations';
import {
  COLLEGE_COURSES,
  COLLEGE_EXAM_RULES,
  COLLEGE_UNIVERSITIES,
  COLLEGE_YEAR_SEMESTERS,
  PRIMARY_COLLEGE_DEGREES,
  formatCollegeDegreeWithTrack,
  getCollegeCourseSubjects,
  isCollegeTrackSupportedDegree,
  materialMatchesCollegeTrack,
  normalizeCollegeCourseName,
  resolveMaterialCollegeMeta,
  resolveResultCollegeUniversity,
  subjectMatchesFilter,
} from '../data/defaultData';
import {
  TrackMaterialCardId,
  formatResourceTypeLabel,
  groupByYearDesc,
  isAdmitCardResult,
  isDeclaredExamResult,
  matchesTrackMaterialCard,
} from '../utils/yearSort';
import {
  COMPACT_GRID_2COL,
  COMPACT_GRID_2COL_THREE,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';
import { InlineResultsList } from './InlineResultsList';
import { SectionEmptyState } from './SectionEmptyState';
import { BreadcrumbSegment, ViewNavHeader } from './ViewNavHeader';

interface CollegeExplorerProps {
  ui: UIStrings;
  collegeMaterials: StudyMaterial[];
  collegeResults: ExamResultItem[];
  selectedUniversity: 'All' | CollegeUniversity;
  selectedCollegeGroup: 'All' | CollegeStreamGroup;
  selectedCourse: string;
  selectedCollegeTrack: 'All' | CollegeDegreeTrack;
  selectedMedium: 'All' | StudyMedium;
  selectedYearSemester: 'All' | CollegeYearSemester;
  selectedSubject: string;
  selectedResourceType: 'All' | ResourceType;
  selectedMaterialType: 'All' | TrackMaterialCardId;
  showEmptySections?: boolean;
  onSelectUniversity: (university: 'All' | CollegeUniversity) => void;
  onSelectCollegeGroup: (group: 'All' | CollegeStreamGroup) => void;
  onSelectCourse: (course: string, group?: CollegeStreamGroup) => void;
  onSelectCollegeTrack: (track: 'All' | CollegeDegreeTrack) => void;
  onSelectMedium: (medium: 'All' | StudyMedium) => void;
  onSelectYearSemester: (yearSem: 'All' | CollegeYearSemester) => void;
  onSelectSubject: (subject: string) => void;
  onSelectResourceType: (type: 'All' | ResourceType) => void;
  onSelectMaterialType: (typeId: 'All' | TrackMaterialCardId) => void;
  onOpenSubjectGraphs?: (subjectName: string, courseName: string) => void;
  onOpenMaterial?: (material: StudyMaterial) => void;
  onOpenChapterReader?: (chapter: StudyMaterial, bookChapters?: StudyMaterial[]) => void;
  onOpenResultDetail: (item: ExamResultItem) => void;
  onOpenResultsHub: (courseName: string) => void;
  onResetCategory: () => void;
}

const GRAPH_SUPPORTED_SUBJECTS = [
  'economics',
  'geography',
  'mathematics',
  'physics',
  'statistics',
  'computer science',
  'financial accounting',
];

const TRACK_CARD_SUBTITLES: Record<
  string,
  { programme: string; honours: string }
> = {
  BA: {
    programme: 'Core multidisciplinary BA subjects (History, Pol. Science, Economics, Hindi & English)',
    honours: 'History, Geography, Economics, Pol. Science, Sociology, English & Hindi Honours',
  },
  'B.Com': {
    programme: 'General commerce core — Accounting, Business Law, Economics & Taxation',
    honours: 'Specialised Honours papers in Accounting, Corporate Law, Income Tax & Finance',
  },
  'B.Sc': {
    programme: 'General science core — Physics, Chemistry, Mathematics & Biology',
    honours: 'Physics, Chemistry, Mathematics, Botany, Zoology, Statistics & CS Honours',
  },
};

const COLLEGE_MATERIAL_CARDS: Array<{
  id: TrackMaterialCardId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  specialKind?: 'rules' | 'assignments' | 'admit-cards' | 'results';
}> = [
  {
    id: 'syllabus',
    label: 'Syllabus',
    subtitle: 'Official programme syllabus & unit blueprint',
    icon: ListChecks,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    id: 'books',
    label: 'Books',
    subtitle: 'University textbooks & block study books',
    icon: BookMarked,
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'syllabus-notes',
    label: 'Notes',
    subtitle: 'Unit-wise notes, blocks & formula sheets',
    icon: BookOpen,
    accent: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  {
    id: 'sample-papers',
    label: 'Sample Papers',
    subtitle: 'Guess papers & expected exam questions',
    icon: FileSpreadsheet,
    accent: 'text-[#16A34A] dark:text-[#4ADE80]',
  },
  {
    id: 'pyq',
    label: 'Previous Year Question Paper',
    subtitle: 'Year-wise TEE & semester question papers',
    icon: FileCheck2,
    accent: 'text-[#D97706] dark:text-[#FBBF24]',
  },
  {
    id: 'exam-pattern',
    label: 'Rules & Exam Pattern',
    subtitle: 'Evaluation split, passing marks & credit rules',
    icon: Scale,
    accent: 'text-[#7C3AED] dark:text-[#A78BFA]',
    specialKind: 'rules',
  },
  {
    id: 'assignments',
    label: 'Assignments',
    subtitle: 'Session question papers & solved answer keys',
    icon: ClipboardCheck,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
    specialKind: 'assignments',
  },
  {
    id: 'admit-cards',
    label: 'Admit Cards',
    subtitle: 'Official hall tickets & exam centre slips',
    icon: IdCard,
    accent: 'text-[#0284C7] dark:text-[#38BDF8]',
    specialKind: 'admit-cards',
  },
  {
    id: 'results',
    label: 'University Results',
    subtitle: 'Semester results, TEE scores & grade cards',
    icon: Trophy,
    accent: 'text-[#16A34A] dark:text-[#4ADE80]',
    specialKind: 'results',
  },
];

function isAssignmentQuestionMaterial(m: StudyMaterial): boolean {
  return (
    m.resourceType === 'Assignment Question Paper' ||
    (m.resourceType !== 'Solved Assignment / Answer Key' &&
      m.title.toLowerCase().includes('assignment question'))
  );
}

function isSolvedAssignmentMaterial(m: StudyMaterial): boolean {
  return (
    m.resourceType === 'Solved Assignment / Answer Key' ||
    m.title.toLowerCase().includes('solved assignment') ||
    m.title.toLowerCase().includes('answer key')
  );
}

export const CollegeExplorer: React.FC<CollegeExplorerProps> = ({
  ui,
  collegeMaterials,
  collegeResults,
  selectedUniversity,
  selectedCourse,
  selectedCollegeTrack,
  selectedMedium,
  selectedYearSemester,
  selectedSubject,
  selectedMaterialType,
  showEmptySections = false,
  onSelectUniversity,
  onSelectCourse,
  onSelectCollegeTrack,
  onSelectMedium,
  onSelectYearSemester,
  onSelectSubject,
  onSelectMaterialType,
  onOpenSubjectGraphs,
  onOpenMaterial,
  onOpenResultDetail,
  onOpenResultsHub,
  onResetCategory,
}) => {
  const normalizedSelectedCourse =
    selectedCourse === 'All' ? 'All' : normalizeCollegeCourseName(selectedCourse);
  const supportsDegreeTrack =
    normalizedSelectedCourse !== 'All' &&
    isCollegeTrackSupportedDegree(normalizedSelectedCourse);
  const displayCourseWithTrack =
    normalizedSelectedCourse === 'All'
      ? 'All'
      : formatCollegeDegreeWithTrack(normalizedSelectedCourse, selectedCollegeTrack);

  // Materials & Results for selected University
  const universityMaterials = useMemo(() => {
    if (selectedUniversity === 'All') return collegeMaterials;
    return collegeMaterials.filter(
      (m) => resolveMaterialCollegeMeta(m).university === selectedUniversity
    );
  }, [collegeMaterials, selectedUniversity]);

  const universityResults = useMemo(() => {
    if (selectedUniversity === 'All') return collegeResults;
    return collegeResults.filter(
      (r) => resolveResultCollegeUniversity(r) === selectedUniversity
    );
  }, [collegeResults, selectedUniversity]);

  const universityAdmitCards = useMemo(
    () => universityResults.filter((r) => isAdmitCardResult(r)),
    [universityResults]
  );

  const universityExamResults = useMemo(
    () => universityResults.filter((r) => isDeclaredExamResult(r)),
    [universityResults]
  );

  // University counts
  const universityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const u of COLLEGE_UNIVERSITIES) counts[u.name] = 0;
    for (const m of collegeMaterials) {
      const uni = resolveMaterialCollegeMeta(m).university;
      counts[uni] = (counts[uni] ?? 0) + 1;
    }
    for (const r of collegeResults) {
      const uni = resolveResultCollegeUniversity(r);
      counts[uni] = (counts[uni] ?? 0) + 1;
    }
    return counts;
  }, [collegeMaterials, collegeResults]);

  // Clean outer degree list: strictly BA, B.Sc, B.Com, BCA, MA, M.Sc, M.Com
  const courseResultCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of universityResults) {
      const normalized = normalizeCollegeCourseName(r.boardOrExam);
      if (normalized && normalized !== 'All') {
        counts[normalized] = (counts[normalized] ?? 0) + 1;
      }
    }
    return counts;
  }, [universityResults]);

  const orderedCourses = useMemo(() => {
    const primaryCourses = PRIMARY_COLLEGE_DEGREES.map((name) =>
      COLLEGE_COURSES.find((c) => c.name === name)
    ).filter((c): c is NonNullable<typeof c> => Boolean(c));
    if (showEmptySections) return primaryCourses;
    return primaryCourses.filter(
      (course) =>
        universityMaterials.some((m) => resolveMaterialCollegeMeta(m).courseName === course.name) ||
        (courseResultCounts[course.name] ?? 0) > 0
    );
  }, [showEmptySections, universityMaterials, courseResultCounts]);

  const courseCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of universityMaterials) {
      const cName = resolveMaterialCollegeMeta(m).courseName;
      counts[cName] = (counts[cName] ?? 0) + 1;
    }
    return counts;
  }, [universityMaterials]);

  // Materials for selected Course
  const courseMaterials = useMemo(() => {
    if (normalizedSelectedCourse === 'All') return [];
    return universityMaterials.filter(
      (m) => resolveMaterialCollegeMeta(m).courseName === normalizedSelectedCourse
    );
  }, [universityMaterials, normalizedSelectedCourse]);

  // In Live Mode, if a course has only University Results / Admit Cards / Rules (0 study files yet),
  // skip the empty Track / Medium / Subject grids and land directly on Step 5 (Rules, Admit Cards & Results)
  const shouldSkipEmptyCourseSteps =
    !showEmptySections && normalizedSelectedCourse !== 'All' && courseMaterials.length === 0;

  // Counts for Programme / General vs Honours inside BA, B.Com, B.Sc
  const trackCounts = useMemo(() => {
    return {
      'Programme / General': courseMaterials.filter((m) =>
        materialMatchesCollegeTrack(m, 'Programme / General')
      ).length,
      Honours: courseMaterials.filter((m) =>
        materialMatchesCollegeTrack(m, 'Honours')
      ).length,
    };
  }, [courseMaterials]);

  // Materials filtered by selected Programme/General or Honours track
  const trackFilteredCourseMaterials = useMemo(() => {
    if (!supportsDegreeTrack || selectedCollegeTrack === 'All') return courseMaterials;
    return courseMaterials.filter((m) =>
      materialMatchesCollegeTrack(m, selectedCollegeTrack)
    );
  }, [courseMaterials, supportsDegreeTrack, selectedCollegeTrack]);

  // Medium counts for Step 3
  const englishCount = useMemo(
    () => trackFilteredCourseMaterials.filter((m) => m.medium === 'English').length,
    [trackFilteredCourseMaterials]
  );
  const hindiCount = useMemo(
    () => trackFilteredCourseMaterials.filter((m) => m.medium === 'Hindi').length,
    [trackFilteredCourseMaterials]
  );

  // Materials filtered by Track + Medium + optional Year/Semester
  const mediumFilteredMaterials = useMemo(() => {
    return trackFilteredCourseMaterials.filter((m) => {
      if (selectedMedium !== 'All' && m.medium !== selectedMedium) return false;
      if (selectedYearSemester !== 'All') {
        const meta = resolveMaterialCollegeMeta(m);
        if (meta.yearSemester && meta.yearSemester !== selectedYearSemester) return false;
      }
      return true;
    });
  }, [trackFilteredCourseMaterials, selectedMedium, selectedYearSemester]);

  // Subjects for selected Course, Track & Medium
  const subjectEntries = useMemo(() => {
    if (normalizedSelectedCourse === 'All') return [];
    const courseDef = COLLEGE_COURSES.find((c) => c.name === normalizedSelectedCourse);
    const baseSubjects = getCollegeCourseSubjects(
      normalizedSelectedCourse,
      courseDef?.group,
      supportsDegreeTrack ? selectedCollegeTrack : 'All'
    );
    const extras = Array.from(
      new Set(
        mediumFilteredMaterials
          .map((m) => m.subject)
          .filter((s) => s && !baseSubjects.some((b) => subjectMatchesFilter(s, b)))
      )
    );
    const allSubs = [...baseSubjects, ...extras];
    const entries = allSubs.map((sub) => ({
      name: sub,
      count: mediumFilteredMaterials.filter((m) => subjectMatchesFilter(m.subject, sub)).length,
    }));
    return showEmptySections ? entries : entries.filter((e) => e.count > 0);
  }, [
    normalizedSelectedCourse,
    supportsDegreeTrack,
    selectedCollegeTrack,
    mediumFilteredMaterials,
    showEmptySections,
  ]);

  // Subject-filtered materials for Step 5 & 6
  const subjectMaterials = useMemo(() => {
    if (selectedSubject === 'All') return [];
    return mediumFilteredMaterials.filter((m) =>
      subjectMatchesFilter(m.subject, selectedSubject)
    );
  }, [mediumFilteredMaterials, selectedSubject]);

  const assignmentMaterials = useMemo(
    () =>
      subjectMaterials.filter(
        (m) => isAssignmentQuestionMaterial(m) || isSolvedAssignmentMaterial(m)
      ),
    [subjectMaterials]
  );

  const groupedAssignmentsByYear = useMemo(
    () => groupByYearDesc(assignmentMaterials),
    [assignmentMaterials]
  );

  const syllabusMaterials = useMemo(
    () => subjectMaterials.filter((m) => matchesTrackMaterialCard(m, 'syllabus')),
    [subjectMaterials]
  );

  const visibleMaterialCards = useMemo(() => {
    return COLLEGE_MATERIAL_CARDS.filter((card) => {
      if (card.specialKind === 'rules') return true;
      if (showEmptySections) return true;
      if (card.specialKind === 'assignments') return assignmentMaterials.length > 0;
      if (card.specialKind === 'admit-cards') return universityAdmitCards.length > 0;
      if (card.specialKind === 'results') return universityExamResults.length > 0;
      return subjectMaterials.some((m) => matchesTrackMaterialCard(m, card.id));
    });
  }, [
    showEmptySections,
    subjectMaterials,
    assignmentMaterials,
    universityAdmitCards,
    universityExamResults,
  ]);

  const canOpenSubjectGraph =
    selectedSubject !== 'All' &&
    Boolean(onOpenSubjectGraphs) &&
    GRAPH_SUPPORTED_SUBJECTS.some((g) => selectedSubject.toLowerCase().includes(g));

  const activeMaterialCardDef = COLLEGE_MATERIAL_CARDS.find(
    (c) => c.id === selectedMaterialType
  );
  const activeUniversityRules =
    selectedUniversity !== 'All' ? COLLEGE_EXAM_RULES[selectedUniversity] : undefined;

  // Determine exact single active step
  const isStep1Universities = selectedUniversity === 'All';
  const isStep2Courses = !isStep1Universities && normalizedSelectedCourse === 'All';
  const isStep2bDegreeTrack =
    !isStep1Universities &&
    !isStep2Courses &&
    !shouldSkipEmptyCourseSteps &&
    supportsDegreeTrack &&
    selectedCollegeTrack === 'All';
  const isStep3Medium =
    !isStep1Universities &&
    !isStep2Courses &&
    !shouldSkipEmptyCourseSteps &&
    !isStep2bDegreeTrack &&
    selectedMedium === 'All';
  const isStep4Subjects =
    !isStep1Universities &&
    !isStep2Courses &&
    !shouldSkipEmptyCourseSteps &&
    !isStep2bDegreeTrack &&
    !isStep3Medium &&
    selectedSubject === 'All';
  const isStep5MaterialCards =
    !isStep1Universities &&
    !isStep2Courses &&
    !isStep2bDegreeTrack &&
    !isStep3Medium &&
    !isStep4Subjects &&
    selectedMaterialType === 'All';
  const isStep6Rules = !isStep5MaterialCards && selectedMaterialType === 'exam-pattern';
  const isStep6Assignments = !isStep5MaterialCards && selectedMaterialType === 'assignments';
  const isStep6AdmitOrResults =
    !isStep5MaterialCards &&
    (selectedMaterialType === 'admit-cards' || selectedMaterialType === 'results');
  const isStep6FilesList =
    !isStep1Universities &&
    !isStep2Courses &&
    !isStep2bDegreeTrack &&
    !isStep3Medium &&
    !isStep4Subjects &&
    !isStep5MaterialCards &&
    !isStep6Rules &&
    !isStep6Assignments &&
    !isStep6AdmitOrResults;

  // Step-by-step Back handler (always goes exactly 1 step back)
  const handleStepBack = () => {
    if (selectedMaterialType !== 'All') {
      onSelectMaterialType('All');
      return;
    }
    if (!shouldSkipEmptyCourseSteps && selectedSubject !== 'All') {
      onSelectSubject('All');
      return;
    }
    if (!shouldSkipEmptyCourseSteps && selectedMedium !== 'All') {
      onSelectMedium('All');
      return;
    }
    if (!shouldSkipEmptyCourseSteps && supportsDegreeTrack && selectedCollegeTrack !== 'All') {
      onSelectCollegeTrack('All');
      return;
    }
    if (normalizedSelectedCourse !== 'All') {
      onSelectCourse('All');
      return;
    }
    if (selectedUniversity !== 'All') {
      onSelectUniversity('All');
      return;
    }
    onResetCategory();
  };

  // Clickable Breadcrumbs
  const collegeBreadcrumbs: BreadcrumbSegment[] = [
    { label: ui.nav.home, onClick: onResetCategory },
    {
      label: ui.categories.items.college.title,
      onClick: selectedUniversity !== 'All' ? () => onSelectUniversity('All') : undefined,
    },
  ];
  if (selectedUniversity !== 'All') {
    collegeBreadcrumbs.push({
      label: selectedUniversity,
      onClick: normalizedSelectedCourse !== 'All' ? () => onSelectCourse('All') : undefined,
    });
  }
  if (normalizedSelectedCourse !== 'All') {
    collegeBreadcrumbs.push({
      label: normalizedSelectedCourse,
      onClick: supportsDegreeTrack
        ? selectedCollegeTrack !== 'All'
          ? () => onSelectCollegeTrack('All')
          : undefined
        : selectedMedium !== 'All'
          ? () => onSelectMedium('All')
          : undefined,
    });
  }
  if (supportsDegreeTrack && selectedCollegeTrack !== 'All') {
    collegeBreadcrumbs.push({
      label: displayCourseWithTrack,
      onClick: selectedMedium !== 'All' ? () => onSelectMedium('All') : undefined,
    });
  }
  if (selectedMedium !== 'All') {
    collegeBreadcrumbs.push({
      label: `${selectedMedium} Medium`,
      onClick: selectedSubject !== 'All' ? () => onSelectSubject('All') : undefined,
    });
  }
  if (selectedSubject !== 'All') {
    collegeBreadcrumbs.push({
      label: selectedSubject,
      onClick: selectedMaterialType !== 'All' ? () => onSelectMaterialType('All') : undefined,
    });
  }
  if (activeMaterialCardDef) {
    collegeBreadcrumbs.push({ label: activeMaterialCardDef.label });
  }

  const headerTitle = isStep1Universities
    ? ui.categories.items.college.title
    : isStep2Courses
      ? `${selectedUniversity} — Select Degree`
      : isStep2bDegreeTrack
        ? `${selectedUniversity} · ${normalizedSelectedCourse} — Programme / General or Honours`
        : isStep3Medium
          ? `${selectedUniversity} · ${displayCourseWithTrack} — Select Study Medium`
          : isStep4Subjects
            ? `${selectedUniversity} · ${displayCourseWithTrack} (${selectedMedium})`
            : isStep5MaterialCards
              ? selectedSubject !== 'All'
                ? `${selectedSubject} — Study Resources`
                : `${selectedUniversity} · ${displayCourseWithTrack} — Updates & Rules`
              : isStep6Rules
                ? `${selectedUniversity} — Rules & Exam Pattern`
                : activeMaterialCardDef
                  ? selectedSubject !== 'All'
                    ? `${selectedSubject} — ${activeMaterialCardDef.label}`
                    : `${selectedUniversity} · ${displayCourseWithTrack} — ${activeMaterialCardDef.label}`
                  : ui.categories.items.college.title;

  const headerSubtitle = isStep1Universities
    ? 'Direct national access to IGNOU alongside selected major Indian universities'
    : isStep2Courses
      ? 'Select your degree programme (BA, B.Sc, B.Com, BCA, MA, M.Sc, M.Com)'
      : isStep2bDegreeTrack
        ? `Choose ${normalizedSelectedCourse} (Programme / General) or ${normalizedSelectedCourse} (Honours)`
        : isStep3Medium
          ? 'Choose English Medium or Hindi Medium materials for this course'
          : isStep4Subjects
            ? selectedCollegeTrack === 'Honours'
              ? `Select your ${normalizedSelectedCourse} Honours subject for Syllabus, Books, Notes, Sample Papers & Previous Year Question Papers`
              : 'Pick a subject to open Syllabus, Books, Notes, Sample Papers & Previous Year Question Papers'
            : isStep5MaterialCards
              ? selectedMedium !== 'All'
                ? `${selectedUniversity} · ${displayCourseWithTrack} · ${selectedMedium} Medium`
                : `${selectedUniversity} · ${displayCourseWithTrack}`
              : undefined;

  return (
    <section
      id="college-explorer"
      aria-label="College and University"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-4"
    >
      {/* Clean Top Step Header + Universal Back + Breadcrumbs */}
      <ViewNavHeader
        onBack={handleStepBack}
        backLabel="Back"
        breadcrumbs={collegeBreadcrumbs}
      />
      <div className="mb-4 sm:mb-5">
        <h2 className="font-display font-bold text-lg sm:text-xl text-[#102A56] dark:text-white leading-snug tracking-tight">
          {headerTitle}
        </h2>
        {headerSubtitle && (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {headerSubtitle}
          </p>
        )}
      </div>

      {/* STEP 1: Compact 2-Column Grid for IGNOU + Selected Major Universities */}
      {isStep1Universities && (
        <div className={COMPACT_GRID_2COL_THREE}>
          {COLLEGE_UNIVERSITIES.filter(
            (uni) => showEmptySections || (universityCounts[uni.name] ?? 0) > 0
          ).map((uni) => {
            const isIgnou = uni.name === 'IGNOU';
            const count = universityCounts[uni.name] ?? 0;
            const UniIcon = isIgnou ? Globe : Building2;
            const accentClass = isIgnou
              ? 'text-[#2563EB] dark:text-[#60A5FA]'
              : 'text-[#102A56] dark:text-[#93C5FD]';

            return (
              <button
                key={uni.id}
                type="button"
                onClick={() => onSelectUniversity(uni.name)}
                className={`${compactCardClass(false)} cursor-pointer`}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, accentClass)}>
                    <UniIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 min-w-0 w-full">
                  <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {uni.name}
                  </h3>
                  {isIgnou && (
                    <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300">
                      All-India
                    </span>
                  )}
                </div>
                <p className={compactSubtitleClass(false)}>{uni.subtitle}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* STEP 2: Clean Main Degrees (BA, B.Sc, B.Com, BCA, MA, M.Sc, M.Com) */}
      {isStep2Courses && (
        orderedCourses.length > 0 ? (
          <div className={COMPACT_GRID_2COL_THREE}>
            {orderedCourses.map((course) => {
              const count = courseCounts[course.name] ?? 0;
              const resCount = courseResultCounts[course.name] ?? 0;
              const badgeText =
                count > 0
                  ? `${count} ${count === 1 ? 'file' : 'files'}`
                  : resCount > 0
                    ? `${resCount} ${resCount === 1 ? 'update' : 'updates'}`
                    : '0 files';
              return (
                <button
                  key={course.name}
                  type="button"
                  onClick={() => onSelectCourse(course.name, course.group)}
                  className={`${compactCardClass(false)} cursor-pointer`}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                      <GraduationCap className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className={compactCountClass(false)}>{badgeText}</span>
                  </div>
                  <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {course.name}
                  </h3>
                  <p className={compactSubtitleClass(false)}>{course.subtitle}</p>
                </button>
              );
            })}
          </div>
        ) : (
          <SectionEmptyState
            contextLabel={`${selectedUniversity} Degrees`}
            onBack={handleStepBack}
          />
        )
      )}

      {/* STEP 2B: Programme / General vs Honours inside BA, B.Com & B.Sc */}
      {isStep2bDegreeTrack && (
        <div className={`${COMPACT_GRID_2COL} max-w-2xl`}>
          {(
            [
              {
                track: 'Programme / General' as CollegeDegreeTrack,
                title: `${normalizedSelectedCourse} (Programme / General)`,
                desc:
                  TRACK_CARD_SUBTITLES[normalizedSelectedCourse]?.programme ??
                  `General multidisciplinary subjects for ${normalizedSelectedCourse}`,
                count: trackCounts['Programme / General'],
                icon: BookOpen,
                accent: 'text-[#2563EB] dark:text-[#60A5FA]',
              },
              {
                track: 'Honours' as CollegeDegreeTrack,
                title: `${normalizedSelectedCourse} (Honours)`,
                desc:
                  TRACK_CARD_SUBTITLES[normalizedSelectedCourse]?.honours ??
                  `Focused Honours subject tracks for ${normalizedSelectedCourse}`,
                count: trackCounts.Honours,
                icon: Award,
                accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
              },
            ] as const
          ).map((item) => {
            const TrackIcon = item.icon;
            return (
              <button
                key={item.track}
                type="button"
                onClick={() => onSelectCollegeTrack(item.track)}
                className={`${compactCardClass(false)} cursor-pointer`}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, item.accent)}>
                    <TrackIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {item.count} {item.count === 1 ? 'file' : 'files'}
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-2">
                  {item.title}
                </h3>
                <p className={compactSubtitleClass(false)}>{item.desc}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* STEP 3: Study Medium (English Medium / Hindi Medium) */}
      {isStep3Medium && (
        <div className={`${COMPACT_GRID_2COL} max-w-2xl`}>
          {(
            [
              {
                medium: 'English' as StudyMedium,
                title: 'English Medium',
                desc: 'Syllabus, books, notes, sample papers & Previous Year Question Papers',
                count: englishCount,
              },
              {
                medium: 'Hindi' as StudyMedium,
                title: 'Hindi Medium (हिंदी माध्यम)',
                desc: 'हिंदी माध्यम पाठ्यक्रम, पुस्तकें, नोट्स और पिछले वर्ष के पेपर',
                count: hindiCount,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.medium}
              type="button"
              onClick={() => onSelectMedium(item.medium)}
              className={`${compactCardClass(false)} cursor-pointer`}
            >
              <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                  <Languages className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                </span>
                <span className={compactCountClass(false)}>
                  {item.count} {item.count === 1 ? 'file' : 'files'}
                </span>
              </div>
              <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                {item.title}
              </h3>
              <p className={compactSubtitleClass(false)}>{item.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* STEP 4: Subject Selection */}
      {isStep4Subjects && (
        subjectEntries.length > 0 ? (
          <div className={COMPACT_GRID_2COL_THREE}>
            {subjectEntries.map((entry) => (
              <button
                key={entry.name}
                type="button"
                onClick={() => onSelectSubject(entry.name)}
                className={`${compactCardClass(false)} cursor-pointer`}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                    <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {entry.count} {entry.count === 1 ? 'file' : 'files'}
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {entry.name}
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Syllabus, Books, Notes &amp; Papers
                </p>
              </button>
            ))}
          </div>
        ) : (
          <SectionEmptyState
            contextLabel={`${selectedUniversity} · ${displayCourseWithTrack}`}
            onBack={handleStepBack}
          />
        )
      )}

      {/* STEP 5: Material & Pattern Cards (Syllabus | Books | Notes | Sample Papers | Previous Year Question Paper | Rules & Exam Pattern | Assignments | Admit Cards | Results) */}
      {isStep5MaterialCards && (
        <div className="space-y-4">
          {/* Compact Year / Semester Filter (shown when study files exist) */}
          {courseMaterials.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Year / Sem:
              </span>
              <button
                type="button"
                onClick={() => onSelectYearSemester('All')}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                  selectedYearSemester === 'All'
                    ? 'bg-[#102A56] dark:bg-[#2563EB] text-white border-transparent'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
                }`}
              >
                All Years
              </button>
              {COLLEGE_YEAR_SEMESTERS.map((ys) => (
                <button
                  key={ys}
                  type="button"
                  onClick={() => onSelectYearSemester(ys)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                    selectedYearSemester === ys
                      ? 'bg-[#102A56] dark:bg-[#2563EB] text-white border-transparent'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
                  }`}
                >
                  {ys}
                </button>
              ))}
            </div>
          )}

          <div className={COMPACT_GRID_2COL_THREE}>
            {visibleMaterialCards.map((card) => {
              const Icon = card.icon;
              const count =
                card.specialKind === 'rules'
                  ? syllabusMaterials.length
                  : card.specialKind === 'assignments'
                    ? assignmentMaterials.length
                    : card.specialKind === 'admit-cards'
                      ? universityAdmitCards.length
                      : card.specialKind === 'results'
                        ? universityExamResults.length
                        : subjectMaterials.filter((m) => matchesTrackMaterialCard(m, card.id))
                            .length;

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectMaterialType(card.id)}
                  className={`${compactCardClass(false)} cursor-pointer`}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span className={compactIconBoxClass(false, card.accent)}>
                      <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className={compactCountClass(false)}>
                      {card.specialKind === 'rules'
                        ? count > 0
                          ? `Rules + ${count}`
                          : 'Exam Rules'
                        : `${count} ${count === 1 ? 'item' : 'items'}`}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-2">
                    {card.label}
                  </h3>
                  <p className={compactSubtitleClass(false)}>{card.subtitle}</p>
                </button>
              );
            })}

            {canOpenSubjectGraph && onOpenSubjectGraphs && (
              <button
                type="button"
                onClick={() => onOpenSubjectGraphs(selectedSubject, normalizedSelectedCourse)}
                className={`${compactCardClass(false)} cursor-pointer`}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                    <LineChart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>Interactive</span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  Subject Graphs
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Interactive plots &amp; curves for {selectedSubject}
                </p>
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 6A: Dedicated Rules & Exam Pattern View */}
      {isStep6Rules && selectedUniversity !== 'All' && activeUniversityRules && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-[#7C3AED] dark:text-[#A78BFA] flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                    {selectedUniversity} — Official Exam Pattern &amp; Passing Rules
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {[
                      displayCourseWithTrack,
                      selectedSubject !== 'All' ? selectedSubject : null,
                      selectedMedium !== 'All' ? `${selectedMedium} Medium` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-violet-50 dark:bg-violet-950/50 text-[#6D28D9] dark:text-violet-300">
                University Guidelines
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>Evaluation Weightage</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeUniversityRules.evaluationSplit}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8] mb-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Exam Cycle &amp; Schedule</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeUniversityRules.examCycle}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#16A34A] dark:text-[#4ADE80] mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Passing Criteria</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeUniversityRules.passingCriteria}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D97706] dark:text-[#FBBF24] mb-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>Question Paper Pattern</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeUniversityRules.paperPattern}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl p-4 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 space-y-1.5">
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                <strong>Assignments / Internal Assessment:</strong>{' '}
                {activeUniversityRules.assignmentOrInternalRule}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <strong>Study Medium:</strong> {activeUniversityRules.mediumInfo}
              </p>
            </div>
          </div>

          {syllabusMaterials.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5">
              <h4 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white mb-3">
                Uploaded Syllabus &amp; Course Blueprints ({syllabusMaterials.length})
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {syllabusMaterials.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => onOpenMaterial?.(mat)}
                    className="group w-full text-left rounded-xl p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug transition-colors">
                        {mat.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {mat.medium} Medium · {mat.year} · {formatResourceTypeLabel(mat.resourceType)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>Open</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 6B: Dedicated Assignments View (Question Papers & Solved Keys grouped by Session) */}
      {isStep6Assignments && (
        <div className="space-y-4">
          {groupedAssignmentsByYear.length === 0 ? (
            <SectionEmptyState
              contextLabel={`${selectedSubject} · Assignments (${selectedMedium} Medium)`}
              onBack={handleStepBack}
            />
          ) : (
            groupedAssignmentsByYear.map(({ year: sessionYear, items }) => (
              <div
                key={sessionYear}
                className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5"
              >
                <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                    Session {sessionYear}
                  </h3>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {items.length} {items.length === 1 ? 'file' : 'files'}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {items.map((mat) => {
                    const isSolved = isSolvedAssignmentMaterial(mat);
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => onOpenMaterial?.(mat)}
                        className="group w-full text-left rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span
                              className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                isSolved
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300'
                              }`}
                            >
                              {isSolved ? 'Solved Answer Key' : 'Question Paper'}
                            </span>
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              {mat.medium} Medium · {mat.year}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug transition-colors">
                            {mat.title}
                          </h4>
                          {mat.summary && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {mat.summary}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                          <span>Read / PDF</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* STEP 6C: Admit Cards & University Results */}
      {isStep6AdmitOrResults && (
        <InlineResultsList
          ui={ui}
          heading={
            selectedMaterialType === 'admit-cards'
              ? `${selectedUniversity} — Admit Cards & Hall Tickets`
              : `${selectedUniversity} — Exam Results & Grade Cards`
          }
          items={
            selectedMaterialType === 'admit-cards'
              ? universityAdmitCards
              : universityExamResults
          }
          showEmptyState={true}
          onBack={handleStepBack}
          onOpenResultDetail={onOpenResultDetail}
          onOpenAllResultsHub={() => onOpenResultsHub(normalizedSelectedCourse)}
        />
      )}

      {/* STEP 6D: Books / Notes / Sample Papers / PYQs render cleanly in <MaterialsSection compactTop /> below */}
      {isStep6FilesList && null}
    </section>
  );
};
