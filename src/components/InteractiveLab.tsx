import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  BookOpen,
  Calculator,
  Calendar,
  ExternalLink,
  FlaskConical,
  Globe2,
  GraduationCap,
  HeartPulse,
  Info,
  Layers,
  Leaf,
  LineChart,
  Pause,
  Play,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import {
  GraphCollegeYear,
  GraphSchoolClass,
  GraphSubjectId,
  InteractiveGraphItem,
  StudyMotiveId,
  UILanguage,
} from '../types';
import {
  COMPACT_BACK_BTN_CLASS,
  COMPACT_GRID_2COL,
  COMPACT_GRID_2COL_RESPONSIVE,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';
import { updatePageSeo } from '../utils/seo';
import { isSafeHttpUrl } from '../utils/urlHelpers';
import {
  BUILTIN_INTERACTIVE_GRAPHS,
  GraphSimulatorCanvas,
} from './GraphSimulators';
import {
  BUILTIN_GEOGRAPHY_ITEMS,
  GEOGRAPHY_CARD_ICONS,
  GeographyVisualViewer,
} from './GeographyFiguresHub';
import { HUMAN_ANATOMY_CARDS, HumanAnatomyHub } from './HumanAnatomySimulators';
import { Model3dViewer } from './Model3dViewer';
import { BreadcrumbSegment, ViewNavHeader } from './ViewNavHeader';

export interface InteractiveLabLaunchPreset {
  subject?: GraphSubjectId | null;
  motive?: StudyMotiveId | null;
  schoolClass?: GraphSchoolClass | null;
  collegeYear?: GraphCollegeYear | null;
  diagramCategory?: 'human-anatomy' | 'geography' | 'science-bio' | null;
  geoMotive?: StudyMotiveId | null;
  nonce: number;
}

interface InteractiveLabProps {
  ui: UIStrings;
  language?: UILanguage;
  activeTab: 'graph' | 'science';
  onTabChange: (tab: 'graph' | 'science') => void;
  customGraphs?: InteractiveGraphItem[];
  hiddenItemIds?: string[];
  showEmptySections?: boolean;
  launchPreset?: InteractiveLabLaunchPreset | null;
  onBackHome?: () => void;
  registerStepBack?: (fn: (() => boolean) | null) => void;
}

interface HotspotItem {
  id: string;
  num: number;
  x: number;
  y: number;
  title: string;
  role: string;
  examTip: string;
  accent: string;
}

const HEART_HOTSPOTS: HotspotItem[] = [
  {
    id: 'ra',
    num: 1,
    x: 155,
    y: 132,
    title: 'Right Atrium (Upper Right Chamber)',
    role: 'Receives oxygen-poor (deoxygenated) blood returning from the upper and lower body via the Superior and Inferior Vena Cava.',
    examTip: 'NCERT Tip: Remember anatomical right is on the viewer’s left side of the diagram.',
    accent: '#0284C7',
  },
  {
    id: 'rv',
    num: 2,
    x: 162,
    y: 235,
    title: 'Right Ventricle (Lower Right Chamber)',
    role: 'Contracts to pump deoxygenated blood through the pulmonary valve into the Pulmonary Artery toward the lungs for oxygenation.',
    examTip: 'Tricuspid valve prevents backflow into the right atrium during contraction.',
    accent: '#0284C7',
  },
  {
    id: 'pa',
    num: 3,
    x: 224,
    y: 78,
    title: 'Pulmonary Artery',
    role: 'The ONLY artery in the adult human body that carries deoxygenated blood—transporting it from the right ventricle to the lungs.',
    examTip: 'High-frequency CBSE Class 10 & NEET MCQ exception!',
    accent: '#0EA5E9',
  },
  {
    id: 'la',
    num: 4,
    x: 318,
    y: 132,
    title: 'Left Atrium (Upper Left Chamber)',
    role: 'Receives freshly oxygenated blood returning from the lungs via the Pulmonary Veins and pushes it downward into the left ventricle.',
    examTip: 'Pulmonary veins are the only veins carrying oxygenated blood.',
    accent: '#DC2626',
  },
  {
    id: 'lv',
    num: 5,
    x: 308,
    y: 242,
    title: 'Left Ventricle (Thickest Muscular Chamber)',
    role: 'Generates high systolic pressure to pump oxygenated blood through the Aorta to every organ in the body.',
    examTip: 'Why are ventricular walls thicker than atria? Because ventricles must pump blood under high pressure over long distances.',
    accent: '#DC2626',
  },
  {
    id: 'aorta',
    num: 6,
    x: 274,
    y: 62,
    title: 'Aorta (Main Systemic Artery)',
    role: 'The largest elastic artery in the body; distributes oxygen-rich blood from the left ventricle to systemic circulation.',
    examTip: 'Thick, elastic walls withstand peak arterial blood pressure (~120 mmHg).',
    accent: '#E11D48',
  },
  {
    id: 'septum',
    num: 7,
    x: 235,
    y: 214,
    title: 'Interventricular Septum',
    role: 'A muscular dividing wall that completely separates oxygen-rich blood on the left from oxygen-poor blood on the right.',
    examTip: 'Allows highly efficient oxygen supply needed by warm-blooded mammals & birds to regulate body temperature.',
    accent: '#14B8A6',
  },
];

const PLANT_CELL_HOTSPOTS: HotspotItem[] = [
  {
    id: 'wall',
    num: 1,
    x: 68,
    y: 165,
    title: 'Cellulose Cell Wall',
    role: 'Rigid outermost structural layer unique to plant cells (absent in animals); provides fixed hexagonal shape and prevents bursting under turgor pressure.',
    examTip: 'Mainly composed of cellulose polysaccharides; freely permeable to water & solutes.',
    accent: '#0F766E',
  },
  {
    id: 'chloroplast',
    num: 2,
    x: 152,
    y: 112,
    title: 'Chloroplast (Photosynthesis Organelle)',
    role: 'Contains green chlorophyll pigment inside stacked thylakoids (grana). Captures solar energy to convert CO₂ and H₂O into glucose and O₂.',
    examTip: '6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂ (Light reaction in grana; Calvin cycle in stroma).',
    accent: '#059669',
  },
  {
    id: 'vacuole',
    num: 3,
    x: 268,
    y: 196,
    title: 'Large Central Vacuole (Tonoplast)',
    role: 'Occupies 50–90% of mature plant cell volume; stores cell sap, water, amino acids, and maintains turgidity for upright stems.',
    examTip: 'Bounded by a single semi-permeable membrane called the tonoplast.',
    accent: '#0284C7',
  },
  {
    id: 'nucleus',
    num: 4,
    x: 374,
    y: 116,
    title: 'Nucleus & Nucleolus',
    role: 'Houses chromosomal DNA and coordinates gene expression, growth, and cell division; pushed to the periphery by the large vacuole.',
    examTip: 'Double-layered nuclear envelope contains nuclear pores for mRNA transport.',
    accent: '#2563EB',
  },
  {
    id: 'mito',
    num: 5,
    x: 158,
    y: 266,
    title: 'Mitochondria (ATP Powerhouse)',
    role: 'Performs aerobic cellular respiration across inner folded cristae to release ATP energy from glucose both day and night.',
    examTip: 'Both mitochondria and chloroplasts are semi-autonomous with their own circular DNA & 70S ribosomes.',
    accent: '#D97706',
  },
  {
    id: 'membrane',
    num: 6,
    x: 422,
    y: 230,
    title: 'Plasma Membrane',
    role: 'Selectively permeable phospholipid bilayer lying just beneath the cell wall; controls entry and exit of ions and nutrients.',
    examTip: 'Shrinks away from the cell wall during plasmolysis in hypertonic solutions.',
    accent: '#4F46E5',
  },
];

const GRAPH_SUBJECT_CARDS: Array<{
  id: GraphSubjectId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'mathematics',
    title: 'Mathematics Graphs',
    subtitle: 'Algebra, Trigonometry, Quadratic, Conics & Calculus Plots',
    icon: Calculator,
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'economics',
    title: 'Economics Graphs',
    subtitle: 'Sectors, GDP, PPC, Demand-Supply, Cost Curves, AD-AS & Lorenz',
    icon: TrendingUp,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
];

const STUDY_MOTIVE_CARDS: Array<{
  id: StudyMotiveId;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'school',
    title: 'School Education (Class 9–12)',
    subtitle: 'Class-wise NCERT & Board Exam Concepts (9, 10, 11, 12)',
    badge: 'Class 9–12',
    icon: BookOpen,
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'college',
    title: 'College & University',
    subtitle: 'Year-wise BA, B.Sc & University Models (1st–3rd Year)',
    badge: 'BA / B.Sc',
    icon: GraduationCap,
    accent: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'competitive',
    title: 'Competitive Exams (UPSC / SSC / JEE)',
    subtitle: 'Exam-Focused Analysis & Key Takeaways',
    badge: 'Exam Focus',
    icon: Award,
    accent: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'all',
    title: 'All Graphs',
    subtitle: 'Browse All Interactive Simulators',
    badge: 'All Levels',
    icon: Layers,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
];

const GRAPH_SCHOOL_CLASS_CARDS: Array<{
  id: GraphSchoolClass;
  econSubtitle: string;
  mathSubtitle: string;
  accent: string;
}> = [
  {
    id: 'Class 9',
    econSubtitle: 'Basic Sectors & Poverty Data Charts',
    mathSubtitle: 'Linear Equations & Coordinate Geometry',
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'Class 10',
    econSubtitle: 'Money, Credit & GDP Sector Graphs',
    mathSubtitle: 'Quadratic Parabola & Trigonometry',
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    id: 'Class 11',
    econSubtitle: 'Microeconomics — PPC, Demand-Supply, Cost Curves & Indifference Curve',
    mathSubtitle: 'Sets, Functions & Conic Sections',
    accent: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'Class 12',
    econSubtitle: 'Macroeconomics — AD-AS Equilibrium, Money Supply & Lorenz Curve',
    mathSubtitle: 'Calculus Derivatives & Integrals',
    accent: 'text-amber-600 dark:text-amber-400',
  },
];

const GRAPH_COLLEGE_YEAR_CARDS: Array<{
  id: GraphCollegeYear;
  econSubtitle: string;
  mathSubtitle: string;
  accent: string;
}> = [
  {
    id: '1st Year',
    econSubtitle: 'Introductory Micro, PPC, Demand-Supply & Indian Economy',
    mathSubtitle: 'Linear Algebra, Quadratics & Conic Foundations',
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: '2nd Year',
    econSubtitle: 'Intermediate Micro/Macro, Cost Curves, Indifference & AD-AS',
    mathSubtitle: 'Trigonometric Analysis, Conics & Calculus',
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    id: '3rd Year / Honours',
    econSubtitle: 'Advanced Macro, AD-AS, Lorenz Inequality & Welfare Optimization',
    mathSubtitle: 'Real Analysis, Derivatives & Definite Integrals',
    accent: 'text-violet-600 dark:text-violet-400',
  },
];

export const InteractiveLab: React.FC<InteractiveLabProps> = ({
  ui,
  language = 'en',
  activeTab,
  onTabChange,
  customGraphs = [],
  hiddenItemIds = [],
  showEmptySections = false,
  launchPreset = null,
  onBackHome,
  registerStepBack,
}) => {
  const hiddenSet = useMemo(() => new Set(hiddenItemIds), [hiddenItemIds]);
  // === Step-by-Step Interactive Graphs State (ONLY Mathematics & Economics) ===
  const [selectedSubject, setSelectedSubject] = useState<GraphSubjectId | null>(null);
  const [selectedMotive, setSelectedMotive] = useState<StudyMotiveId | null>(null);
  const [selectedSchoolClass, setSelectedSchoolClass] = useState<GraphSchoolClass | null>(null);
  const [selectedCollegeYear, setSelectedCollegeYear] = useState<GraphCollegeYear | null>(null);
  const [selectedGraphId, setSelectedGraphId] = useState<string | null>(null);
  const [allNoteLens, setAllNoteLens] = useState<'school' | 'college' | 'competitive'>('school');

  // === Charts & Diagrams State (Tab 2: Human Body & Organ Processes + Geography Figures & Graphs + Science/Biology Diagrams) ===
  const [diagramCategory, setDiagramCategory] = useState<
    'human-anatomy' | 'geography' | 'science-bio' | null
  >(null);
  const [geoMotive, setGeoMotive] = useState<StudyMotiveId | null>(null);
  const [selectedGeoItemId, setSelectedGeoItemId] = useState<string | null>(null);
  const [geoAllNoteLens, setGeoAllNoteLens] = useState<'school' | 'college' | 'competitive'>('school');

  const innerAnatomyStepBackRef = useRef<(() => boolean) | null>(null);

  const [diagramMode, setDiagramMode] = useState<'heart' | 'plant' | null>(null);
  const [selectedScienceCustomId, setSelectedScienceCustomId] = useState<string | null>(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('lv');
  const [animateFlow, setAnimateFlow] = useState<boolean>(true);
  const [sunlightPct, setSunlightPct] = useState<number>(75);

  // Sync deep-link launch presets from School Classes or College Subjects
  useEffect(() => {
    if (!launchPreset) return;
    if (launchPreset.subject !== undefined) {
      setSelectedSubject(launchPreset.subject);
    }
    if (launchPreset.motive !== undefined) {
      setSelectedMotive(launchPreset.motive);
    }
    if (launchPreset.schoolClass !== undefined) {
      setSelectedSchoolClass(launchPreset.schoolClass);
    }
    if (launchPreset.collegeYear !== undefined) {
      setSelectedCollegeYear(launchPreset.collegeYear);
    }
    if (launchPreset.diagramCategory !== undefined) {
      setDiagramCategory(launchPreset.diagramCategory);
    }
    if (launchPreset.geoMotive !== undefined) {
      setGeoMotive(launchPreset.geoMotive);
    }
    setSelectedGraphId(null);
    setSelectedGeoItemId(null);
    setDiagramMode(null);
    setSelectedScienceCustomId(null);
  }, [launchPreset]);

  const handleDiagramSwitch = (mode: 'heart' | 'plant') => {
    setSelectedScienceCustomId(null);
    setDiagramMode(mode);
    setSelectedHotspotId(mode === 'heart' ? 'lv' : 'chloroplast');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const visibleAnatomyCards = useMemo(
    () => HUMAN_ANATOMY_CARDS.filter((c) => !hiddenSet.has(c.id)),
    [hiddenSet]
  );

  const showHeartDiagram = !hiddenSet.has('diagram-science-heart');
  const showPlantDiagram = !hiddenSet.has('diagram-science-plant');
  const scienceHotspotCount = (showHeartDiagram ? 1 : 0) + (showPlantDiagram ? 1 : 0);

  const customScience3dModels = useMemo(
    () =>
      customGraphs.filter(
        (g) => g.destination === 'science' && g.figureKind === '3d-model' && !hiddenSet.has(g.id)
      ),
    [customGraphs, hiddenSet]
  );
  const activeScienceCustomItem = useMemo(
    () =>
      selectedScienceCustomId
        ? customScience3dModels.find((g) => g.id === selectedScienceCustomId) ?? null
        : null,
    [customScience3dModels, selectedScienceCustomId]
  );
  const scienceDiagramCount = scienceHotspotCount + customScience3dModels.length;

  useEffect(() => {
    if (diagramMode === 'heart' && !showHeartDiagram) {
      setDiagramMode(null);
    } else if (diagramMode === 'plant' && !showPlantDiagram) {
      setDiagramMode(null);
    }
  }, [diagramMode, showHeartDiagram, showPlantDiagram]);

  const allGeographyItems = useMemo(() => {
    const customGeo = customGraphs.filter((g) => g.destination === 'geography-charts');
    return [...BUILTIN_GEOGRAPHY_ITEMS, ...customGeo].filter((g) => !hiddenSet.has(g.id));
  }, [customGraphs, hiddenSet]);

  const availableGeoItems = useMemo(() => {
    if (!geoMotive) return [];
    return allGeographyItems.filter((item) => {
      if (geoMotive === 'all') return true;
      return !item.studyMotive || item.studyMotive === 'all' || item.studyMotive === geoMotive;
    });
  }, [allGeographyItems, geoMotive]);

  const geoInteractiveGraphs = useMemo(
    () => availableGeoItems.filter((item) => item.figureKind === 'interactive-graph'),
    [availableGeoItems]
  );

  const geoStructuredFigures = useMemo(
    () => availableGeoItems.filter((item) => item.figureKind !== 'interactive-graph'),
    [availableGeoItems]
  );

  const activeGeoItem = useMemo(() => {
    if (!selectedGeoItemId) return null;
    return availableGeoItems.find((g) => g.id === selectedGeoItemId) ?? null;
  }, [availableGeoItems, selectedGeoItemId]);

  const activeGeoMotiveMeta = STUDY_MOTIVE_CARDS.find((m) => m.id === geoMotive);

  const allInteractiveGraphs = useMemo(() => {
    const customOnly = customGraphs.filter((g) => g.destination === 'interactive-graphs');
    return [...BUILTIN_INTERACTIVE_GRAPHS, ...customOnly].filter((g) => !hiddenSet.has(g.id));
  }, [customGraphs, hiddenSet]);

  const subjectCounts = useMemo(() => {
    return {
      mathematics: allInteractiveGraphs.filter((g) => g.graphSubject === 'mathematics').length,
      economics: allInteractiveGraphs.filter((g) => g.graphSubject === 'economics').length,
    };
  }, [allInteractiveGraphs]);

  // Graphs matching subject + motive + (optional class / college year)
  const availableGraphsForViewer = useMemo(() => {
    if (!selectedSubject || !selectedMotive) return [];
    return allInteractiveGraphs.filter((g) => {
      if (g.graphSubject !== selectedSubject) return false;
      if (selectedMotive === 'school' && selectedSchoolClass) {
        if (g.schoolClasses && g.schoolClasses.length > 0) {
          return g.schoolClasses.includes(selectedSchoolClass);
        }
        return !g.studyMotive || g.studyMotive === 'all' || g.studyMotive === 'school';
      }
      if (selectedMotive === 'college' && selectedCollegeYear) {
        if (g.collegeYears && g.collegeYears.length > 0) {
          return g.collegeYears.includes(selectedCollegeYear);
        }
        return !g.studyMotive || g.studyMotive === 'all' || g.studyMotive === 'college';
      }
      if (selectedMotive === 'all') return true;
      return !g.studyMotive || g.studyMotive === 'all' || g.studyMotive === selectedMotive;
    });
  }, [
    allInteractiveGraphs,
    selectedSubject,
    selectedMotive,
    selectedSchoolClass,
    selectedCollegeYear,
  ]);

  const activeGraph = useMemo(() => {
    if (!selectedGraphId) return null;
    return availableGraphsForViewer.find((g) => g.id === selectedGraphId) ?? null;
  }, [availableGraphsForViewer, selectedGraphId]);

  const activeNoteLens: 'school' | 'college' | 'competitive' =
    selectedMotive && selectedMotive !== 'all' ? selectedMotive : allNoteLens;

  const activeTailoredNote = useMemo(() => {
    if (!activeGraph) return '';
    if (activeNoteLens === 'school') {
      return activeGraph.schoolNote || activeGraph.generalNote || activeGraph.subtitle;
    }
    if (activeNoteLens === 'college') {
      return activeGraph.collegeNote || activeGraph.generalNote || activeGraph.subtitle;
    }
    return activeGraph.competitiveNote || activeGraph.generalNote || activeGraph.subtitle;
  }, [activeGraph, activeNoteLens]);

  const activeMotiveMeta = STUDY_MOTIVE_CARDS.find((m) => m.id === selectedMotive);
  const activeSubjectMeta = GRAPH_SUBJECT_CARDS.find((s) => s.id === selectedSubject);

  // Step 1: Select Subject (Maths / Economics)
  // Step 2: Select Study Motive (School / College / Competitive / All)
  // Step 2b-school: Select Class 9, 10, 11, or 12 (when motive === 'school')
  // Step 2b-college: Select 1st Year, 2nd Year, or 3rd Year / Honours (when motive === 'college')
  // Step 3: Interactive Graph Simulators
  const graphStep: 'subject' | 'motive' | 'school-class' | 'college-year' | 'simulators' =
    !selectedSubject
      ? 'subject'
      : !selectedMotive
        ? 'motive'
        : selectedMotive === 'school' && !selectedSchoolClass
          ? 'school-class'
          : selectedMotive === 'college' && !selectedCollegeYear
            ? 'college-year'
            : 'simulators';

  const currentHotspots = diagramMode === 'heart' ? HEART_HOTSPOTS : PLANT_CELL_HOTSPOTS;
  const activeHotspot =
    currentHotspots.find((h) => h.id === selectedHotspotId) ?? currentHotspots[0];

  const photosynthesisRateLabel =
    sunlightPct < 25
      ? 'Low Output (Dim Light)'
      : sunlightPct < 70
        ? 'Moderate Synthesis'
        : 'Peak Photosynthesis';

  // Granular Dynamic SEO for Interactive Graphs, Class/College Drill-Downs, Geography & Anatomy
  useEffect(() => {
    if (activeTab === 'graph') {
      if (graphStep === 'simulators' && activeGraph) {
        const levelLabel =
          selectedMotive === 'school' && selectedSchoolClass
            ? selectedSchoolClass
            : selectedMotive === 'college' && selectedCollegeYear
              ? `College ${selectedCollegeYear}`
              : activeMotiveMeta?.title || 'Interactive';
        updatePageSeo({
          title: `${activeGraph.title} (${levelLabel} ${activeSubjectMeta?.title || ''}) | StudyGrid`,
          description: `${activeGraph.subtitle}. Interactive slider-based ${levelLabel} graph plotter with live formulas and exam notes on StudyGrid.`.slice(
            0,
            160
          ),
        });
        return;
      }

      if (selectedSubject) {
        const subjTitle = activeSubjectMeta?.title || 'Interactive Graphs';
        const levelPart =
          selectedMotive === 'school'
            ? selectedSchoolClass || 'School Education (Class 9–12)'
            : selectedMotive === 'college'
              ? selectedCollegeYear || 'College & University'
              : activeMotiveMeta?.title || '';
        updatePageSeo({
          title: `${subjTitle}${levelPart ? ` · ${levelPart}` : ''} | StudyGrid`,
          description: `Explore interactive ${subjTitle.toLowerCase()} ${levelPart ? `for ${levelPart}` : ''} with live parameter sliders and NCERT/University exam notes.`,
        });
        return;
      }

      updatePageSeo({
        title: 'Interactive Maths & Economics Graphs — Class 9 to 12 & College | StudyGrid',
        description:
          'Explore class-wise NCERT Class 9, 10, 11, 12 and College interactive Mathematics & Economics graph plotters with live sliders.',
      });
      return;
    }

    if (diagramCategory === 'human-anatomy') {
      updatePageSeo({
        title: 'Human Body & Organ Processes — Heart ECG, Lungs & Digestion Simulators | StudyGrid',
        description:
          'Interactive animated Human Heart & ECG simulator, Lungs breathing mechanics, Digestive system, Nephron, and Reflex Arc visual biology lab.',
      });
      return;
    }

    if (diagramCategory === 'geography') {
      if (geoMotive && activeGeoItem) {
        updatePageSeo({
          title: `${activeGeoItem.title} — Geography Figures & Graphs | StudyGrid`,
          description: `${activeGeoItem.subtitle}. Interactive Geography graph and labeled diagram with branded PDF export on StudyGrid.`.slice(
            0,
            160
          ),
        });
        return;
      }
      updatePageSeo({
        title: 'Geography Figures & Graphs — Climograph, Population Pyramid & Layers | StudyGrid',
        description:
          'Interactive Geography Climographs, Population Pyramids, Atmosphere Layers, Earth Interior, and Rock Cycle diagrams for School, College & UPSC.',
      });
      return;
    }

    updatePageSeo({
      title: 'Interactive Science, Biology, Geography & Human Anatomy Diagrams | StudyGrid',
      description:
        'Explore interactive STEM diagrams, Human Anatomy & ECG simulators, Geography Figures, and labeled Biology models on StudyGrid.',
    });
  }, [
    activeGraph,
    activeGeoItem,
    activeMotiveMeta?.title,
    activeSubjectMeta?.title,
    activeTab,
    diagramCategory,
    geoMotive,
    graphStep,
    selectedCollegeYear,
    selectedMotive,
    selectedSchoolClass,
    selectedSubject,
  ]);

  // Register internal step-back handler for hardware/browser Back button
  useEffect(() => {
    if (!registerStepBack) return;
    registerStepBack(() => {
      if (activeTab === 'graph') {
        if (graphStep === 'simulators') {
          if (activeGraph) {
            setSelectedGraphId(null);
            return true;
          }
          if (selectedMotive === 'school' && selectedSchoolClass) {
            setSelectedSchoolClass(null);
            setSelectedGraphId(null);
            return true;
          }
          if (selectedMotive === 'college' && selectedCollegeYear) {
            setSelectedCollegeYear(null);
            setSelectedGraphId(null);
            return true;
          }
          setSelectedMotive(null);
          setSelectedSchoolClass(null);
          setSelectedCollegeYear(null);
          setSelectedGraphId(null);
          return true;
        }
        if (graphStep === 'school-class' || graphStep === 'college-year') {
          setSelectedMotive(null);
          setSelectedSchoolClass(null);
          setSelectedCollegeYear(null);
          setSelectedGraphId(null);
          return true;
        }
        if (graphStep === 'motive') {
          setSelectedSubject(null);
          setSelectedMotive(null);
          setSelectedSchoolClass(null);
          setSelectedCollegeYear(null);
          setSelectedGraphId(null);
          return true;
        }
        return false;
      }

      if (diagramCategory === 'human-anatomy' && innerAnatomyStepBackRef.current?.()) {
        return true;
      }
      if (diagramCategory === 'science-bio' && activeScienceCustomItem) {
        setSelectedScienceCustomId(null);
        return true;
      }
      if (diagramCategory === 'science-bio' && diagramMode) {
        setDiagramMode(null);
        return true;
      }
      if (diagramCategory === 'geography' && geoMotive) {
        if (activeGeoItem) {
          setSelectedGeoItemId(null);
          return true;
        }
        setGeoMotive(null);
        setSelectedGeoItemId(null);
        return true;
      }
      if (diagramCategory) {
        setDiagramCategory(null);
        setGeoMotive(null);
        setSelectedGeoItemId(null);
        setDiagramMode(null);
        setSelectedScienceCustomId(null);
        return true;
      }
      return false;
    });
    return () => registerStepBack(null);
  }, [
    registerStepBack,
    activeTab,
    graphStep,
    activeGraph,
    selectedMotive,
    selectedSchoolClass,
    selectedCollegeYear,
    diagramCategory,
    geoMotive,
    activeGeoItem,
    diagramMode,
    activeScienceCustomItem,
  ]);

  const handleLabStepBack = () => {
    if (activeTab === 'graph') {
      if (graphStep === 'simulators') {
        if (activeGraph) {
          setSelectedGraphId(null);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          return;
        }
        if (selectedMotive === 'school' && selectedSchoolClass) {
          setSelectedSchoolClass(null);
          setSelectedGraphId(null);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          return;
        }
        if (selectedMotive === 'college' && selectedCollegeYear) {
          setSelectedCollegeYear(null);
          setSelectedGraphId(null);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          return;
        }
        setSelectedMotive(null);
        setSelectedSchoolClass(null);
        setSelectedCollegeYear(null);
        setSelectedGraphId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (graphStep === 'school-class' || graphStep === 'college-year') {
        setSelectedMotive(null);
        setSelectedSchoolClass(null);
        setSelectedCollegeYear(null);
        setSelectedGraphId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (graphStep === 'motive') {
        setSelectedSubject(null);
        setSelectedMotive(null);
        setSelectedSchoolClass(null);
        setSelectedCollegeYear(null);
        setSelectedGraphId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      onBackHome?.();
      return;
    }

    if (diagramCategory === 'human-anatomy' && innerAnatomyStepBackRef.current?.()) {
      return;
    }
    if (diagramCategory === 'science-bio' && activeScienceCustomItem) {
      setSelectedScienceCustomId(null);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    if (diagramCategory === 'science-bio' && diagramMode) {
      setDiagramMode(null);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    if (diagramCategory === 'geography' && geoMotive) {
      if (activeGeoItem) {
        setSelectedGeoItemId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      setGeoMotive(null);
      setSelectedGeoItemId(null);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    if (diagramCategory) {
      setDiagramCategory(null);
      setGeoMotive(null);
      setSelectedGeoItemId(null);
      setDiagramMode(null);
      setSelectedScienceCustomId(null);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    onBackHome?.();
  };

  const diagramCategoryLabel =
    diagramCategory === 'human-anatomy'
      ? 'Human Body & Organ Processes'
      : diagramCategory === 'geography'
        ? 'Geography Figures & Graphs'
        : diagramCategory === 'science-bio'
          ? 'Science & Biology Diagrams'
          : null;

  const labBreadcrumbs: BreadcrumbSegment[] = [
    ...(onBackHome ? [{ label: ui.recommendations.breadcrumbHome, onClick: onBackHome }] : []),
    ...(activeTab === 'graph'
      ? [
          {
            label: ui.categories.items.mathematics.title,
            onClick: selectedSubject
              ? () => {
                  setSelectedSubject(null);
                  setSelectedMotive(null);
                  setSelectedSchoolClass(null);
                  setSelectedCollegeYear(null);
                  setSelectedGraphId(null);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }
              : undefined,
          },
          ...(selectedSubject && activeSubjectMeta
            ? [
                {
                  label: activeSubjectMeta.title,
                  onClick: selectedMotive
                    ? () => {
                        setSelectedMotive(null);
                        setSelectedSchoolClass(null);
                        setSelectedCollegeYear(null);
                        setSelectedGraphId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }
                    : undefined,
                },
              ]
            : []),
          ...(selectedMotive && activeMotiveMeta
            ? [
                {
                  label: activeMotiveMeta.title,
                  onClick:
                    selectedSchoolClass || selectedCollegeYear || Boolean(activeGraph)
                      ? () => {
                          if (selectedSchoolClass || selectedCollegeYear) {
                            setSelectedSchoolClass(null);
                            setSelectedCollegeYear(null);
                          }
                          setSelectedGraphId(null);
                          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                        }
                      : undefined,
                },
              ]
            : []),
          ...(selectedMotive === 'school' && selectedSchoolClass
            ? [
                {
                  label: selectedSchoolClass,
                  onClick: activeGraph
                    ? () => {
                        setSelectedGraphId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }
                    : undefined,
                },
              ]
            : []),
          ...(selectedMotive === 'college' && selectedCollegeYear
            ? [
                {
                  label: selectedCollegeYear,
                  onClick: activeGraph
                    ? () => {
                        setSelectedGraphId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }
                    : undefined,
                },
              ]
            : []),
          ...(activeGraph ? [{ label: activeGraph.title }] : []),
        ]
      : [
          {
            label: ui.categories.items.science.title,
            onClick: diagramCategory
              ? () => {
                  setDiagramCategory(null);
                  setGeoMotive(null);
                  setSelectedGeoItemId(null);
                  setDiagramMode(null);
                  setSelectedScienceCustomId(null);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }
              : undefined,
          },
          ...(diagramCategoryLabel
            ? [
                {
                  label: diagramCategoryLabel,
                  onClick:
                    (diagramCategory === 'geography' && geoMotive) ||
                    (diagramCategory === 'science-bio' &&
                      (Boolean(diagramMode) || Boolean(activeScienceCustomItem)))
                      ? () => {
                          if (diagramCategory === 'geography') {
                            setGeoMotive(null);
                            setSelectedGeoItemId(null);
                          } else {
                            setDiagramMode(null);
                            setSelectedScienceCustomId(null);
                          }
                          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                        }
                      : undefined,
                },
              ]
            : []),
          ...(diagramCategory === 'geography' && geoMotive && activeGeoMotiveMeta
            ? [
                {
                  label: activeGeoMotiveMeta.title,
                  onClick: activeGeoItem
                    ? () => {
                        setSelectedGeoItemId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }
                    : undefined,
                },
              ]
            : []),
          ...(diagramCategory === 'geography' && activeGeoItem
            ? [{ label: activeGeoItem.title }]
            : []),
          ...(diagramCategory === 'science-bio' && diagramMode
            ? [
                {
                  label:
                    diagramMode === 'heart' ? ui.lab.heartDiagramBtn : ui.lab.plantDiagramBtn,
                },
              ]
            : []),
          ...(diagramCategory === 'science-bio' && activeScienceCustomItem
            ? [{ label: activeScienceCustomItem.title }]
            : []),
        ]),
  ];

  return (
    <section
      id="interactive-lab"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8"
      aria-labelledby="lab-heading"
    >
      <ViewNavHeader
        onBack={handleLabStepBack}
        backLabel="Back"
        breadcrumbs={labBreadcrumbs}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2
            id="lab-heading"
            className="font-display font-bold text-xl sm:text-2xl text-[#102A56] dark:text-white tracking-tight"
          >
            {activeTab === 'graph'
              ? graphStep === 'subject'
                ? 'Interactive Graphs — Select Subject'
                : graphStep === 'motive'
                  ? `${activeSubjectMeta?.title} — Select Study Motive`
                  : graphStep === 'school-class'
                    ? `${activeSubjectMeta?.title} · School Education — Select Class`
                    : graphStep === 'college-year'
                      ? `${activeSubjectMeta?.title} · College & University — Select Year / Level`
                      : `${activeSubjectMeta?.title} · ${
                          selectedMotive === 'school' && selectedSchoolClass
                            ? selectedSchoolClass
                            : selectedMotive === 'college' && selectedCollegeYear
                              ? `College ${selectedCollegeYear}`
                              : activeMotiveMeta?.title
                        }`
              : !diagramCategory
                ? 'Charts & Diagrams — Select Category'
                : diagramCategory === 'human-anatomy'
                  ? 'Human Body & Organ Processes'
                  : diagramCategory === 'geography'
                    ? !geoMotive
                      ? 'Geography Figures & Graphs — Select Study Motive'
                      : `Geography Figures & Graphs · ${activeGeoMotiveMeta?.title}`
                    : 'Science & Biology Diagrams'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {activeTab === 'graph'
              ? graphStep === 'subject'
                ? 'Choose Mathematics or Economics to launch interactive slider-driven visual plots'
                : graphStep === 'motive'
                  ? 'Select your study level so each simulator displays tailored class/year concepts & exam takeaways'
                  : graphStep === 'school-class'
                    ? 'Choose your exact class (Class 9, 10, 11, or 12) for syllabus-mapped interactive graphs'
                    : graphStep === 'college-year'
                      ? 'Choose your degree year / level to open relevant university models'
                      : 'Move sliders in real time to observe curve shifts, intersections, equilibrium & study notes'
              : !diagramCategory
                ? 'Explore 3D-style Human Body & Organ Simulators, Geography Climographs & Earth Diagrams, and interactive Science & Biology models'
                : diagramCategory === 'human-anatomy'
                  ? 'Interactive Heart + ECG, Lungs + Breathing Volume, Digestive Pathway & Limb Biomechanics with Hindi / English toggle'
                  : diagramCategory === 'geography'
                    ? !geoMotive
                      ? 'Choose your study level for tailored NCERT, University, or UPSC / SSC geography notes'
                      : 'Interact with Climographs & Population Pyramids or open structured Geography figures with Branded StudyGrid PDF download'
                    : ui.lab.subtitle}
          </p>
        </div>

        {/* Segmented Lab Switcher */}
        <div
          className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/90 self-start md:self-auto"
          role="tablist"
          aria-label="Interactive lab tools"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'graph'}
            onClick={() => onTabChange('graph')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'graph'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
            }`}
          >
            <LineChart className="w-4 h-4" />
            <span>{ui.lab.tabGraph}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'science'}
            onClick={() => onTabChange('science')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'science'
                ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>{ui.lab.tabBiology}</span>
          </button>
        </div>
      </div>

      {/* === TAB 1: INTERACTIVE GRAPHS (ONLY MATHEMATICS & ECONOMICS · CLASS & YEAR DRILL-DOWN) === */}
      {activeTab === 'graph' ? (
        <div className="space-y-5">
          {/* STEP 1 — SELECT SUBJECT (ONLY MATHEMATICS & ECONOMICS · 2-COLUMN COMPACT CARDS) */}
          {graphStep === 'subject' && (
            allInteractiveGraphs.length === 0 && !showEmptySections ? (
              <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                No interactive graph simulators are currently published.
              </div>
            ) : (
              <div className={COMPACT_GRID_2COL}>
                {GRAPH_SUBJECT_CARDS.filter(
                  (card) => showEmptySections || subjectCounts[card.id] > 0
                ).map((card) => {
                  const Icon = card.icon;
                  const count = subjectCounts[card.id];
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setSelectedSubject(card.id);
                        setSelectedMotive(null);
                        setSelectedSchoolClass(null);
                        setSelectedCollegeYear(null);
                        setSelectedGraphId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className={compactCardClass(false)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span className={compactIconBoxClass(false, card.accent)}>
                          <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(false)}>
                          {count} {count === 1 ? 'Simulator' : 'Simulators'}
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
            )
          )}

          {/* STEP 2 — SELECT STUDY MOTIVE / LEVEL (4 CARDS IN 2-COLUMN COMPACT GRID) */}
          {graphStep === 'motive' && (
            <div className={COMPACT_GRID_2COL}>
              {STUDY_MOTIVE_CARDS.map((motive) => {
                const matchingCount = allInteractiveGraphs.filter(
                  (g) =>
                    g.graphSubject === selectedSubject &&
                    (motive.id === 'all' ||
                      !g.studyMotive ||
                      g.studyMotive === 'all' ||
                      g.studyMotive === motive.id)
                ).length;
                return { motive, matchingCount };
              })
                .filter((entry) => showEmptySections || entry.matchingCount > 0)
                .map(({ motive, matchingCount }) => {
                  const Icon = motive.icon;
                  return (
                    <button
                      key={motive.id}
                      type="button"
                      onClick={() => {
                        setSelectedMotive(motive.id);
                        setSelectedSchoolClass(null);
                        setSelectedCollegeYear(null);
                        setSelectedGraphId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className={compactCardClass(false)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span className={compactIconBoxClass(false, motive.accent)}>
                          <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(false)}>
                          {motive.id === 'school'
                            ? '4 Classes'
                            : motive.id === 'college'
                              ? '3 Years'
                              : `${matchingCount} ${matchingCount === 1 ? 'Graph' : 'Graphs'}`}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                        {motive.title}
                      </h3>
                      <p className={compactSubtitleClass(false)}>{motive.subtitle}</p>
                    </button>
                  );
                })}
            </div>
          )}

          {/* STEP 2B (SCHOOL) — 4 SEPARATE CLASS CARDS: CLASS 9, CLASS 10, CLASS 11, CLASS 12 */}
          {graphStep === 'school-class' && selectedSubject && (
            <div className={COMPACT_GRID_2COL}>
              {GRAPH_SCHOOL_CLASS_CARDS.map((clsCard) => {
                const count = allInteractiveGraphs.filter(
                  (g) =>
                    g.graphSubject === selectedSubject &&
                    (g.schoolClasses?.includes(clsCard.id) ||
                      (!g.schoolClasses &&
                        (!g.studyMotive || g.studyMotive === 'all' || g.studyMotive === 'school')))
                ).length;
                return { clsCard, count };
              })
                .filter((entry) => showEmptySections || entry.count > 0)
                .map(({ clsCard, count }) => {
                  const subtitle =
                    selectedSubject === 'economics' ? clsCard.econSubtitle : clsCard.mathSubtitle;
                  return (
                    <button
                      key={clsCard.id}
                      type="button"
                      onClick={() => {
                        setSelectedSchoolClass(clsCard.id);
                        setSelectedGraphId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className={compactCardClass(false)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span className={compactIconBoxClass(false, clsCard.accent)}>
                          <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(false)}>
                          {count} {count === 1 ? 'Graph' : 'Graphs'}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                        {clsCard.id}
                      </h3>
                      <p className={compactSubtitleClass(false)}>{subtitle}</p>
                    </button>
                  );
                })}
            </div>
          )}

          {/* STEP 2B (COLLEGE) — YEAR / LEVEL CARDS: 1ST YEAR, 2ND YEAR, 3RD YEAR / HONOURS */}
          {graphStep === 'college-year' && selectedSubject && (
            <div className={COMPACT_GRID_2COL}>
              {GRAPH_COLLEGE_YEAR_CARDS.map((yrCard) => {
                const count = allInteractiveGraphs.filter(
                  (g) =>
                    g.graphSubject === selectedSubject &&
                    (g.collegeYears?.includes(yrCard.id) ||
                      (!g.collegeYears &&
                        (!g.studyMotive || g.studyMotive === 'all' || g.studyMotive === 'college')))
                ).length;
                return { yrCard, count };
              })
                .filter((entry) => showEmptySections || entry.count > 0)
                .map(({ yrCard, count }) => {
                  const subtitle =
                    selectedSubject === 'economics' ? yrCard.econSubtitle : yrCard.mathSubtitle;
                  return (
                    <button
                      key={yrCard.id}
                      type="button"
                      onClick={() => {
                        setSelectedCollegeYear(yrCard.id);
                        setSelectedGraphId(null);
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className={compactCardClass(false)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span className={compactIconBoxClass(false, yrCard.accent)}>
                          <Calendar className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(false)}>
                          {count} {count === 1 ? 'Model' : 'Models'}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                        {yrCard.id}
                      </h3>
                      <p className={compactSubtitleClass(false)}>{subtitle}</p>
                    </button>
                  );
                })}
            </div>
          )}

          {/* STEP 3 — GRAPH SELECTOR GRID -> CLEAN REPLACED SIMULATOR WORKSPACE */}
          {graphStep === 'simulators' && (
            <div className="space-y-5">
              {availableGraphsForViewer.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                  No graphs are currently available for this level.
                </div>
              ) : !activeGraph ? (
                <>
                  {/* Quick Subject Switcher when launched directly for a specific School Class (9–12) */}
                  {selectedMotive === 'school' && selectedSchoolClass && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 px-3.5 py-2.5">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Viewing <strong className="text-[#102A56] dark:text-white">{selectedSchoolClass}</strong> Graphs:
                      </span>
                      <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#0B1324] text-xs font-semibold">
                        {GRAPH_SUBJECT_CARDS.map((sub) => (
                          <button
                            key={`cls-sub-${sub.id}`}
                            type="button"
                            onClick={() => {
                              setSelectedSubject(sub.id);
                              setSelectedGraphId(null);
                              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                            }}
                            className={`px-3 py-1 rounded-md transition-colors ${
                              selectedSubject === sub.id
                                ? 'bg-[#2563EB] text-white'
                                : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
                            }`}
                          >
                            {sub.id === 'mathematics' ? 'Mathematics' : 'Economics'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2-Column Compact Graph Selector Grid */}
                  <div className={COMPACT_GRID_2COL_RESPONSIVE}>
                    {availableGraphsForViewer.map((graph) => {
                      const Icon = selectedSubject === 'mathematics' ? Calculator : TrendingUp;
                      const accent =
                        selectedSubject === 'mathematics'
                          ? 'text-[#2563EB] dark:text-[#60A5FA]'
                          : 'text-[#0D9488] dark:text-[#2DD4BF]';
                      return (
                        <button
                          key={graph.id}
                          type="button"
                          onClick={() => {
                            setSelectedGraphId(graph.id);
                            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                          }}
                          className={compactCardClass(false)}
                        >
                          <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                            <span className={compactIconBoxClass(false, accent)}>
                              <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </span>
                            <span className={compactCountClass(false)}>
                              {graph.formulaLabel ||
                                (graph.figureKind === '3d-model' ? '3D Model' : 'Interactive')}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                            {graph.title}
                          </h3>
                          <p className={compactSubtitleClass(false)}>{graph.subtitle}</p>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* Active Simulator Canvas + Tailored Motive Note Box (replaces selector grid cleanly) */
                <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="space-y-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGraphId(null);
                          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                        }}
                        className={COMPACT_BACK_BTN_CLASS}
                      >
                        <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                        <span>All {activeSubjectMeta?.title || 'Graphs'}</span>
                      </button>
                      <div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                          {activeGraph.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                          {activeGraph.subtitle}
                        </p>
                      </div>
                    </div>
                    {activeGraph.externalUrl && isSafeHttpUrl(activeGraph.externalUrl) && (
                      <a
                        href={activeGraph.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                      >
                        <span>Open External Tool</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {/* Interactive Plotter Engine or 3D Model Viewer */}
                  {activeGraph.figureKind === '3d-model' ? (
                    <Model3dViewer
                      key={activeGraph.id}
                      url={activeGraph.model3dUrl}
                      title={activeGraph.title}
                      posterUrl={activeGraph.diagramImageUrl}
                      fallback={
                        activeGraph.diagramImageUrl && isSafeHttpUrl(activeGraph.diagramImageUrl) ? (
                          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 flex flex-col items-center">
                            <img
                              src={activeGraph.diagramImageUrl}
                              alt={activeGraph.title}
                              className="max-h-[420px] w-auto rounded-lg object-contain border border-slate-200 dark:border-slate-700 bg-white"
                              loading="lazy"
                            />
                          </div>
                        ) : (
                          <GraphSimulatorCanvas
                            key={activeGraph.id}
                            templateId={activeGraph.plotterPreset}
                          />
                        )
                      }
                    />
                  ) : (
                    <GraphSimulatorCanvas key={activeGraph.id} templateId={activeGraph.plotterPreset} />
                  )}

                  {/* Tailored Study Motive Note Box */}
                  <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-display font-bold text-[#102A56] dark:text-white">
                        <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                        <span>
                          {activeNoteLens === 'school'
                            ? `School Education Note (${selectedSchoolClass ?? 'Class 9–12'} · NCERT & Boards)`
                            : activeNoteLens === 'college'
                              ? `College & University Model Note (${selectedCollegeYear ?? 'BA / B.Sc / University'})`
                              : 'Competitive Exam Takeaway (UPSC / SSC / JEE)'}
                        </span>
                      </div>

                      {selectedMotive === 'all' && (
                        <div className="inline-flex p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-[11px] font-semibold">
                          {(
                            [
                              { id: 'school', label: 'School' },
                              { id: 'college', label: 'College' },
                              { id: 'competitive', label: 'Competitive' },
                            ] as const
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setAllNoteLens(tab.id)}
                              className={`px-2.5 py-1 rounded-md transition-colors ${
                                allNoteLens === tab.id
                                  ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {activeTailoredNote}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : !diagramCategory ? (
        /* === TAB 2, STEP 1: CHARTS & DIAGRAMS CATEGORY CARDS (2-Column Compact Grid) === */
        visibleAnatomyCards.length === 0 &&
        allGeographyItems.length === 0 &&
        scienceDiagramCount === 0 &&
        !showEmptySections ? (
          <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            No interactive diagrams or lab models are currently published.
          </div>
        ) : (
          <div className={COMPACT_GRID_2COL}>
            {(showEmptySections || visibleAnatomyCards.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  setDiagramCategory('human-anatomy');
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-rose-600 dark:text-rose-400')}>
                    <HeartPulse className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {visibleAnatomyCards.length} 3D-Style Labs
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  Human Body &amp; Organ Processes
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Heart ECG, Lungs Breathing, Digestive System &amp; Limb Joints (EN / हिंदी)
                </p>
              </button>
            )}

            {(showEmptySections || allGeographyItems.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  setDiagramCategory('geography');
                  setGeoMotive(null);
                  setSelectedGeoItemId(null);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-emerald-600 dark:text-emerald-400')}>
                    <Globe2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {allGeographyItems.length} {allGeographyItems.length === 1 ? 'Item' : 'Items'}
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  Geography Figures &amp; Graphs
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Climographs, Population Pyramids, Atmosphere, Earth Interior &amp; Tectonics
                </p>
              </button>
            )}

            {(showEmptySections || scienceDiagramCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setDiagramCategory('science-bio');
                  setDiagramMode(null);
                  setSelectedScienceCustomId(null);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-sky-600 dark:text-sky-400')}>
                    <Leaf className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {customScience3dModels.length > 0
                      ? `${scienceDiagramCount} ${scienceDiagramCount === 1 ? 'Lab' : 'Labs'}`
                      : `${scienceHotspotCount} Hotspot ${scienceHotspotCount === 1 ? 'Lab' : 'Labs'}`}
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  Science &amp; Biology Diagrams
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Labeled Human Heart Hotspots &amp; Plant Cell Photosynthesis
                </p>
              </button>
            )}
          </div>
        )
      ) : diagramCategory === 'human-anatomy' ? (
        /* === TAB 2, HUMAN BODY & ORGAN PROCESSES (Clean Step Replacement) === */
        <div className="space-y-5">
          <HumanAnatomyHub
            siteLanguage={language}
            hiddenItemIds={hiddenItemIds}
            registerStepBack={(fn) => {
              innerAnatomyStepBackRef.current = fn;
            }}
          />
        </div>
      ) : diagramCategory === 'geography' ? (
        /* === TAB 2, GEOGRAPHY FIGURES & GRAPHS (Step 2: Study Motive -> Step 3: Selector Grid -> Replaced Viewer) === */
        <div className="space-y-5">
          {!geoMotive ? (
            allGeographyItems.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                No Geography figures or graphs are currently published.
              </div>
            ) : (
              <div className={COMPACT_GRID_2COL}>
                {STUDY_MOTIVE_CARDS.map((motive) => {
                  const countForMotive = allGeographyItems.filter((item) =>
                    motive.id === 'all'
                      ? true
                      : !item.studyMotive || item.studyMotive === 'all' || item.studyMotive === motive.id
                  ).length;
                  return { motive, countForMotive };
                })
                  .filter((entry) => showEmptySections || entry.countForMotive > 0)
                  .map(({ motive, countForMotive }) => {
                    const Icon = motive.icon;
                    const subtitleText =
                      motive.id === 'school'
                        ? 'NCERT Class 9–12 & Board Geography Concepts'
                        : motive.id === 'college'
                          ? 'BA / B.Sc Physical & Human Geography Models'
                          : motive.id === 'competitive'
                            ? 'UPSC Prelims, GS-1 & SSC High-Yield Geography'
                            : 'All Geography Graphs, Figures & Branded PDFs';

                    return (
                      <button
                        key={`geo-motive-${motive.id}`}
                        type="button"
                        onClick={() => {
                          setGeoMotive(motive.id);
                          setSelectedGeoItemId(null);
                          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                        }}
                        className={compactCardClass(false)}
                      >
                        <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                          <span className={compactIconBoxClass(false, motive.accent)}>
                            <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                          </span>
                          <span className={compactCountClass(false)}>
                            {countForMotive} {countForMotive === 1 ? 'Item' : 'Items'}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                          {motive.id === 'all' ? 'All Geography Figures & Graphs' : motive.title}
                        </h3>
                        <p className={compactSubtitleClass(false)}>{subtitleText}</p>
                      </button>
                    );
                  })}
              </div>
            )
          ) : availableGeoItems.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
              No Geography figures are currently available for this level.
            </div>
          ) : !activeGeoItem ? (
            <>
              {/* Group 1: Interactive Geography Graphs */}
              {geoInteractiveGraphs.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-display font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Interactive Geography Graphs (Sliders &amp; Selectors)
                  </div>
                  <div className={COMPACT_GRID_2COL}>
                    {geoInteractiveGraphs.map((item) => {
                      const Icon =
                        GEOGRAPHY_CARD_ICONS[
                          item.plotterPreset as keyof typeof GEOGRAPHY_CARD_ICONS
                        ] ?? Globe2;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedGeoItemId(item.id);
                            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                          }}
                          className={compactCardClass(false)}
                        >
                          <div className="w-full flex items-start justify-between gap-2 mb-2">
                            <span
                              className={compactIconBoxClass(
                                false,
                                'text-sky-600 dark:text-sky-400'
                              )}
                            >
                              <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </span>
                            <span className={compactCountClass(false)}>Interactive Graph</span>
                          </div>
                          <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                            {item.title}
                          </h3>
                          <p className={compactSubtitleClass(false)}>{item.subtitle}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Group 2: Structured Geography Figures & Diagrams */}
              {geoStructuredFigures.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-display font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Structured Geography Figures &amp; Diagrams (Web Viewer + Branded PDF)
                  </div>
                  <div className={COMPACT_GRID_2COL_RESPONSIVE}>
                    {geoStructuredFigures.map((item) => {
                      const Icon =
                        GEOGRAPHY_CARD_ICONS[
                          item.plotterPreset as keyof typeof GEOGRAPHY_CARD_ICONS
                        ] ?? Globe2;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedGeoItemId(item.id);
                            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                          }}
                          className={compactCardClass(false)}
                        >
                          <div className="w-full flex items-start justify-between gap-2 mb-2">
                            <span
                              className={compactIconBoxClass(
                                false,
                                'text-emerald-600 dark:text-emerald-400'
                              )}
                            >
                              <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </span>
                            <span className={compactCountClass(false)}>
                              {item.isUserAdded ? 'Custom Figure' : 'Figure + PDF'}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                            {item.title}
                          </h3>
                          <p className={compactSubtitleClass(false)}>{item.subtitle}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Active Geography Interactive Viewer (replaces selector grids cleanly) */
            <div className="space-y-4">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGeoItemId(null);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  className={COMPACT_BACK_BTN_CLASS}
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>All Geography Figures</span>
                </button>
              </div>
              <GeographyVisualViewer
                key={activeGeoItem.id}
                item={activeGeoItem}
                selectedMotive={geoMotive}
                allNoteLens={geoAllNoteLens}
                onChangeAllNoteLens={setGeoAllNoteLens}
              />
            </div>
          )}
        </div>
      ) : (
        /* === TAB 2, SCIENCE & BIOLOGY DIAGRAMS (Clean Selector -> Replaced Hotspot / 3D Workspace) === */
        scienceDiagramCount === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            No Science &amp; Biology hotspot diagrams are currently published.
          </div>
        ) : activeScienceCustomItem ? (
          <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedScienceCustomId(null);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  className={COMPACT_BACK_BTN_CLASS}
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>All Science Diagrams</span>
                </button>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                    {activeScienceCustomItem.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {activeScienceCustomItem.subtitle}
                  </p>
                </div>
              </div>
              {activeScienceCustomItem.externalUrl &&
                isSafeHttpUrl(activeScienceCustomItem.externalUrl) && (
                  <a
                    href={activeScienceCustomItem.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                  >
                    <span>Open External Lab</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
            </div>

            <Model3dViewer
              key={activeScienceCustomItem.id}
              url={activeScienceCustomItem.model3dUrl}
              title={activeScienceCustomItem.title}
              posterUrl={activeScienceCustomItem.diagramImageUrl}
              fallback={
                activeScienceCustomItem.diagramImageUrl &&
                isSafeHttpUrl(activeScienceCustomItem.diagramImageUrl) ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 flex flex-col items-center">
                    <img
                      src={activeScienceCustomItem.diagramImageUrl}
                      alt={activeScienceCustomItem.title}
                      className="max-h-[420px] w-auto rounded-lg object-contain border border-slate-200 dark:border-slate-700 bg-white"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <GraphSimulatorCanvas
                    key={activeScienceCustomItem.id}
                    templateId={activeScienceCustomItem.plotterPreset}
                  />
                )
              }
            />

            {(activeScienceCustomItem.generalNote ||
              activeScienceCustomItem.schoolNote ||
              activeScienceCustomItem.competitiveNote) && (
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeScienceCustomItem.generalNote ||
                    activeScienceCustomItem.schoolNote ||
                    activeScienceCustomItem.competitiveNote}
                </p>
              </div>
            )}
          </div>
        ) : !diagramMode ? (
          <div className={COMPACT_GRID_2COL}>
            {showHeartDiagram && (
              <button
                type="button"
                onClick={() => handleDiagramSwitch('heart')}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-rose-600 dark:text-rose-400')}>
                    <HeartPulse className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>7 Hotspots</span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {ui.lab.heartDiagramBtn}
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Double circulation, chambers &amp; blood flow
                </p>
              </button>
            )}

            {showPlantDiagram && (
              <button
                type="button"
                onClick={() => handleDiagramSwitch('plant')}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span
                    className={compactIconBoxClass(false, 'text-emerald-600 dark:text-emerald-400')}
                  >
                    <Leaf className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>6 Organelles</span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {ui.lab.plantDiagramBtn}
                </h3>
                <p className={compactSubtitleClass(false)}>
                  Chloroplast photosynthesis &amp; sunlight simulator
                </p>
              </button>
            )}

            {customScience3dModels.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setDiagramMode(null);
                  setSelectedScienceCustomId(item.id);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className={compactCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={compactIconBoxClass(false, 'text-sky-600 dark:text-sky-400')}>
                    <FlaskConical className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className={compactCountClass(false)}>
                    {item.formulaLabel || '3D Model'}
                  </span>
                </div>
                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {item.title}
                </h3>
                <p className={compactSubtitleClass(false)}>{item.subtitle}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-slate-800 mb-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDiagramMode(null);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  className={COMPACT_BACK_BTN_CLASS}
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>All Science Diagrams</span>
                </button>
                <div className="text-sm font-display font-bold text-[#102A56] dark:text-white">
                  {diagramMode === 'heart' ? ui.lab.heartDiagramBtn : ui.lab.plantDiagramBtn}
                </div>
              </div>

            {diagramMode === 'heart' ? (
              <button
                type="button"
                onClick={() => setAnimateFlow((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2563EB]"
              >
                {animateFlow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{animateFlow ? ui.lab.pauseFlow : ui.lab.resumeFlow}</span>
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <label htmlFor="sunlight-slider" className="text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>{ui.lab.sunlightLabel}: {sunlightPct}%</span>
                </label>
                <input
                  id="sunlight-slider"
                  type="range"
                  min={10}
                  max={100}
                  value={sunlightPct}
                  onChange={(e) => setSunlightPct(Number(e.target.value))}
                  className="w-28 sm:w-36 accent-amber-500"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Interactive Diagram Stage (7 cols) */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4">
                {diagramMode === 'heart' ? (
                  <svg
                    viewBox="0 0 480 340"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Interactive Human Heart Double Circulation Diagram with clickable hotspots"
                  >
                    {/* Subtle Background Reference Labels */}
                    <text x="20" y="26" fontSize="11" fontWeight="600" className="fill-sky-700 dark:fill-sky-400">
                      Deoxygenated (Right Side)
                    </text>
                    <text x="460" y="26" textAnchor="end" fontSize="11" fontWeight="600" className="fill-rose-700 dark:fill-rose-400">
                      Oxygenated (Left Side)
                    </text>

                    {/* Superior Vena Cava */}
                    <path d="M 118 35 L 118 112 L 154 112 L 154 35 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
                    {/* Pulmonary Artery */}
                    <path
                      d="M 190 175 C 190 95, 200 72, 260 68 L 260 92 C 220 96, 214 112, 214 175 Z"
                      fill="#7DD3FC"
                      stroke="#0284C7"
                      strokeWidth="2"
                    />
                    {/* Aorta Arch */}
                    <path
                      d="M 248 165 C 248 75, 262 42, 314 50 C 344 55, 355 82, 355 110 L 330 110 C 330 92, 322 76, 305 74 C 280 71, 272 95, 272 165 Z"
                      fill="#FCA5A5"
                      stroke="#DC2626"
                      strokeWidth="2"
                    />
                    {/* Pulmonary Veins */}
                    <path d="M 358 115 L 430 115 L 430 144 L 358 144 Z" fill="#FECACA" stroke="#DC2626" strokeWidth="2" />

                    {/* Outer Heart Muscle Contour */}
                    <path
                      d="M 115 118 C 98 165, 118 258, 232 308 C 346 268, 376 175, 355 118 C 330 98, 280 100, 238 118 C 196 100, 140 98, 115 118 Z"
                      fill="#FFFFFF"
                      className="dark:fill-[#111C33]"
                      stroke="#102A56"
                      strokeWidth="3"
                    />

                    {/* Right Atrium & Ventricle Chambers */}
                    <path
                      d="M 122 125 C 122 108, 224 108, 224 126 L 224 172 L 124 172 Z"
                      fill="#E0F2FE"
                      stroke="#0284C7"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M 126 178 L 224 178 L 224 282 C 166 254, 134 218, 126 178 Z"
                      fill="#BAE6FD"
                      stroke="#0284C7"
                      strokeWidth="1.8"
                    />

                    {/* Left Atrium & Ventricle Chambers */}
                    <path
                      d="M 248 126 C 248 108, 348 108, 348 125 L 346 172 L 248 172 Z"
                      fill="#FEE2E2"
                      stroke="#DC2626"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M 248 178 L 344 178 C 336 226, 298 266, 248 286 Z"
                      fill="#FECACA"
                      stroke="#DC2626"
                      strokeWidth="2.5"
                    />

                    {/* Muscular Septum */}
                    <rect x="226" y="138" width="20" height="156" rx="8" fill="#14B8A6" fillOpacity="0.3" stroke="#0F766E" strokeWidth="1.8" />

                    {/* Animated Circulation Flow Paths */}
                    <path
                      d="M 136 42 L 136 145 L 175 232 L 204 115 L 254 80"
                      fill="none"
                      stroke="#0284C7"
                      strokeWidth="2.5"
                      className={animateFlow ? 'animate-flow-line' : ''}
                    />
                    <path
                      d="M 420 130 L 312 135 L 298 238 L 266 105 L 315 62"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="2.5"
                      className={animateFlow ? 'animate-flow-line' : ''}
                    />

                    {/* Clickable Hotspots */}
                    {HEART_HOTSPOTS.map((spot) => {
                      const isActive = spot.id === activeHotspot.id;
                      return (
                        <g
                          key={spot.id}
                          onClick={() => setSelectedHotspotId(spot.id)}
                          role="button"
                          tabIndex={0}
                          aria-label={`Inspect ${spot.title}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedHotspotId(spot.id);
                            }
                          }}
                          className="cursor-pointer"
                        >
                          {isActive && (
                            <circle
                              cx={spot.x}
                              cy={spot.y}
                              r={19}
                              fill={spot.accent}
                              fillOpacity={0.22}
                            />
                          )}
                          <circle
                            cx={spot.x}
                            cy={spot.y}
                            r={13}
                            fill={isActive ? spot.accent : '#102A56'}
                            stroke="#FFFFFF"
                            strokeWidth="2.2"
                          />
                          <text
                            x={spot.x}
                            y={spot.y + 4}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="#FFFFFF"
                            className="font-mono pointer-events-none"
                          >
                            {spot.num}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  /* Plant Cell & Photosynthesis Diagram */
                  <svg
                    viewBox="0 0 480 340"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Interactive Plant Cell and Chloroplast Photosynthesis Diagram with clickable hotspots"
                  >
                    {/* Light Rays proportional to sunlightPct */}
                    <g opacity={Math.max(0.18, sunlightPct / 100)}>
                      <line x1="25" y1="20" x2="132" y2="95" stroke="#F59E0B" strokeWidth="3" className="animate-flow-line" />
                      <line x1="55" y1="12" x2="155" y2="85" stroke="#F59E0B" strokeWidth="2.5" className="animate-flow-line" />
                      <text x="16" y="48" fontSize="10" fontWeight="600" fill="#D97706">
                        Sunlight ({sunlightPct}%)
                      </text>
                    </g>

                    {/* Outer Rigid Cellulose Cell Wall (Hexagonal rounded) */}
                    <polygon
                      points="96,42 384,42 442,170 384,302 96,302 38,170"
                      fill="#CCFBF1"
                      className="dark:fill-[#134E4A]/40"
                      stroke="#0F766E"
                      strokeWidth="6"
                      strokeLinejoin="round"
                    />
                    {/* Inner Plasma Membrane */}
                    <polygon
                      points="105,54 375,54 426,170 375,290 105,290 54,170"
                      fill="#F0FDFA"
                      className="dark:fill-[#0F1E3A]"
                      stroke="#4F46E5"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />

                    {/* Large Central Vacuole */}
                    <path
                      d="M 192 142 C 218 118, 336 120, 344 176 C 350 232, 315 266, 250 264 C 194 262, 172 195, 192 142 Z"
                      fill="#BAE6FD"
                      fillOpacity="0.65"
                      stroke="#0284C7"
                      strokeWidth="2"
                    />
                    <text x="268" y="232" textAnchor="middle" fontSize="10" fontWeight="600" className="fill-sky-800 dark:fill-sky-300">
                      Central Vacuole
                    </text>

                    {/* Chloroplasts (with grana stacks) */}
                    <g>
                      <ellipse cx="152" cy="112" rx="34" ry="18" fill="#10B981" stroke="#065F46" strokeWidth="2" />
                      <line x1="138" y1="106" x2="138" y2="118" stroke="#ECFDF5" strokeWidth="3" />
                      <line x1="152" y1="104" x2="152" y2="120" stroke="#ECFDF5" strokeWidth="3" />
                      <line x1="166" y1="106" x2="166" y2="118" stroke="#ECFDF5" strokeWidth="3" />
                    </g>
                    <g>
                      <ellipse cx="268" cy="84" rx="28" ry="14" fill="#10B981" stroke="#065F46" strokeWidth="1.8" />
                      <line x1="258" y1="79" x2="258" y2="89" stroke="#ECFDF5" strokeWidth="2.5" />
                      <line x1="274" y1="79" x2="274" y2="89" stroke="#ECFDF5" strokeWidth="2.5" />
                    </g>

                    {/* Nucleus & Nucleolus */}
                    <circle cx="374" cy="116" r="32" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.2" />
                    <circle cx="378" cy="113" r="11" fill="#2563EB" fillOpacity="0.7" />

                    {/* Mitochondria */}
                    <g>
                      <ellipse cx="158" cy="266" rx="28" ry="14" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                      <path d="M 138 266 Q 145 258, 152 266 T 166 266 T 178 266" fill="none" stroke="#B45309" strokeWidth="1.8" />
                    </g>

                    {/* Dynamic Oxygen Output Readout */}
                    <text x="16" y="324" fontSize="11" fontWeight="600" className="fill-emerald-700 dark:fill-emerald-400 font-mono">
                      O₂ & Glucose Yield: {Math.round(sunlightPct * 0.94)}% ({photosynthesisRateLabel})
                    </text>

                    {/* Hotspots */}
                    {PLANT_CELL_HOTSPOTS.map((spot) => {
                      const isActive = spot.id === activeHotspot.id;
                      return (
                        <g
                          key={spot.id}
                          onClick={() => setSelectedHotspotId(spot.id)}
                          role="button"
                          tabIndex={0}
                          aria-label={`Inspect ${spot.title}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedHotspotId(spot.id);
                            }
                          }}
                          className="cursor-pointer"
                        >
                          {isActive && (
                            <circle cx={spot.x} cy={spot.y} r={19} fill={spot.accent} fillOpacity={0.25} />
                          )}
                          <circle
                            cx={spot.x}
                            cy={spot.y}
                            r={13}
                            fill={isActive ? spot.accent : '#102A56'}
                            stroke="#FFFFFF"
                            strokeWidth="2.2"
                          />
                          <text
                            x={spot.x}
                            y={spot.y + 4}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="#FFFFFF"
                            className="font-mono pointer-events-none"
                          >
                            {spot.num}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>
              <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                {ui.lab.clickMarkerHint}
              </p>
            </div>

            {/* Right Concept Inspector Deck (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Selected Hotspot Detail Card */}
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-lg text-white font-mono text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: activeHotspot.accent }}
                  >
                    {activeHotspot.num}
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white leading-snug">
                    {activeHotspot.title}
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeHotspot.role}
                </p>

                <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-2 text-xs text-[#0F766E] dark:text-[#5EEAD4]">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">{activeHotspot.examTip}</span>
                </div>
              </div>

              {/* Numbered Index Buttons for Easy Mobile & Keyboard Exploration */}
              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{ui.lab.allStructuresLabel} ({currentHotspots.length})</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                  {currentHotspots.map((spot) => {
                    const isActive = spot.id === activeHotspot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => setSelectedHotspotId(spot.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-2.5 ${
                          isActive
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-50 dark:bg-[#0B1324] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-bold tabular-nums w-5 text-center ${
                            isActive ? 'text-blue-100' : 'text-[#2563EB] dark:text-[#60A5FA]'
                          }`}
                        >
                          {spot.num}.
                        </span>
                        <span className="truncate">{spot.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          </div>
        )
      )}
    </section>
  );
};
