import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Keyboard,
  Laptop,
  Minus,
  Monitor,
  Plus,
  Printer,
  Search,
  Share2,
  Terminal,
  X,
} from 'lucide-react';
import {
  getRelatedComputerGuides,
  groupComputerGuidesByTopic,
  matchComputerGuidesByQuery,
  resolveComputerGuideKind,
} from '../data/computerSkillGuides';
import {
  AdSenseConfig,
  ComputerGuideResourceKind,
  ComputerSkillGuide,
  StudyMaterial,
} from '../types';
import {
  COMPACT_BACK_BTN_CLASS,
  COMPACT_GRID_2COL,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';
import { downloadBrandedChapterPdf } from '../utils/pdfExport';
import { updatePageSeo } from '../utils/seo';
import { safeStorageGet, safeStorageSet } from '../utils/storage';
import {
  isSafeHttpUrl,
  parseArticleBlocks,
  shareOrCopyLink,
} from '../utils/urlHelpers';
import { AdSenseSlot } from './AdSenseSlot';
import { ReaderIconButton } from './ReaderIconButton';
import { BreadcrumbSegment, ViewNavHeader } from './ViewNavHeader';

export interface ComputerHubLaunchPreset {
  query?: string;
  guideId?: string;
  topicName?: string;
  nonce: number;
}

interface ComputerSkillHubProps {
  guides: ComputerSkillGuide[];
  launchPreset?: ComputerHubLaunchPreset | null;
  adsenseConfig?: AdSenseConfig;
  onBackHome: () => void;
  registerStepBack?: (fn: (() => boolean) | null) => void;
}

const FONT_SIZE_STEPS = [15, 16, 18, 20] as const;

function resolveTopicVisual(topicName: string): {
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
} {
  const lower = topicName.toLowerCase();
  if (lower.includes('typing') || lower.includes('sten') || lower.includes('kruti')) {
    return { icon: Keyboard, accent: 'text-[#0D9488] dark:text-[#2DD4BF]' };
  }
  if (lower.includes('office') || lower.includes('excel') || lower.includes('word')) {
    return { icon: FileSpreadsheet, accent: 'text-emerald-600 dark:text-emerald-400' };
  }
  if (lower.includes('ccc') || lower.includes('nielit') || lower.includes('o-level')) {
    return { icon: Monitor, accent: 'text-[#2563EB] dark:text-[#60A5FA]' };
  }
  if (lower.includes('code') || lower.includes('python') || lower.includes('linux')) {
    return { icon: Terminal, accent: 'text-violet-600 dark:text-violet-400' };
  }
  return { icon: Laptop, accent: 'text-indigo-600 dark:text-indigo-400' };
}

function guideToPrintableMaterial(guide: ComputerSkillGuide): StudyMaterial {
  return {
    id: guide.id,
    title: guide.title,
    category: 'Govt Jobs',
    scope: 'National',
    boardOrExam: guide.topicName,
    classLevel: 'N/A',
    medium: 'English',
    subject: guide.examOrTarget || 'Computer & Skill Hub',
    resourceType: 'Revision Guide',
    year: guide.updatedDate.slice(0, 4) || '2026',
    verifiedLabel: 'StudyGrid Computer & Skill Hub',
    summary: guide.summary,
    articleContent: guide.articleContent,
    keyTopics: guide.keywords,
    estimatedReadMin: guide.estimatedReadMin ?? 5,
  };
}

export const ComputerSkillHub: React.FC<ComputerSkillHubProps> = ({
  guides,
  launchPreset,
  adsenseConfig,
  onBackHome,
  registerStepBack,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSearchIntent, setActiveSearchIntent] = useState<string>('');
  const [selectedResourceKind, setSelectedResourceKind] = useState<'All' | ComputerGuideResourceKind>('All');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [fontStepIdx, setFontStepIdx] = useState<number>(1);
  const [savedGuideIds, setSavedGuideIds] = useState<string[]>(() => {
    try {
      const raw = safeStorageGet('studygrid_saved_computer_guides');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [guideSharedCopied, setGuideSharedCopied] = useState(false);

  const toggleSaveGuide = (guideId: string) => {
    setSavedGuideIds((prev) => {
      const next = prev.includes(guideId) ? prev.filter((id) => id !== guideId) : [...prev, guideId];
      safeStorageSet('studygrid_saved_computer_guides', JSON.stringify(next));
      return next;
    });
  };

  const getGuideShareUrl = (guide: ComputerSkillGuide) => {
    if (typeof window === 'undefined') return `https://studygrid.in/?guide=${encodeURIComponent(guide.id)}`;
    return `${window.location.origin}${window.location.pathname}?guide=${encodeURIComponent(guide.id)}`;
  };

  const handleShareGuide = async (guide: ComputerSkillGuide) => {
    const outcome = await shareOrCopyLink({
      title: `${guide.title} | StudyGrid`,
      text: `${guide.topicName}${guide.examOrTarget ? ` · ${guide.examOrTarget}` : ''}`,
      url: getGuideShareUrl(guide),
    });
    if (outcome === 'copied') {
      setGuideSharedCopied(true);
      window.setTimeout(() => setGuideSharedCopied(false), 2000);
    }
  };

  useEffect(() => {
    if (!registerStepBack) return;
    registerStepBack(() => {
      if (activeGuideId) {
        setActiveGuideId(null);
        return true;
      }
      if (selectedTopic || searchQuery.trim().length >= 2 || selectedResourceKind !== 'All') {
        setSelectedTopic(null);
        setSearchQuery('');
        setActiveSearchIntent('');
        setSelectedResourceKind('All');
        return true;
      }
      return false;
    });
    return () => registerStepBack(null);
  }, [registerStepBack, activeGuideId, selectedTopic, searchQuery, selectedResourceKind]);

  // Sync external deep-link / search launch presets (from Hero Search, 3-dot Menu, Footer, or Govt Job Exams)
  useEffect(() => {
    if (!launchPreset) return;
    if (launchPreset.guideId) {
      const target = guides.find((g) => g.id === launchPreset.guideId);
      if (target) {
        setActiveGuideId(target.id);
        setSelectedTopic(target.topicName);
        const intent = (launchPreset.query || '').trim();
        setSearchQuery(intent);
        setActiveSearchIntent(intent);
        return;
      }
    }
    if (launchPreset.query && launchPreset.query.trim().length > 0) {
      const q = launchPreset.query.trim();
      setSearchQuery(q);
      setActiveSearchIntent(q);
      setSelectedTopic(null);
      setActiveGuideId(null);
      return;
    }
    if (launchPreset.topicName) {
      setSelectedTopic(launchPreset.topicName);
      setSearchQuery('');
      setActiveSearchIntent('');
      setActiveGuideId(null);
      return;
    }
    setSelectedTopic(null);
    setSearchQuery('');
    setActiveSearchIntent('');
    setActiveGuideId(null);
  }, [launchPreset, guides]);

  const resourceKindCounts = useMemo(() => {
    const counts: Record<'All' | ComputerGuideResourceKind, number> = {
      All: guides.length,
      Syllabus: 0,
      Books: 0,
      Notes: 0,
      MCQs: 0,
      'Sample Papers': 0,
      'Previous Year Question Paper': 0,
    };
    for (const g of guides) {
      const k = resolveComputerGuideKind(g);
      counts[k] += 1;
    }
    return counts;
  }, [guides]);

  useEffect(() => {
    if (selectedResourceKind !== 'All' && resourceKindCounts[selectedResourceKind] === 0) {
      setSelectedResourceKind('All');
    }
  }, [selectedResourceKind, resourceKindCounts]);

  const kindFilteredGuides = useMemo(
    () =>
      selectedResourceKind === 'All'
        ? guides
        : guides.filter((g) => resolveComputerGuideKind(g) === selectedResourceKind),
    [guides, selectedResourceKind]
  );

  // Dynamically generate category cards from all published topics
  const dynamicTopics = useMemo(
    () => groupComputerGuidesByTopic(kindFilteredGuides),
    [kindFilteredGuides]
  );

  const activeGuide = useMemo(
    () => (activeGuideId ? guides.find((g) => g.id === activeGuideId) ?? null : null),
    [guides, activeGuideId]
  );

  // Dynamic Search-Intent SEO sync
  useEffect(() => {
    if (activeGuide) {
      updatePageSeo({
        title: `${activeGuide.title} | StudyGrid Computer & Typing Hub`,
        description: activeGuide.summary.slice(0, 160),
      });
      return;
    }
    if (selectedTopic) {
      updatePageSeo({
        title: `${selectedTopic} — Books, Notes, Papers & Guides | StudyGrid`,
        description: `Structured ${selectedTopic} books, notes, shortcuts, syllabus, and official exam rules on StudyGrid Computer Science & CCC Hub.`,
      });
      return;
    }
    updatePageSeo({
      title: 'Computer Science, CCC & Govt Typing Hub — Books, Notes & Papers | StudyGrid',
      description:
        'Search-indexed NIELIT CCC books, syllabus & LibreOffice shortcuts, SSC CGL/CHSL/NTPC typing speed rules, Hindi typing layouts, and MS Office CPT guides.',
    });
  }, [activeGuide, selectedTopic]);

  const trimmedQuery = searchQuery.trim();
  const isSearchActive = trimmedQuery.length >= 2;

  const searchResults = useMemo(
    () => (isSearchActive ? matchComputerGuidesByQuery(kindFilteredGuides, trimmedQuery) : []),
    [kindFilteredGuides, isSearchActive, trimmedQuery]
  );

  const selectedTopicObj = useMemo(
    () =>
      selectedTopic
        ? dynamicTopics.find((t) => t.topicName.toLowerCase() === selectedTopic.toLowerCase()) ??
          null
        : null,
    [dynamicTopics, selectedTopic]
  );

  const relatedResult = useMemo(() => {
    if (!activeGuide) return { guides: [], matchLabel: '' };
    return getRelatedComputerGuides(guides, activeGuide, activeSearchIntent);
  }, [guides, activeGuide, activeSearchIntent]);

  const openGuide = (guide: ComputerSkillGuide, intentFromSearch?: string) => {
    const cleanIntent =
      intentFromSearch !== undefined ? intentFromSearch.trim() : isSearchActive ? trimmedQuery : '';
    setActiveSearchIntent(cleanIntent);
    setSelectedTopic(guide.topicName);
    setActiveGuideId(guide.id);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setActiveSearchIntent(val.trim());
    if (val.trim().length >= 2) {
      setActiveGuideId(null);
    }
    if (val.trim().length === 0) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const blocks = useMemo(
    () => (activeGuide ? parseArticleBlocks(activeGuide.articleContent) : []),
    [activeGuide]
  );

  const handleHubStepBack = () => {
    if (activeGuide) {
      setActiveGuideId(null);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    if (selectedTopic || isSearchActive || selectedResourceKind !== 'All') {
      setSelectedTopic(null);
      setSearchQuery('');
      setActiveSearchIntent('');
      setSelectedResourceKind('All');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    onBackHome();
  };

  const hubBreadcrumbs: BreadcrumbSegment[] = [
    { label: 'Home', onClick: onBackHome },
    {
      label: 'Computer Science & CCC',
      onClick:
        selectedTopic || activeGuide || isSearchActive || selectedResourceKind !== 'All'
          ? () => {
              setActiveGuideId(null);
              setSelectedTopic(null);
              setSearchQuery('');
              setActiveSearchIntent('');
              setSelectedResourceKind('All');
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }
          : undefined,
    },
    ...(selectedResourceKind !== 'All' && !selectedTopic
      ? [
          {
            label:
              selectedResourceKind === 'Previous Year Question Paper'
                ? 'PYQ'
                : selectedResourceKind,
          },
        ]
      : []),
    ...(isSearchActive && !selectedTopic
      ? [{ label: `Search: "${trimmedQuery}"` }]
      : []),
    ...(selectedTopic
      ? [
          {
            label: selectedTopic,
            onClick: activeGuide
              ? () => {
                  setActiveGuideId(null);
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }
              : undefined,
          },
        ]
      : []),
    ...(activeGuide ? [{ label: activeGuide.title }] : []),
  ];

  return (
    <section
      id="computer-skill-hub"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
    >
      {/* Top Breadcrumb & Universal Step-Back Controls */}
      <ViewNavHeader
        onBack={handleHubStepBack}
        backLabel="Back"
        breadcrumbs={hubBreadcrumbs}
        className="mb-0"
        rightSlot={
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {dynamicTopics.length} {dynamicTopics.length === 1 ? 'Topic' : 'Topics'} ·{' '}
            {guides.length} {guides.length === 1 ? 'Guide' : 'Guides'}
          </span>
        }
      />

      {/* Hub Header + Search-Intent Input */}
      <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
            Skill &amp; Exam Utility Hub
          </p>
          <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#102A56] dark:text-white tracking-tight text-balance">
            Computer, CCC &amp; Govt Typing Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Focused guides for NIELIT CCC, SSC &amp; Railway Typing Speed tests, Hindi layouts, and MS Office shortcuts. Search any exam keyword to surface strictly relevant guides.
          </p>
        </div>

        {/* Dynamic Search-Intent Bar */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search CCC syllabus, SSC typing speed, 35 WPM, Kruti Dev, VLOOKUP..."
            aria-label="Search Computer, CCC and Govt Typing guides"
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Clear hub search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Primary Resource Type Tabs (Single horizontally scrollable row, zero-count chips hidden) */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto whitespace-nowrap flex-nowrap">
          {(
            [
              'All',
              'Syllabus',
              'Books',
              'Notes',
              'MCQs',
              'Sample Papers',
              'Previous Year Question Paper',
            ] as const
          )
            .filter((kind) => kind === 'All' || resourceKindCounts[kind] > 0)
            .map((kind) => {
              const isActive = selectedResourceKind === kind;
              const chipLabel = kind === 'Previous Year Question Paper' ? 'PYQ' : kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    setSelectedResourceKind(kind);
                    setActiveGuideId(null);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
                  }`}
                >
                  {chipLabel} ({resourceKindCounts[kind]})
                </button>
              );
            })}
        </div>
      </div>

      {/* === VIEW A: GUIDE ARTICLE READER + DYNAMIC "MORE RELATED GUIDES" BOX === */}
      {activeGuide ? (
        <div className="space-y-6">
          <article className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-7 space-y-5">
            {/* Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    {activeGuide.topicName}
                  </span>
                  {activeGuide.examOrTarget && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeGuide.examOrTarget}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeGuide.estimatedReadMin ?? 5} min read</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Updated {activeGuide.updatedDate}</span>
                </div>

                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#102A56] dark:text-white leading-snug text-balance">
                  {activeGuide.title}
                </h2>
              </div>

              {/* Device-Adaptive Reader Controls: 3 sleek icons on mobile; + A-/px/A+ & Print with hover tooltips on Desktop/TV */}
              <div className="no-print flex items-center gap-1.5 shrink-0">
                <div
                  className="hidden md:inline-flex items-center rounded-lg border border-slate-200/90 dark:border-slate-700/90 bg-[#F8FAFC] dark:bg-[#0B1324] h-9 px-0.5 mr-1 shrink-0"
                  aria-label="Adjust reading font size"
                >
                  <button
                    type="button"
                    onClick={() => setFontStepIdx((i) => Math.max(0, i - 1))}
                    disabled={fontStepIdx === 0}
                    aria-label="Decrease text size"
                    title="Decrease text size"
                    className="inline-flex items-center gap-0.5 px-2 h-7 rounded-md text-xs font-bold text-[#102A56] dark:text-slate-100 disabled:opacity-40 hover:bg-white dark:hover:bg-[#111C33] cursor-pointer"
                  >
                    <span>A</span>
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="px-1.5 font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums select-none">
                    {FONT_SIZE_STEPS[fontStepIdx]}px
                  </span>
                  <button
                    type="button"
                    onClick={() => setFontStepIdx((i) => Math.min(FONT_SIZE_STEPS.length - 1, i + 1))}
                    disabled={fontStepIdx === FONT_SIZE_STEPS.length - 1}
                    aria-label="Increase text size"
                    title="Increase text size"
                    className="inline-flex items-center gap-0.5 px-2 h-7 rounded-md text-xs font-bold text-[#102A56] dark:text-slate-100 disabled:opacity-40 hover:bg-white dark:hover:bg-[#111C33] cursor-pointer"
                  >
                    <span>A</span>
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <ReaderIconButton
                  label="Download PDF"
                  onClick={() => downloadBrandedChapterPdf(guideToPrintableMaterial(activeGuide))}
                >
                  <Download className="w-4 h-4" />
                </ReaderIconButton>

                <ReaderIconButton
                  label={savedGuideIds.includes(activeGuide.id) ? 'Saved' : 'Save'}
                  active={savedGuideIds.includes(activeGuide.id)}
                  onClick={() => toggleSaveGuide(activeGuide.id)}
                >
                  <Bookmark
                    className={`w-4 h-4 ${savedGuideIds.includes(activeGuide.id) ? 'fill-current' : ''}`}
                  />
                </ReaderIconButton>

                <ReaderIconButton
                  label={guideSharedCopied ? 'Copied!' : 'Share'}
                  highlight={guideSharedCopied ? 'emerald' : 'none'}
                  onClick={() => handleShareGuide(activeGuide)}
                >
                  {guideSharedCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                </ReaderIconButton>

                <ReaderIconButton
                  label="Print"
                  tooltipAlign="right"
                  className="hidden md:inline-flex"
                  onClick={() => window.print()}
                >
                  <Printer className="w-4 h-4" />
                </ReaderIconButton>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeGuide.summary}
            </p>

            {/* Structured Guide Body */}
            <div
              className="space-y-4 text-slate-800 dark:text-slate-200 leading-relaxed max-w-3xl"
              style={{ fontSize: `${FONT_SIZE_STEPS[fontStepIdx]}px` }}
            >
              {blocks.map((block, idx) => {
                if (block.type === 'h2') {
                  return (
                    <h3
                      key={idx}
                      className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white pt-3 first:pt-0"
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'h3') {
                  return (
                    <h4
                      key={idx}
                      className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-slate-100 pt-2"
                    >
                      {block.text}
                    </h4>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <ul key={idx} className="list-disc pl-5 space-y-1.5">
                      {block.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === 'callout') {
                  return (
                    <blockquote
                      key={idx}
                      className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 px-4 py-3 text-slate-700 dark:text-slate-300"
                    >
                      {block.text}
                    </blockquote>
                  );
                }
                return <p key={idx}>{block.text}</p>;
              })}
            </div>

            {/* Optional External Reference PDF */}
            {activeGuide.pdfUrl && isSafeHttpUrl(activeGuide.pdfUrl) && (
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <a
                  href={activeGuide.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Official Reference PDF / Resource</span>
                </a>
              </div>
            )}

            {/* Quiet Unboxed Indexed Keywords Footer */}
            {activeGuide.keywords.length > 0 && (
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Indexed Topics:{' '}
                </span>
                <span>{activeGuide.keywords.join(' · ')}</span>
              </div>
            )}
          </article>

          {/* Dynamic Search-Intent "More Related Guides" Box */}
          <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                  More Related Guides
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {relatedResult.matchLabel}
                </p>
              </div>
              {activeSearchIntent && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveSearchIntent('');
                    setSearchQuery('');
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  Show all {activeGuide.topicName} guides
                </button>
              )}
            </div>

            {relatedResult.guides.length > 0 ? (
              <div className={COMPACT_GRID_2COL}>
                {relatedResult.guides.map((rel) => {
                  const visual = resolveTopicVisual(rel.topicName);
                  const RelIcon = visual.icon;
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => openGuide(rel, activeSearchIntent)}
                      className={compactCardClass(false)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span className={compactIconBoxClass(false, visual.accent)}>
                          <RelIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(false)}>
                          {rel.estimatedReadMin ?? 5} min
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-2">
                        {rel.title}
                      </h4>
                      <p className={compactSubtitleClass(false)}>{rel.topicName}</p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-2">
                No additional guides currently match this exact search filter. Try clearing the search filter or add more guides from the Admin Panel.
              </p>
            )}
          </div>

          {adsenseConfig && <AdSenseSlot config={adsenseConfig} slotKey="readerFooter" />}
        </div>
      ) : isSearchActive ? (
        /* === VIEW B: DYNAMIC SEARCH-INTENT RESULTS === */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
              Guides matching &ldquo;{trimmedQuery}&rdquo;
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}
            </span>
          </div>

          {searchResults.length > 0 ? (
            <div className={COMPACT_GRID_2COL}>
              {searchResults.map((guide) => {
                const visual = resolveTopicVisual(guide.topicName);
                const GuideIcon = visual.icon;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => openGuide(guide, trimmedQuery)}
                    className={compactCardClass(false)}
                  >
                    <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                      <span className={compactIconBoxClass(false, visual.accent)}>
                        <GuideIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                      </span>
                      <span className={compactCountClass(false)}>
                        {guide.estimatedReadMin ?? 5} min
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-2">
                      {guide.title}
                    </h3>
                    <p className={compactSubtitleClass(false)}>{guide.topicName}</p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-6 text-center space-y-2">
              <p className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                No computer or typing guides matched &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try keywords like NIELIT CCC, SSC Typing Speed, 35 WPM, Kruti Dev, or MS Office Shortcuts.
              </p>
            </div>
          )}
        </div>
      ) : selectedTopicObj ? (
        /* === VIEW C: GUIDES INSIDE SELECTED DYNAMIC TOPIC === */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                {selectedTopicObj.topicName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedTopicObj.subtitle}
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {selectedTopicObj.count} {selectedTopicObj.count === 1 ? 'Guide' : 'Guides'}
            </span>
          </div>

          <div className="space-y-3">
            {selectedTopicObj.guides.map((guide) => (
              <button
                key={guide.id}
                type="button"
                onClick={() => openGuide(guide, '')}
                className="w-full text-left rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 sm:p-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{guide.topicName}</span>
                    {guide.examOrTarget && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{guide.examOrTarget}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{guide.estimatedReadMin ?? 5} min read</span>
                  </div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                    {guide.summary}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : selectedResourceKind !== 'All' ? (
        /* === VIEW C2: DIRECT FILTERED LIST FOR BOOKS / NOTES / SAMPLE PAPERS / PYQS === */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                Computer Science &amp; CCC —{' '}
                {selectedResourceKind === 'Previous Year Question Paper'
                  ? 'PYQ'
                  : selectedResourceKind}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing all published{' '}
                {(selectedResourceKind === 'Previous Year Question Paper'
                  ? 'PYQ'
                  : selectedResourceKind
                ).toLowerCase()}{' '}
                across NIELIT CCC, Typing &amp; MS Office
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {kindFilteredGuides.length} {kindFilteredGuides.length === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          {kindFilteredGuides.length > 0 ? (
            <div className="space-y-3">
              {kindFilteredGuides.map((guide) => (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => openGuide(guide, '')}
                  className="w-full text-left rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 sm:p-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {resolveComputerGuideKind(guide)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{guide.topicName}</span>
                      {guide.examOrTarget && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{guide.examOrTarget}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{guide.estimatedReadMin ?? 5} min read</span>
                    </div>
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white leading-snug">
                      {guide.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {guide.summary}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Reader</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-600 dark:text-slate-300">
              No {selectedResourceKind.toLowerCase()} published yet. Add one from Admin Panel → Computer &amp; Skill Hub.
            </div>
          )}
        </div>
      ) : (
        /* === VIEW D: DYNAMIC 2-COLUMN TOPIC CARDS (GENERATED FROM PUBLISHED TOPICS) === */
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
              Select Topic
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Auto-generated from published books &amp; guides
            </span>
          </div>

          {dynamicTopics.length > 0 ? (
            <div className={COMPACT_GRID_2COL}>
              {dynamicTopics.map((topic) => {
                const visual = resolveTopicVisual(topic.topicName);
                const TopicIcon = visual.icon;
                return (
                  <button
                    key={topic.topicName}
                    type="button"
                    onClick={() => {
                      setSelectedTopic(topic.topicName);
                      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                    }}
                    className={compactCardClass(false)}
                  >
                    <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                      <span className={compactIconBoxClass(false, visual.accent)}>
                        <TopicIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                      </span>
                      <span className={compactCountClass(false)}>
                        {topic.count} {topic.count === 1 ? 'Item' : 'Items'}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                      {topic.topicName}
                    </h3>
                    <p className={compactSubtitleClass(false)}>{topic.subtitle}</p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No Computer or Typing guides published yet. Add guides from Admin Panel → Computer &amp; Skill Hub.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
