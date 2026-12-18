import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  CheckSquare,
  ClipboardList,
  Clock,
  Cpu,
  ExternalLink,
  FileClock,
  FileText,
  FlaskConical,
  Globe2,
  HeartPulse,
  Image as ImageIcon,
  Info,
  LineChart,
  ListChecks,
  Microscope,
  Sigma,
} from 'lucide-react';
import { compareClassLevels, getClassOrderRank } from '../data/defaultData';
import { UIStrings } from '../data/translations';
import { InteractiveGraphItem, ScienceBranchId, StudyMaterial, UILanguage } from '../types';
import {
  COMPACT_BACK_BTN_CLASS,
  COMPACT_GRID_2COL,
  COMPACT_GRID_2COL_THREE,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';
import { isSafeHttpUrl } from '../utils/urlHelpers';
import {
  formatResourceTypeLabel,
  matchesTrackMaterialCard,
  sortByYearDesc,
  TrackMaterialCardId,
} from '../utils/yearSort';
import {
  BUILTIN_INTERACTIVE_GRAPHS,
  BUILTIN_SCIENCE_SIMULATORS,
  GraphSimulatorCanvas,
} from './GraphSimulators';
import { HUMAN_ANATOMY_CARDS, HumanAnatomyHub } from './HumanAnatomySimulators';
import { Model3dViewer } from './Model3dViewer';
import { SectionEmptyState } from './SectionEmptyState';
import { BreadcrumbSegment, ViewNavHeader } from './ViewNavHeader';

export type SubjectTrackId = 'mathematics' | 'science' | 'gk';

type ScienceCardId =
  | 'syllabus'
  | 'books'
  | 'chapter-notes'
  | 'sample-papers'
  | 'pyq'
  | 'formulas'
  | 'diagrams'
  | 'simulators'
  | 'human-anatomy';

interface SubjectTrackExplorerProps {
  ui: UIStrings;
  language?: UILanguage;
  trackId: SubjectTrackId;
  allMaterials: StudyMaterial[];
  customGraphs?: InteractiveGraphItem[];
  hiddenItemIds?: string[];
  showEmptySections: boolean;
  onOpenMaterial: (material: StudyMaterial) => void;
  onOpenChapterReader: (chapter: StudyMaterial, bookChapters: StudyMaterial[]) => void;
  onOpenInteractiveGraphs?: () => void;
  onOpenChartsDiagrams?: () => void;
  onResetCategory: () => void;
  registerStepBack?: (fn: (() => boolean) | null) => void;
}

interface SubTopicDef {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
  matches: (m: StudyMaterial) => boolean;
}

const MATERIAL_TYPE_OPTIONS: Array<{
  id: TrackMaterialCardId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  gkOnly?: boolean;
}> = [
  {
    id: 'syllabus',
    title: 'Syllabus',
    subtitle: 'Updated curriculum, chapters & marking scheme',
    icon: ListChecks,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    id: 'books',
    title: 'Books',
    subtitle: 'NCERT & chapter-wise reference textbooks',
    icon: BookOpen,
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'notes',
    title: 'Notes',
    subtitle: 'Concise revision notes & formula sheets',
    icon: FileText,
    accent: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'mcqs',
    title: 'MCQs',
    subtitle: 'Objective GK & exam question banks',
    icon: CheckSquare,
    accent: 'text-indigo-600 dark:text-indigo-400',
    gkOnly: true,
  },
  {
    id: 'sample-papers',
    title: 'Sample Papers',
    subtitle: 'Latest exam pattern practice sets',
    icon: ClipboardList,
    accent: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'pyq',
    title: 'Previous Year Question Paper',
    subtitle: 'Year-wise solved exam papers',
    icon: FileClock,
    accent: 'text-amber-600 dark:text-amber-400',
  },
];

const SCIENCE_BRANCH_CARDS: Array<{
  id: ScienceBranchId;
  title: string;
  subtitle: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
  matches: (m: StudyMaterial) => boolean;
}> = [
  {
    id: 'physics',
    title: 'Physics',
    subtitle: 'Mechanics, Optics, Electricity & Simulators',
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
    icon: Atom,
    matches: (m) => m.subject.toLowerCase().includes('physics'),
  },
  {
    id: 'chemistry',
    title: 'Chemistry',
    subtitle: 'Physical, Organic, Inorganic & Reactions',
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
    icon: FlaskConical,
    matches: (m) => m.subject.toLowerCase().includes('chemistry'),
  },
  {
    id: 'biology',
    title: 'Biology',
    subtitle: 'Botany, Zoology, Human Physiology & Curves',
    accent: 'text-emerald-600 dark:text-emerald-400',
    icon: Microscope,
    matches: (m) => m.subject.toLowerCase().includes('biology'),
  },
  {
    id: 'general-science',
    title: 'General Science & Tech',
    subtitle: 'Everyday Science & Exam Notes',
    accent: 'text-indigo-600 dark:text-indigo-400',
    icon: Cpu,
    matches: (m) => {
      const s = m.subject.toLowerCase();
      return (
        s === 'science' ||
        s.includes('general science') ||
        s.includes('science & tech') ||
        s.includes('everyday science')
      );
    },
  },
];

const SCIENCE_BRANCH_FORMULAS: Record<
  Exclude<ScienceBranchId, 'general-science'>,
  Array<{ title: string; formula: string; note: string }>
> = {
  physics: [
    {
      title: 'Equations of Uniformly Accelerated Motion',
      formula: 'v = u + at  |  s = ut + ½at²  |  v² − u² = 2as',
      note: 'Slope of v–t graph gives acceleration (a); area under v–t graph gives displacement (s).',
    },
    {
      title: "Ohm's Law & Electrical Power",
      formula: 'V = IR  |  P = VI = I²R = V²/R',
      note: 'Valid for Ohmic conductors at constant temperature; series R = R₁+R₂, parallel 1/R = 1/R₁+1/R₂.',
    },
    {
      title: 'Mirror & Lens Formulas',
      formula: '1/f = 1/v + 1/u (Mirror)  |  1/f = 1/v − 1/u (Lens)',
      note: 'Follow New Cartesian Sign Convention: focal length f is negative for concave mirror/lens and positive for convex.',
    },
  ],
  chemistry: [
    {
      title: "Ideal Gas & Boyle's / Charles's Laws",
      formula: 'PV = nRT  |  P₁V₁ = P₂V₂ (const T)  |  V₁/T₁ = V₂/T₂',
      note: 'R = 0.0821 L·atm·mol⁻¹·K⁻¹ = 8.314 J·mol⁻¹·K⁻¹; temperature T must always be in Kelvin.',
    },
    {
      title: 'pH, pOH & Neutralization Molarity',
      formula: 'pH = −log₁₀[H⁺]  |  pH + pOH = 14 (25°C)  |  M₁V₁ = M₂V₂',
      note: 'Strong acid + strong base equivalence point always lies at pH = 7.0 at 298 K.',
    },
    {
      title: 'Mole Concept & Stoichiometry',
      formula: 'n = Mass / Molar Mass = N / Nₐ  (Nₐ = 6.022 × 10²³)',
      note: 'At STP (0°C, 1 atm), 1 mole of any ideal gas occupies 22.4 L.',
    },
  ],
  biology: [
    {
      title: 'Photosynthesis & Aerobic Respiration',
      formula: '6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂ (38 ATP in respiration)',
      note: 'Light-dependent reaction occurs in thylakoid grana; Calvin Cycle occurs in chloroplast stroma.',
    },
    {
      title: 'Logistic Population Growth (Verhulst–Pearl)',
      formula: 'dN/dt = rN (1 − N/K)',
      note: 'Produces an S-shaped sigmoid curve with maximum growth rate at N = K/2 and asymptote at Carrying Capacity K.',
    },
    {
      title: 'Cardiac Output & Hardy–Weinberg Principle',
      formula: 'CO = Stroke Vol × Heart Rate (~5 L/min)  |  p² + 2pq + q² = 1',
      note: 'Left ventricle has the thickest muscular wall to drive oxygenated blood into the systemic aorta.',
    },
  ],
};

function getSubTopicsForTrack(trackId: SubjectTrackId, trackMaterials: StudyMaterial[]): SubTopicDef[] {
  if (trackId === 'gk') {
    return [
      {
        id: 'polity-economy',
        title: 'Indian Polity & Economy',
        subtitle: 'Constitution, Articles & Budget Facts',
        accent: 'text-[#2563EB] dark:text-[#60A5FA]',
        icon: Globe2,
        matches: (m) =>
          m.subject.toLowerCase().includes('polity') || m.subject.toLowerCase().includes('economy'),
      },
      {
        id: 'social-science',
        title: 'History & Social Science',
        subtitle: 'Modern History, Geography & Civics',
        accent: 'text-amber-600 dark:text-amber-400',
        icon: BookOpen,
        matches: (m) =>
          m.subject.toLowerCase().includes('social') ||
          m.subject.toLowerCase().includes('history') ||
          m.subject.toLowerCase().includes('geography'),
      },
      {
        id: 'general-knowledge',
        title: 'Static GK & Current Affairs',
        subtitle: 'Awards, Science GK & Competitive Facts',
        accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
        icon: FileText,
        matches: (m) =>
          m.subject.toLowerCase().includes('general knowledge') ||
          m.subject.toLowerCase().includes('current affairs') ||
          m.subject.toLowerCase().includes('general awareness'),
      },
    ];
  }

  // Mathematics: dynamically partition by School Class / Competitive Exam track in strict ascending class order
  const levelMap = new Map<string, SubTopicDef & { sortRank: number }>();
  for (const m of trackMaterials) {
    if (m.category === 'School' && m.classLevel && m.classLevel !== 'N/A') {
      const id = `math-${m.classLevel.toLowerCase().replace(/\s+/g, '-')}`;
      if (!levelMap.has(id)) {
        const cls = m.classLevel;
        levelMap.set(id, {
          id,
          title: `${cls} Mathematics`,
          subtitle: 'NCERT Syllabus, Books, Notes & Question Papers',
          accent: 'text-[#2563EB] dark:text-[#60A5FA]',
          icon: Calculator,
          matches: (item) => item.category === 'School' && item.classLevel === cls,
          sortRank: getClassOrderRank(cls),
        });
      }
    } else {
      const trackName = m.boardOrExam || m.category;
      const id = `math-${trackName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (!levelMap.has(id)) {
        levelMap.set(id, {
          id,
          title: `${trackName} Maths`,
          subtitle: 'Formulas, Solved Papers & Practice',
          accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
          icon: Calculator,
          matches: (item) =>
            item.category !== 'School' && (item.boardOrExam || item.category) === trackName,
          sortRank: 1000,
        });
      }
    }
  }
  return Array.from(levelMap.values())
    .sort((a, b) => {
      if (a.sortRank !== b.sortRank) return a.sortRank - b.sortRank;
      return a.title.localeCompare(b.title, undefined, { numeric: true });
    })
    .map(({ sortRank: _rank, ...def }) => def);
}

export const SubjectTrackExplorer: React.FC<SubjectTrackExplorerProps> = ({
  ui,
  language = 'en',
  trackId,
  allMaterials,
  customGraphs = [],
  hiddenItemIds = [],
  showEmptySections,
  onOpenMaterial,
  onOpenChapterReader,
  onOpenInteractiveGraphs,
  onOpenChartsDiagrams,
  onResetCategory,
  registerStepBack,
}) => {
  const [selectedSubTopicId, setSelectedSubTopicId] = useState<string | null>(null);
  const [selectedMaterialType, setSelectedMaterialType] = useState<'All' | TrackMaterialCardId>(
    'All'
  );
  // Dedicated Science branch state
  const [selectedScienceCard, setSelectedScienceCard] = useState<ScienceCardId | null>(null);
  const [selectedSimulatorId, setSelectedSimulatorId] = useState<string | null>(null);
  const [showTopLevelAnatomyLab, setShowTopLevelAnatomyLab] = useState(false);
  const innerAnatomyStepBackRef = useRef<(() => boolean) | null>(null);

  // Reset sub-steps whenever user switches between Mathematics, Science, and GK
  useEffect(() => {
    setSelectedSubTopicId(null);
    setSelectedMaterialType('All');
    setSelectedScienceCard(null);
    setSelectedSimulatorId(null);
    setShowTopLevelAnatomyLab(false);
  }, [trackId]);

  // Register internal step-by-step Back handler for browser/mobile hardware Back button
  useEffect(() => {
    if (!registerStepBack) return;
    registerStepBack(() => {
      if (trackId === 'science') {
        if (innerAnatomyStepBackRef.current?.()) {
          return true;
        }
        if (showTopLevelAnatomyLab) {
          setShowTopLevelAnatomyLab(false);
          return true;
        }
        if (selectedSimulatorId) {
          setSelectedSimulatorId(null);
          return true;
        }
        if (selectedScienceCard) {
          setSelectedScienceCard(null);
          setSelectedSimulatorId(null);
          return true;
        }
        if (selectedSubTopicId) {
          setSelectedSubTopicId(null);
          setSelectedScienceCard(null);
          setSelectedSimulatorId(null);
          return true;
        }
        return false;
      }
      if (selectedMaterialType !== 'All') {
        setSelectedMaterialType('All');
        return true;
      }
      if (selectedSubTopicId) {
        setSelectedSubTopicId(null);
        setSelectedMaterialType('All');
        return true;
      }
      return false;
    });
    return () => registerStepBack(null);
  }, [
    registerStepBack,
    trackId,
    showTopLevelAnatomyLab,
    selectedSimulatorId,
    selectedScienceCard,
    selectedSubTopicId,
    selectedMaterialType,
  ]);

  const trackMaterials = useMemo(() => {
    if (trackId === 'mathematics') {
      return allMaterials.filter((m) => m.subject.toLowerCase().includes('math'));
    }
    if (trackId === 'science') {
      return allMaterials.filter((m) =>
        ['science', 'physics', 'chemistry', 'biology'].some((s) =>
          m.subject.toLowerCase().includes(s)
        )
      );
    }
    return allMaterials.filter((m) =>
      [
        'general knowledge',
        'polity',
        'economy',
        'social science',
        'current affairs',
        'history',
        'geography',
      ].some((s) => m.subject.toLowerCase().includes(s))
    );
  }, [allMaterials, trackId]);

  const hiddenSet = useMemo(() => new Set(hiddenItemIds), [hiddenItemIds]);

  const visibleInteractiveGraphsCount = useMemo(
    () =>
      BUILTIN_INTERACTIVE_GRAPHS.filter((g) => !hiddenSet.has(g.id)).length +
      customGraphs.filter(
        (g) => g.destination === 'interactive-graphs' && !hiddenSet.has(g.id)
      ).length,
    [customGraphs, hiddenSet]
  );

  const visibleAnatomyCardsCount = useMemo(
    () => HUMAN_ANATOMY_CARDS.filter((c) => !hiddenSet.has(c.id)).length,
    [hiddenSet]
  );

  const visibleDiagramsLabCount = useMemo(() => {
    const hotspotCount =
      (hiddenSet.has('diagram-science-heart') ? 0 : 1) +
      (hiddenSet.has('diagram-science-plant') ? 0 : 1);
    const customGeoCount = customGraphs.filter(
      (g) => g.destination === 'geography-charts' && !hiddenSet.has(g.id)
    ).length;
    const customSci3dCount = customGraphs.filter(
      (g) => g.destination === 'science' && g.figureKind === '3d-model' && !hiddenSet.has(g.id)
    ).length;
    return visibleAnatomyCardsCount + hotspotCount + customGeoCount + customSci3dCount;
  }, [customGraphs, hiddenSet, visibleAnatomyCardsCount]);

  const allScienceSimulators = useMemo(() => {
    const customSci = customGraphs.filter((g) => g.destination === 'science');
    return [...BUILTIN_SCIENCE_SIMULATORS, ...customSci].filter((s) => !hiddenSet.has(s.id));
  }, [customGraphs, hiddenSet]);

  // === SCIENCE 4-BRANCH FLOW ===
  const scienceBranches = useMemo(() => {
    if (trackId !== 'science') return [];
    return SCIENCE_BRANCH_CARDS.map((b) => {
      const items = trackMaterials.filter(b.matches);
      const sims =
        b.id === 'general-science'
          ? []
          : allScienceSimulators.filter((s) => s.scienceBranch === b.id);
      return {
        ...b,
        items,
        sims,
        totalCount: items.length + sims.length,
      };
    }).filter((entry) => showEmptySections || entry.totalCount > 0);
  }, [trackId, trackMaterials, allScienceSimulators, showEmptySections]);

  const activeScienceBranch = useMemo(
    () =>
      trackId === 'science'
        ? scienceBranches.find((b) => b.id === selectedSubTopicId) ?? null
        : null,
    [trackId, scienceBranches, selectedSubTopicId]
  );

  // === NON-SCIENCE SUB-TOPICS (MATHEMATICS & GK) ===
  const subTopics = useMemo(() => {
    if (trackId === 'science') return [];
    return getSubTopicsForTrack(trackId, trackMaterials)
      .map((def) => ({
        ...def,
        items: trackMaterials.filter(def.matches),
      }))
      .filter((entry) => showEmptySections || entry.items.length > 0);
  }, [trackId, trackMaterials, showEmptySections]);

  const activeSubTopic = useMemo(
    () => subTopics.find((t) => t.id === selectedSubTopicId) ?? null,
    [subTopics, selectedSubTopicId]
  );

  const visibleMaterialTypes = useMemo(() => {
    if (!activeSubTopic) return [];
    return MATERIAL_TYPE_OPTIONS.filter((opt) => !opt.gkOnly || trackId === 'gk')
      .map((opt) => ({
        ...opt,
        count: activeSubTopic.items.filter((m) => matchesTrackMaterialCard(m, opt.id)).length,
      }))
      .filter((entry) => showEmptySections || entry.count > 0);
  }, [activeSubTopic, showEmptySections, trackId]);

  const displayedResources = useMemo(() => {
    if (!activeSubTopic) return [];
    const base =
      selectedMaterialType === 'All'
        ? activeSubTopic.items
        : activeSubTopic.items.filter((m) => matchesTrackMaterialCard(m, selectedMaterialType));
    if (selectedMaterialType === 'pyq' || selectedMaterialType === 'sample-papers') {
      return sortByYearDesc(base);
    }
    return [...base].sort((a, b) => {
      const clsCmp = compareClassLevels(a.classLevel, b.classLevel);
      if (clsCmp !== 0) return clsCmp;
      const chA = a.chapterNumber ?? Number.MAX_SAFE_INTEGER;
      const chB = b.chapterNumber ?? Number.MAX_SAFE_INTEGER;
      if (chA !== chB) return chA - chB;
      return a.title.localeCompare(b.title);
    });
  }, [activeSubTopic, selectedMaterialType]);

  // Science-branch filtered materials per card (sorted in strict ascending class order)
  const scienceCardMaterials = useMemo(() => {
    if (!activeScienceBranch) {
      return {
        syllabus: [],
        books: [],
        notes: [],
        samplePapers: [],
        pyqs: [],
        formulas: [],
        diagrams: [],
      };
    }
    const sortByClassThenChapter = (list: StudyMaterial[]) =>
      [...list].sort((a, b) => {
        const clsCmp = compareClassLevels(a.classLevel, b.classLevel);
        if (clsCmp !== 0) return clsCmp;
        const chA = a.chapterNumber ?? Number.MAX_SAFE_INTEGER;
        const chB = b.chapterNumber ?? Number.MAX_SAFE_INTEGER;
        if (chA !== chB) return chA - chB;
        return a.title.localeCompare(b.title);
      });
    const syllabus = sortByClassThenChapter(
      activeScienceBranch.items.filter((m) => m.resourceType === 'Syllabus & Blueprint')
    );
    const books = sortByClassThenChapter(
      activeScienceBranch.items.filter((m) => m.resourceType === 'Books / Textbooks')
    );
    const notes = sortByClassThenChapter(
      activeScienceBranch.items.filter(
        (m) => m.resourceType === 'Notes' || m.resourceType === 'Revision Guide'
      )
    );
    const samplePapers = sortByYearDesc(
      activeScienceBranch.items.filter((m) => m.resourceType === 'Sample Paper')
    );
    const pyqs = sortByYearDesc(
      activeScienceBranch.items.filter((m) => m.resourceType === 'PYQ')
    );
    const formulas = sortByClassThenChapter(
      activeScienceBranch.items.filter(
        (m) =>
          m.resourceType === 'Formula Sheet' ||
          m.resourceType === 'Syllabus & Blueprint' ||
          (m.sections && m.sections.some((s) => Boolean(s.formula)))
      )
    );
    const diagrams = sortByClassThenChapter(
      activeScienceBranch.items.filter(
        (m) =>
          (m.diagramUrls && m.diagramUrls.length > 0) ||
          /diagram|figure|ray|circuit|cell|heart/i.test(m.title)
      )
    );
    return { syllabus, books, notes, samplePapers, pyqs, formulas, diagrams };
  }, [activeScienceBranch]);

  const activeBranch3dModels = useMemo(() => {
    if (!activeScienceBranch) return [];
    return activeScienceBranch.sims.filter((s) => s.figureKind === '3d-model');
  }, [activeScienceBranch]);

  const activeBranchSimulator = useMemo(() => {
    if (!activeScienceBranch || !selectedSimulatorId) return null;
    return activeScienceBranch.sims.find((s) => s.id === selectedSimulatorId) ?? null;
  }, [activeScienceBranch, selectedSimulatorId]);

  if (
    !showEmptySections &&
    trackMaterials.length === 0 &&
    trackId !== 'mathematics' &&
    (trackId !== 'science' ||
      (allScienceSimulators.length === 0 && visibleAnatomyCardsCount === 0))
  ) {
    const fallbackLabel =
      trackId === 'science' ? 'Science & Visual Labs' : 'General Knowledge';
    return (
      <section
        id="subject-track-explorer"
        aria-label={fallbackLabel}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-6"
      >
        <ViewNavHeader
          onBack={onResetCategory}
          backLabel="Back"
          breadcrumbs={[
            { label: ui.recommendations.breadcrumbHome, onClick: onResetCategory },
            { label: fallbackLabel },
          ]}
        />
        <SectionEmptyState contextLabel={fallbackLabel} onBack={onResetCategory} />
      </section>
    );
  }

  const formatFileCount = (count: number) =>
    count > 0
      ? `${count} ${count === 1 ? ui.schoolClasses.fileSingular : ui.schoolClasses.filePlural}`
      : ui.schoolClasses.emptyHint;

  const handleOpenItem = (item: StudyMaterial, pool: StudyMaterial[]) => {
    if (item.bookTitle?.trim()) {
      const siblings = pool.filter(
        (m) => m.bookTitle?.trim().toLowerCase() === item.bookTitle?.trim().toLowerCase()
      );
      onOpenChapterReader(item, siblings.length > 0 ? siblings : [item]);
      return;
    }
    onOpenMaterial(item);
  };

  // =========================================================================
  // RENDER DEDICATED 4-BRANCH SCIENCE SECTION WITH INTEGRATED SIMULATORS
  // =========================================================================
  if (trackId === 'science') {
    const isCoreBranch =
      activeScienceBranch && activeScienceBranch.id !== 'general-science';

    const coreScienceCards: Array<{
      id: ScienceCardId;
      title: string;
      subtitle: string;
      badge: string;
      icon: React.ComponentType<{ className?: string }>;
      accent: string;
      count: number;
    }> = activeScienceBranch
      ? [
          {
            id: 'syllabus',
            title: 'Syllabus',
            subtitle: 'Updated curriculum & marking scheme',
            badge: formatFileCount(scienceCardMaterials.syllabus.length),
            icon: ListChecks,
            accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
            count: scienceCardMaterials.syllabus.length,
          },
          {
            id: 'books',
            title: 'Books',
            subtitle: 'NCERT & standard reference textbooks',
            badge: formatFileCount(scienceCardMaterials.books.length),
            icon: BookOpen,
            accent: 'text-[#2563EB] dark:text-[#60A5FA]',
            count: scienceCardMaterials.books.length,
          },
          {
            id: 'chapter-notes',
            title: 'Notes',
            subtitle: 'Chapter explanations & revision notes',
            badge: formatFileCount(scienceCardMaterials.notes.length),
            icon: FileText,
            accent: 'text-emerald-600 dark:text-emerald-400',
            count: scienceCardMaterials.notes.length,
          },
          {
            id: 'sample-papers',
            title: 'Sample Papers',
            subtitle: 'Latest pattern practice & model sets',
            badge: formatFileCount(scienceCardMaterials.samplePapers.length),
            icon: ClipboardList,
            accent: 'text-violet-600 dark:text-violet-400',
            count: scienceCardMaterials.samplePapers.length,
          },
          {
            id: 'pyq',
            title: 'Previous Year Question Paper',
            subtitle: 'Year-wise solved exam papers',
            badge: formatFileCount(scienceCardMaterials.pyqs.length),
            icon: FileClock,
            accent: 'text-amber-600 dark:text-amber-400',
            count: scienceCardMaterials.pyqs.length,
          },
          {
            id: 'formulas',
            title: 'Formulas / Key Concepts',
            subtitle: 'Core laws, equations & quick exam sheets',
            badge: `${
              scienceCardMaterials.formulas.length +
              (activeScienceBranch.id !== 'general-science'
                ? SCIENCE_BRANCH_FORMULAS[activeScienceBranch.id].length
                : 0)
            } Concepts`,
            icon: Sigma,
            accent: 'text-amber-600 dark:text-amber-400',
            count:
              scienceCardMaterials.formulas.length +
              (activeScienceBranch.id !== 'general-science'
                ? SCIENCE_BRANCH_FORMULAS[activeScienceBranch.id].length
                : 0),
          },
          {
            id: 'diagrams',
            title: 'Diagrams & Figures',
            subtitle:
              activeScienceBranch.id === 'biology'
                ? 'Human Body Organ Animations, Heart, Lungs & Diagrams'
                : 'Labeled figures, schematics & visual references',
            badge:
              activeScienceBranch.id === 'biology'
                ? `${visibleAnatomyCardsCount} Organ Labs`
                : scienceCardMaterials.diagrams.length + activeBranch3dModels.length > 0
                  ? `${scienceCardMaterials.diagrams.length + activeBranch3dModels.length} Figures`
                  : 'Visual Lab',
            icon: ImageIcon,
            accent: 'text-violet-600 dark:text-violet-400',
            count:
              activeScienceBranch.id === 'biology'
                ? visibleAnatomyCardsCount +
                  scienceCardMaterials.diagrams.length +
                  activeBranch3dModels.length
                : scienceCardMaterials.diagrams.length +
                  activeBranch3dModels.length +
                  (visibleDiagramsLabCount > 0 ? 1 : 0),
          },
          {
            id: 'simulators',
            title: 'Interactive Graphs & Simulators',
            subtitle:
              activeScienceBranch.id === 'physics'
                ? "Velocity–Time & Ohm's Law interactive plots"
                : activeScienceBranch.id === 'chemistry'
                  ? "Boyle's Law & Titration pH curve simulators"
                  : 'Enzyme Activity, Population Curves & Organ Simulators',
            badge: `${
              activeScienceBranch.sims.length +
              (activeScienceBranch.id === 'biology' ? visibleAnatomyCardsCount : 0)
            } Simulators`,
            icon: LineChart,
            accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
            count:
              activeScienceBranch.sims.length +
              (activeScienceBranch.id === 'biology' ? visibleAnatomyCardsCount : 0),
          },
          ...(activeScienceBranch.id === 'biology'
            ? [
                {
                  id: 'human-anatomy' as ScienceCardId,
                  title: 'Human Body & Organ Processes',
                  subtitle: 'Heart ECG, Lungs Breathing, Digestive System & Limb Joints',
                  badge: `${visibleAnatomyCardsCount} 3D-Style Labs`,
                  icon: HeartPulse,
                  accent: 'text-rose-600 dark:text-rose-400',
                  count: visibleAnatomyCardsCount,
                },
              ]
            : []),
        ]
      : [];

    const visibleCoreCards = coreScienceCards.filter(
      (c) => showEmptySections || c.count > 0
    );

    const activeScienceResources =
      selectedScienceCard === 'syllabus'
        ? scienceCardMaterials.syllabus
        : selectedScienceCard === 'books'
          ? scienceCardMaterials.books
          : selectedScienceCard === 'chapter-notes'
            ? scienceCardMaterials.notes
            : selectedScienceCard === 'sample-papers'
              ? scienceCardMaterials.samplePapers
              : selectedScienceCard === 'pyq'
                ? scienceCardMaterials.pyqs
                : selectedScienceCard === 'formulas'
                  ? scienceCardMaterials.formulas
                  : selectedScienceCard === 'diagrams'
                    ? scienceCardMaterials.diagrams
                    : activeScienceBranch?.items ?? [];

    const handleScienceStepBack = () => {
      if (innerAnatomyStepBackRef.current?.()) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (showTopLevelAnatomyLab) {
        setShowTopLevelAnatomyLab(false);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (selectedSimulatorId) {
        setSelectedSimulatorId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (activeScienceBranch && selectedScienceCard) {
        setSelectedScienceCard(null);
        setSelectedSimulatorId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (activeScienceBranch) {
        setSelectedSubTopicId(null);
        setSelectedScienceCard(null);
        setSelectedSimulatorId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      onResetCategory();
    };

    const activeScienceCardTitle = selectedScienceCard
      ? coreScienceCards.find((c) => c.id === selectedScienceCard)?.title ?? selectedScienceCard
      : null;

    const scienceBreadcrumbs: BreadcrumbSegment[] = [
      { label: ui.recommendations.breadcrumbHome, onClick: onResetCategory },
      {
        label: ui.categories.items.science.title,
        onClick:
          activeScienceBranch || showTopLevelAnatomyLab
            ? () => {
                setShowTopLevelAnatomyLab(false);
                setSelectedSubTopicId(null);
                setSelectedScienceCard(null);
                setSelectedSimulatorId(null);
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              }
            : undefined,
      },
      ...(showTopLevelAnatomyLab ? [{ label: 'Human Body & 3D Organ Labs' }] : []),
      ...(activeScienceBranch
        ? [
            {
              label: activeScienceBranch.title,
              onClick: selectedScienceCard
                ? () => {
                    setSelectedScienceCard(null);
                    setSelectedSimulatorId(null);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }
                : undefined,
            },
          ]
        : []),
      ...(activeScienceCardTitle
        ? [
            {
              label: activeScienceCardTitle,
              onClick: activeBranchSimulator
                ? () => {
                    setSelectedSimulatorId(null);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }
                : undefined,
            },
          ]
        : []),
      ...(activeBranchSimulator ? [{ label: activeBranchSimulator.title }] : []),
    ];

    return (
      <section
        id="category-tracks"
        aria-labelledby="subject-track-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8"
      >
        <ViewNavHeader
          onBack={handleScienceStepBack}
          backLabel="Back"
          breadcrumbs={scienceBreadcrumbs}
        />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <Atom className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <h2
                id="subject-track-heading"
                className="font-display font-bold text-base sm:text-xl text-[#102A56] dark:text-white leading-snug tracking-tight"
              >
                {showTopLevelAnatomyLab
                  ? `${ui.categories.items.science.title} · Human Body & 3D Organ Labs`
                  : !activeScienceBranch
                    ? `${ui.categories.items.science.title} — Select Branch or Visual Lab`
                    : selectedScienceCard
                      ? `${activeScienceBranch.title} · ${activeScienceCardTitle ?? ''}`
                      : `${ui.categories.items.science.title} · ${activeScienceBranch.title}`}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {showTopLevelAnatomyLab
                  ? 'Interactive 3D-style Heart ECG, Lungs Breathing, Digestive Pathway & Limb Biomechanics'
                  : !activeScienceBranch
                    ? 'Explore Physics, Chemistry, Biology, General Science, Labeled Diagrams & 3D Organ Labs'
                    : isCoreBranch
                      ? 'Browse Syllabus, Books, Notes, Sample Papers, Previous Year Question Paper, Diagrams & Simulators'
                      : 'Everyday Science syllabus, books, notes & exam preparation resources'}
              </p>
            </div>
          </div>
        </div>

        {/* STEP 1 — SELECT SCIENCE BRANCH OR DIRECT VISUAL LAB */}
        {showTopLevelAnatomyLab ? (
          <div className="space-y-4">
            <HumanAnatomyHub
              siteLanguage={language}
              hiddenItemIds={hiddenItemIds}
              registerStepBack={(fn) => {
                innerAnatomyStepBackRef.current = fn;
              }}
            />
          </div>
        ) : !activeScienceBranch ? (
          <div className={COMPACT_GRID_2COL_THREE}>
            {scienceBranches.map((branch) => {
              const BranchIcon = branch.icon;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => {
                    setSelectedSubTopicId(branch.id);
                    setSelectedScienceCard(null);
                    setSelectedSimulatorId(null);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  className={compactCardClass(false)}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span className={compactIconBoxClass(false, branch.accent)}>
                      <BranchIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className={compactCountClass(false)}>
                      {branch.sims.length > 0
                        ? `${branch.sims.length} Sims · ${branch.items.length} Files`
                        : formatFileCount(branch.items.length)}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {branch.title}
                  </h3>
                  <p className={compactSubtitleClass(false)}>{branch.subtitle}</p>
                </button>
              );
            })}

            {/* Integrated Visual Lab 1: Human Body & 3D Organ Labs */}
            {(showEmptySections || visibleAnatomyCardsCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setShowTopLevelAnatomyLab(true);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-rose-600 dark:text-rose-400')}>
                    <HeartPulse className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {visibleAnatomyCardsCount} 3D Organ Labs
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  Human Body &amp; 3D Organ Labs
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Heart ECG, Lungs Spirometry, Digestive System &amp; Joint Biomechanics
                </p>
              </button>
            )}

            {/* Integrated Visual Lab 2: Diagrams, Figures & Geography Visual Charts */}
            {onOpenChartsDiagrams && (showEmptySections || visibleDiagramsLabCount > 0) && (
              <button
                type="button"
                onClick={onOpenChartsDiagrams}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-violet-600 dark:text-violet-400')}>
                    <ImageIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>Interactive Lab</span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  Diagrams, Figures &amp; Charts Lab
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Labeled Heart, Plant Cell Photosynthesis &amp; Geography Visual Figures
                </p>
              </button>
            )}
          </div>
        ) : isCoreBranch ? (
          /* STEP 2 / STEP 3 — STRICT SINGLE-STEP VIEW (Core Cards hidden once a Card is selected) */
          <div className="space-y-5">
            {!selectedScienceCard ? (
              <div className={COMPACT_GRID_2COL}>
                {visibleCoreCards.map((card) => {
                  const CardIcon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setSelectedScienceCard(card.id);
                        setSelectedSimulatorId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className={compactCardClass(false)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span className={compactIconBoxClass(false, card.accent)}>
                          <CardIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(false)}>{card.badge}</span>
                      </div>
                      <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                        {card.title}
                      </h3>
                      <p className={compactSubtitleClass(false)}>{card.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            ) : selectedScienceCard === 'simulators' ? (
              /* SUB-VIEW A: INTERACTIVE GRAPHS & SIMULATORS (Strict Single-Step: List -> Active Simulator Canvas) */
              <div className="space-y-5">
                {!activeBranchSimulator ? (
                  <>
                    <div className={COMPACT_GRID_2COL}>
                      {activeScienceBranch.sims.map((sim) => (
                        <button
                          key={sim.id}
                          type="button"
                          onClick={() => {
                            setSelectedSimulatorId(sim.id);
                            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                          }}
                          className={compactCardClass(false)}
                        >
                          <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                            <span className={compactIconBoxClass(false, activeScienceBranch.accent)}>
                              <Activity className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </span>
                            <span className={compactCountClass(false)}>
                              {sim.formulaLabel ||
                                (sim.figureKind === '3d-model' ? '3D Model' : 'Interactive')}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                            {sim.title}
                          </h3>
                          <p className={compactSubtitleClass(false)}>{sim.subtitle}</p>
                        </button>
                      ))}

                      {activeScienceBranch.id === 'biology' &&
                        (showEmptySections || visibleAnatomyCardsCount > 0) && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedScienceCard('human-anatomy');
                              setSelectedSimulatorId(null);
                              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                            }}
                            className={compactCardClass(false)}
                          >
                            <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                              <span className={compactIconBoxClass(false, 'text-rose-600 dark:text-rose-400')}>
                                <HeartPulse className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                              </span>
                              <span className={compactCountClass(false)}>
                                {visibleAnatomyCardsCount} Organ Labs
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                              Human Body &amp; Organ Processes
                            </h3>
                            <p className={compactSubtitleClass(false)}>
                              Heart ECG, Lungs Spirometry, Digestive &amp; Limb Biomechanics
                            </p>
                          </button>
                        )}
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                          {activeBranchSimulator.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                          {activeBranchSimulator.subtitle}
                        </p>
                      </div>
                      {activeBranchSimulator.externalUrl &&
                        isSafeHttpUrl(activeBranchSimulator.externalUrl) && (
                          <a
                            href={activeBranchSimulator.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                          >
                            <span>Open External Lab</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                    </div>

                    {activeBranchSimulator.figureKind === '3d-model' ? (
                      <Model3dViewer
                        key={activeBranchSimulator.id}
                        url={activeBranchSimulator.model3dUrl}
                        title={activeBranchSimulator.title}
                        posterUrl={activeBranchSimulator.diagramImageUrl}
                        fallback={
                          activeBranchSimulator.diagramImageUrl &&
                          isSafeHttpUrl(activeBranchSimulator.diagramImageUrl) ? (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 flex flex-col items-center">
                              <img
                                src={activeBranchSimulator.diagramImageUrl}
                                alt={activeBranchSimulator.title}
                                className="max-h-[420px] w-auto rounded-lg object-contain border border-slate-200 dark:border-slate-700 bg-white"
                                loading="lazy"
                              />
                            </div>
                          ) : (
                            <GraphSimulatorCanvas
                              key={activeBranchSimulator.id}
                              templateId={activeBranchSimulator.plotterPreset}
                            />
                          )
                        }
                      />
                    ) : (
                      <GraphSimulatorCanvas
                        key={activeBranchSimulator.id}
                        templateId={activeBranchSimulator.plotterPreset}
                      />
                    )}

                    {(activeBranchSimulator.generalNote ||
                      activeBranchSimulator.schoolNote ||
                      activeBranchSimulator.competitiveNote) && (
                      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-2.5">
                        <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                          {activeBranchSimulator.generalNote ||
                            activeBranchSimulator.schoolNote ||
                            activeBranchSimulator.competitiveNote}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : selectedScienceCard === 'human-anatomy' &&
              activeScienceBranch.id === 'biology' ? (
              /* SUB-VIEW A2: DEDICATED HUMAN BODY & ORGAN PROCESSES INSIDE BIOLOGY */
              <div className="space-y-4">
                <HumanAnatomyHub
                  siteLanguage={language}
                  hiddenItemIds={hiddenItemIds}
                  registerStepBack={(fn) => {
                    innerAnatomyStepBackRef.current = fn;
                  }}
                />
              </div>
            ) : selectedScienceCard === 'diagrams' && activeBranchSimulator ? (
              <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                      {activeBranchSimulator.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {activeBranchSimulator.subtitle}
                    </p>
                  </div>
                  {activeBranchSimulator.externalUrl &&
                    isSafeHttpUrl(activeBranchSimulator.externalUrl) && (
                      <a
                        href={activeBranchSimulator.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                      >
                        <span>Open External Lab</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                </div>

                {activeBranchSimulator.figureKind === '3d-model' ? (
                  <Model3dViewer
                    key={activeBranchSimulator.id}
                    url={activeBranchSimulator.model3dUrl}
                    title={activeBranchSimulator.title}
                    posterUrl={activeBranchSimulator.diagramImageUrl}
                    fallback={
                      activeBranchSimulator.diagramImageUrl &&
                      isSafeHttpUrl(activeBranchSimulator.diagramImageUrl) ? (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 flex flex-col items-center">
                          <img
                            src={activeBranchSimulator.diagramImageUrl}
                            alt={activeBranchSimulator.title}
                            className="max-h-[420px] w-auto rounded-lg object-contain border border-slate-200 dark:border-slate-700 bg-white"
                            loading="lazy"
                          />
                        </div>
                      ) : (
                        <GraphSimulatorCanvas
                          key={activeBranchSimulator.id}
                          templateId={activeBranchSimulator.plotterPreset}
                        />
                      )
                    }
                  />
                ) : (
                  <GraphSimulatorCanvas
                    key={activeBranchSimulator.id}
                    templateId={activeBranchSimulator.plotterPreset}
                  />
                )}

                {(activeBranchSimulator.generalNote ||
                  activeBranchSimulator.schoolNote ||
                  activeBranchSimulator.competitiveNote) && (
                  <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {activeBranchSimulator.generalNote ||
                        activeBranchSimulator.schoolNote ||
                        activeBranchSimulator.competitiveNote}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* SUB-VIEW B / C / MATERIALS LIST (Books, Notes, Sample Papers, PYQs, Formulas, Diagrams) */
              <div className="space-y-5">
                {selectedScienceCard === 'formulas' &&
                  activeScienceBranch.id !== 'general-science' && (
                    <div className="space-y-4">
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                        {activeScienceBranch.title} — Essential Formulas &amp; Laws
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {SCIENCE_BRANCH_FORMULAS[activeScienceBranch.id].map((item) => (
                          <div
                            key={item.title}
                            className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                          >
                            <h4 className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                              {item.title}
                            </h4>
                            <div className="rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 px-3 py-2 font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                              {item.formula}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {item.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {selectedScienceCard === 'diagrams' && (
                  <div className="space-y-5">
                    {activeBranch3dModels.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                          {activeScienceBranch.title} — Interactive 3D Models
                        </h3>
                        <div className={COMPACT_GRID_2COL}>
                          {activeBranch3dModels.map((sim) => (
                            <button
                              key={`diag-3d-${sim.id}`}
                              type="button"
                              onClick={() => {
                                setSelectedSimulatorId(sim.id);
                                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                              }}
                              className={compactCardClass(false)}
                            >
                              <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                                <span
                                  className={compactIconBoxClass(false, activeScienceBranch.accent)}
                                >
                                  <Activity className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                </span>
                                <span className={compactCountClass(false)}>
                                  {sim.formulaLabel || '3D Model'}
                                </span>
                              </div>
                              <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                                {sim.title}
                              </h3>
                              <p className={compactSubtitleClass(false)}>{sim.subtitle}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeScienceBranch.id === 'biology' && visibleAnatomyCardsCount > 0 && (
                      <div className="space-y-3.5">
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                            Human Body &amp; Organ Processes — Interactive 3D-Style Diagrams
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Explore animated Heart + ECG, Lungs + Breathing Volume, Digestive Pathway &amp; Limb Joint Biomechanics
                          </p>
                        </div>
                        <HumanAnatomyHub
                          siteLanguage={language}
                          hiddenItemIds={hiddenItemIds}
                          registerStepBack={(fn) => {
                            innerAnatomyStepBackRef.current = fn;
                          }}
                        />
                      </div>
                    )}

                    {onOpenChartsDiagrams && (
                      <div className="rounded-xl bg-[#102A56] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base">
                            Interactive Labeled Charts &amp; Diagrams Lab
                          </h3>
                          <p className="text-xs text-slate-200 mt-0.5">
                            Explore Human Body Organ Simulators, Geography Figures &amp; Plant Cell Photosynthesis.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={onOpenChartsDiagrams}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors shrink-0 self-start sm:self-auto"
                        >
                          <span>Open Charts &amp; Diagrams</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {activeScienceResources.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                        {activeScienceBranch.title} · {activeScienceCardTitle}
                      </h3>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {formatFileCount(activeScienceResources.length)}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {activeScienceResources.map((mat, idx) => (
                        <button
                          key={mat.id}
                          type="button"
                          onClick={() => handleOpenItem(mat, activeScienceResources)}
                          className="group w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 active:scale-[0.99] cursor-pointer"
                        >
                          <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            <span className="w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                              {String(mat.chapterNumber ?? idx + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                                <span className="text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                                  {mat.boardOrExam} ·{' '}
                                  {mat.classLevel !== 'N/A'
                                    ? mat.classLevel
                                    : formatResourceTypeLabel(mat.resourceType)}{' '}
                                  · {mat.year}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                  {mat.medium}
                                </span>
                              </div>
                              <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug mt-1 transition-colors">
                                {mat.chapterTitle?.trim() || mat.title}
                              </h4>
                              {mat.summary && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                  {mat.summary}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs shrink-0 pl-12 sm:pl-0">
                            {mat.estimatedReadMin && (
                              <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 font-mono tabular-nums whitespace-nowrap">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{mat.estimatedReadMin} min</span>
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap">
                              <span>{ui.schoolClasses.readChapterBtn}</span>
                              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  (selectedScienceCard === 'syllabus' ||
                    selectedScienceCard === 'books' ||
                    selectedScienceCard === 'chapter-notes' ||
                    selectedScienceCard === 'sample-papers' ||
                    selectedScienceCard === 'pyq') && (
                    <SectionEmptyState
                      contextLabel={`${activeScienceBranch.title} · ${activeScienceCardTitle ?? 'Study Resources'}`}
                      onBack={handleScienceStepBack}
                    />
                  )
                )}
              </div>
            )}
          </div>
        ) : (
          /* GENERAL SCIENCE & TECH VIEW WITH ALL | SYLLABUS | BOOKS | NOTES | SAMPLE PAPERS | PREVIOUS YEAR QUESTION PAPER */
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap flex-nowrap pb-1">
              {(
                [
                  { id: 'All' as const, label: 'All', count: activeScienceBranch.items.length },
                  {
                    id: 'syllabus' as const,
                    label: 'Syllabus',
                    count: scienceCardMaterials.syllabus.length,
                  },
                  { id: 'books' as const, label: 'Books', count: scienceCardMaterials.books.length },
                  { id: 'notes' as const, label: 'Notes', count: scienceCardMaterials.notes.length },
                  {
                    id: 'sample-papers' as const,
                    label: 'Sample Papers',
                    count: scienceCardMaterials.samplePapers.length,
                  },
                  {
                    id: 'pyq' as const,
                    label: 'PYQ',
                    count: scienceCardMaterials.pyqs.length,
                  },
                ] as const
              )
                .filter((tab) => tab.id === 'All' || tab.count > 0)
                .map((tab) => {
                  const isActive = selectedMaterialType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSelectedMaterialType(tab.id);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#2563EB]'
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  );
                })}
            </div>

            {(() => {
              const genSciList =
                selectedMaterialType === 'All'
                  ? activeScienceBranch.items
                  : activeScienceBranch.items.filter((m) =>
                      matchesTrackMaterialCard(m, selectedMaterialType)
                    );
              return genSciList.length > 0 ? (
                <div className="grid grid-cols-1 gap-2.5">
                  {genSciList.map((mat, idx) => (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => handleOpenItem(mat, genSciList)}
                      className="group w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 active:scale-[0.99] cursor-pointer"
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <span className="w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                          {String(mat.chapterNumber ?? idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                            <span className="text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                              {mat.boardOrExam} ·{' '}
                              {mat.classLevel !== 'N/A'
                                ? mat.classLevel
                                : formatResourceTypeLabel(mat.resourceType)}{' '}
                              · {mat.year}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {mat.medium}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug mt-1 transition-colors">
                            {mat.chapterTitle?.trim() || mat.title}
                          </h4>
                          {mat.summary && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {mat.summary}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 text-xs shrink-0 pl-12 sm:pl-0">
                        {mat.estimatedReadMin && (
                          <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 font-mono tabular-nums whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{mat.estimatedReadMin} min</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap">
                          <span>{ui.schoolClasses.readChapterBtn}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <SectionEmptyState
                  contextLabel="General Science & Tech"
                  onBack={handleScienceStepBack}
                />
              );
            })()}
          </div>
        )}
      </section>
    );
  }

  // =========================================================================
  // RENDER MATHEMATICS & GENERAL KNOWLEDGE TRACKS (UNCHANGED FLOW)
  // =========================================================================
  const headerMeta =
    trackId === 'mathematics'
      ? {
          title: ui.categories.items.mathematics.title,
          subtitle:
            'Explore Interactive Graph Simulators or select a Class / Exam Level for Syllabus, Books, Notes & Question Papers',
          icon: Calculator,
        }
      : {
          title: ui.categories.items.gk.title,
          subtitle: 'Select Polity, History & Geography, or Static GK (with Syllabus, Notes, MCQs & Papers)',
          icon: Globe2,
        };

  const HeaderIcon = headerMeta.icon;

  const activeMaterialOptionTitle =
    selectedMaterialType !== 'All'
      ? MATERIAL_TYPE_OPTIONS.find((opt) => opt.id === selectedMaterialType)?.title ??
        selectedMaterialType
      : null;

  const handleTrackStepBack = () => {
    if (selectedMaterialType !== 'All') {
      setSelectedMaterialType('All');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    if (activeSubTopic) {
      setSelectedSubTopicId(null);
      setSelectedMaterialType('All');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    onResetCategory();
  };

  const trackBreadcrumbs: BreadcrumbSegment[] = [
    { label: ui.recommendations.breadcrumbHome, onClick: onResetCategory },
    {
      label: headerMeta.title,
      onClick: activeSubTopic
        ? () => {
            setSelectedSubTopicId(null);
            setSelectedMaterialType('All');
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
        : undefined,
    },
    ...(activeSubTopic
      ? [
          {
            label: activeSubTopic.title,
            onClick:
              selectedMaterialType !== 'All'
                ? () => {
                    setSelectedMaterialType('All');
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }
                : undefined,
          },
        ]
      : []),
    ...(activeMaterialOptionTitle ? [{ label: activeMaterialOptionTitle }] : []),
  ];

  return (
    <section
      id="category-tracks"
      aria-labelledby="subject-track-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8"
    >
      <ViewNavHeader
        onBack={handleTrackStepBack}
        backLabel="Back"
        breadcrumbs={trackBreadcrumbs}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <HeaderIcon className="w-4.5 h-4.5" />
          </span>
          <div className="min-w-0">
            <h2
              id="subject-track-heading"
              className="font-display font-bold text-base sm:text-xl text-[#102A56] dark:text-white leading-snug tracking-tight"
            >
              {activeSubTopic ? `${headerMeta.title} · ${activeSubTopic.title}` : headerMeta.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {activeSubTopic
                ? 'Choose a resource type or tap any chapter to open directly in Web Reader'
                : headerMeta.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* STEP 1: Sub-Topic / Level Cards (+ Interactive Graphs Lab inside Mathematics & Graphs) */}
      {!activeSubTopic ? (
        <div className={COMPACT_GRID_2COL_THREE}>
          {trackId === 'mathematics' &&
            onOpenInteractiveGraphs &&
            (showEmptySections || visibleInteractiveGraphsCount > 0) && (
              <button
                type="button"
                onClick={onOpenInteractiveGraphs}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-[#0D9488] dark:text-[#2DD4BF]')}>
                    <LineChart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {visibleInteractiveGraphsCount} Simulators
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  Interactive Graphs Lab
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Linear, Quadratic, Trigonometry, Calculus &amp; Economics Curves
                </p>
              </button>
            )}
          {subTopics.map((topic) => {
            const TopicIcon = topic.icon;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedSubTopicId(topic.id);
                  setSelectedMaterialType('All');
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, topic.accent)}>
                    <TopicIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {formatFileCount(topic.items.length)}
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {topic.title}
                </h3>
                <p className={compactSubtitleClass(false)}>{topic.subtitle}</p>
              </button>
            );
          })}
        </div>
      ) : selectedMaterialType === 'All' && visibleMaterialTypes.length > 0 ? (
        /* STEP 2: Material Type Cards ONLY (hidden completely once a resource type is clicked) */
        <div className={COMPACT_GRID_2COL_THREE}>
          {visibleMaterialTypes.map((card) => {
            const CardIcon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  setSelectedMaterialType(card.id);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, card.accent)}>
                    <CardIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {formatFileCount(card.count)}
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {card.title}
                </h3>
                <p className={compactSubtitleClass(false)}>{card.subtitle}</p>
              </button>
            );
          })}
        </div>
      ) : (
        /* STEP 3: Direct Chapters & Resources List ONLY (Zero Stacked Cards Above) */
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
              {activeSubTopic.title}
              {activeMaterialOptionTitle ? ` · ${activeMaterialOptionTitle}` : ' — Chapters & Study Materials'}
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {formatFileCount(displayedResources.length)}
            </span>
          </div>

          {displayedResources.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5">
              {displayedResources.map((mat, idx) => (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => handleOpenItem(mat, displayedResources)}
                  className="group w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 active:scale-[0.99] cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                      {String(mat.chapterNumber ?? idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                        <span className="text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                          {mat.boardOrExam} ·{' '}
                          {mat.classLevel !== 'N/A'
                            ? mat.classLevel
                            : formatResourceTypeLabel(mat.resourceType)}{' '}
                          · {mat.year}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {mat.medium}
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug mt-1 transition-colors">
                        {mat.chapterTitle?.trim() || mat.title}
                      </h4>
                      {mat.summary && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {mat.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 text-xs shrink-0 pl-12 sm:pl-0">
                    {mat.estimatedReadMin && (
                      <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 font-mono tabular-nums whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{mat.estimatedReadMin} min</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap">
                      <span>{ui.schoolClasses.readChapterBtn}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <SectionEmptyState
              contextLabel={
                activeMaterialOptionTitle
                  ? `${activeSubTopic.title} · ${activeMaterialOptionTitle}`
                  : activeSubTopic.title
              }
              onBack={handleTrackStepBack}
            />
          )}
        </div>
      )}
    </section>
  );
};
