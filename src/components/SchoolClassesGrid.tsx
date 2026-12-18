import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  ClipboardList,
  Clock,
  FileClock,
  FileText,
  GraduationCap,
  Landmark,
  Languages,
  Layers,
  LineChart,
  ListChecks,
} from 'lucide-react';
import { InlineResultsList } from './InlineResultsList';
import { SectionEmptyState } from './SectionEmptyState';
import { BreadcrumbSegment, ViewNavHeader } from './ViewNavHeader';
import {
  ACADEMIC_STREAMS,
  getSchoolClassSubjects,
  hasSchoolClassInteractiveGraphs,
  hasSchoolStreamInteractiveGraphs,
  hasSchoolSubjectInteractiveGraphs,
  isNcertSharedBookMaterial,
  isSeniorSecondaryClass,
  materialMatchesSchoolBoard,
  NCERT_CURRICULUM_NAME,
  normalizeSchoolBoardName,
  resolveMaterialStream,
  SCHOOL_BOARD_OPTIONS,
  SCHOOL_CLASS_LEVELS,
  STREAM_SUBJECTS_MAP,
  subjectMatchesFilter,
} from '../data/defaultData';
import { formatClassLabel, UIStrings } from '../data/translations';
import {
  AcademicStream,
  ExamResultItem,
  SchoolMaterialCardId,
  StudyMaterial,
  StudyMedium,
  UILanguage,
} from '../types';

export function matchesSchoolMaterialCard(
  material: StudyMaterial,
  cardId: SchoolMaterialCardId
): boolean {
  switch (cardId) {
    case 'books':
      return material.resourceType === 'Books / Textbooks';
    case 'notes':
      return (
        material.resourceType === 'Notes' ||
        material.resourceType === 'Revision Guide' ||
        material.resourceType === 'Formula Sheet'
      );
    case 'pyq':
      return material.resourceType === 'PYQ';
    case 'sample-papers':
      return material.resourceType === 'Sample Paper';
    case 'syllabus':
      return material.resourceType === 'Syllabus & Blueprint';
    case 'board-results':
      return false;
  }
}

export function matchesSchoolBoardResult(
  result: ExamResultItem,
  classLevel: string,
  boardName?: string
): boolean {
  if (result.category !== 'School Board') return false;
  if (boardName && boardName !== 'All') {
    if (normalizeSchoolBoardName(result.boardOrExam) !== normalizeSchoolBoardName(boardName)) {
      return false;
    }
  }
  if (!classLevel || classLevel === 'All') return true;
  const target = classLevel.trim().toLowerCase();
  const rClass = (result.classLevel || '').trim().toLowerCase();
  if (rClass === target) return true;
  const numMatch = target.match(/\b(\d{1,2})\b/);
  if (numMatch) {
    const num = numMatch[1];
    const tokenRegex = new RegExp(`\\b${num}(?:th)?\\b`, 'i');
    if (tokenRegex.test(rClass)) return true;
  }
  return false;
}

const ALL_SCHOOL_MEDIUMS: readonly StudyMedium[] = [
  'English',
  'Hindi',
] as const;

const MEDIUM_CARD_META: Record<
  StudyMedium,
  { title: string; subtitle: string; accent: string }
> = {
  English: {
    title: 'English Medium',
    subtitle: 'NCERT books, chapter notes & exam papers in English',
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  Hindi: {
    title: 'Hindi Medium (हिंदी माध्यम)',
    subtitle: 'हिंदी माध्यम पुस्तकें, अध्याय नोट्स और प्रश्न पत्र',
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
};

const MATERIAL_TYPE_CARDS: Array<{
  id: SchoolMaterialCardId;
  icon: React.ComponentType<{ className?: string }>;
  iconAccent: string;
}> = [
  {
    id: 'syllabus',
    icon: ListChecks,
    iconAccent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    id: 'books',
    icon: BookOpen,
    iconAccent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'notes',
    icon: FileText,
    iconAccent: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'sample-papers',
    icon: ClipboardList,
    iconAccent: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'pyq',
    icon: FileClock,
    iconAccent: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'board-results',
    icon: Award,
    iconAccent: 'text-rose-600 dark:text-rose-400',
  },
];

interface DynamicBookGroup {
  bookKey: string;
  bookTitle: string;
  subject: string;
  chapters: StudyMaterial[];
  hasSharedNcert: boolean;
}

interface SchoolClassesGridProps {
  ui: UIStrings;
  language?: UILanguage;
  selectedClass: string;
  selectedBoard?: string;
  selectedMedium?: 'All' | StudyMedium;
  selectedStream?: 'All' | AcademicStream;
  selectedMaterialType?: 'All' | SchoolMaterialCardId;
  selectedSubject?: string;
  classCounts: Record<string, number>;
  schoolMaterials?: StudyMaterial[];
  schoolResults?: ExamResultItem[];
  showEmptySections: boolean;
  onSelectClass: (classLevel: string) => void;
  onSelectBoard?: (boardName: string) => void;
  onSelectMedium?: (medium: 'All' | StudyMedium) => void;
  onSelectStream?: (stream: 'All' | AcademicStream) => void;
  onSelectMaterialType?: (typeId: 'All' | SchoolMaterialCardId) => void;
  onSelectSubject?: (subject: string) => void;
  onOpenChapterReader?: (chapter: StudyMaterial, bookChapters: StudyMaterial[]) => void;
  onOpenResultDetail?: (item: ExamResultItem) => void;
  onOpenBoardResultsHub?: (boardName: string, classLevel: string) => void;
  onOpenClassGraphs?: (
    classLevel: string,
    subject?: string,
    stream?: 'All' | AcademicStream
  ) => void;
  onResetCategory?: () => void;
  registerStepBack?: (fn: (() => boolean) | null) => void;
  variant?: 'section' | 'drawer';
}

export const SchoolClassesGrid: React.FC<SchoolClassesGridProps> = ({
  ui,
  selectedClass,
  selectedBoard = 'All',
  selectedMedium = 'All',
  selectedStream = 'All',
  selectedMaterialType = 'All',
  selectedSubject = 'All',
  classCounts,
  schoolMaterials = [],
  schoolResults = [],
  showEmptySections,
  onSelectClass,
  onSelectBoard,
  onSelectMedium,
  onSelectStream,
  onSelectMaterialType,
  onSelectSubject,
  onOpenChapterReader,
  onOpenResultDetail,
  onOpenBoardResultsHub,
  onOpenClassGraphs,
  onResetCategory,
  registerStepBack,
  variant = 'section',
}) => {
  const isDrawer = variant === 'drawer';
  const isSenior = isSeniorSecondaryClass(selectedClass);
  const classHasGraphs = hasSchoolClassInteractiveGraphs(selectedClass);
  const [selectedBookKey, setSelectedBookKey] = useState<string | null>(null);

  // Reset selected dynamic book whenever upper navigation steps change
  useEffect(() => {
    setSelectedBookKey(null);
  }, [selectedClass, selectedBoard, selectedMedium, selectedStream, selectedMaterialType]);

  // Register internal Book -> Material Type step-back for hardware/browser Back button
  useEffect(() => {
    if (isDrawer || !registerStepBack) return;
    registerStepBack(() => {
      if (selectedBookKey) {
        setSelectedBookKey(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return true;
      }
      return false;
    });
    return () => registerStepBack(null);
  }, [isDrawer, registerStepBack, selectedBookKey]);

  // === STEP 1: Classes with 1+ published files/results OR active interactive graphs ===
  const classEntries = useMemo(() => {
    return SCHOOL_CLASS_LEVELS.map((cls) => {
      const clsMats = schoolMaterials.filter((m) => m.classLevel === cls);
      const clsRes = schoolResults.filter((r) => matchesSchoolBoardResult(r, cls));
      const materialCount = clsMats.length || (classCounts[cls] ?? 0);
      const totalItems = materialCount + clsRes.length;
      const hasGraphs = hasSchoolClassInteractiveGraphs(cls);
      const boardsSet = new Set<string>([
        ...clsMats.map((m) => normalizeSchoolBoardName(m.boardOrExam)),
        ...clsRes.map((r) => normalizeSchoolBoardName(r.boardOrExam)),
      ]);
      if (hasGraphs) {
        boardsSet.add(NCERT_CURRICULUM_NAME);
      }
      const mediumsSet = new Set<StudyMedium>(clsMats.map((m) => m.medium));
      return {
        cls,
        materialCount,
        resultCount: clsRes.length,
        totalItems,
        hasGraphs,
        boardCount: boardsSet.size,
        mediums: Array.from(mediumsSet),
      };
    }).filter((entry) => showEmptySections || entry.totalItems > 0 || entry.hasGraphs);
  }, [schoolMaterials, schoolResults, classCounts, showEmptySections]);

  // Materials for the selected class
  const classMaterials = useMemo(
    () =>
      selectedClass !== 'All'
        ? schoolMaterials.filter((m) => m.classLevel === selectedClass)
        : [],
    [schoolMaterials, selectedClass]
  );

  // Results for the selected class
  const classResults = useMemo(
    () =>
      selectedClass !== 'All'
        ? schoolResults.filter((r) => matchesSchoolBoardResult(r, selectedClass))
        : [],
    [schoolResults, selectedClass]
  );

  // === STEP 2: Structured 8-Option Board / Curriculum Grid ===
  // Strict auto-hide: publicly show ONLY boards with 1+ direct published items/results for this class.
  // In Preview Mode, show all 8 canonical boards.
  const boardEntries = useMemo(() => {
    if (selectedClass === 'All') return [];
    return SCHOOL_BOARD_OPTIONS.map((opt) => {
      const directMats = classMaterials.filter((m) =>
        materialMatchesSchoolBoard(m, opt.name, false)
      );
      const sharedNcertMats =
        opt.name === NCERT_CURRICULUM_NAME
          ? []
          : classMaterials.filter((m) => isNcertSharedBookMaterial(m));
      const matchingRes = classResults.filter((r) =>
        matchesSchoolBoardResult(r, selectedClass, opt.name)
      );
      const directCount = directMats.length + matchingRes.length;
      const combinedCount = directMats.length + sharedNcertMats.length + matchingRes.length;
      const hasGraphs = opt.name === NCERT_CURRICULUM_NAME && classHasGraphs;
      return {
        ...opt,
        directMaterialCount: directMats.length,
        sharedNcertCount: sharedNcertMats.length,
        resultCount: matchingRes.length,
        directCount,
        combinedCount,
        hasGraphs,
      };
    }).filter((entry) => showEmptySections || entry.directCount > 0 || entry.hasGraphs);
  }, [selectedClass, classMaterials, classResults, showEmptySections, classHasGraphs]);

  // All materials for selected Class + Board (automatically includes shared NCERT books!)
  const boardAllMediumMaterials = useMemo(() => {
    if (selectedClass === 'All' || selectedBoard === 'All') return [];
    return classMaterials.filter((m) => materialMatchesSchoolBoard(m, selectedBoard, true));
  }, [classMaterials, selectedClass, selectedBoard]);

  // Board Results for selected Class + Board
  const boardMatchingResults = useMemo(() => {
    if (selectedClass === 'All' || selectedBoard === 'All') return [];
    return classResults.filter((r) => matchesSchoolBoardResult(r, selectedClass, selectedBoard));
  }, [classResults, selectedClass, selectedBoard]);

  // === STEP 3: Study Medium Options for selected Class + Board (including shared NCERT books) ===
  const mediumEntries = useMemo(() => {
    if (selectedClass === 'All' || selectedBoard === 'All') return [];
    return ALL_SCHOOL_MEDIUMS.map((med) => {
      const mats = boardAllMediumMaterials.filter((m) => m.medium === med);
      const booksCount = mats.filter((m) => matchesSchoolMaterialCard(m, 'books')).length;
      return {
        medium: med,
        count: mats.length,
        booksCount,
        ...MEDIUM_CARD_META[med],
      };
    }).filter((entry) => showEmptySections || entry.count > 0);
  }, [selectedClass, selectedBoard, boardAllMediumMaterials, showEmptySections]);

  // If a Board has 0 medium-tagged study materials yet (only Results and/or Interactive Graphs), skip Step 3 cleanly
  const shouldSkipMediumStep =
    selectedClass !== 'All' &&
    selectedBoard !== 'All' &&
    mediumEntries.length === 0 &&
    (boardMatchingResults.length > 0 || classHasGraphs);

  // Materials scoped to selected Class + Board + Medium (including shared NCERT books)
  const boardMaterials = useMemo(() => {
    if (selectedClass === 'All' || selectedBoard === 'All') return [];
    if (selectedMedium === 'All') return boardAllMediumMaterials;
    return boardAllMediumMaterials.filter((m) => m.medium === selectedMedium);
  }, [boardAllMediumMaterials, selectedClass, selectedBoard, selectedMedium]);

  // Streams for Class 11 & 12 inside Step 4
  const streamCounts = useMemo(() => {
    const counts: Record<AcademicStream, number> = {
      Science: 0,
      Commerce: 0,
      Arts: 0,
    };
    if (!isSenior) return counts;
    for (const m of boardMaterials) {
      const st = resolveMaterialStream(m);
      if (st) {
        counts[st] += 1;
      } else {
        for (const streamName of ACADEMIC_STREAMS) {
          if (STREAM_SUBJECTS_MAP[streamName].some((s) => subjectMatchesFilter(m.subject, s))) {
            counts[streamName] += 1;
          }
        }
      }
    }
    return counts;
  }, [boardMaterials, isSenior]);

  const visibleStreams = useMemo(
    () =>
      isSenior
        ? ACADEMIC_STREAMS.filter(
            (st) =>
              showEmptySections ||
              streamCounts[st] > 0 ||
              hasSchoolStreamInteractiveGraphs(selectedClass, st)
          )
        : [],
    [isSenior, showEmptySections, streamCounts, selectedClass]
  );

  // Materials scoped to Class + Board + Medium + Stream
  const streamScopedBoardMaterials = useMemo(() => {
    if (!isSenior || selectedStream === 'All') return boardMaterials;
    return boardMaterials.filter((m) => {
      const matStream = resolveMaterialStream(m);
      if (matStream) return matStream === selectedStream;
      return STREAM_SUBJECTS_MAP[selectedStream].some((s) =>
        subjectMatchesFilter(m.subject, s)
      );
    });
  }, [boardMaterials, isSenior, selectedStream]);

  // === STEP 4B: Subject Selection Entries (ALWAYS shown after Medium/Stream BEFORE Material Types) ===
  const subjectCardEntries = useMemo(() => {
    if (selectedClass === 'All' || selectedBoard === 'All') return [];

    const baseSubjects =
      isSenior && selectedStream !== 'All'
        ? STREAM_SUBJECTS_MAP[selectedStream]
        : getSchoolClassSubjects(selectedClass);

    const extraSubjects = Array.from(
      new Set(streamScopedBoardMaterials.map((m) => m.subject))
    ).filter((sub) => !baseSubjects.some((b) => subjectMatchesFilter(sub, b)));

    return [...baseSubjects, ...extraSubjects]
      .map((subj) => ({
        subject: subj,
        count: streamScopedBoardMaterials.filter((m) => subjectMatchesFilter(m.subject, subj))
          .length,
        hasGraphs: hasSchoolSubjectInteractiveGraphs(selectedClass, subj),
      }))
      .filter((entry) => showEmptySections || entry.count > 0 || entry.hasGraphs);
  }, [
    selectedClass,
    selectedBoard,
    isSenior,
    selectedStream,
    streamScopedBoardMaterials,
    showEmptySections,
  ]);

  // Materials scoped to Class + Board + Medium + Stream + Selected Subject
  const subjectScopedMaterials = useMemo(() => {
    if (selectedSubject === 'All') return streamScopedBoardMaterials;
    return streamScopedBoardMaterials.filter((m) => subjectMatchesFilter(m.subject, selectedSubject));
  }, [streamScopedBoardMaterials, selectedSubject]);

  // === STEP 4C: 6 Material Type Cards scoped to the Selected Subject ===
  const visibleMaterialTypeCards = useMemo(() => {
    if (selectedClass === 'All' || selectedBoard === 'All') return [];
    return MATERIAL_TYPE_CARDS.map((card) => {
      const count =
        card.id === 'board-results'
          ? boardMatchingResults.length
          : subjectScopedMaterials.filter((m) => matchesSchoolMaterialCard(m, card.id)).length;
      return { ...card, count };
    }).filter((entry) => showEmptySections || entry.count > 0);
  }, [
    selectedClass,
    selectedBoard,
    boardMatchingResults,
    subjectScopedMaterials,
    showEmptySections,
  ]);

  // Materials matching the selected Subject + Material Type card
  const materialTypeScopedMaterials = useMemo(() => {
    if (selectedMaterialType === 'board-results') return [];
    if (selectedMaterialType === 'All') return subjectScopedMaterials;
    return subjectScopedMaterials.filter((m) =>
      matchesSchoolMaterialCard(m, selectedMaterialType)
    );
  }, [subjectScopedMaterials, selectedMaterialType]);

  // === DYNAMIC BOOK GROUPING (Books & NCERT + Chapter Notes) ===
  // Zero hardcoded book titles — derived 100% from published materials with `bookTitle`
  const isBookCapableType =
    selectedMaterialType === 'books' || selectedMaterialType === 'notes';

  const dynamicBookGroups = useMemo<DynamicBookGroup[]>(() => {
    if (!isBookCapableType) return [];
    const map = new Map<string, DynamicBookGroup>();
    const normalizedSelectedBoard = normalizeSchoolBoardName(selectedBoard);

    for (const m of materialTypeScopedMaterials) {
      const rawBook = m.bookTitle?.trim();
      if (!rawBook) continue;
      const key = rawBook.toLowerCase();
      const existing = map.get(key);
      const isInheritedNcert =
        normalizedSelectedBoard !== NCERT_CURRICULUM_NAME && isNcertSharedBookMaterial(m);

      if (existing) {
        existing.chapters.push(m);
        if (isInheritedNcert) existing.hasSharedNcert = true;
      } else {
        map.set(key, {
          bookKey: key,
          bookTitle: rawBook,
          subject: m.subject,
          chapters: [m],
          hasSharedNcert: isInheritedNcert,
        });
      }
    }

    const groups = Array.from(map.values());
    for (const grp of groups) {
      grp.chapters.sort((a, b) => {
        const numA = a.chapterNumber ?? Number.MAX_SAFE_INTEGER;
        const numB = b.chapterNumber ?? Number.MAX_SAFE_INTEGER;
        if (numA !== numB) return numA - numB;
        return (a.chapterTitle || a.title).localeCompare(b.chapterTitle || b.title);
      });
    }
    return groups.sort((a, b) => a.bookTitle.localeCompare(b.bookTitle));
  }, [isBookCapableType, materialTypeScopedMaterials, selectedBoard]);

  const activeBookGroup = useMemo(
    () =>
      selectedBookKey
        ? dynamicBookGroups.find((g) => g.bookKey === selectedBookKey) ?? null
        : null,
    [dynamicBookGroups, selectedBookKey]
  );

  if (classEntries.length === 0) {
    return null;
  }

  // Active Step Determination:
  // Step 1: Select Class
  // Step 2: Select Board / Curriculum (8 canonical options)
  // Step 3: Select Study Medium (English Medium / Hindi Medium / etc.)
  // Step 4: Material Type Cards -> Dynamic Books -> Numbered Chapters -> Web Reader
  const currentStep: 1 | 2 | 3 | 4 =
    selectedClass === 'All'
      ? 1
      : selectedBoard === 'All'
        ? 2
        : selectedMedium === 'All' && !shouldSkipMediumStep
          ? 3
          : 4;

  const formatFileCount = (count: number) =>
    count > 0
      ? `${count} ${count === 1 ? ui.schoolClasses.fileSingular : ui.schoolClasses.filePlural}`
      : ui.schoolClasses.emptyHint;

  const formatResultCount = (count: number) =>
    `${count} ${count === 1 ? ui.schoolClasses.resultSingular : ui.schoolClasses.resultPlural}`;

  const formatChapterCount = (count: number) =>
    `${count} ${count === 1 ? ui.schoolClasses.chapterSingular : ui.schoolClasses.chapterPlural}`;

  const homepageCardClass = (isSelected: boolean) =>
    `group text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-150 flex flex-col justify-start min-h-[104px] sm:min-h-[112px] active:scale-[0.98] ${
      isSelected
        ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-sm'
        : 'bg-white dark:bg-[#111C33] border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-[#102A56] dark:text-white'
    }`;

  const homepageIconBoxClass = (isSelected: boolean, accentClass: string) =>
    `w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
      isSelected
        ? 'bg-white/15 text-white'
        : `bg-[#F8FAFC] dark:bg-[#0B1324] ${accentClass} group-hover:bg-[#2563EB]/10`
    }`;

  const backButtonClass =
    'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap shrink-0 min-h-[38px] active:scale-[0.98]';

  const handleStepBack = () => {
    if (activeBookGroup) {
      setSelectedBookKey(null);
      if (!isDrawer) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      return;
    }
    if (selectedMaterialType !== 'All' && onSelectMaterialType) {
      onSelectMaterialType('All');
      return;
    }
    if (selectedSubject !== 'All' && onSelectSubject) {
      onSelectSubject('All');
      return;
    }
    if (selectedStream !== 'All' && onSelectStream) {
      onSelectStream('All');
      return;
    }
    if (currentStep === 4 && !shouldSkipMediumStep && onSelectMedium) {
      setSelectedBookKey(null);
      onSelectMaterialType?.('All');
      onSelectSubject?.('All');
      onSelectMedium('All');
      return;
    }
    if (selectedBoard !== 'All' && onSelectBoard) {
      setSelectedBookKey(null);
      onSelectMaterialType?.('All');
      onSelectSubject?.('All');
      onSelectBoard('All');
      return;
    }
    if (selectedClass !== 'All') {
      setSelectedBookKey(null);
      onSelectMaterialType?.('All');
      onSelectSubject?.('All');
      onSelectClass('All');
      return;
    }
    onResetCategory?.();
  };

  const schoolBreadcrumbs: BreadcrumbSegment[] = [
    ...(onResetCategory
      ? [{ label: ui.recommendations.breadcrumbHome, onClick: onResetCategory }]
      : []),
    {
      label: ui.categories.items.school.title,
      onClick:
        selectedClass !== 'All'
          ? () => {
              setSelectedBookKey(null);
              onSelectMaterialType?.('All');
              onSelectClass('All');
            }
          : undefined,
    },
    ...(selectedClass !== 'All'
      ? [
          {
            label: formatClassLabel(selectedClass, ui),
            onClick:
              selectedBoard !== 'All'
                ? () => {
                    setSelectedBookKey(null);
                    onSelectMaterialType?.('All');
                    onSelectBoard?.('All');
                  }
                : undefined,
          },
        ]
      : []),
    ...(selectedBoard !== 'All'
      ? [
          {
            label: selectedBoard,
            onClick:
              selectedMedium !== 'All' ||
              selectedStream !== 'All' ||
              selectedSubject !== 'All' ||
              selectedMaterialType !== 'All' ||
              Boolean(activeBookGroup)
                ? () => {
                    setSelectedBookKey(null);
                    onSelectMaterialType?.('All');
                    if (!shouldSkipMediumStep) onSelectMedium?.('All');
                    else {
                      onSelectStream?.('All');
                      onSelectSubject?.('All');
                    }
                  }
                : undefined,
          },
        ]
      : []),
    ...(selectedMedium !== 'All' && !shouldSkipMediumStep
      ? [
          {
            label: `${selectedMedium} Medium`,
            onClick:
              selectedStream !== 'All' ||
              selectedSubject !== 'All' ||
              selectedMaterialType !== 'All' ||
              Boolean(activeBookGroup)
                ? () => {
                    setSelectedBookKey(null);
                    onSelectMaterialType?.('All');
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
            onClick:
              selectedSubject !== 'All' ||
              selectedMaterialType !== 'All' ||
              Boolean(activeBookGroup)
                ? () => {
                    setSelectedBookKey(null);
                    onSelectMaterialType?.('All');
                    onSelectSubject?.('All');
                  }
                : undefined,
          },
        ]
      : []),
    ...(selectedSubject !== 'All'
      ? [
          {
            label: selectedSubject,
            onClick:
              selectedMaterialType !== 'All' || Boolean(activeBookGroup)
                ? () => {
                    setSelectedBookKey(null);
                    onSelectMaterialType?.('All');
                  }
                : undefined,
          },
        ]
      : []),
    ...(selectedMaterialType !== 'All'
      ? [
          {
            label: ui.schoolClasses.materialTypes[selectedMaterialType].title,
            onClick: activeBookGroup
              ? () => {
                  setSelectedBookKey(null);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }
              : undefined,
          },
        ]
      : []),
    ...(activeBookGroup ? [{ label: activeBookGroup.bookTitle }] : []),
  ];

  const stepHeader = (
    <div className="mb-4 sm:mb-5">
      {!isDrawer && (
        <ViewNavHeader
          onBack={handleStepBack}
          backLabel="Back"
          breadcrumbs={schoolBreadcrumbs}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <GraduationCap className="w-4.5 h-4.5" />
          </span>
          <div className="min-w-0">
            <h2
              id={isDrawer ? undefined : 'school-classes-heading'}
              className="font-display font-bold text-base sm:text-xl text-[#102A56] dark:text-white leading-snug tracking-tight"
            >
              {currentStep === 1 && ui.schoolClasses.title}
              {currentStep === 2 &&
                `${formatClassLabel(selectedClass, ui)} — ${ui.schoolClasses.step2Title}`}
              {currentStep === 3 &&
                `${formatClassLabel(selectedClass, ui)} · ${selectedBoard}`}
              {currentStep === 4 &&
                (selectedSubject !== 'All'
                  ? `${selectedSubject} · ${formatClassLabel(selectedClass, ui)} (${selectedBoard})`
                  : `${formatClassLabel(selectedClass, ui)} · ${selectedBoard}${
                      selectedMedium !== 'All'
                        ? ` · ${MEDIUM_CARD_META[selectedMedium].title}`
                        : ''
                    }`)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {currentStep === 1 && ui.schoolClasses.step1Subtitle}
              {currentStep === 2 && ui.schoolClasses.step2Subtitle}
              {currentStep === 3 && ui.schoolClasses.selectMediumSubtitle}
              {currentStep === 4 &&
                (selectedSubject === 'All'
                  ? 'Select a subject to open Syllabus, Books, Notes, Sample Papers & Previous Year Question Papers'
                  : ui.schoolClasses.step3Subtitle)}
            </p>
          </div>
        </div>

        {isDrawer && currentStep > 1 && (
          <button type="button" onClick={handleStepBack} className={backButtonClass}>
            <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>Back</span>
          </button>
        )}
      </div>
    </div>
  );

  // === STEP 1 VIEW: Sleek Homepage-Style Class Cards (Strict Ascending Order, Classes Only) ===
  const step1View = (
    <div
      className={
        isDrawer
          ? 'grid grid-cols-2 gap-2.5'
          : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5'
      }
    >
      {classEntries.map((entry) => {
        const localizedName = formatClassLabel(entry.cls, ui);
        const boardsLabel =
          entry.boardCount > 0
            ? `${entry.boardCount} ${
                entry.boardCount === 1
                  ? ui.schoolClasses.boardSingular
                  : ui.schoolClasses.boardPlural
              }`
            : '';
        const countLabel =
          entry.materialCount > 0
            ? formatFileCount(entry.materialCount)
            : entry.resultCount > 0
              ? formatResultCount(entry.resultCount)
              : entry.hasGraphs
                ? 'Interactive'
                : ui.schoolClasses.emptyHint;
        const subtitleParts = [
          boardsLabel,
          entry.mediums.length > 0 ? entry.mediums.slice(0, 2).join(', ') : '',
        ].filter(Boolean);

        return (
          <button
            key={entry.cls}
            type="button"
            onClick={() => onSelectClass(entry.cls)}
            className={homepageCardClass(false)}
          >
            <div className="w-full flex items-start justify-between gap-2 mb-2.5">
              <span
                className={homepageIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}
              >
                <GraduationCap className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap pt-1">
                {countLabel}
              </span>
            </div>

            <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
              {localizedName}
            </h3>

            <p className="text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 text-slate-500 dark:text-slate-400">
              {subtitleParts.length > 0 ? subtitleParts.join(' · ') : ui.schoolClasses.emptyHint}
            </p>
          </button>
        );
      })}
    </div>
  );

  // === STEP 2 VIEW: Structured Board / Curriculum Grid ===
  const step2View = (
    <div className={isDrawer ? 'grid grid-cols-2 gap-2.5' : 'grid grid-cols-2 gap-3'}>
      {boardEntries.map((entry) => {
        const isNcert = entry.name === NCERT_CURRICULUM_NAME;
        const BoardIcon = isNcert ? BookOpen : entry.scope === 'National' ? Landmark : Building2;
        const iconAccent = isNcert
          ? 'text-[#2563EB] dark:text-[#60A5FA]'
          : entry.scope === 'National'
            ? 'text-indigo-600 dark:text-indigo-400'
            : 'text-[#0D9488] dark:text-[#2DD4BF]';

        const countSummary =
          entry.combinedCount > 0
            ? entry.directMaterialCount + entry.sharedNcertCount > 0
              ? formatFileCount(entry.directMaterialCount + entry.sharedNcertCount)
              : formatResultCount(entry.resultCount)
            : entry.hasGraphs
              ? 'Interactive'
              : ui.schoolClasses.emptyHint;

        return (
          <button
            key={entry.id}
            type="button"
            onClick={() => onSelectBoard?.(entry.name)}
            className={homepageCardClass(false)}
          >
            <div className="w-full flex items-start justify-between gap-2 mb-2.5">
              <span className={homepageIconBoxClass(false, iconAccent)}>
                <BoardIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap pt-1">
                {countSummary}
              </span>
            </div>

            <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
              {entry.name}
            </h3>

            <p className="text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 text-slate-500 dark:text-slate-400">
              {entry.subtitle}
            </p>
          </button>
        );
      })}
    </div>
  );

  // === STEP 3 VIEW: Study Medium Selection Cards (English Medium / Hindi Medium / etc.) ===
  const step3View = (
    <div className="space-y-3">
      <p className="text-xs font-bold text-[#102A56] dark:text-slate-200">
        {ui.schoolClasses.selectMediumTitle}
      </p>
      <div className={isDrawer ? 'grid grid-cols-2 gap-2.5' : 'grid grid-cols-2 gap-3'}>
        {mediumEntries.map((entry) => (
          <button
            key={entry.medium}
            type="button"
            onClick={() => onSelectMedium?.(entry.medium)}
            className={homepageCardClass(false)}
          >
            <div className="w-full flex items-start justify-between gap-2 mb-2.5">
              <span className={homepageIconBoxClass(false, entry.accent)}>
                <Languages className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap pt-1">
                {formatFileCount(entry.count)}
              </span>
            </div>

            <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
              {entry.title}
            </h3>

            <p className="text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 text-slate-500 dark:text-slate-400">
              {entry.subtitle}
            </p>
          </button>
        ))}
      </div>
    </div>
  );

  // === STEP 4 VIEW: Strict Single-Step Drill-Down (Stream -> Subject -> Material Types -> Books/Chapters or Files) ===
  const step4View = (() => {
    // 4A. Class 11 & 12 Stream-First Selection (clean 2-column grid of the 3 Academic Streams)
    if (
      isSenior &&
      onSelectStream &&
      visibleStreams.length > 0 &&
      selectedStream === 'All' &&
      selectedSubject === 'All' &&
      selectedMaterialType === 'All'
    ) {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#102A56] dark:text-slate-200">
              {formatClassLabel(selectedClass, ui)} — {ui.streamHub.chooseStreamTitle}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {visibleStreams.map((stream) => {
              const info = ui.streamHub.streamLabels[stream];
              const count = streamCounts[stream];
              const streamHasGraphs = hasSchoolStreamInteractiveGraphs(selectedClass, stream);

              return (
                <button
                  key={stream}
                  type="button"
                  onClick={() => onSelectStream(stream)}
                  className={homepageCardClass(false)}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span
                      className={homepageIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}
                    >
                      <Layers className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap pt-1 text-[#2563EB] dark:text-[#60A5FA]">
                      {count > 0
                        ? formatFileCount(count)
                        : streamHasGraphs
                          ? 'Interactive'
                          : ui.schoolClasses.emptyHint}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {info.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 text-slate-500 dark:text-slate-400">
                    {info.subjectsHint}
                  </p>
                </button>
              );
            })}
          </div>

          {boardMatchingResults.length > 0 && onSelectMaterialType && (
            <button
              type="button"
              onClick={() => onSelectMaterialType('board-results')}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#102A56] dark:text-white">
                <Award className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>
                  {selectedBoard} · {formatClassLabel(selectedClass, ui)} —{' '}
                  {ui.schoolClasses.materialTypes['board-results'].title} (
                  {formatResultCount(boardMatchingResults.length)})
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            </button>
          )}
        </div>
      );
    }

    // 4B. Subject Selection Grid (Direct for Classes 1–10; Stream-Scoped for Classes 11–12)
    if (
      onSelectSubject &&
      selectedSubject === 'All' &&
      selectedMaterialType !== 'board-results' &&
      (subjectCardEntries.length > 0 || !shouldSkipMediumStep)
    ) {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
              {ui.streamHub.subjectsHeading}
            </h3>
          </div>

          {subjectCardEntries.length > 0 ? (
            <div
              className={
                isDrawer
                  ? 'grid grid-cols-2 gap-2.5'
                  : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3'
              }
            >
              {subjectCardEntries.map(({ subject, count, hasGraphs }) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => {
                    setSelectedBookKey(null);
                    onSelectSubject(subject);
                  }}
                  className={homepageCardClass(false)}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span
                      className={homepageIconBoxClass(false, 'text-[#2563EB] dark:text-[#60A5FA]')}
                    >
                      <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap pt-1 text-[#2563EB] dark:text-[#60A5FA]">
                      {count > 0
                        ? formatFileCount(count)
                        : hasGraphs
                          ? 'Interactive'
                          : ui.schoolClasses.emptyHint}
                    </span>
                  </div>

                  <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {subject}
                  </h4>
                  <p className="text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 text-slate-500 dark:text-slate-400">
                    {selectedBoard} · {formatClassLabel(selectedClass, ui)}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <SectionEmptyState
              contextLabel={`${selectedBoard} · ${formatClassLabel(selectedClass, ui)}`}
              onBack={handleStepBack}
            />
          )}

          {boardMatchingResults.length > 0 && onSelectMaterialType && (
            <button
              type="button"
              onClick={() => onSelectMaterialType('board-results')}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#102A56] dark:text-white">
                <Award className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>
                  {selectedBoard} · {formatClassLabel(selectedClass, ui)} —{' '}
                  {ui.schoolClasses.materialTypes['board-results'].title} (
                  {formatResultCount(boardMatchingResults.length)})
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            </button>
          )}
        </div>
      );
    }

    // 4C. Material Type Cards (shown AFTER Subject is chosen, BEFORE Books/Chapters or Files)
    if (selectedMaterialType === 'All') {
      const showSubjectGraphsCard =
        Boolean(onOpenClassGraphs) &&
        (selectedSubject === 'All'
          ? classHasGraphs
          : hasSchoolSubjectInteractiveGraphs(selectedClass, selectedSubject));
      if (visibleMaterialTypeCards.length === 0 && !showSubjectGraphsCard) {
        return (
          <SectionEmptyState
            contextLabel={`${selectedSubject} · ${formatClassLabel(selectedClass, ui)}`}
            onBack={handleStepBack}
          />
        );
      }
      return (
        <div
          className={
            isDrawer
              ? 'grid grid-cols-2 gap-2.5'
              : 'grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5'
          }
        >
          {visibleMaterialTypeCards.map(({ id, icon: Icon, iconAccent, count }) => {
            const copy = ui.schoolClasses.materialTypes[id];
            const countText =
              id === 'board-results' ? formatResultCount(count) : formatFileCount(count);

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSelectedBookKey(null);
                  onSelectMaterialType?.(id);
                }}
                className={homepageCardClass(false)}
              >
                <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                  <span className={homepageIconBoxClass(false, iconAccent)}>
                    <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap pt-1 text-[#2563EB] dark:text-[#60A5FA]">
                    {countText}
                  </span>
                </div>

                <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                  {copy.title}
                </h3>

                <p className="text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 text-slate-500 dark:text-slate-400">
                  {copy.subtitle}
                </p>
              </button>
            );
          })}

          {showSubjectGraphsCard && onOpenClassGraphs && (
            <button
              type="button"
              onClick={() => onOpenClassGraphs(selectedClass, selectedSubject, selectedStream)}
              className={homepageCardClass(false)}
            >
              <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                <span className={homepageIconBoxClass(false, 'text-teal-600 dark:text-teal-400')}>
                  <LineChart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                </span>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap pt-1">
                  Interactive
                </span>
              </div>

              <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                {selectedSubject !== 'All'
                  ? `${selectedSubject} Interactive Graphs`
                  : 'Interactive Graphs & Visual Figures'}
              </h3>

              <p className="text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 text-slate-500 dark:text-slate-400">
                {selectedSubject.toLowerCase().includes('geo')
                  ? `Launch ${selectedClass} Geography figures & climate graphs`
                  : selectedSubject.toLowerCase().includes('econ')
                    ? `Launch ${selectedClass} Economics supply-demand & macro plots`
                    : selectedSubject.toLowerCase().includes('bio') ||
                        selectedSubject.toLowerCase() === 'science'
                      ? 'Explore interactive Biology diagrams & human body labs'
                      : ['Class 9', 'Class 10', 'Class 11', 'Class 12'].includes(selectedClass)
                        ? `Launch ${selectedClass} Mathematics & visual simulators`
                        : 'Explore visual charts, diagrams & body simulators'}
              </p>
            </button>
          )}
        </div>
      );
    }

    // 4D. Board Results (replaces Material Type cards completely)
    if (selectedMaterialType === 'board-results') {
      return (
        <InlineResultsList
          ui={ui}
          heading={`${selectedBoard} · ${formatClassLabel(selectedClass, ui)} — ${ui.schoolClasses.materialTypes['board-results'].title}`}
          items={boardMatchingResults}
          showEmptyState={true}
          onBack={() => onSelectMaterialType?.('All')}
          onOpenResultDetail={onOpenResultDetail}
          onOpenAllResultsHub={
            onOpenBoardResultsHub
              ? () => onOpenBoardResultsHub(selectedBoard, selectedClass)
              : undefined
          }
          allHubButtonLabel={ui.schoolClasses.allBoardResultsBtn}
        />
      );
    }

    // 4E. Selected Book -> Numbered Chapter List ONLY (single-column rows)
    if (isBookCapableType && activeBookGroup) {
      return (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white leading-snug">
                {activeBookGroup.bookTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {ui.schoolClasses.chaptersHeading} · {activeBookGroup.subject} ·{' '}
                {formatChapterCount(activeBookGroup.chapters.length)}
                {activeBookGroup.hasSharedNcert
                  ? ` · ${ui.schoolClasses.sharedViaNcertLabel}`
                  : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedBookKey(null);
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              }}
              className={backButtonClass}
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
              <span>{ui.schoolClasses.backToBooks}</span>
            </button>
          </div>

          <ol className="space-y-2.5">
            {activeBookGroup.chapters.map((chapter, idx) => {
              const chNum = chapter.chapterNumber ?? idx + 1;
              const chHeading = chapter.chapterTitle?.trim() || chapter.title;
              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenChapterReader?.(chapter, activeBookGroup.chapters)
                    }
                    className="group w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 active:scale-[0.99]"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-[#2563EB] dark:text-[#60A5FA] font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                        {String(chNum).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                          {ui.schoolClasses.chapterPrefix} {chNum}
                          {chapter.estimatedReadMin ? (
                            <span className="text-slate-400 dark:text-slate-500 font-mono font-normal ml-2 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 inline" />
                              {chapter.estimatedReadMin} min
                            </span>
                          ) : null}
                        </p>
                        <h4 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white leading-snug mt-0.5 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                          {chHeading}
                        </h4>
                        {chapter.summary && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                            {chapter.summary}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0 pl-13 sm:pl-0">
                      <span>{ui.schoolClasses.readChapterBtn}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      );
    }

    // 4F. Dynamic Book Cards ONLY (single-column rows for selected Subject)
    if (isBookCapableType && dynamicBookGroups.length > 0) {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                {ui.schoolClasses.booksHeading}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {selectedBoard} · {formatClassLabel(selectedClass, ui)}
                {selectedMedium !== 'All' ? ` · ${MEDIUM_CARD_META[selectedMedium].title}` : ''}
                {selectedSubject !== 'All' ? ` · ${selectedSubject}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {dynamicBookGroups.map((book) => (
              <button
                key={book.bookKey}
                type="button"
                onClick={() => {
                  setSelectedBookKey(book.bookKey);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className="group w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span
                    className={homepageIconBoxClass(
                      false,
                      selectedMaterialType === 'books'
                        ? 'text-[#2563EB] dark:text-[#60A5FA]'
                        : 'text-emerald-600 dark:text-emerald-400'
                    )}
                  >
                    <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug transition-colors">
                      {book.bookTitle}
                    </h4>
                    <p className="text-xs mt-1 leading-snug text-slate-500 dark:text-slate-400">
                      {book.subject}
                      {book.hasSharedNcert ? ` · ${ui.schoolClasses.sharedViaNcertLabel}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-11 sm:pl-0">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap">
                    {formatChapterCount(book.chapters.length)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap">
                    <span>{ui.schoolClasses.chaptersHeading}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 4G. Resource Type already chosen -> MaterialsSection renders immediately below stepHeader
    return null;
  })();

  const activeContent = (
    <>
      {stepHeader}
      {currentStep === 1 && step1View}
      {currentStep === 2 && step2View}
      {currentStep === 3 && step3View}
      {currentStep === 4 && step4View}
    </>
  );

  if (isDrawer) {
    return <div className="space-y-3">{activeContent}</div>;
  }

  return (
    <section
      id="school-classes"
      aria-labelledby="school-classes-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8"
    >
      {activeContent}
    </section>
  );
};
