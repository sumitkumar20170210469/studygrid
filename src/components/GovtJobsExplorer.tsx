import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BellRing,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  IdCard,
  Keyboard,
  Landmark,
  ListChecks,
  MapPin,
  Scale,
  ShieldCheck,
  TrainFront,
  Trophy,
} from 'lucide-react';
import { ExamResultItem, GovtType, JobGroup, StudyMaterial } from '../types';
import { UIStrings } from '../data/translations';
import {
  FOCUS_GOVT_STATES,
  GOVT_EXAM_BODIES,
  GovtExamBodyDef,
  GovtExamBodyId,
  PRIORITY_STATE_DISPLAY_HINTS,
  STATE_TRACK_OVERRIDES,
  getGovtBodyByKey,
  getGovtExamSyllabusSubjects,
  resolveMaterialGovtMeta,
  resolveResultGovtMeta,
  subjectMatchesFilter,
} from '../data/defaultData';
import {
  TrackMaterialCardId,
  formatResourceTypeLabel,
  isAdmitCardResult,
  isDeclaredExamResult,
  isJobNotificationResult,
  matchesTrackMaterialCard,
} from '../utils/yearSort';
import {
  COMPACT_GRID_2COL_THREE,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';
import { InlineResultsList } from './InlineResultsList';
import { SectionEmptyState } from './SectionEmptyState';
import { BreadcrumbSegment, ViewNavHeader } from './ViewNavHeader';

interface GovtJobsExplorerProps {
  ui: UIStrings;
  govtMaterials: StudyMaterial[];
  govtResults: ExamResultItem[];
  selectedGovtType: 'All' | GovtType;
  selectedState: string;
  selectedJobGroup: 'All' | JobGroup;
  selectedBoardOrExam: string;
  selectedGovtPost: string;
  selectedSubject: string;
  selectedMaterialType: 'All' | TrackMaterialCardId;
  showEmptySections?: boolean;
  onSelectGovtType: (govtType: 'All' | GovtType) => void;
  onSelectState: (state: string) => void;
  onSelectJobGroup: (group: 'All' | JobGroup) => void;
  onSelectExam: (exam: string) => void;
  onSelectGovtPost: (post: string, bodyBoardKey?: string, govtType?: GovtType) => void;
  onSelectSubject: (subject: string) => void;
  onSelectMaterialType: (typeId: 'All' | TrackMaterialCardId) => void;
  onOpenMaterial?: (material: StudyMaterial) => void;
  onOpenResultDetail: (item: ExamResultItem) => void;
  onOpenResultsHub: (examName: string) => void;
  onOpenComputerHub?: () => void;
  computerGuidesCount?: number;
  onResetCategory: () => void;
}

const BODY_META: Record<
  GovtExamBodyId,
  { icon: React.ComponentType<{ className?: string }>; accent: string }
> = {
  ssc: { icon: Briefcase, accent: 'text-[#2563EB] dark:text-[#60A5FA]' },
  railways: { icon: TrainFront, accent: 'text-[#0284C7] dark:text-[#38BDF8]' },
  upsc: { icon: Landmark, accent: 'text-[#102A56] dark:text-[#93C5FD]' },
  banking: { icon: Building2, accent: 'text-[#16A34A] dark:text-[#4ADE80]' },
  'police-defence': { icon: ShieldCheck, accent: 'text-[#0D9488] dark:text-[#2DD4BF]' },
  teaching: { icon: GraduationCap, accent: 'text-[#7C3AED] dark:text-[#A78BFA]' },
};

const GOVT_MATERIAL_CARDS: Array<{
  id: TrackMaterialCardId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  isResultKind?: 'job-notifications' | 'admit-cards' | 'results';
  isRulesCard?: boolean;
}> = [
  {
    id: 'job-notifications',
    label: 'Job Notifications',
    subtitle: 'Official vacancies, dates & apply links',
    icon: BellRing,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
    isResultKind: 'job-notifications',
  },
  {
    id: 'syllabus',
    label: 'Syllabus',
    subtitle: 'Official topic-wise exam syllabus & PDFs',
    icon: ListChecks,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    id: 'exam-pattern',
    label: 'Rules & Exam Pattern',
    subtitle: 'Stages, negative marking, eligibility & blueprint',
    icon: Scale,
    accent: 'text-[#7C3AED] dark:text-[#A78BFA]',
    isRulesCard: true,
  },
  {
    id: 'books',
    label: 'Books',
    subtitle: 'Standard reference textbooks & guides',
    icon: BookMarked,
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'notes',
    label: 'Notes',
    subtitle: 'Concise revision notes & formula sheets',
    icon: BookOpen,
    accent: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  {
    id: 'mcqs',
    label: 'MCQs',
    subtitle: 'Topic-wise objective question banks & practice',
    icon: CheckSquare,
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'sample-papers',
    label: 'Sample Papers',
    subtitle: 'Full-length mock tests & practice sets',
    icon: FileSpreadsheet,
    accent: 'text-[#16A34A] dark:text-[#4ADE80]',
  },
  {
    id: 'pyq',
    label: 'Previous Year Question Paper',
    subtitle: 'Year-wise shift & tier question papers',
    icon: FileCheck2,
    accent: 'text-[#D97706] dark:text-[#FBBF24]',
  },
  {
    id: 'admit-cards',
    label: 'Admit Cards',
    subtitle: 'Hall ticket & city intimation links',
    icon: IdCard,
    accent: 'text-[#0284C7] dark:text-[#38BDF8]',
    isResultKind: 'admit-cards',
  },
  {
    id: 'results',
    label: 'Exam Results',
    subtitle: 'Merit lists, cutoffs & scorecards',
    icon: Trophy,
    accent: 'text-[#16A34A] dark:text-[#4ADE80]',
    isResultKind: 'results',
  },
];

function getBodyDisplayForScope(
  body: GovtExamBodyDef,
  govtType: 'All' | GovtType,
  selectedState: string
): { label: string; subtitle: string; officialExamName: string } {
  if (govtType === 'State') {
    const stateOverride =
      selectedState !== 'All' ? STATE_TRACK_OVERRIDES[selectedState]?.[body.id] : undefined;
    if (stateOverride) return stateOverride;
    return {
      label: body.stateLabel ?? body.name,
      subtitle: body.stateSubtitle ?? body.subtitle,
      officialExamName: body.stateLabel ?? body.name,
    };
  }
  return {
    label: body.centralLabel,
    subtitle: body.subtitle,
    officialExamName: body.centralLabel,
  };
}

export const GovtJobsExplorer: React.FC<GovtJobsExplorerProps> = ({
  ui,
  govtMaterials,
  govtResults,
  selectedGovtType,
  selectedState,
  selectedBoardOrExam,
  selectedSubject,
  selectedMaterialType,
  showEmptySections = false,
  onSelectGovtType,
  onSelectState,
  onSelectExam,
  onSelectSubject,
  onSelectMaterialType,
  onOpenMaterial,
  onOpenResultDetail,
  onOpenResultsHub,
  onOpenComputerHub,
  computerGuidesCount = 0,
  onResetCategory,
}) => {
  const activeBody = useMemo(
    () => (selectedBoardOrExam !== 'All' ? getGovtBodyByKey(selectedBoardOrExam) : undefined),
    [selectedBoardOrExam]
  );

  // Filter materials belonging to Central vs State + Focus State
  const scopeFilteredMaterials = useMemo(() => {
    return govtMaterials.filter((m) => {
      const meta = resolveMaterialGovtMeta(m);
      if (selectedGovtType === 'Central' && meta.govtType !== 'Central') return false;
      if (selectedGovtType === 'State') {
        if (meta.govtType !== 'State') return false;
        if (selectedState !== 'All' && meta.govtState && meta.govtState !== selectedState) {
          return false;
        }
      }
      return true;
    });
  }, [govtMaterials, selectedGovtType, selectedState]);

  const scopeFilteredResults = useMemo(() => {
    return govtResults.filter((r) => {
      const meta = resolveResultGovtMeta(r);
      if (selectedGovtType === 'Central' && meta.govtType !== 'Central') return false;
      if (selectedGovtType === 'State') {
        if (meta.govtType !== 'State') return false;
        if (selectedState !== 'All' && meta.govtState && meta.govtState !== selectedState) {
          return false;
        }
      }
      return true;
    });
  }, [govtResults, selectedGovtType, selectedState]);

  const centralTotalCount = useMemo(
    () =>
      govtMaterials.filter((m) => resolveMaterialGovtMeta(m).govtType === 'Central').length +
      govtResults.filter((r) => resolveResultGovtMeta(r).govtType === 'Central').length,
    [govtMaterials, govtResults]
  );

  const stateTotalCount = useMemo(
    () =>
      govtMaterials.filter((m) => resolveMaterialGovtMeta(m).govtType === 'State').length +
      govtResults.filter((r) => resolveResultGovtMeta(r).govtType === 'State').length,
    [govtMaterials, govtResults]
  );

  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const st of FOCUS_GOVT_STATES) counts[st] = 0;
    for (const m of govtMaterials) {
      const meta = resolveMaterialGovtMeta(m);
      if (meta.govtType === 'State' && meta.govtState && counts[meta.govtState] !== undefined) {
        counts[meta.govtState] += 1;
      }
    }
    for (const r of govtResults) {
      const meta = resolveResultGovtMeta(r);
      if (meta.govtType === 'State' && meta.govtState && counts[meta.govtState] !== undefined) {
        counts[meta.govtState] += 1;
      }
    }
    return counts;
  }, [govtMaterials, govtResults]);

  const visibleFocusStates = useMemo(
    () =>
      showEmptySections
        ? FOCUS_GOVT_STATES
        : FOCUS_GOVT_STATES.filter((st) => (stateCounts[st] ?? 0) > 0),
    [showEmptySections, stateCounts]
  );

  const visibleBodiesForScope = useMemo(() => {
    if (selectedGovtType === 'All') return [];
    const scoped = GOVT_EXAM_BODIES.filter((b) => b.scopes.includes(selectedGovtType));
    if (showEmptySections) return scoped;
    return scoped.filter((b) => {
      const matCount = scopeFilteredMaterials.filter(
        (m) => resolveMaterialGovtMeta(m).bodyId === b.id
      ).length;
      const resCount = scopeFilteredResults.filter(
        (r) => resolveResultGovtMeta(r).bodyId === b.id
      ).length;
      return matCount + resCount > 0;
    });
  }, [selectedGovtType, showEmptySections, scopeFilteredMaterials, scopeFilteredResults]);

  const bodyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of GOVT_EXAM_BODIES) {
      const matCount = scopeFilteredMaterials.filter(
        (m) => resolveMaterialGovtMeta(m).bodyId === b.id
      ).length;
      const resCount = scopeFilteredResults.filter(
        (r) => resolveResultGovtMeta(r).bodyId === b.id
      ).length;
      counts[b.id] = matCount + resCount;
    }
    return counts;
  }, [scopeFilteredMaterials, scopeFilteredResults]);

  const activeBodyMaterials = useMemo(() => {
    if (!activeBody) return [];
    return scopeFilteredMaterials.filter((m) => resolveMaterialGovtMeta(m).bodyId === activeBody.id);
  }, [activeBody, scopeFilteredMaterials]);

  const activeBodyResults = useMemo(() => {
    if (!activeBody) return [];
    return scopeFilteredResults.filter((r) => resolveResultGovtMeta(r).bodyId === activeBody.id);
  }, [activeBody, scopeFilteredResults]);

  const activeBodyNotifications = useMemo(
    () => activeBodyResults.filter((r) => isJobNotificationResult(r)),
    [activeBodyResults]
  );

  const activeBodyAdmitCards = useMemo(
    () => activeBodyResults.filter((r) => isAdmitCardResult(r)),
    [activeBodyResults]
  );

  const activeBodyExamResults = useMemo(
    () => activeBodyResults.filter((r) => isDeclaredExamResult(r)),
    [activeBodyResults]
  );

  const activeBodySyllabusMaterials = useMemo(
    () => activeBodyMaterials.filter((m) => matchesTrackMaterialCard(m, 'syllabus')),
    [activeBodyMaterials]
  );

  const activeDisplay = useMemo(
    () =>
      activeBody
        ? getBodyDisplayForScope(activeBody, selectedGovtType, selectedState)
        : undefined,
    [activeBody, selectedGovtType, selectedState]
  );

  const activeRules = useMemo(() => {
    if (!activeBody) return undefined;
    if (selectedGovtType === 'State' && activeBody.stateRules) {
      return activeBody.stateRules;
    }
    return activeBody.centralRules;
  }, [activeBody, selectedGovtType]);

  // Subject cards for Syllabus / Books / Notes / MCQs / Sample Papers / Previous Year Question Paper
  const materialTypeFilteredMats = useMemo(() => {
    if (
      !activeBody ||
      selectedMaterialType === 'All' ||
      selectedMaterialType === 'exam-pattern' ||
      selectedMaterialType === 'job-notifications' ||
      selectedMaterialType === 'admit-cards' ||
      selectedMaterialType === 'results'
    ) {
      return [];
    }
    return activeBodyMaterials.filter((m) => matchesTrackMaterialCard(m, selectedMaterialType));
  }, [activeBody, activeBodyMaterials, selectedMaterialType]);

  const syllabusSubjectEntries = useMemo(() => {
    if (
      !activeBody ||
      selectedMaterialType === 'All' ||
      selectedMaterialType === 'exam-pattern' ||
      selectedMaterialType === 'job-notifications' ||
      selectedMaterialType === 'admit-cards' ||
      selectedMaterialType === 'results'
    ) {
      return [];
    }
    const baseSubjects =
      activeRules?.coreSubjects ??
      getGovtExamSyllabusSubjects(activeBody.boardKey, selectedGovtType);
    const extras = Array.from(
      new Set(
        materialTypeFilteredMats
          .map((m) => m.subject)
          .filter((s) => s && !baseSubjects.some((b) => subjectMatchesFilter(s, b)))
      )
    );
    const allSubjects = [...baseSubjects, ...extras];
    const entries = allSubjects.map((sub) => ({
      name: sub,
      count: materialTypeFilteredMats.filter((m) => subjectMatchesFilter(m.subject, sub)).length,
    }));
    return showEmptySections ? entries : entries.filter((e) => e.count > 0);
  }, [
    activeBody,
    activeRules,
    selectedGovtType,
    selectedMaterialType,
    materialTypeFilteredMats,
    showEmptySections,
  ]);

  const visibleMaterialCards = useMemo(() => {
    if (!activeBody) return [];
    return GOVT_MATERIAL_CARDS.filter((card) => {
      if (card.isRulesCard) return true;
      if (showEmptySections) return true;
      if (card.isResultKind === 'job-notifications') return activeBodyNotifications.length > 0;
      if (card.isResultKind === 'admit-cards') return activeBodyAdmitCards.length > 0;
      if (card.isResultKind === 'results') return activeBodyExamResults.length > 0;
      return activeBodyMaterials.some((m) => matchesTrackMaterialCard(m, card.id));
    });
  }, [
    activeBody,
    showEmptySections,
    activeBodyMaterials,
    activeBodyNotifications,
    activeBodyAdmitCards,
    activeBodyExamResults,
  ]);

  const activeMaterialCardDef = GOVT_MATERIAL_CARDS.find((c) => c.id === selectedMaterialType);

  // Determine exact single step
  const isStep1Scope = selectedGovtType === 'All';
  const isStep2FocusStates = selectedGovtType === 'State' && selectedState === 'All';
  const isStep2Or3CoreTracks =
    !isStep1Scope && !isStep2FocusStates && !activeBody;
  const isStep4MaterialCards = Boolean(activeBody) && selectedMaterialType === 'All';
  const isStep5RulesPattern = Boolean(activeBody) && selectedMaterialType === 'exam-pattern';
  const isStep5UpdatesList =
    Boolean(activeBody) &&
    (selectedMaterialType === 'job-notifications' ||
      selectedMaterialType === 'admit-cards' ||
      selectedMaterialType === 'results');
  const isStep5Subjects =
    Boolean(activeBody) &&
    selectedMaterialType !== 'All' &&
    !isStep5RulesPattern &&
    !isStep5UpdatesList &&
    selectedSubject === 'All' &&
    syllabusSubjectEntries.length > 0;
  const isStep6FilesList =
    Boolean(activeBody) &&
    selectedMaterialType !== 'All' &&
    !isStep5RulesPattern &&
    !isStep5UpdatesList &&
    !isStep5Subjects;

  // Step-by-step Back handler
  const handleStepBack = () => {
    if (selectedSubject !== 'All') {
      onSelectSubject('All');
      return;
    }
    if (selectedMaterialType !== 'All') {
      onSelectMaterialType('All');
      return;
    }
    if (activeBody) {
      onSelectExam('All');
      return;
    }
    if (selectedGovtType === 'State' && selectedState !== 'All') {
      onSelectState('All');
      return;
    }
    if (selectedGovtType !== 'All') {
      onSelectGovtType('All');
      return;
    }
    onResetCategory();
  };

  // Clickable Breadcrumbs
  const govtBreadcrumbs: BreadcrumbSegment[] = [
    { label: ui.nav.home, onClick: onResetCategory },
    {
      label: ui.categories.items.govt.title,
      onClick: selectedGovtType !== 'All' ? () => onSelectGovtType('All') : undefined,
    },
  ];
  if (selectedGovtType !== 'All') {
    govtBreadcrumbs.push({
      label: selectedGovtType === 'Central' ? 'Central Govt Exams' : 'State Govt Exams',
      onClick:
        selectedState !== 'All' || activeBody
          ? () => {
              onSelectGovtType(selectedGovtType);
            }
          : undefined,
    });
  }
  if (selectedGovtType === 'State' && selectedState !== 'All') {
    govtBreadcrumbs.push({
      label: selectedState,
      onClick: activeBody
        ? () => {
            onSelectExam('All');
          }
        : undefined,
    });
  }
  if (activeBody && activeDisplay) {
    govtBreadcrumbs.push({
      label: activeDisplay.label,
      onClick: selectedMaterialType !== 'All' ? () => onSelectMaterialType('All') : undefined,
    });
  }
  if (activeMaterialCardDef) {
    govtBreadcrumbs.push({
      label: activeMaterialCardDef.label,
      onClick: selectedSubject !== 'All' ? () => onSelectSubject('All') : undefined,
    });
  }
  if (selectedSubject !== 'All') {
    govtBreadcrumbs.push({ label: selectedSubject });
  }

  const headerTitle = isStep1Scope
    ? ui.categories.items.govt.title
    : isStep2FocusStates
      ? 'State Govt Exams — Choose State'
      : isStep2Or3CoreTracks
        ? selectedGovtType === 'State'
          ? `${selectedState} — Select Core Exam Track`
          : 'Central Govt Exams — Select Core Track'
        : isStep4MaterialCards && activeDisplay
          ? activeDisplay.label
          : isStep5RulesPattern && activeDisplay
            ? `${activeDisplay.label} — Rules & Exam Pattern`
            : activeMaterialCardDef && activeDisplay
              ? selectedSubject !== 'All'
                ? `${activeDisplay.label} · ${selectedSubject}`
                : `${activeDisplay.label} — ${activeMaterialCardDef.label}`
              : ui.categories.items.govt.title;

  const headerSubtitle = isStep1Scope
    ? 'Choose Central Govt Exams or State Govt Exams (UP, Bihar, MP, Rajasthan, Haryana & Delhi)'
    : isStep2FocusStates
      ? 'Select from our 6 focus states to open State PSC, Clerk, Police & Teaching tracks'
      : isStep2Or3CoreTracks
        ? 'All core tracks include Syllabus, Books, Notes, MCQs, Sample Papers, Previous Year Question Paper & Rules'
        : isStep4MaterialCards
          ? 'Choose study materials, Rules & Exam Pattern, or official recruitment updates'
          : isStep5Subjects
            ? `Choose a syllabus subject for ${activeMaterialCardDef?.label ?? 'resources'}`
            : undefined;

  return (
    <section
      id="govt-jobs-explorer"
      aria-label="Government Job Exams"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-4"
    >
      {/* Clean Top Step Header + Universal Back + Breadcrumbs */}
      <ViewNavHeader
        onBack={handleStepBack}
        backLabel="Back"
        breadcrumbs={govtBreadcrumbs}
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

      {/* STEP 1: Central Govt Exams, State Govt Exams & Computer/Typing Hub */}
      {isStep1Scope && (
        <div className={COMPACT_GRID_2COL_THREE}>
          <button
            type="button"
            onClick={() => onSelectGovtType('Central')}
            className={`${compactCardClass(false)} cursor-pointer`}
          >
            <div className="w-full flex items-start justify-between gap-2 mb-2.5">
              <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                <Landmark className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
              <span className={compactCountClass(false)}>
                {centralTotalCount} {centralTotalCount === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0 w-full">
              <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                Central Govt Exams
              </h3>
              <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300">
                All-India
              </span>
            </div>
            <p className={compactSubtitleClass(false)}>
              SSC, Railways, UPSC, Banking, Police &amp; Teaching
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectGovtType('State')}
            className={`${compactCardClass(false)} cursor-pointer`}
          >
            <div className="w-full flex items-start justify-between gap-2 mb-2.5">
              <span className={compactIconBoxClass(false, 'text-[#0D9488] dark:text-[#2DD4BF]')}>
                <MapPin className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
              <span className={compactCountClass(false)}>
                {stateTotalCount} {stateTotalCount === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0 w-full">
              <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                State Govt Exams
              </h3>
              <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-teal-300">
                6 States
              </span>
            </div>
            <p className={compactSubtitleClass(false)}>
              UP, Bihar, MP, Rajasthan, Haryana &amp; Delhi
            </p>
          </button>

          {onOpenComputerHub && (
            <button
              type="button"
              onClick={onOpenComputerHub}
              className={`${compactCardClass(false)} cursor-pointer`}
            >
              <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                <span className={compactIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}>
                  <Keyboard className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                </span>
                <span className={compactCountClass(false)}>
                  {computerGuidesCount} {computerGuidesCount === 1 ? 'guide' : 'guides'}
                </span>
              </div>
              <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                Computer, CCC &amp; Typing Hub
              </h3>
              <p className={compactSubtitleClass(false)}>
                SSC DEST, State Clerk Typing &amp; NIELIT CCC
              </p>
            </button>
          )}
        </div>
      )}

      {/* STEP 2B: Select from Active Focus States */}
      {isStep2FocusStates && (
        visibleFocusStates.length > 0 ? (
          <div className={COMPACT_GRID_2COL_THREE}>
            {visibleFocusStates.map((st) => {
              const count = stateCounts[st] ?? 0;
              const hint = PRIORITY_STATE_DISPLAY_HINTS[st] ?? 'State PSC · Clerk · Police · TET';
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onSelectState(st)}
                  className={`${compactCardClass(false)} cursor-pointer`}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span className={compactIconBoxClass(false, 'text-[#0D9488] dark:text-[#2DD4BF]')}>
                      <MapPin className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className={compactCountClass(false)}>
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {st}
                  </h3>
                  <p className={compactSubtitleClass(false)}>{hint}</p>
                </button>
              );
            })}
          </div>
        ) : (
          <SectionEmptyState
            contextLabel="State Govt Exams"
            onBack={handleStepBack}
          />
        )
      )}

      {/* STEP 2A / STEP 3: Core Exam Posts & Details (Clean Single-Column Rows) */}
      {isStep2Or3CoreTracks && (
        visibleBodiesForScope.length > 0 ? (
          <div className="grid grid-cols-1 gap-2.5">
            {visibleBodiesForScope.map((body) => {
              const meta = BODY_META[body.id];
              const Icon = meta.icon;
              const display = getBodyDisplayForScope(body, selectedGovtType, selectedState);
              const rowRules =
                selectedGovtType === 'State' && body.stateRules
                  ? body.stateRules
                  : body.centralRules;
              const count = bodyCounts[body.id] ?? 0;

              return (
                <button
                  key={body.id}
                  type="button"
                  onClick={() => onSelectExam(body.boardKey)}
                  className="group w-full text-left rounded-xl p-4 bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 active:scale-[0.99]"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className={compactIconBoxClass(false, meta.accent)}>
                      <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug transition-colors">
                          {display.label}
                        </h3>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {selectedGovtType === 'State' ? selectedState : 'Central'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {display.subtitle}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Stages:
                        </span>{' '}
                        {rowRules.selectionStages} ·{' '}
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Eligibility:
                        </span>{' '}
                        {rowRules.eligibility}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-11 sm:pl-0">
                    <span className={compactCountClass(false)}>
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <SectionEmptyState
            contextLabel={selectedGovtType === 'State' ? `${selectedState} Govt Exams` : 'Central Govt Exams'}
            onBack={handleStepBack}
          />
        )
      )}

      {/* STEP 4: Syllabus | Books | Notes | MCQs | Sample Papers | Previous Year Question Paper | Rules & Exam Pattern | Updates */}
      {isStep4MaterialCards && activeBody && (
        <div className={COMPACT_GRID_2COL_THREE}>
          {visibleMaterialCards.map((card) => {
            const Icon = card.icon;
            const count = card.isRulesCard
              ? activeBodySyllabusMaterials.length
              : card.isResultKind === 'job-notifications'
                ? activeBodyNotifications.length
                : card.isResultKind === 'admit-cards'
                  ? activeBodyAdmitCards.length
                  : card.isResultKind === 'results'
                    ? activeBodyExamResults.length
                    : activeBodyMaterials.filter((m) => matchesTrackMaterialCard(m, card.id)).length;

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
                    {card.isRulesCard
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
        </div>
      )}

      {/* STEP 5A: Dedicated Rules & Exam Pattern View */}
      {isStep5RulesPattern && activeBody && activeDisplay && activeRules && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-[#7C3AED] dark:text-[#A78BFA] flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                    {activeDisplay.officialExamName} — Official Rules &amp; Exam Pattern
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedGovtType === 'State' ? `${selectedState} State Government Track` : 'Central Government All-India Track'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-violet-50 dark:bg-violet-950/50 text-[#6D28D9] dark:text-violet-300">
                2026 Exam Blueprint
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>Selection Stages</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeRules.selectionStages}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8] mb-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Exam Mode &amp; Duration</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeRules.examMode}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D97706] dark:text-[#FBBF24] mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Marking Scheme &amp; Negative Marking</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeRules.markingScheme}
                </p>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#16A34A] dark:text-[#4ADE80] mb-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>Eligibility &amp; Age Limit</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <strong>Qualification:</strong> {activeRules.eligibility}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                  <strong>Age Limit:</strong> {activeRules.ageLimit}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                Core Syllabus Subjects
              </p>
              <div className="flex flex-wrap gap-2">
                {activeRules.coreSubjects.map((sub) => (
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

          {/* Any uploaded Syllabus & Blueprint files */}
          {activeBodySyllabusMaterials.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5">
              <h4 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white mb-3">
                Uploaded Syllabus &amp; Blueprint Files ({activeBodySyllabusMaterials.length})
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {activeBodySyllabusMaterials.map((mat) => (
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

      {/* STEP 5B: Inline Notifications / Admit Cards / Results */}
      {isStep5UpdatesList && activeBody && activeDisplay && (
        <InlineResultsList
          ui={ui}
          heading={
            selectedMaterialType === 'job-notifications'
              ? `${activeDisplay.label} — Job Notifications`
              : selectedMaterialType === 'admit-cards'
                ? `${activeDisplay.label} — Admit Cards`
                : `${activeDisplay.label} — Exam Results`
          }
          items={
            selectedMaterialType === 'job-notifications'
              ? activeBodyNotifications
              : selectedMaterialType === 'admit-cards'
                ? activeBodyAdmitCards
                : activeBodyExamResults
          }
          showEmptyState={true}
          onBack={() => onSelectMaterialType('All')}
          onOpenResultDetail={onOpenResultDetail}
          onOpenAllResultsHub={() => onOpenResultsHub(activeBody.boardKey)}
        />
      )}

      {/* STEP 5C: Subject Selection for Syllabus / Books / Notes / MCQs / Sample Papers / Previous Year Question Paper */}
      {isStep5Subjects && (
        <div className={COMPACT_GRID_2COL_THREE}>
          {syllabusSubjectEntries.map((entry) => (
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
                {activeMaterialCardDef?.label ?? 'Study Materials'}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* STEP 6: Files render right below in <MaterialsSection compactTop /> with zero stacked panels */}
      {isStep6FilesList && null}
    </section>
  );
};
