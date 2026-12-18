import React, { useMemo } from 'react';
import {
  Award,
  Bookmark,
  BookMarked,
  Briefcase,
  GraduationCap,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ACADEMIC_STREAMS,
  BOARDS_AND_EXAMS,
  CENTRAL_GOVT_EXAMS,
  COLLEGE_COURSES,
  COLLEGE_DEGREE_TRACKS,
  COLLEGE_STREAM_GROUPS,
  COLLEGE_UNIVERSITIES,
  COLLEGE_YEAR_SEMESTERS,
  getContextualSubjectsForFilters,
  hasSchoolClassInteractiveGraphs,
  hasSchoolStreamInteractiveGraphs,
  hasSchoolSubjectInteractiveGraphs,
  isCollegeTrackSupportedDegree,
  isSeniorSecondaryClass,
  JOB_GROUPS,
  materialMatchesSchoolBoard,
  NCERT_CURRICULUM_NAME,
  normalizeCollegeCourseName,
  OTHER_INDIAN_STATES_AND_UTS,
  PRIORITY_INDIAN_STATES,
  resolveMaterialCollegeMeta,
  resolveMaterialGovtMeta,
  resolveMaterialStream,
  SCHOOL_BOARD_OPTIONS,
  SCHOOL_CLASS_LEVELS,
  STATE_GOVT_EXAMS_BY_STATE,
  STREAM_SUBJECTS_MAP,
  subjectMatchesFilter,
} from '../data/defaultData';
import { formatClassLabel, UIStrings } from '../data/translations';
import {
  AcademicStream,
  CollegeDegreeTrack,
  CollegeStreamGroup,
  CollegeUniversity,
  CollegeYearSemester,
  FilterState,
  GovtType,
  JobGroup,
  ResourceType,
  StudyCategory,
  StudyMaterial,
  StudyMedium,
} from '../types';
import { formatResourceTypeLabel } from '../utils/yearSort';
import type { CategoryActionId } from './CategoriesGrid';

interface SmartFilterBarProps {
  ui: UIStrings;
  filters: FilterState;
  onChange: (next: Partial<FilterState>) => void;
  onClear: () => void;
  resultCount: number;
  bookmarkCount: number;
  availableBoards: string[];
  availableSubjects: string[];
  classCounts?: Record<string, number>;
  trackCounts?: Record<string, number>;
  categoryCounts?: Record<CategoryActionId, number>;
  entranceTracks?: string[];
  govtTracks?: string[];
  schoolMaterials?: StudyMaterial[];
  entranceMaterials?: StudyMaterial[];
  govtMaterials?: StudyMaterial[];
  collegeMaterials?: StudyMaterial[];
  showEmptySections?: boolean;
  variant?: 'section' | 'drawer';
  onApply?: () => void;
}

const RESOURCE_TYPES: Array<'All' | ResourceType> = [
  'All',
  'Syllabus & Blueprint',
  'Books / Textbooks',
  'Notes',
  'MCQs',
  'Sample Paper',
  'PYQ',
  'Formula Sheet',
  'Revision Guide',
  'Assignment Question Paper',
  'Solved Assignment / Answer Key',
];

const MEDIUM_OPTIONS: Array<{ value: 'All' | StudyMedium; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'English', label: 'English Medium' },
  { value: 'Hindi', label: 'Hindi Medium (हिंदी)' },
];

export const SmartFilterBar: React.FC<SmartFilterBarProps> = ({
  ui,
  filters,
  onChange,
  onClear,
  resultCount,
  bookmarkCount,
  classCounts = {},
  categoryCounts,
  entranceTracks = [],
  govtTracks = [],
  schoolMaterials = [],
  entranceMaterials = [],
  govtMaterials = [],
  collegeMaterials = [],
  showEmptySections = true,
  variant = 'section',
  onApply,
}) => {
  const isDrawer = variant === 'drawer';

  // === Step 1: 4 Clean Category Pathway Cards (Strictly hides zero-item categories for public visitors) ===
  const categoryCards: Array<{
    value: StudyCategory;
    actionId: CategoryActionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
  }> = [
    {
      value: 'School',
      actionId: 'school',
      label: ui.categories.items.school.title,
      icon: BookMarked,
      count: schoolMaterials.length + (categoryCounts?.school ?? 0),
    },
    {
      value: 'Govt Jobs',
      actionId: 'govt',
      label: ui.categories.items.govt.title,
      icon: Briefcase,
      count: govtMaterials.length + (categoryCounts?.govt ?? 0),
    },
    {
      value: 'Entrance',
      actionId: 'entrance',
      label: ui.categories.items.entrance.title,
      icon: Award,
      count: entranceMaterials.length + (categoryCounts?.entrance ?? 0),
    },
    {
      value: 'College',
      actionId: 'college',
      label: ui.categories.items.college.title,
      icon: GraduationCap,
      count: collegeMaterials.length + (categoryCounts?.college ?? 0),
    },
  ];

  const visibleCategoryCards = categoryCards.filter(
    (c) => showEmptySections || c.count > 0 || c.value === 'School'
  );

  const handleSelectCategory = (cat: StudyCategory) => {
    const nextCategory: 'All' | StudyCategory = filters.category === cat ? 'All' : cat;
    onChange({
      category: nextCategory,
      scope: 'All',
      govtType: 'All',
      govtState: 'All',
      jobGroup: 'All',
      govtPost: 'All',
      boardOrExam: 'All',
      classLevel: 'All',
      stream: 'All',
      university: 'All',
      collegeGroup: 'All',
      collegeTrack: 'All',
      yearSemester: 'All',
      subject: 'All',
    });
  };

  // === Path A (School Education) Options ===
  const visibleSchoolClasses = useMemo(
    () =>
      SCHOOL_CLASS_LEVELS.filter(
        (cls) =>
          showEmptySections ||
          (classCounts[cls] ?? 0) > 0 ||
          hasSchoolClassInteractiveGraphs(cls)
      ),
    [showEmptySections, classCounts]
  );

  const schoolBoardOptions = useMemo(() => {
    const classScoped =
      filters.classLevel !== 'All'
        ? schoolMaterials.filter((m) => m.classLevel === filters.classLevel)
        : schoolMaterials;
    const allSchoolBoards = SCHOOL_BOARD_OPTIONS.map((b) => b.name);
    if (showEmptySections) return allSchoolBoards;
    return allSchoolBoards.filter(
      (board) =>
        classScoped.some((m) => materialMatchesSchoolBoard(m, board, false)) ||
        (board === NCERT_CURRICULUM_NAME &&
          (filters.classLevel === 'All' || hasSchoolClassInteractiveGraphs(filters.classLevel)))
    );
  }, [schoolMaterials, filters.classLevel, showEmptySections]);

  // === Path B (Govt Job Exams) Options ===
  const stateMaterialCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of govtMaterials) {
      const meta = resolveMaterialGovtMeta(m);
      if (meta.govtType === 'State' && meta.govtState) {
        counts[meta.govtState] = (counts[meta.govtState] ?? 0) + 1;
      }
    }
    return counts;
  }, [govtMaterials]);

  const govtExamOptions = useMemo(() => {
    const matchingFromMaterials = govtMaterials
      .filter((m) => {
        const meta = resolveMaterialGovtMeta(m);
        if (filters.govtType !== 'All' && meta.govtType !== filters.govtType) return false;
        if (filters.govtState !== 'All' && meta.govtState !== filters.govtState) return false;
        if (filters.jobGroup !== 'All' && meta.jobGroup !== filters.jobGroup) return false;
        return true;
      })
      .map((m) => m.boardOrExam);

    const centralNames = CENTRAL_GOVT_EXAMS.filter(
      (e) => filters.jobGroup === 'All' || e.groups.includes(filters.jobGroup)
    ).map((e) => e.name);

    const stateNames =
      filters.govtState !== 'All'
        ? STATE_GOVT_EXAMS_BY_STATE[filters.govtState] ?? []
        : Object.values(STATE_GOVT_EXAMS_BY_STATE).flat();

    const catalogNames =
      filters.govtType === 'Central'
        ? centralNames
        : filters.govtType === 'State'
          ? stateNames
          : [...centralNames, ...stateNames, ...govtTracks];

    if (showEmptySections) {
      return Array.from(new Set([...matchingFromMaterials, ...catalogNames]));
    }
    return Array.from(new Set(matchingFromMaterials));
  }, [
    govtMaterials,
    govtTracks,
    filters.govtType,
    filters.govtState,
    filters.jobGroup,
    showEmptySections,
  ]);

  // === Path C1 (Entrance Exams) Options ===
  const entranceExamOptions = useMemo(() => {
    const catalog = BOARDS_AND_EXAMS.filter((b) => b.category === 'Entrance').map((b) => b.name);
    const merged = Array.from(new Set([...catalog, ...entranceTracks]));
    if (showEmptySections) return merged;
    const nonEmpty = new Set(entranceTracks);
    return merged.filter((name) => nonEmpty.has(name));
  }, [entranceTracks, showEmptySections]);

  // === Path C2 (College & University) Options ===
  const collegeCourseCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of collegeMaterials) {
      const course = normalizeCollegeCourseName(m.boardOrExam);
      counts[course] = (counts[course] ?? 0) + 1;
    }
    return counts;
  }, [collegeMaterials]);

  const collegeGroupCounts = useMemo(() => {
    const counts: Record<CollegeStreamGroup, number> = {
      'Engineering & Tech': 0,
      'Arts & Humanities': 0,
      'Commerce, Finance & Management': 0,
      'Science & Medical': 0,
      'Law & Education': 0,
    };
    for (const m of collegeMaterials) {
      const meta = resolveMaterialCollegeMeta(m);
      counts[meta.collegeGroup] += 1;
    }
    return counts;
  }, [collegeMaterials]);

  const visibleCollegeUniversities = useMemo(() => {
    if (showEmptySections) return COLLEGE_UNIVERSITIES;
    return COLLEGE_UNIVERSITIES.filter((uni) =>
      collegeMaterials.some((m) => resolveMaterialCollegeMeta(m).university === uni.name)
    );
  }, [collegeMaterials, showEmptySections]);

  const visibleCollegeGroups = useMemo(
    () => COLLEGE_STREAM_GROUPS.filter((grp) => showEmptySections || collegeGroupCounts[grp] > 0),
    [showEmptySections, collegeGroupCounts]
  );

  const visibleCollegeCourses = useMemo(() => {
    return COLLEGE_COURSES.filter((course) => {
      if (filters.collegeGroup !== 'All' && course.group !== filters.collegeGroup) return false;
      if (showEmptySections) return true;
      if (filters.university !== 'All') {
        return collegeMaterials.some((m) => {
          const meta = resolveMaterialCollegeMeta(m);
          return meta.university === filters.university && meta.courseName === course.name;
        });
      }
      return (collegeCourseCounts[course.name] ?? 0) > 0;
    });
  }, [filters.collegeGroup, filters.university, collegeMaterials, showEmptySections, collegeCourseCounts]);

  const visibleCollegeYearSemesters = useMemo(() => {
    if (showEmptySections) return COLLEGE_YEAR_SEMESTERS;
    const pool = collegeMaterials.filter((m) => {
      const meta = resolveMaterialCollegeMeta(m);
      if (filters.collegeGroup !== 'All' && meta.collegeGroup !== filters.collegeGroup) {
        return false;
      }
      if (
        filters.boardOrExam !== 'All' &&
        normalizeCollegeCourseName(m.boardOrExam) !==
          normalizeCollegeCourseName(filters.boardOrExam)
      ) {
        return false;
      }
      return true;
    });
    return COLLEGE_YEAR_SEMESTERS.filter((ys) =>
      pool.some((m) => resolveMaterialCollegeMeta(m).yearSemester === ys)
    );
  }, [collegeMaterials, filters.collegeGroup, filters.boardOrExam, showEmptySections]);

  // === Strictly Contextual Subjects for Active Category (Hides zero-item subjects publicly) ===
  const activeCategoryPool = useMemo(() => {
    if (filters.category === 'School') {
      return schoolMaterials.filter((m) => {
        if (
          filters.boardOrExam !== 'All' &&
          !materialMatchesSchoolBoard(m, filters.boardOrExam, true)
        ) {
          return false;
        }
        if (filters.classLevel !== 'All' && m.classLevel !== filters.classLevel) return false;
        if (filters.stream !== 'All') {
          const st = resolveMaterialStream(m);
          const matchSub = STREAM_SUBJECTS_MAP[filters.stream].some((s) =>
            subjectMatchesFilter(m.subject, s)
          );
          if (st && st !== filters.stream) return false;
          if (!st && !matchSub) return false;
        }
        return true;
      });
    }
    if (filters.category === 'Govt Jobs') {
      return govtMaterials.filter((m) => {
        const meta = resolveMaterialGovtMeta(m);
        if (filters.govtType !== 'All' && meta.govtType !== filters.govtType) return false;
        if (filters.govtState !== 'All' && meta.govtState !== filters.govtState) return false;
        if (filters.jobGroup !== 'All' && meta.jobGroup !== filters.jobGroup) return false;
        if (filters.boardOrExam !== 'All' && m.boardOrExam !== filters.boardOrExam) return false;
        return true;
      });
    }
    if (filters.category === 'Entrance') {
      return entranceMaterials.filter((m) => {
        if (filters.boardOrExam !== 'All' && m.boardOrExam !== filters.boardOrExam) return false;
        if (filters.stream !== 'All') {
          const st = resolveMaterialStream(m);
          const matchSub = STREAM_SUBJECTS_MAP[filters.stream].some((s) =>
            subjectMatchesFilter(m.subject, s)
          );
          if (st && st !== filters.stream) return false;
          if (!st && !matchSub) return false;
        }
        return true;
      });
    }
    if (filters.category === 'College') {
      return collegeMaterials.filter((m) => {
        const cMeta = resolveMaterialCollegeMeta(m);
        if (filters.collegeGroup !== 'All' && cMeta.collegeGroup !== filters.collegeGroup) {
          return false;
        }
        if (
          filters.boardOrExam !== 'All' &&
          normalizeCollegeCourseName(m.boardOrExam) !==
            normalizeCollegeCourseName(filters.boardOrExam)
        ) {
          return false;
        }
        if (filters.yearSemester !== 'All' && cMeta.yearSemester !== filters.yearSemester) {
          return false;
        }
        return true;
      });
    }
    return [];
  }, [filters, schoolMaterials, govtMaterials, entranceMaterials, collegeMaterials]);

  const contextualSubjects = useMemo(() => {
    if (filters.category === 'All') return [];
    const base = getContextualSubjectsForFilters(filters);
    const merged = Array.from(
      new Set([...base, ...activeCategoryPool.map((m) => m.subject)])
    );
    if (showEmptySections) return merged;
    return merged.filter(
      (sub) =>
        activeCategoryPool.some((m) => subjectMatchesFilter(m.subject, sub)) ||
        (filters.category === 'School' &&
          hasSchoolSubjectInteractiveGraphs(filters.classLevel, sub))
    );
  }, [filters, activeCategoryPool, showEmptySections]);

  // Visible School Streams (Class 11 & 12)
  const visibleSchoolStreams = useMemo(() => {
    if (!isSeniorSecondaryClass(filters.classLevel)) return [];
    if (showEmptySections) return ACADEMIC_STREAMS;
    const clsPool = schoolMaterials.filter((m) => m.classLevel === filters.classLevel);
    return ACADEMIC_STREAMS.filter(
      (st) =>
        hasSchoolStreamInteractiveGraphs(filters.classLevel, st) ||
        clsPool.some((m) => {
          const resolved = resolveMaterialStream(m);
          if (resolved) return resolved === st;
          return STREAM_SUBJECTS_MAP[st].some((s) => subjectMatchesFilter(m.subject, s));
        })
    );
  }, [filters.classLevel, schoolMaterials, showEmptySections]);

  // Visible Govt Divisions, States & Job Groups
  const govtDivisionCounts = useMemo(() => {
    let central = 0;
    let state = 0;
    const groups: Record<JobGroup, number> = {
      'Group A': 0,
      'Group B': 0,
      'Group C': 0,
      'Group D': 0,
    };
    for (const m of govtMaterials) {
      const meta = resolveMaterialGovtMeta(m);
      if (meta.govtType === 'Central') central += 1;
      else state += 1;
      groups[meta.jobGroup] += 1;
    }
    return { central, state, groups };
  }, [govtMaterials]);

  const visiblePriorityStates = PRIORITY_INDIAN_STATES.filter(
    (st) => showEmptySections || (stateMaterialCounts[st] ?? 0) > 0
  );
  const visibleOtherStates = OTHER_INDIAN_STATES_AND_UTS.filter(
    (st) => showEmptySections || (stateMaterialCounts[st] ?? 0) > 0
  );
  const visibleJobGroups = JOB_GROUPS.filter(
    (grp) => showEmptySections || govtDivisionCounts.groups[grp] > 0
  );

  // Visible CUET Streams
  const visibleCuetStreams = useMemo(() => {
    if (filters.category !== 'Entrance' || filters.boardOrExam !== 'CUET UG') return [];
    if (showEmptySections) return ACADEMIC_STREAMS;
    const cuetPool = entranceMaterials.filter((m) => m.boardOrExam === 'CUET UG');
    return ACADEMIC_STREAMS.filter((st) =>
      STREAM_SUBJECTS_MAP[st].some((s) => cuetPool.some((m) => subjectMatchesFilter(m.subject, s)))
    );
  }, [filters.category, filters.boardOrExam, entranceMaterials, showEmptySections]);

  // Universal Quick Filters (hide zero-file mediums & resource types when Preview Mode is OFF)
  const universalMaterialPool = useMemo(() => {
    if (filters.category !== 'All') return activeCategoryPool;
    return [...schoolMaterials, ...govtMaterials, ...entranceMaterials, ...collegeMaterials];
  }, [
    filters.category,
    activeCategoryPool,
    schoolMaterials,
    govtMaterials,
    entranceMaterials,
    collegeMaterials,
  ]);

  const visibleMediumOptions = useMemo(() => {
    if (showEmptySections) return MEDIUM_OPTIONS;
    return MEDIUM_OPTIONS.filter(
      (med) =>
        med.value === 'All' ||
        universalMaterialPool.some((m) => m.medium === med.value)
    );
  }, [showEmptySections, universalMaterialPool]);

  const visibleResourceTypes = useMemo(() => {
    const allowMcqs = filters.category !== 'School' && filters.category !== 'College';
    const baseTypes = allowMcqs ? RESOURCE_TYPES : RESOURCE_TYPES.filter((t) => t !== 'MCQs');
    if (showEmptySections) return baseTypes;
    return baseTypes.filter(
      (type) =>
        type === 'All' ||
        universalMaterialPool.some((m) => m.resourceType === type)
    );
  }, [filters.category, showEmptySections, universalMaterialPool]);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.scope !== 'All' ||
    filters.category !== 'All' ||
    filters.govtType !== 'All' ||
    filters.govtState !== 'All' ||
    filters.jobGroup !== 'All' ||
    filters.boardOrExam !== 'All' ||
    filters.classLevel !== 'All' ||
    filters.stream !== 'All' ||
    filters.collegeGroup !== 'All' ||
    filters.yearSemester !== 'All' ||
    filters.medium !== 'All' ||
    filters.subject !== 'All' ||
    filters.resourceType !== 'All' ||
    filters.bookmarkedOnly;

  const selectClass =
    'w-full h-11 px-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:border-[#2563EB] transition-colors';

  const content = (
    <div
      className={
        isDrawer
          ? 'space-y-5'
          : 'rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-5'
      }
    >
      {/* Header & Live Count */}
      <div
        className={`flex flex-col ${
          isDrawer ? 'gap-3 pb-3' : 'sm:flex-row sm:items-center justify-between gap-4 pb-4'
        } border-b border-slate-200/80 dark:border-slate-800`}
      >
        <div>
          <h2
            id="smart-filter-heading"
            className={`font-display font-bold ${
              isDrawer ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
            } text-[#102A56] dark:text-white flex items-center gap-2`}
          >
            <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            <span>{ui.filter.sectionTitle}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {ui.filter.sectionSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            <strong className="text-[#102A56] dark:text-white">{resultCount}</strong>{' '}
            {ui.filter.showingCount}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChange({ bookmarkedOnly: !filters.bookmarkedOnly })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                filters.bookmarkedOnly
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>
                {ui.filter.savedOnly} ({bookmarkCount})
              </span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ui.filter.clearAll}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* === STEP 1: CHOOSE CATEGORY (Clean 2x2 Cards — Hides empty categories publicly) === */}
      {visibleCategoryCards.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-[#102A56] dark:text-slate-200">
            {ui.filter.stepChooseCategory}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {visibleCategoryCards.map(({ value, label, icon: Icon }) => {
              const isActive = filters.category === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectCategory(value)}
                  className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 min-h-[52px] active:scale-[0.98] ${
                    isActive
                      ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-xs'
                      : 'bg-white dark:bg-[#111C33] border-slate-200 dark:border-slate-800 hover:border-[#2563EB] text-[#102A56] dark:text-white'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-[#F8FAFC] dark:bg-[#0B1324] text-[#2563EB] dark:text-[#60A5FA]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-display font-bold text-xs sm:text-[13px] leading-snug line-clamp-2">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* === STEP 2: STRICT CONDITIONAL PATHWAY (Hidden completely when category === 'All') === */}

      {/* PATH A: SCHOOL EDUCATION */}
      {filters.category === 'School' && (
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3.5">
          <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
            {ui.filter.stepRefineHeading} — {ui.categories.items.school.title}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. School Board (CBSE, ICSE, State Boards ONLY) */}
            <div>
              <label
                htmlFor="filter-school-board"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                1. {ui.filter.schoolBoardLabel}
              </label>
              <select
                id="filter-school-board"
                value={filters.boardOrExam}
                onChange={(e) =>
                  onChange({
                    category: 'School',
                    boardOrExam: e.target.value,
                  })
                }
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {schoolBoardOptions.map((board) => (
                  <option key={board} value={board}>
                    {board}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Class (Class 1 – Class 12) */}
            <div>
              <label
                htmlFor="filter-class"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                2. {ui.filter.classLevel} (Class 1–12)
              </label>
              <select
                id="filter-class"
                value={filters.classLevel}
                onChange={(e) => {
                  const nextClass = e.target.value;
                  onChange({
                    category: 'School',
                    classLevel: nextClass,
                    stream: isSeniorSecondaryClass(nextClass) ? filters.stream : 'All',
                    subject: 'All',
                  });
                }}
                className={selectClass}
              >
                <option value="All">{ui.schoolClasses.allClassesLabel}</option>
                {visibleSchoolClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {formatClassLabel(cls, ui)}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Stream (Revealed ONLY for Class 11 or Class 12 with active streams) */}
            {isSeniorSecondaryClass(filters.classLevel) && visibleSchoolStreams.length > 0 && (
              <div>
                <label
                  htmlFor="filter-stream"
                  className="block text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] mb-1.5"
                >
                  3. {ui.streamHub.streamLabel} ({formatClassLabel(filters.classLevel, ui)})
                </label>
                <select
                  id="filter-stream"
                  value={filters.stream}
                  onChange={(e) =>
                    onChange({
                      category: 'School',
                      stream: e.target.value as 'All' | AcademicStream,
                      subject: 'All',
                    })
                  }
                  className={`${selectClass} border-[#2563EB]/60`}
                >
                  <option value="All">{ui.streamHub.allStreamsLabel}</option>
                  {visibleSchoolStreams.map((st) => (
                    <option key={st} value={st}>
                      {ui.streamHub.streamLabels[st].title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 4. Subject (Strictly scoped to Class & Stream) */}
            <div>
              <label
                htmlFor="filter-subject"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {isSeniorSecondaryClass(filters.classLevel) ? '4.' : '3.'} {ui.filter.subject}
              </label>
              <select
                id="filter-subject"
                value={filters.subject}
                onChange={(e) => onChange({ subject: e.target.value })}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {contextualSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* PATH B: GOVT JOB EXAMS (ZERO School Classes or School Boards) */}
      {filters.category === 'Govt Jobs' && (
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3.5">
          <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
            {ui.filter.stepRefineHeading} — {ui.categories.items.govt.title}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. Govt Level (Central Govt / State Govt) */}
            <div>
              <label
                htmlFor="filter-govt-level"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                1. {ui.filter.govtLevelLabel}
              </label>
              <select
                id="filter-govt-level"
                value={filters.govtType}
                onChange={(e) => {
                  const nextType = e.target.value as 'All' | GovtType;
                  onChange({
                    category: 'Govt Jobs',
                    govtType: nextType,
                    govtState: 'All',
                    boardOrExam: 'All',
                    subject: 'All',
                  });
                }}
                className={selectClass}
              >
                <option value="All">{ui.govtHub.allDivisionLabel}</option>
                {(showEmptySections || govtDivisionCounts.central > 0 || filters.govtType === 'Central') && (
                  <option value="Central">{ui.govtHub.centralTitle}</option>
                )}
                {(showEmptySections || govtDivisionCounts.state > 0 || filters.govtType === 'State') && (
                  <option value="State">{ui.govtHub.stateTitle}</option>
                )}
              </select>
            </div>

            {/* 2. State / City Filter (Shown when All or State Govt is selected; hides zero-material states publicly) */}
            {filters.govtType !== 'Central' && visiblePriorityStates.length > 0 && (
              <div>
                <label
                  htmlFor="filter-govt-state"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  2. {ui.filter.stateCityLabel}
                </label>
                <select
                  id="filter-govt-state"
                  value={filters.govtState}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    onChange({
                      category: 'Govt Jobs',
                      govtType: nextState === 'All' ? filters.govtType : 'State',
                      govtState: nextState,
                      boardOrExam: 'All',
                      subject: 'All',
                    });
                  }}
                  className={selectClass}
                >
                  <option value="All">{ui.govtHub.allStatesLabel}</option>
                  {visiblePriorityStates.map((st) => {
                    const count = stateMaterialCounts[st] ?? 0;
                    const label = ui.govtHub.stateDisplayNames[st] ?? st;
                    return (
                      <option key={st} value={st}>
                        {count > 0 ? `${label} (${count})` : label}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* 3. Exam Name (Strictly Govt Exams) */}
            <div>
              <label
                htmlFor="filter-govt-exam"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {filters.govtType !== 'Central' ? '3.' : '2.'} {ui.filter.examNameLabel}
              </label>
              <select
                id="filter-govt-exam"
                value={filters.boardOrExam}
                onChange={(e) =>
                  onChange({
                    category: 'Govt Jobs',
                    boardOrExam: e.target.value,
                    subject: 'All',
                  })
                }
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {govtExamOptions.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Post / Job Group (Group A / B / C / D) */}
            <div>
              <label
                htmlFor="filter-job-group"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {filters.govtType !== 'Central' ? '4.' : '3.'} {ui.govtHub.jobGroupHeading}
              </label>
              <select
                id="filter-job-group"
                value={filters.jobGroup}
                onChange={(e) =>
                  onChange({
                    category: 'Govt Jobs',
                    jobGroup: e.target.value as 'All' | JobGroup,
                  })
                }
                className={selectClass}
              >
                <option value="All">{ui.govtHub.allGroupsLabel}</option>
                {visibleJobGroups.map((grp) => (
                  <option key={grp} value={grp}>
                    {ui.govtHub.groupLabels[grp].title} — {ui.govtHub.groupLabels[grp].role}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Subject (Strictly Govt Exam Syllabus) */}
            <div className="sm:col-span-2">
              <label
                htmlFor="filter-govt-subject"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {filters.govtType !== 'Central' ? '5.' : '4.'} {ui.filter.subject}
              </label>
              <select
                id="filter-govt-subject"
                value={filters.subject}
                onChange={(e) => onChange({ subject: e.target.value })}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {contextualSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* PATH C1: ENTRANCE EXAMS (JEE / NEET / CUET ONLY) */}
      {filters.category === 'Entrance' && (
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3.5">
          <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
            {ui.filter.stepRefineHeading} — {ui.categories.items.entrance.title}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. Entrance Exam */}
            <div>
              <label
                htmlFor="filter-entrance-exam"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                1. {ui.filter.examNameLabel}
              </label>
              <select
                id="filter-entrance-exam"
                value={filters.boardOrExam}
                onChange={(e) => {
                  const nextExam = e.target.value;
                  onChange({
                    category: 'Entrance',
                    boardOrExam: nextExam,
                    stream: nextExam === 'CUET UG' ? filters.stream : 'All',
                    subject: 'All',
                  });
                }}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {entranceExamOptions.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. CUET Stream (Only when CUET UG is chosen and streams have content) */}
            {filters.boardOrExam === 'CUET UG' && visibleCuetStreams.length > 0 && (
              <div>
                <label
                  htmlFor="filter-cuet-stream"
                  className="block text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] mb-1.5"
                >
                  2. {ui.streamHub.streamLabel} (CUET UG)
                </label>
                <select
                  id="filter-cuet-stream"
                  value={filters.stream}
                  onChange={(e) =>
                    onChange({
                      category: 'Entrance',
                      stream: e.target.value as 'All' | AcademicStream,
                      subject: 'All',
                    })
                  }
                  className={`${selectClass} border-[#2563EB]/60`}
                >
                  <option value="All">{ui.streamHub.allStreamsLabel}</option>
                  {visibleCuetStreams.map((st) => (
                    <option key={st} value={st}>
                      {ui.streamHub.streamLabels[st].title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 3. Subject */}
            <div>
              <label
                htmlFor="filter-entrance-subject"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {filters.boardOrExam === 'CUET UG' ? '3.' : '2.'} {ui.filter.subject}
              </label>
              <select
                id="filter-entrance-subject"
                value={filters.subject}
                onChange={(e) => onChange({ subject: e.target.value })}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {contextualSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* PATH C2: COLLEGE & UNIVERSITY (Post-12th Courses + Year/Semester + Subject) */}
      {filters.category === 'College' && (
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3.5">
          <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
            {ui.filter.stepRefineHeading} — {ui.categories.items.college.title}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. University / Institution */}
            <div>
              <label
                htmlFor="filter-college-uni"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                1. University / Institution
              </label>
              <select
                id="filter-college-uni"
                value={filters.university}
                onChange={(e) =>
                  onChange({
                    category: 'College',
                    university: e.target.value as 'All' | CollegeUniversity,
                    boardOrExam: 'All',
                    yearSemester: 'All',
                    subject: 'All',
                  })
                }
                className={selectClass}
              >
                <option value="All">All Universities</option>
                {visibleCollegeUniversities.map((uni) => (
                  <option key={uni.id} value={uni.name}>
                    {uni.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Degree Stream */}
            <div>
              <label
                htmlFor="filter-college-group"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                2. {ui.streamHub.streamLabel}
              </label>
              <select
                id="filter-college-group"
                value={filters.collegeGroup}
                onChange={(e) =>
                  onChange({
                    category: 'College',
                    collegeGroup: e.target.value as 'All' | CollegeStreamGroup,
                    collegeTrack: 'All',
                    boardOrExam: 'All',
                    yearSemester: 'All',
                    subject: 'All',
                  })
                }
                className={selectClass}
              >
                <option value="All">{ui.collegeHub.allCoursesLabel}</option>
                {visibleCollegeGroups.map((grp) => (
                  <option key={grp} value={grp}>
                    {ui.collegeHub.courseGroupLabels[grp]}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Post-12th Course / Degree */}
            <div>
              <label
                htmlFor="filter-college-course"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                2. {ui.filter.courseLabel}
              </label>
              <select
                id="filter-college-course"
                value={filters.boardOrExam}
                onChange={(e) => {
                  const nextCourse = e.target.value;
                  const matched = COLLEGE_COURSES.find((c) => c.name === nextCourse);
                  onChange({
                    category: 'College',
                    collegeGroup: matched ? matched.group : filters.collegeGroup,
                    collegeTrack: 'All',
                    boardOrExam: nextCourse,
                    yearSemester: 'All',
                    subject: 'All',
                  });
                }}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {visibleCollegeCourses.map((course) => (
                  <option key={course.name} value={course.name}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 2b. Programme / General vs Honours (BA, B.Com, B.Sc) */}
            {filters.boardOrExam !== 'All' &&
              isCollegeTrackSupportedDegree(filters.boardOrExam) && (
                <div>
                  <label
                    htmlFor="filter-college-track"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Programme / Honours
                  </label>
                  <select
                    id="filter-college-track"
                    value={filters.collegeTrack}
                    onChange={(e) =>
                      onChange({
                        category: 'College',
                        collegeTrack: e.target.value as 'All' | CollegeDegreeTrack,
                        subject: 'All',
                      })
                    }
                    className={selectClass}
                  >
                    <option value="All">{ui.filter.all}</option>
                    {COLLEGE_DEGREE_TRACKS.map((trk) => (
                      <option key={trk} value={trk}>
                        {filters.boardOrExam} ({trk})
                      </option>
                    ))}
                  </select>
                </div>
              )}

            {/* 3. Year / Semester */}
            <div>
              <label
                htmlFor="filter-year-semester"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                3. {ui.collegeHub.yearSemesterHeading}
              </label>
              <select
                id="filter-year-semester"
                value={filters.yearSemester}
                onChange={(e) =>
                  onChange({
                    category: 'College',
                    yearSemester: e.target.value as 'All' | CollegeYearSemester,
                  })
                }
                className={selectClass}
              >
                <option value="All">{ui.collegeHub.allYearsLabel}</option>
                {visibleCollegeYearSemesters.map((ys) => (
                  <option key={ys} value={ys}>
                    {ui.collegeHub.yearSemesterLabels[ys]}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Subject */}
            <div>
              <label
                htmlFor="filter-college-subject"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                4. {ui.filter.subject}
              </label>
              <select
                id="filter-college-subject"
                value={filters.subject}
                onChange={(e) => onChange({ subject: e.target.value })}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {contextualSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* === UNIVERSAL QUICK FILTERS (Always available cleanly: Study Medium & Resource Type) === */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
          {ui.filter.universalFilters}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="filter-medium"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              {ui.filter.medium}
            </label>
            <select
              id="filter-medium"
              value={filters.medium}
              onChange={(e) => onChange({ medium: e.target.value as FilterState['medium'] })}
              className={selectClass}
            >
              {visibleMediumOptions.map((med) => (
                <option key={med.value} value={med.value}>
                  {med.value === 'All' ? ui.filter.all : med.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-type"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              {ui.filter.type}
            </label>
            <select
              id="filter-type"
              value={filters.resourceType}
              onChange={(e) =>
                onChange({ resourceType: e.target.value as FilterState['resourceType'] })
              }
              className={selectClass}
            >
              {visibleResourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? ui.filter.all : formatResourceTypeLabel(type)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {ui.filter.mediumHelper}
        </p>
      </div>

      {isDrawer && onApply && (
        <button
          type="button"
          onClick={onApply}
          className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
        >
          <span>{ui.drawer.applyFiltersBtn}</span>
          <span className="font-mono text-xs tabular-nums bg-white/15 px-2 py-0.5 rounded-md">
            {resultCount}
          </span>
        </button>
      )}
    </div>
  );

  if (isDrawer) {
    return content;
  }

  return (
    <section
      id="board-selector"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10"
      aria-labelledby="smart-filter-heading"
    >
      {content}
    </section>
  );
};
