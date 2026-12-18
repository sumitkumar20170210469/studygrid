import React, { useEffect } from 'react';
import {
  Atom,
  Award,
  Bookmark,
  BookMarked,
  BookOpen,
  Briefcase,
  Calculator,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileQuestion,
  Globe2,
  GraduationCap,
  Home,
  LayoutGrid,
  Monitor,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
  X,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { ExamResultItem, FilterState, ResultCategory, StudyMaterial } from '../types';
import { CategoryActionId } from './CategoriesGrid';
import { ExamResultsSection } from './ExamResultsSection';
import { NavTarget } from './Navbar';
import { SmartFilterBar } from './SmartFilterBar';
import { ViewNavHeader } from './ViewNavHeader';

export type DrawerTab = 'menu' | 'filters' | 'results';

interface SideMenuDrawerProps {
  ui: UIStrings;
  open: boolean;
  activeTab: DrawerTab;
  onTabChange: (tab: DrawerTab) => void;
  onClose: () => void;
  onNavigate: (target: NavTarget) => void;
  activeNav: string;
  activeCategoryAction: CategoryActionId | null;
  onSelectCategory: (catId: CategoryActionId) => void;
  onOpenComputerHub: () => void;
  onOpenLegalPolicies: () => void;
  onOpenResultsPage?: () => void;
  // Student Hub Actions
  savedCount: number;
  onOpenSavedLibrary: () => void;
  onOpenStudyTools: () => void;
  onOpenRequestNote: () => void;
  // Advanced Filter Props
  filters: FilterState;
  onFilterChange: (next: Partial<FilterState>) => void;
  onClearFilters: () => void;
  filteredMaterialCount: number;
  bookmarkCount: number;
  activeFilterCount: number;
  availableBoards: string[];
  availableSubjects: string[];
  classCounts: Record<string, number>;
  trackCounts: Record<string, number>;
  entranceTracks: string[];
  govtTracks: string[];
  schoolMaterials: StudyMaterial[];
  entranceMaterials: StudyMaterial[];
  govtMaterials: StudyMaterial[];
  collegeMaterials: StudyMaterial[];
  showEmptySections: boolean;
  categoryCounts?: Record<CategoryActionId, number>;
  materialsCount?: number;
  currentAffairsCount?: number;
  quizCount?: number;
  onApplyFilters: () => void;
  // Exam Results Directory Props
  results: ExamResultItem[];
  resultCategory: 'All' | ResultCategory;
  onResultCategoryChange: (cat: 'All' | ResultCategory) => void;
  resultBoard: string;
  onResultBoardChange: (board: string) => void;
  resultClass: string;
  onResultClassChange: (cls: string) => void;
  resultYear: string;
  onResultYearChange: (year: string) => void;
  resultSearch: string;
  onResultSearchChange: (q: string) => void;
  onResetResultFilters: () => void;
  onOpenResultDetail?: (item: ExamResultItem) => void;
}

type CurriculumMenuItem =
  | {
      kind: 'category';
      id: CategoryActionId;
      label: string;
      hint?: string;
      icon: React.ComponentType<{ className?: string }>;
    }
  | {
      kind: 'computer-hub';
      id: 'computer-hub';
      label: string;
      hint?: string;
      icon: React.ComponentType<{ className?: string }>;
    };

export const SideMenuDrawer: React.FC<SideMenuDrawerProps> = ({
  ui,
  open,
  activeTab,
  onTabChange,
  onClose,
  onNavigate,
  activeNav,
  activeCategoryAction,
  onSelectCategory,
  onOpenComputerHub,
  onOpenLegalPolicies,
  onOpenResultsPage,
  savedCount,
  onOpenSavedLibrary,
  onOpenStudyTools,
  onOpenRequestNote,
  filters,
  onFilterChange,
  onClearFilters,
  filteredMaterialCount,
  bookmarkCount,
  activeFilterCount,
  availableBoards,
  availableSubjects,
  classCounts,
  trackCounts,
  entranceTracks,
  govtTracks,
  schoolMaterials,
  entranceMaterials,
  govtMaterials,
  collegeMaterials,
  showEmptySections,
  categoryCounts,
  onApplyFilters,
  results,
  resultCategory,
  onResultCategoryChange,
  resultBoard,
  onResultBoardChange,
  resultClass,
  onResultClassChange,
  resultYear,
  onResultYearChange,
  resultSearch,
  onResultSearchChange,
  onResetResultFilters,
  onOpenResultDetail,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const showResultsTab = showEmptySections || results.length > 0;
  const isHomeActive = activeNav === 'home' && !activeCategoryAction;

  // Group 2: Unified Curriculum & Exam Categories (zero duplicate graph/diagram links)
  const rawCurriculumItems: CurriculumMenuItem[] = [
    {
      kind: 'category',
      id: 'school',
      label: 'School Education',
      hint: 'Boards & NCERT',
      icon: BookMarked,
    },
    {
      kind: 'category',
      id: 'entrance',
      label: 'Entrance Exams',
      hint: 'JEE, NEET, CUET, GATE',
      icon: Award,
    },
    {
      kind: 'category',
      id: 'govt',
      label: 'Govt Job Exams',
      hint: 'Railways, SSC, UPSC, Banking',
      icon: Briefcase,
    },
    {
      kind: 'category',
      id: 'college',
      label: 'College & University',
      hint: 'IGNOU & Universities',
      icon: GraduationCap,
    },
    {
      kind: 'category',
      id: 'mathematics',
      label: 'Mathematics & Graphs',
      hint: 'Chapters, Formulas & Graph Labs',
      icon: Calculator,
    },
    {
      kind: 'category',
      id: 'science',
      label: 'Science & Visual Labs',
      hint: 'Physics, Chemistry, Biology & 3D Organs',
      icon: Atom,
    },
    {
      kind: 'category',
      id: 'gk',
      label: 'General Knowledge',
      icon: Globe2,
    },
    {
      kind: 'computer-hub',
      id: 'computer-hub',
      label: 'Computer Science & CCC',
      icon: Monitor,
    },
  ];
  const curriculumItems = rawCurriculumItems.filter(
    (item) =>
      showEmptySections ||
      item.kind !== 'category' ||
      (categoryCounts?.[item.id] ?? 1) > 0
  );

  const handleJump = (target: NavTarget) => {
    onClose();
    onNavigate(target);
  };

  const handleCategoryJump = (catId: CategoryActionId) => {
    onClose();
    onSelectCategory(catId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={ui.drawer.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md sm:max-w-lg h-full bg-[#F8FAFC] dark:bg-[#0B1324] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Bar */}
        <div className="px-4 sm:px-5 pt-4 pb-3 bg-white dark:bg-[#111C33] border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-[#102A56] dark:bg-[#2563EB] flex items-center justify-center shrink-0">
                <LayoutGrid className="w-4 h-4 text-white" />
              </span>
              <h2 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white truncate">
                {ui.drawer.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={ui.modals.close}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Mode Tabs: Menu | Filters | Results */}
          <div
            className={`mt-3 grid ${showResultsTab ? 'grid-cols-3' : 'grid-cols-2'} gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1324]`}
            role="tablist"
            aria-label="Drawer Sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'menu'}
              onClick={() => onTabChange('menu')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[38px] ${
                activeTab === 'menu'
                  ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span className="truncate">{ui.drawer.tabMenu}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'filters'}
              onClick={() => onTabChange('filters')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[38px] ${
                activeTab === 'filters'
                  ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span className="truncate">{ui.drawer.tabFilters}</span>
              {activeFilterCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                  ({activeFilterCount})
                </span>
              )}
            </button>

            {showResultsTab && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'results'}
                onClick={() => onTabChange('results')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[38px] whitespace-nowrap shrink-0 ${
                  activeTab === 'results'
                    ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
                }`}
              >
                <Award className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap shrink-0">Results</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Drawer Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-3.5">
          {activeTab === 'menu' && (
            <div className="space-y-4">
              {/* 0. TOP SAVED ITEMS QUICK ACCESS */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSavedLibrary();
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111C33] border border-blue-200/80 dark:border-blue-900/60 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-left flex items-center justify-between gap-2.5 text-[#102A56] dark:text-white transition-colors min-h-[44px] shadow-xs cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                    <Bookmark className={`w-4 h-4 ${savedCount > 0 ? 'fill-current' : ''}`} />
                  </span>
                  <span className="text-sm font-bold truncate">Saved Items</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] font-mono text-[11px] font-bold tabular-nums">
                    {savedCount}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </span>
              </button>

              {/* 1. QUICK ACCESS & OFFICIAL UPDATES */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 px-1">
                  Quick Access &amp; Official Updates
                </p>
                <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
                  {/* Home (First item with subtle active highlight) */}
                  <button
                    type="button"
                    onClick={() => handleJump('home')}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors min-h-[42px] ${
                      isHomeActive
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 text-[#2563EB] dark:text-[#60A5FA]'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Home className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                      <span className="text-sm font-semibold truncate">Home</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Results & Admit Cards (with count badge) */}
                  {showResultsTab && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenResultsPage) {
                          onClose();
                          onOpenResultsPage();
                        } else {
                          onTabChange('results');
                        }
                      }}
                      className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[42px]"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Award className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400" />
                        <span className="text-sm font-medium truncate">Results &amp; Admit Cards</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 font-mono text-[11px] font-bold tabular-nums">
                          {results.length}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </span>
                    </button>
                  )}

                  {/* Official Links */}
                  <button
                    type="button"
                    onClick={() => handleJump('official')}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors min-h-[42px] ${
                      activeNav === 'official'
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 text-[#2563EB] dark:text-[#60A5FA]'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <ExternalLink className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" />
                      <span className="text-sm font-medium truncate">Official Links</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Filter by Board / Class */}
                  <button
                    type="button"
                    onClick={() => onTabChange('filters')}
                    className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[42px]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <SlidersHorizontal className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                      <span className="text-sm font-medium truncate">Filter by Board / Class</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {activeFilterCount > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] font-mono text-[11px] font-bold tabular-nums">
                          {activeFilterCount}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </span>
                  </button>
                </div>
              </div>

              {/* 2. CURRICULUM & EXAM CATEGORIES (All 10 Sections Together) */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 px-1">
                  Curriculum &amp; Exam Categories
                </p>
                <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
                  {curriculumItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.kind === 'computer-hub'
                        ? activeNav === 'computer-hub'
                        : activeCategoryAction === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (item.kind === 'computer-hub') {
                            onClose();
                            onOpenComputerHub();
                          } else {
                            handleCategoryJump(item.id);
                          }
                        }}
                        className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors min-h-[42px] ${
                          isActive
                            ? 'bg-blue-50/80 dark:bg-blue-950/40 text-[#2563EB] dark:text-[#60A5FA]'
                            : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0 flex-1">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-[#2563EB] dark:text-[#60A5FA]'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          />
                          <span className="flex items-baseline gap-1.5 min-w-0 truncate">
                            <span
                              className={`text-sm truncate ${
                                isActive ? 'font-semibold' : 'font-medium'
                              }`}
                            >
                              {item.label}
                            </span>
                            {item.hint && (
                              <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                                · {item.hint}
                              </span>
                            )}
                          </span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. STUDY TOOLS & PRACTICE */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 px-1">
                  Study Tools &amp; Practice
                </p>
                <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
                  {/* Study Tools */}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStudyTools();
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[42px]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0 flex-1">
                      <Wrench className="w-4 h-4 shrink-0 text-[#0D9488] dark:text-[#2DD4BF]" />
                      <span className="flex items-baseline gap-1.5 min-w-0 truncate">
                        <span className="text-sm font-medium truncate">Study Tools</span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                          · Pomodoro, CGPA &amp; Age Calc
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Practice Quiz & Mock Tests */}
                  <button
                    type="button"
                    onClick={() => handleJump('quiz')}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors min-h-[42px] ${
                      activeNav === 'quiz'
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 text-[#2563EB] dark:text-[#60A5FA]'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <ClipboardCheck className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                      <span className="text-sm font-medium truncate">
                        Practice Quiz &amp; Mock Tests
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Featured Materials & Current Affairs */}
                  <button
                    type="button"
                    onClick={() => handleJump('materials')}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors min-h-[42px] ${
                      activeNav === 'materials' || activeNav === 'current-affairs'
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 text-[#2563EB] dark:text-[#60A5FA]'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <BookOpen className="w-4 h-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
                      <span className="text-sm font-medium truncate">
                        Featured Materials &amp; Current Affairs
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Request Missing Notes / Paper */}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenRequestNote();
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[42px]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <FileQuestion className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" />
                      <span className="text-sm font-medium truncate">
                        Request Missing Notes / Paper
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                </div>
              </div>

              {/* 4. LEGAL & POLICIES ROW AT THE VERY BOTTOM OF THE MENU */}
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLegalPolicies();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-left flex items-center justify-between gap-2.5 text-slate-700 dark:text-slate-200 transition-colors min-h-[42px]"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-[#14B8A6]" />
                    <span className="text-sm font-semibold truncate">
                      Terms, Privacy &amp; Policies
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              </div>

              <p className="px-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {ui.languageNotice}
              </p>
            </div>
          )}

          {activeTab === 'filters' && (
            <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4">
              <SmartFilterBar
                ui={ui}
                filters={filters}
                onChange={onFilterChange}
                onClear={onClearFilters}
                resultCount={filteredMaterialCount}
                bookmarkCount={bookmarkCount}
                availableBoards={availableBoards}
                availableSubjects={availableSubjects}
                classCounts={classCounts}
                trackCounts={trackCounts}
                categoryCounts={categoryCounts}
                entranceTracks={entranceTracks}
                govtTracks={govtTracks}
                schoolMaterials={schoolMaterials}
                entranceMaterials={entranceMaterials}
                govtMaterials={govtMaterials}
                collegeMaterials={collegeMaterials}
                showEmptySections={showEmptySections}
                variant="drawer"
                onApply={onApplyFilters}
              />
            </div>
          )}

          {activeTab === 'results' && showResultsTab && (
            <div className="space-y-3">
              <ViewNavHeader
                variant="compact"
                className="rounded-xl border border-slate-200 dark:border-slate-800"
                onBack={() => {
                  if (
                    resultCategory !== 'All' ||
                    resultBoard !== 'All' ||
                    resultSearch.trim().length > 0
                  ) {
                    onResetResultFilters();
                    return;
                  }
                  onClose();
                }}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: onClose },
                  {
                    label: 'Results & Updates',
                    onClick:
                      resultCategory !== 'All' || resultBoard !== 'All'
                        ? onResetResultFilters
                        : undefined,
                  },
                  ...(resultCategory !== 'All'
                    ? [
                        {
                          label: resultCategory,
                          onClick:
                            resultBoard !== 'All'
                              ? () => onResultBoardChange('All')
                              : undefined,
                        },
                      ]
                    : []),
                  ...(resultBoard !== 'All' ? [{ label: resultBoard }] : []),
                ]}
              />
              <ExamResultsSection
                ui={ui}
                results={results}
                selectedCategory={resultCategory}
                onCategoryChange={onResultCategoryChange}
                selectedBoard={resultBoard}
                onBoardChange={onResultBoardChange}
                selectedClass={resultClass}
                onClassChange={onResultClassChange}
                selectedYear={resultYear}
                onYearChange={onResultYearChange}
                searchQuery={resultSearch}
                onSearchChange={onResultSearchChange}
                onResetFilters={onResetResultFilters}
                onOpenResultDetail={onOpenResultDetail}
                showEmptySections={showEmptySections}
                variant="drawer"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
