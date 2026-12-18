import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FileQuestion,
  Home,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { formatResourceTypeLabel, groupByYearDesc, sortByYearDesc } from '../utils/yearSort';
import {
  isSeniorSecondaryClass,
  resolveMaterialCollegeMeta,
  resolveMaterialGovtMeta,
  resolveMaterialStream,
} from '../data/defaultData';
import { formatClassLabel, UIStrings } from '../data/translations';
import { FilterState, QuizQuestion, StudyMaterial } from '../types';
import {
  buildSearchFallbackRecommendations,
  getBoardContext,
  QuizRecommendationItem,
} from '../utils/recommendations';
import { downloadBrandedChapterPdf } from '../utils/pdfExport';
import { downloadIndexedDbPdf, isIdbPdfUrl } from '../utils/pdfIndexedDb';
import {
  buildMaterialShareUrl,
  isOfficialBookResource,
  isSafeHttpUrl,
  isSafePdfUrl,
  resolvePdfPreview,
  shareOrCopyLink,
} from '../utils/urlHelpers';
import { ReaderIconButton } from './ReaderIconButton';
import { RelatedRecommendationsBlock } from './RelatedRecommendationsBlock';
import { RequestNotePrefill } from './RequestNoteModal';
import { SectionEmptyState } from './SectionEmptyState';

interface MaterialsSectionProps {
  ui: UIStrings;
  materials: StudyMaterial[];
  allMaterials: StudyMaterial[];
  allQuizzes: QuizQuestion[];
  filters: FilterState;
  bookmarks: string[];
  activeFilterCount: number;
  onToggleBookmark: (id: string) => void;
  onPreview: (material: StudyMaterial) => void;
  onClearFilters: () => void;
  onStepBack?: () => void;
  onApplyContextFilter: (partial: Partial<FilterState>) => void;
  onLaunchQuiz: (quizRec: QuizRecommendationItem) => void;
  onOpenFilterDrawer: () => void;
  onOpenRequestNote: (prefill?: RequestNotePrefill) => void;
  yearGrouped?: boolean;
  compactTop?: boolean;
}

export const MaterialsSection: React.FC<MaterialsSectionProps> = ({
  ui,
  materials,
  allMaterials,
  allQuizzes,
  filters,
  bookmarks,
  activeFilterCount,
  onToggleBookmark,
  onPreview,
  onClearFilters,
  onStepBack,
  onApplyContextFilter,
  onLaunchQuiz,
  onOpenFilterDrawer,
  onOpenRequestNote,
  yearGrouped = false,
  compactTop = false,
}) => {
  const MATERIALS_PAGE_SIZE = 50;
  const [sharedMatId, setSharedMatId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(MATERIALS_PAGE_SIZE);
  const hasAnyFilterOrSearch = activeFilterCount > 0 || filters.search.trim().length > 0;

  useEffect(() => {
    setVisibleCount(MATERIALS_PAGE_SIZE);
  }, [filters]);

  const handleShareCardMaterial = async (mat: StudyMaterial) => {
    const outcome = await shareOrCopyLink({
      title: `${mat.title} | StudyGrid`,
      text: `${mat.boardOrExam}${mat.classLevel !== 'N/A' ? ` (${mat.classLevel})` : ''} · ${mat.subject}`,
      url: buildMaterialShareUrl(mat),
    });
    if (outcome === 'copied') {
      setSharedMatId(mat.id);
      window.setTimeout(() => {
        setSharedMatId((curr) => (curr === mat.id ? null : curr));
      }, 2000);
    }
  };
  const shouldGroupByYear =
    yearGrouped ||
    filters.resourceType === 'PYQ' ||
    filters.resourceType === 'Sample Paper';

  const sortedMaterials = useMemo(() => sortByYearDesc(materials), [materials]);
  const visibleMaterials = useMemo(
    () => sortedMaterials.slice(0, visibleCount),
    [sortedMaterials, visibleCount]
  );
  const yearGroups = useMemo(
    () => (shouldGroupByYear ? groupByYearDesc(visibleMaterials) : []),
    [shouldGroupByYear, visibleMaterials]
  );

  const fallbackBundle = useMemo(
    () => buildSearchFallbackRecommendations(filters, allMaterials),
    [filters, allMaterials]
  );

  const activeCategoryLabel = useMemo(() => {
    if (filters.category === 'School') return ui.categories.items.school.title;
    if (filters.category === 'Entrance') return ui.categories.items.entrance.title;
    if (filters.category === 'Govt Jobs') return ui.categories.items.govt.title;
    if (filters.category === 'College') return ui.categories.items.college.title;
    return null;
  }, [filters.category, ui.categories.items]);

  const sectionHeading = useMemo(() => {
    const streamTitle =
      filters.stream !== 'All' ? ui.streamHub.streamLabels[filters.stream].title : null;
    if (filters.boardOrExam !== 'All') {
      if (
        filters.classLevel !== 'All' &&
        filters.category !== 'Entrance' &&
        filters.category !== 'Govt Jobs'
      ) {
        return `${filters.boardOrExam} — ${formatClassLabel(filters.classLevel, ui)}${
          streamTitle ? ` · ${streamTitle}` : ''
        }`;
      }
      if (filters.category === 'Govt Jobs' && filters.govtPost !== 'All') {
        return `${filters.govtPost}`;
      }
      if (filters.category === 'Govt Jobs' && filters.jobGroup !== 'All') {
        return `${filters.boardOrExam} — ${ui.govtHub.groupLabels[filters.jobGroup].title}`;
      }
      if (filters.category === 'College') {
        const uniPrefix = filters.university !== 'All' ? `${filters.university} · ` : '';
        if (filters.yearSemester !== 'All') {
          return `${uniPrefix}${filters.boardOrExam} — ${ui.collegeHub.yearSemesterLabels[filters.yearSemester]}`;
        }
        return `${uniPrefix}${filters.boardOrExam}`;
      }
      return streamTitle ? `${filters.boardOrExam} — ${streamTitle}` : filters.boardOrExam;
    }
    if (filters.category === 'College' && filters.university !== 'All') {
      return filters.university;
    }
    if (filters.category === 'College' && filters.collegeGroup !== 'All') {
      const grpLabel = ui.collegeHub.courseGroupLabels[filters.collegeGroup];
      return filters.yearSemester !== 'All'
        ? `${grpLabel} — ${ui.collegeHub.yearSemesterLabels[filters.yearSemester]}`
        : grpLabel;
    }
    if (filters.category === 'Govt Jobs') {
      const parts: string[] = [];
      if (filters.govtType === 'Central') parts.push(ui.govtHub.centralTitle);
      else if (filters.govtType === 'State') {
        parts.push(
          filters.govtState !== 'All'
            ? ui.govtHub.stateDisplayNames[filters.govtState] ?? filters.govtState
            : ui.govtHub.stateTitle
        );
      } else {
        parts.push(ui.categories.items.govt.title);
      }
      if (filters.jobGroup !== 'All') {
        parts.push(ui.govtHub.groupLabels[filters.jobGroup].title);
      }
      return parts.join(' — ');
    }
    if (activeCategoryLabel) {
      if (filters.classLevel !== 'All' && filters.category === 'School') {
        return `${activeCategoryLabel} — ${formatClassLabel(filters.classLevel, ui)}${
          streamTitle ? ` · ${streamTitle}` : ''
        }`;
      }
      return streamTitle ? `${activeCategoryLabel} — ${streamTitle}` : activeCategoryLabel;
    }
    if (filters.subject !== 'All') {
      if (filters.subject === 'Mathematics') return ui.categories.items.mathematics.title;
      if (filters.subject === 'Science') return ui.categories.items.science.title;
      if (filters.subject === 'General Knowledge') return ui.categories.items.gk.title;
      return filters.subject;
    }
    if (filters.search.trim()) {
      return `“${filters.search.trim()}”`;
    }
    return ui.materials.title;
  }, [filters, activeCategoryLabel, ui]);

  const activeBoardContext = useMemo(() => {
    if (filters.boardOrExam !== 'All') {
      return getBoardContext(
        filters.boardOrExam,
        filters.scope !== 'All' ? filters.scope : undefined
      );
    }
    return null;
  }, [filters.boardOrExam, filters.scope]);

  const recommendationAnchor = useMemo(() => {
    if (!hasAnyFilterOrSearch || materials.length === 0) return null;
    return materials[0];
  }, [hasAnyFilterOrSearch, materials]);

  const buildCompactMetaLine = (mat: StudyMaterial): string => {
    const parts: string[] = [mat.boardOrExam];

    if (mat.category === 'Govt Jobs') {
      const gMeta = resolveMaterialGovtMeta(mat);
      parts.push(gMeta.govtType === 'State' && gMeta.govtState ? gMeta.govtState : gMeta.govtType);
    } else if (mat.category === 'College') {
      const cMeta = resolveMaterialCollegeMeta(mat);
      if (cMeta.yearSemester) {
        parts.push(ui.collegeHub.yearSemesterLabels[cMeta.yearSemester]);
      } else {
        parts.push(mat.subject);
      }
    } else if (mat.classLevel !== 'N/A') {
      parts.push(formatClassLabel(mat.classLevel, ui));
      if (mat.category === 'School' && isSeniorSecondaryClass(mat.classLevel)) {
        const matStream = resolveMaterialStream(mat);
        if (matStream) {
          parts.push(ui.streamHub.streamLabels[matStream].title);
        }
      }
    } else {
      parts.push(mat.subject);
    }

    parts.push(mat.year);
    return parts.join(' · ');
  };

  return (
    <section
      id="materials"
      className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${compactTop ? 'pt-2 sm:pt-3' : 'pt-8 sm:pt-10'}`}
      aria-labelledby="materials-heading"
    >
      {/* Top Action Bar: Always-visible "Back to Clean Home" + Compact Breadcrumb (hidden when explorer header already renders ViewNavHeader above) */}
      {!compactTop && (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
          <span>{ui.materials.backToCleanHome}</span>
        </button>

        {hasAnyFilterOrSearch && (
          <nav
            aria-label="Active Filter Breadcrumb"
            className="flex items-center gap-1 overflow-x-auto text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
          >
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>{ui.recommendations.breadcrumbHome}</span>
            </button>

            {activeCategoryLabel && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() => onApplyContextFilter({ category: filters.category })}
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-semibold text-[#102A56] dark:text-slate-200 transition-colors"
                >
                  {activeCategoryLabel}
                </button>
              </>
            )}

            {filters.category === 'Govt Jobs' && filters.govtType !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: 'Govt Jobs',
                      govtType: filters.govtType,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {filters.govtType === 'Central' ? ui.govtHub.centralTitle : ui.govtHub.stateTitle}
                </button>
              </>
            )}

            {filters.category === 'Govt Jobs' &&
              filters.govtType === 'State' &&
              filters.govtState !== 'All' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() =>
                      onApplyContextFilter({
                        category: 'Govt Jobs',
                        govtType: 'State',
                        govtState: filters.govtState,
                      })
                    }
                    className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                  >
                    {ui.govtHub.stateDisplayNames[filters.govtState] ?? filters.govtState}
                  </button>
                </>
              )}

            {filters.category === 'Govt Jobs' && filters.jobGroup !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: 'Govt Jobs',
                      govtType: filters.govtType,
                      govtState: filters.govtState,
                      jobGroup: filters.jobGroup,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {ui.govtHub.groupLabels[filters.jobGroup].title}
                </button>
              </>
            )}

            {filters.category === 'Govt Jobs' && filters.govtPost !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: 'Govt Jobs',
                      govtType: filters.govtType,
                      govtState: filters.govtState,
                      boardOrExam: filters.boardOrExam,
                      govtPost: filters.govtPost,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {filters.govtPost}
                </button>
              </>
            )}

            {activeBoardContext && !activeCategoryLabel && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() => onApplyContextFilter({ scope: activeBoardContext.scope })}
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {activeBoardContext.stateName}
                </button>
              </>
            )}

            {filters.category === 'College' && filters.university !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: 'College',
                      university: filters.university,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {filters.university}
                </button>
              </>
            )}

            {filters.category === 'College' && filters.collegeGroup !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: 'College',
                      university: filters.university,
                      collegeGroup: filters.collegeGroup,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {ui.collegeHub.courseGroupLabels[filters.collegeGroup]}
                </button>
              </>
            )}

            {filters.boardOrExam !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: filters.category,
                      collegeGroup: filters.collegeGroup,
                      boardOrExam: filters.boardOrExam,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-semibold text-[#102A56] dark:text-slate-200 transition-colors"
                >
                  {filters.boardOrExam}
                </button>
              </>
            )}

            {filters.category === 'College' && filters.yearSemester !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: 'College',
                      collegeGroup: filters.collegeGroup,
                      boardOrExam: filters.boardOrExam,
                      yearSemester: filters.yearSemester,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-semibold text-[#2563EB] dark:text-[#60A5FA] transition-colors"
                >
                  {ui.collegeHub.yearSemesterLabels[filters.yearSemester]}
                </button>
              </>
            )}

            {filters.classLevel !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: filters.category,
                      boardOrExam: filters.boardOrExam,
                      classLevel: filters.classLevel,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {formatClassLabel(filters.classLevel, ui)}
                </button>
              </>
            )}

            {filters.stream !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: filters.category,
                      boardOrExam: filters.boardOrExam,
                      classLevel: filters.classLevel,
                      stream: filters.stream,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-semibold text-[#2563EB] dark:text-[#60A5FA] transition-colors"
                >
                  {ui.streamHub.streamLabels[filters.stream].title}
                </button>
              </>
            )}

            {filters.subject !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    onApplyContextFilter({
                      category: filters.category,
                      boardOrExam: filters.boardOrExam,
                      classLevel: filters.classLevel,
                      stream: filters.stream,
                      subject: filters.subject,
                    })
                  }
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                >
                  {filters.subject}
                </button>
              </>
            )}

            {filters.resourceType !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                  {formatResourceTypeLabel(filters.resourceType)}
                </span>
              </>
            )}

            {filters.search.trim() && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                  “{filters.search.trim()}”
                </span>
              </>
            )}
          </nav>
        )}
      </div>
      )}

      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="min-w-0">
          <h2
            id="materials-heading"
            className="font-display font-bold text-xl sm:text-2xl text-[#102A56] dark:text-white tracking-tight truncate"
          >
            {sectionHeading}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            <strong className="text-[#102A56] dark:text-white">{materials.length}</strong>{' '}
            {materials.length === 1 ? ui.materials.resourceSingular : ui.materials.resourcePlural}
          </p>

          <button
            type="button"
            onClick={onOpenFilterDrawer}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>{ui.drawer.tabFilters}</span>
            {activeFilterCount > 0 && (
              <span className="font-mono text-[11px] font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                ({activeFilterCount})
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Quick Resource Type Tabs: All | Syllabus | Books | Notes | [MCQs for Exam/Objective tracks] | Sample Papers | PYQ */}
      <div className="flex items-center gap-1.5 mb-5 overflow-x-auto whitespace-nowrap flex-nowrap pb-1">
        {(
          [
            { value: 'All' as const, label: ui.filter.all },
            { value: 'Syllabus & Blueprint' as const, label: 'Syllabus' },
            { value: 'Books / Textbooks' as const, label: 'Books' },
            { value: 'Notes' as const, label: 'Notes' },
            ...(filters.category !== 'School' && filters.category !== 'College'
              ? [{ value: 'MCQs' as const, label: 'MCQs' }]
              : []),
            { value: 'Sample Paper' as const, label: 'Sample Papers' },
            { value: 'PYQ' as const, label: 'PYQ' },
          ] as const
        ).map((tab) => {
          const isActive = filters.resourceType === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() =>
                onApplyContextFilter({
                  category: filters.category,
                  boardOrExam: filters.boardOrExam,
                  classLevel: filters.classLevel,
                  stream: filters.stream,
                  subject: filters.subject,
                  resourceType: tab.value,
                })
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#2563EB]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* === CLEAN EMPTY STATE (GUIDED SECTIONS) OR SEARCH FALLBACK === */}
      {materials.length === 0 ? (
        <div className="space-y-6">
          {!filters.search.trim() ? (
            <SectionEmptyState
              contextLabel={fallbackBundle.queryLabel || sectionHeading}
              onBack={onStepBack ?? onClearFilters}
              backLabel="Back"
              onRequestNote={() => onOpenRequestNote(fallbackBundle.requestPrefill)}
              requestLabel={ui.recommendations.requestThisPaperBtn}
            />
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-7">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start gap-3.5 max-w-2xl">
                  <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5">
                    <Search className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white leading-snug">
                      {ui.recommendations.lookingForPrefix} “{fallbackBundle.queryLabel}”
                      {ui.recommendations.lookingForSuffix}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      Content for this section is being added soon. Check back shortly!
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={onStepBack ?? onClearFilters}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102A56] hover:bg-[#193C78] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRequestNote(fallbackBundle.requestPrefill)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <FileQuestion className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>{ui.recommendations.requestThisPaperBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {fallbackBundle.nearestMatches.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                {ui.recommendations.nearestMatchesHeading}
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {fallbackBundle.nearestMatches.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => onPreview(mat)}
                    className="group w-full text-left rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {buildCompactMetaLine(mat)} · {mat.medium}
                      </p>
                      <h5 className="mt-1 font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug">
                        {mat.title}
                      </h5>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {mat.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                      <span>{ui.materials.readPreview}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                <h4 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                  {ui.recommendations.neighborBoardsHeading}
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {fallbackBundle.neighborBoardCards.map((nb) => (
                  <button
                    key={nb.boardName}
                    type="button"
                    onClick={() => onApplyContextFilter({ boardOrExam: nb.boardName })}
                    className="group text-left p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-display font-bold text-xs sm:text-sm text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] truncate">
                        {nb.boardName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {nb.stateName} · {nb.count} {ui.materials.resourcePlural}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
                <h4 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                  {ui.recommendations.officialFallbackHeading}
                </h4>
              </div>
              <div className="space-y-2">
                {fallbackBundle.officialPortals
                  .filter((portal) => isSafeHttpUrl(portal.url))
                  .map((portal) => (
                  <a
                    key={portal.id}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-3 rounded-xl bg-teal-50/60 dark:bg-teal-950/25 border border-teal-200/80 dark:border-teal-800/70 hover:border-[#0D9488] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display font-bold text-xs sm:text-sm text-[#102A56] dark:text-white group-hover:text-[#0F766E] dark:group-hover:text-[#5EEAD4] truncate">
                        {portal.name}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                        {portal.role}
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {(() => {
            const renderMaterialCard = (mat: StudyMaterial) => {
              const isBookmarked = bookmarks.includes(mat.id);
              const hasExternalPdf = isSafePdfUrl(mat.pdfUrl);
              const isOfficialBook = isOfficialBookResource(mat);
              const metaLine = buildCompactMetaLine(mat);

              return (
                <article
                  key={mat.id}
                  className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 dark:hover:border-[#60A5FA]/60 transition-colors p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
                >
                  <div className="min-w-0 flex-1">
                    {/* Single-Line Metadata + Clear Medium Tag */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold">
                      <span className="text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                        {metaLine}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                        {mat.medium}
                      </span>
                    </div>

                    {/* Full Untruncated Title */}
                    <h3 className="mt-1.5 font-display font-bold text-[15px] sm:text-base leading-snug text-[#102A56] dark:text-white">
                      <button
                        type="button"
                        onClick={() => onPreview(mat)}
                        className="text-left hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
                      >
                        {mat.title}
                      </button>
                    </h3>

                    {/* Clear Summary */}
                    {mat.summary && (
                      <p className="mt-1 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {mat.summary}
                      </p>
                    )}
                  </div>

                  {/* Clean Action Bar: Primary Read/Open + 3 Sleek Square Icon Buttons (Download PDF, Save, Share) with Hover Tooltips */}
                  <div className="pt-2.5 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800 flex items-center justify-between md:justify-end gap-2 shrink-0">
                    {isOfficialBook && mat.pdfUrl && isSafeHttpUrl(mat.pdfUrl) ? (
                      <div className="flex items-center gap-1.5">
                        <a
                          href={mat.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span>{ui.materials.openOfficialBook}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onPreview(mat)}
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>{ui.materials.readPreview}</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPreview(mat)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>{ui.materials.readPreview}</span>
                      </button>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* 1. Download PDF */}
                      {!isOfficialBook &&
                        (hasExternalPdf ? (
                          isIdbPdfUrl(mat.pdfUrl) ? (
                            <ReaderIconButton
                              label="Download PDF"
                              tooltipPosition="top"
                              onClick={() => {
                                void downloadIndexedDbPdf(mat.pdfUrl!, mat.title);
                              }}
                            >
                              <Download className="w-4 h-4" />
                            </ReaderIconButton>
                          ) : (() => {
                            const safeDownloadHref = resolvePdfPreview(mat.pdfUrl).downloadUrl ?? mat.pdfUrl;
                            return safeDownloadHref && isSafePdfUrl(safeDownloadHref) ? (
                              <ReaderIconButton
                                label="Download PDF"
                                tooltipPosition="top"
                                href={safeDownloadHref}
                              >
                                <Download className="w-4 h-4" />
                              </ReaderIconButton>
                            ) : null;
                          })()
                        ) : (
                          <ReaderIconButton
                            label="Download PDF"
                            tooltipPosition="top"
                            onClick={() => downloadBrandedChapterPdf(mat)}
                          >
                            <Download className="w-4 h-4" />
                          </ReaderIconButton>
                        ))}

                      {/* 2. Save / Bookmark */}
                      <ReaderIconButton
                        label={isBookmarked ? 'Saved' : 'Save'}
                        active={isBookmarked}
                        tooltipPosition="top"
                        onClick={() => onToggleBookmark(mat.id)}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </ReaderIconButton>

                      {/* 3. Share (Native Share Sheet + Clipboard Fallback) */}
                      <ReaderIconButton
                        label={sharedMatId === mat.id ? 'Copied!' : 'Share'}
                        highlight={sharedMatId === mat.id ? 'emerald' : 'none'}
                        tooltipPosition="top"
                        tooltipAlign="right"
                        onClick={() => handleShareCardMaterial(mat)}
                      >
                        {sharedMatId === mat.id ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                      </ReaderIconButton>
                    </div>
                  </div>
                </article>
              );
            };

            if (shouldGroupByYear && yearGroups.length > 0) {
              return (
                <div className="space-y-6">
                  {yearGroups.map((group) => (
                    <div key={group.year} className="space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                        <div className="inline-flex items-center gap-2 font-mono text-sm font-bold text-[#102A56] dark:text-white tabular-nums">
                          <Calendar className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                          <span>{group.year}</span>
                        </div>
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {group.items.length}{' '}
                          {group.items.length === 1
                            ? ui.materials.resourceSingular
                            : ui.materials.resourcePlural}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5">
                        {group.items.map(renderMaterialCard)}
                      </div>
                    </div>
                  ))}
                  {sortedMaterials.length > visibleMaterials.length && (
                    <div className="pt-2 flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => c + MATERIALS_PAGE_SIZE)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs sm:text-sm font-semibold text-[#102A56] dark:text-white transition-colors cursor-pointer"
                      >
                        <span>
                          Load More ({sortedMaterials.length - visibleMaterials.length} remaining)
                        </span>
                      </button>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        Showing {visibleMaterials.length} of {sortedMaterials.length}
                      </p>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2.5">
                  {visibleMaterials.map(renderMaterialCard)}
                </div>
                {sortedMaterials.length > visibleMaterials.length && (
                  <div className="pt-2 flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + MATERIALS_PAGE_SIZE)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs sm:text-sm font-semibold text-[#102A56] dark:text-white transition-colors cursor-pointer"
                    >
                      <span>
                        Load More ({sortedMaterials.length - visibleMaterials.length} remaining)
                      </span>
                    </button>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      Showing {visibleMaterials.length} of {sortedMaterials.length}
                    </p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Dynamic Contextual Recommendations below Search / Filtered Landing Views */}
          {recommendationAnchor && (
            <RelatedRecommendationsBlock
              ui={ui}
              material={recommendationAnchor}
              allMaterials={allMaterials}
              allQuizzes={allQuizzes}
              onOpenMaterial={onPreview}
              onApplyContextFilter={onApplyContextFilter}
              onLaunchQuiz={onLaunchQuiz}
            />
          )}
        </>
      )}
    </section>
  );
};
