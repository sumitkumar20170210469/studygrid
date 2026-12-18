import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookMarked,
  Briefcase,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  Radio,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  OTHER_INDIAN_STATES_AND_UTS,
  PRIORITY_INDIAN_STATES,
} from '../data/defaultData';
import { UIStrings } from '../data/translations';
import {
  ExamResultItem,
  GovtType,
  ResultCategory,
  ResultItemType,
  ResultStatus,
} from '../types';
import { isSafeHttpUrl } from '../utils/urlHelpers';

interface ExamResultsSectionProps {
  ui: UIStrings;
  results: ExamResultItem[];
  selectedCategory: 'All' | ResultCategory;
  onCategoryChange: (cat: 'All' | ResultCategory) => void;
  selectedBoard: string;
  onBoardChange: (board: string) => void;
  selectedClass: string;
  onClassChange: (cls: string) => void;
  selectedYear: string;
  onYearChange: (year: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onResetFilters: () => void;
  onOpenResultDetail?: (item: ExamResultItem) => void;
  showEmptySections?: boolean;
  variant?: 'section' | 'drawer';
}

function getHostnameLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return 'official portal';
  }
}

function inferResultGovtMeta(item: ExamResultItem): {
  govtType: GovtType;
  govtState?: string;
} {
  if (item.govtType || item.govtState) {
    return {
      govtType: item.govtType ?? (item.govtState ? 'State' : 'Central'),
      govtState: item.govtState,
    };
  }
  const hay = `${item.title} ${item.boardOrExam}`.toLowerCase();
  if (hay.includes('delhi') || hay.includes('dsssb')) {
    return { govtType: 'State', govtState: 'Delhi' };
  }
  if (hay.includes('upsssc') || hay.includes('uppsc') || hay.includes('up police')) {
    return { govtType: 'State', govtState: 'Uttar Pradesh' };
  }
  if (hay.includes('mppsc') || hay.includes('mpesb') || hay.includes('mp police')) {
    return { govtType: 'State', govtState: 'Madhya Pradesh' };
  }
  if (hay.includes('hssc') || hay.includes('hpsc') || hay.includes('haryana')) {
    return { govtType: 'State', govtState: 'Haryana' };
  }
  if (hay.includes('mpsc') || hay.includes('maharashtra')) {
    return { govtType: 'State', govtState: 'Maharashtra' };
  }
  if (hay.includes('bpsc') || hay.includes('bssc') || hay.includes('bihar')) {
    return { govtType: 'State', govtState: 'Bihar' };
  }
  return { govtType: 'Central' };
}

function getStatusDisplay(status: ResultStatus, ui: UIStrings) {
  if (status === 'Declared') {
    return {
      label: ui.results.statusDeclared,
      className: 'text-emerald-700 dark:text-emerald-400',
      Icon: CheckCircle2,
    };
  }
  if (status === 'Active') {
    return {
      label: ui.results.statusActive,
      className: 'text-[#2563EB] dark:text-[#60A5FA]',
      Icon: Radio,
    };
  }
  return {
    label: ui.results.statusUpcoming,
    className: 'text-amber-700 dark:text-amber-400',
    Icon: Clock,
  };
}

export const ExamResultsSection: React.FC<ExamResultsSectionProps> = ({
  ui,
  results,
  selectedCategory,
  onCategoryChange,
  selectedBoard,
  onBoardChange,
  selectedClass,
  onClassChange,
  selectedYear,
  onYearChange,
  searchQuery,
  onSearchChange,
  onResetFilters,
  onOpenResultDetail,
  showEmptySections = false,
  variant = 'section',
}) => {
  const isDrawer = variant === 'drawer';
  const [selectedType, setSelectedType] = useState<'All' | ResultItemType>('All');
  const [selectedGovtType, setSelectedGovtType] = useState<'All' | GovtType>('All');
  const [selectedGovtState, setSelectedGovtState] = useState<string>('All');

  const categoryScopedResults = useMemo(() => {
    if (selectedCategory === 'All') return results;
    return results.filter((r) => r.category === selectedCategory);
  }, [results, selectedCategory]);

  const availableBoards = useMemo(() => {
    const pool = categoryScopedResults.filter((r) => {
      if (selectedCategory !== 'Govt Job') return true;
      const meta = inferResultGovtMeta(r);
      if (selectedGovtType !== 'All' && meta.govtType !== selectedGovtType) return false;
      if (selectedGovtState !== 'All' && meta.govtState !== selectedGovtState) return false;
      return true;
    });
    return Array.from(new Set(pool.map((r) => r.boardOrExam))).sort();
  }, [categoryScopedResults, selectedCategory, selectedGovtType, selectedGovtState]);

  const availableSchoolClasses = useMemo(() => {
    const schoolOnly = results.filter((r) => r.category === 'School Board');
    return Array.from(
      new Set(schoolOnly.map((r) => r.classLevel).filter((c) => c && c !== 'N/A'))
    ).sort();
  }, [results]);

  const availableYears = useMemo(
    () =>
      Array.from(new Set(categoryScopedResults.map((r) => r.year))).sort((a, b) =>
        b.localeCompare(a)
      ),
    [categoryScopedResults]
  );

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return results.filter((item) => {
      const normalizedType: ResultItemType = item.itemType ?? 'Result';
      if (selectedType !== 'All' && normalizedType !== selectedType) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedCategory === 'Govt Job') {
        const meta = inferResultGovtMeta(item);
        if (selectedGovtType !== 'All' && meta.govtType !== selectedGovtType) return false;
        if (selectedGovtState !== 'All' && meta.govtState !== selectedGovtState) return false;
      }
      if (selectedBoard !== 'All' && item.boardOrExam !== selectedBoard) return false;
      if (
        selectedCategory === 'School Board' &&
        selectedClass !== 'All' &&
        item.classLevel !== selectedClass
      ) {
        return false;
      }
      if (selectedYear !== 'All' && item.year !== selectedYear) return false;
      if (q) {
        const meta = item.category === 'Govt Job' ? inferResultGovtMeta(item) : null;
        const hay = `${item.title} ${item.boardOrExam} ${item.category} ${item.classLevel} ${item.year} ${item.status} ${normalizedType} ${meta?.govtState ?? ''} ${meta?.govtType ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    results,
    selectedType,
    selectedCategory,
    selectedGovtType,
    selectedGovtState,
    selectedBoard,
    selectedClass,
    selectedYear,
    searchQuery,
  ]);

  const hasActiveFilters =
    selectedType !== 'All' ||
    selectedCategory !== 'All' ||
    selectedGovtType !== 'All' ||
    selectedGovtState !== 'All' ||
    selectedBoard !== 'All' ||
    selectedClass !== 'All' ||
    selectedYear !== 'All' ||
    searchQuery.trim().length > 0;

  const handleFullReset = () => {
    setSelectedType('All');
    setSelectedGovtType('All');
    setSelectedGovtState('All');
    onResetFilters();
  };

  const handleSelectCategory = (cat: ResultCategory) => {
    const next: 'All' | ResultCategory = selectedCategory === cat ? 'All' : cat;
    onCategoryChange(next);
    onBoardChange('All');
    onClassChange('All');
    setSelectedGovtType('All');
    setSelectedGovtState('All');
  };

  const typeTabs: Array<{ id: 'All' | ResultItemType; label: string; count: number }> = [
    { id: 'All', label: ui.results.filterAllTypes, count: results.length },
    {
      id: 'Result',
      label: ui.results.filterResults,
      count: results.filter((r) => (r.itemType ?? 'Result') === 'Result').length,
    },
    {
      id: 'Admit Card',
      label: ui.results.filterAdmitCards,
      count: results.filter((r) => r.itemType === 'Admit Card').length,
    },
    {
      id: 'Notification',
      label: ui.results.filterNotifications,
      count: results.filter((r) => r.itemType === 'Notification').length,
    },
  ];

  const visibleTypeTabs = typeTabs.filter(
    (tab) => tab.id === 'All' || showEmptySections || tab.count > 0 || selectedType === tab.id
  );

  const typeScopedResults = useMemo(
    () =>
      selectedType === 'All'
        ? results
        : results.filter((r) => (r.itemType ?? 'Result') === selectedType),
    [results, selectedType]
  );

  const categoryCards: Array<{
    id: ResultCategory;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
  }> = [
    {
      id: 'School Board',
      label: ui.categories.items.school.title,
      icon: BookMarked,
      count: typeScopedResults.filter((r) => r.category === 'School Board').length,
    },
    {
      id: 'Govt Job',
      label: ui.categories.items.govt.title,
      icon: Briefcase,
      count: typeScopedResults.filter((r) => r.category === 'Govt Job').length,
    },
    {
      id: 'Entrance Exam',
      label: ui.categories.items.entrance.title,
      icon: Award,
      count: typeScopedResults.filter((r) => r.category === 'Entrance Exam').length,
    },
    {
      id: 'College',
      label: ui.results.categoryCollege,
      icon: GraduationCap,
      count: typeScopedResults.filter((r) => r.category === 'College').length,
    },
  ];

  const visibleCategoryCards = categoryCards.filter(
    (c) => showEmptySections || c.count > 0 || selectedCategory === c.id
  );

  // Strict auto-hide for Govt Job division & states with 0 results
  const govtResultCounts = useMemo(() => {
    let central = 0;
    let state = 0;
    const states: Record<string, number> = {};
    for (const r of typeScopedResults) {
      if (r.category !== 'Govt Job') continue;
      const meta = inferResultGovtMeta(r);
      if (meta.govtType === 'Central') central += 1;
      else {
        state += 1;
        if (meta.govtState) {
          states[meta.govtState] = (states[meta.govtState] ?? 0) + 1;
        }
      }
    }
    return { central, state, states };
  }, [typeScopedResults]);

  const visiblePriorityStates = PRIORITY_INDIAN_STATES.filter(
    (st) =>
      showEmptySections || (govtResultCounts.states[st] ?? 0) > 0 || selectedGovtState === st
  );
  const visibleOtherStates = OTHER_INDIAN_STATES_AND_UTS.filter(
    (st) =>
      showEmptySections || (govtResultCounts.states[st] ?? 0) > 0 || selectedGovtState === st
  );

  if (!showEmptySections && results.length === 0) {
    return null;
  }

  const selectClass =
    'w-full h-10 px-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:border-[#2563EB] transition-colors';

  const body = (
    <>
      {/* Section Header */}
      <div
        className={`flex flex-col ${
          isDrawer ? 'gap-1.5 mb-3.5' : 'sm:flex-row sm:items-end justify-between gap-3 mb-6'
        }`}
      >
        <div>
          <h2
            id="exam-results-heading"
            className={`font-display font-bold ${
              isDrawer ? 'text-lg' : 'text-2xl sm:text-3xl'
            } text-[#102A56] dark:text-white tracking-tight`}
          >
            {ui.results.sectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            {ui.results.sectionSubtitle}
          </p>
        </div>

        <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
          {ui.results.showingPrefix}{' '}
          <strong className="text-[#102A56] dark:text-white">{filteredResults.length}</strong>{' '}
          {filteredResults.length === 1 ? ui.results.linkSingular : ui.results.linkPlural}
        </p>
      </div>

      {/* Polite Official Portal Disclaimer Banner */}
      <div className="mb-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/70 px-3.5 py-2.5 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-0.5" />
        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          {ui.results.disclaimerBanner}
        </p>
      </div>

      {/* Smart Conditional Filter Card */}
      <div
        className={`rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 ${
          isDrawer ? 'p-3.5 mb-4 space-y-3.5' : 'p-4 sm:p-5 mb-7 space-y-4'
        }`}
      >
        {/* Update Type Tabs: hides empty tabs automatically for public visitors */}
        {visibleTypeTabs.length > 1 && (
          <div
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1324]"
            role="tablist"
            aria-label="Update Type Filter"
          >
            {visibleTypeTabs.map((tab) => {
              const active = selectedType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedType(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[10px] opacity-70 tabular-nums">{tab.count}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 1: Choose Category (strictly hides zero-result categories for public visitors) */}
        {visibleCategoryCards.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#102A56] dark:text-slate-200">
                {ui.filter.stepChooseCategory}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleFullReset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{ui.results.clearFilters}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {visibleCategoryCards.map(({ id, label, icon: Icon }) => {
                const isActive = selectedCategory === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectCategory(id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 min-h-[46px] ${
                      isActive
                        ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-xs'
                        : 'bg-[#F8FAFC] dark:bg-[#0B1324] border-slate-200 dark:border-slate-800 hover:border-[#2563EB] text-[#102A56] dark:text-white'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-[#2563EB] dark:text-[#60A5FA]'
                      }`}
                    />
                    <span className="font-display font-bold text-[11px] sm:text-xs leading-snug line-clamp-2">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: STRICTLY CONDITIONAL DROPDOWNS (Only shown after a Category is selected!) */}
        {selectedCategory === 'School Board' && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="res-school-board"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                1. {ui.filter.schoolBoardLabel}
              </label>
              <select
                id="res-school-board"
                value={selectedBoard}
                onChange={(e) => onBoardChange(e.target.value)}
                className={selectClass}
              >
                <option value="All">{ui.results.allBoards}</option>
                {availableBoards.map((board) => (
                  <option key={board} value={board}>
                    {board}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-school-class"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                2. {ui.filter.classLevel}
              </label>
              <select
                id="res-school-class"
                value={selectedClass}
                onChange={(e) => onClassChange(e.target.value)}
                className={selectClass}
              >
                <option value="All">{ui.results.allClasses}</option>
                {availableSchoolClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-school-year"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                3. {ui.results.yearLabel}
              </label>
              <select
                id="res-school-year"
                value={selectedYear}
                onChange={(e) => onYearChange(e.target.value)}
                className={`${selectClass} font-mono tabular-nums`}
              >
                <option value="All">{ui.results.allYears}</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {selectedCategory === 'Govt Job' && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="res-govt-level"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                1. {ui.filter.govtLevelLabel}
              </label>
              <select
                id="res-govt-level"
                value={selectedGovtType}
                onChange={(e) => {
                  const next = e.target.value as 'All' | GovtType;
                  setSelectedGovtType(next);
                  setSelectedGovtState('All');
                  onBoardChange('All');
                }}
                className={selectClass}
              >
                <option value="All">{ui.govtHub.allDivisionLabel}</option>
                {(showEmptySections || govtResultCounts.central > 0 || selectedGovtType === 'Central') && (
                  <option value="Central">{ui.govtHub.centralTitle}</option>
                )}
                {(showEmptySections || govtResultCounts.state > 0 || selectedGovtType === 'State') && (
                  <option value="State">{ui.govtHub.stateTitle}</option>
                )}
              </select>
            </div>

            {selectedGovtType !== 'Central' &&
              (visiblePriorityStates.length > 0 || visibleOtherStates.length > 0) && (
              <div>
                <label
                  htmlFor="res-govt-state"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  2. {ui.filter.stateCityLabel}
                </label>
                <select
                  id="res-govt-state"
                  value={selectedGovtState}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setSelectedGovtState(nextState);
                    if (nextState !== 'All') setSelectedGovtType('State');
                    onBoardChange('All');
                  }}
                  className={selectClass}
                >
                  <option value="All">{ui.govtHub.allStatesLabel}</option>
                  {visiblePriorityStates.length > 0 && (
                    <optgroup label={ui.govtHub.priorityStatesHeading}>
                      {visiblePriorityStates.map((st) => (
                        <option key={st} value={st}>
                          {ui.govtHub.stateDisplayNames[st] ?? st}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {visibleOtherStates.length > 0 && (
                    <optgroup label={ui.govtHub.otherStatesHeading}>
                      {visibleOtherStates.map((st) => (
                        <option key={st} value={st}>
                          {ui.govtHub.stateDisplayNames[st] ?? st}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="res-govt-exam"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                {selectedGovtType !== 'Central' ? '3.' : '2.'} {ui.filter.examNameLabel}
              </label>
              <select
                id="res-govt-exam"
                value={selectedBoard}
                onChange={(e) => onBoardChange(e.target.value)}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {availableBoards.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-govt-year"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                {selectedGovtType !== 'Central' ? '4.' : '3.'} {ui.results.yearLabel}
              </label>
              <select
                id="res-govt-year"
                value={selectedYear}
                onChange={(e) => onYearChange(e.target.value)}
                className={`${selectClass} font-mono tabular-nums`}
              >
                <option value="All">{ui.results.allYears}</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {(selectedCategory === 'Entrance Exam' || selectedCategory === 'College') && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="res-other-exam"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                1.{' '}
                {selectedCategory === 'College'
                  ? ui.filter.courseLabel
                  : ui.filter.examNameLabel}
              </label>
              <select
                id="res-other-exam"
                value={selectedBoard}
                onChange={(e) => onBoardChange(e.target.value)}
                className={selectClass}
              >
                <option value="All">{ui.filter.all}</option>
                {availableBoards.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-other-year"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                2. {ui.results.yearLabel}
              </label>
              <select
                id="res-other-year"
                value={selectedYear}
                onChange={(e) => onYearChange(e.target.value)}
                className={`${selectClass} font-mono tabular-nums`}
              >
                <option value="All">{ui.results.allYears}</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Quick Search Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="res-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={ui.results.searchPlaceholder}
              className={`${selectClass} pl-9`}
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      <div id="res-results-list" />

      {/* Results, Admit Cards & Notifications Directory */}
      {filteredResults.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-10 text-center">
          <FileCheck2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
            {ui.results.noResultsTitle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
            {ui.results.noResultsDesc}
          </p>
          <button
            type="button"
            onClick={handleFullReset}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{ui.results.clearFilters}</span>
          </button>
        </div>
      ) : (
        <div className={isDrawer ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 md:grid-cols-2 gap-4'}>
          {filteredResults.map((item) => {
            const statusDisplay = getStatusDisplay(item.status, ui);
            const StatusIcon = statusDisplay.Icon;
            const validLink = isSafeHttpUrl(item.officialUrl);
            const hostLabel = validLink ? getHostnameLabel(item.officialUrl) : '';
            const normalizedType: ResultItemType = item.itemType ?? 'Result';
            const typeText =
              normalizedType === 'Admit Card'
                ? ui.results.typeAdmitCard
                : normalizedType === 'Notification'
                  ? ui.results.typeNotification
                  : ui.results.typeResult;
            const typeBadgeStyle =
              normalizedType === 'Admit Card'
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                : normalizedType === 'Notification'
                  ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300';
            const actionLabel =
              normalizedType === 'Admit Card'
                ? ui.results.openAdmitCard
                : normalizedType === 'Notification'
                  ? ui.results.openNotification
                  : ui.results.checkOfficialResult;

            return (
              <article
                key={item.id}
                className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 dark:hover:border-[#60A5FA]/60 transition-colors p-4 sm:p-5 flex flex-col justify-between gap-3.5"
              >
                <div>
                  {/* Clean Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span
                      className={`font-mono text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded ${typeBadgeStyle}`}
                    >
                      {typeText}
                    </span>
                    {item.isNew && (
                      <span className="font-mono text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-[#60A5FA]">
                        {ui.results.newBadge}
                      </span>
                    )}
                    <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      {item.boardOrExam}
                    </span>
                    {item.govtState && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span>{item.govtState}</span>
                      </>
                    )}
                    {item.category === 'School Board' && item.classLevel !== 'N/A' && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span>{item.classLevel}</span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{item.year}</span>
                  </div>

                  {/* Result Title */}
                  {onOpenResultDetail ? (
                    <h3 className="mt-2 font-display font-bold text-sm sm:text-base leading-snug text-[#102A56] dark:text-white">
                      <button
                        type="button"
                        onClick={() => onOpenResultDetail(item)}
                        className="text-left hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                      >
                        {item.title}
                      </button>
                    </h3>
                  ) : (
                    <h3 className="mt-2 font-display font-bold text-sm sm:text-base leading-snug text-[#102A56] dark:text-white">
                      {item.title}
                    </h3>
                  )}

                  {/* Status + Official Host Info */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${statusDisplay.className}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{statusDisplay.label}</span>
                    </span>
                    {hostLabel && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          {hostLabel}
                        </span>
                      </>
                    )}
                    {item.updatedNote && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {item.updatedNote}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category}
                  </span>

                  <div className="flex items-center gap-2 ml-auto">
                    {onOpenResultDetail && (
                      <button
                        type="button"
                        onClick={() => onOpenResultDetail(item)}
                        className="inline-flex items-center justify-center px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-slate-100 transition-colors whitespace-nowrap min-h-[36px]"
                      >
                        {ui.postDetail.viewDetailsBtn}
                      </button>
                    )}

                    {validLink ? (
                      <a
                        href={item.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                      >
                        <span>{actionLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Link pending</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );

  if (isDrawer) {
    return <div>{body}</div>;
  }

  return (
    <section
      id="exam-results"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-10"
      aria-labelledby="exam-results-heading"
    >
      {body}
    </section>
  );
};
