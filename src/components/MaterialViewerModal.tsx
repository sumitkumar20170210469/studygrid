import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Home,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Printer,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { useResolvedPdfUrl } from '../hooks/useResolvedPdfUrl';
import { FilterState, QuizQuestion, StudyMaterial } from '../types';
import { downloadBrandedChapterPdf } from '../utils/pdfExport';
import { getBoardContext, QuizRecommendationItem } from '../utils/recommendations';
import { formatResourceTypeLabel } from '../utils/yearSort';
import {
  ArticleBlock,
  buildMaterialShareUrl,
  isOfficialBookResource,
  isSafeHttpUrl,
  isSafePdfUrl,
  isTrustedPdfEmbedUrl,
  parseArticleBlocks,
  shareOrCopyLink,
} from '../utils/urlHelpers';
import { ReaderIconButton } from './ReaderIconButton';
import { RelatedRecommendationsBlock } from './RelatedRecommendationsBlock';

interface MaterialViewerModalProps {
  ui: UIStrings;
  material: StudyMaterial | null;
  allMaterials?: StudyMaterial[];
  allQuizzes?: QuizQuestion[];
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onSelectMaterial?: (mat: StudyMaterial) => void;
  onApplyContextFilter?: (partial: Partial<FilterState>) => void;
  onLaunchQuiz?: (quizRec: QuizRecommendationItem) => void;
  onClose: () => void;
}

interface DiagramFigureProps {
  url: string;
  index: number;
  labelPrefix: string;
  materialTitle: string;
}

const DiagramFigure: React.FC<DiagramFigureProps> = ({
  url,
  index,
  labelPrefix,
  materialTitle,
}) => {
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (!isSafeHttpUrl(url)) return null;

  return (
    <figure className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1324] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
          <span>
            {labelPrefix} {index + 1}
          </span>
        </span>
        {!failed && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#2563EB] dark:text-slate-400 dark:hover:text-[#60A5FA]"
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{expanded ? 'Fit' : 'Zoom'}</span>
          </button>
        )}
      </div>

      {!failed ? (
        <div className="p-3 sm:p-4 flex justify-center bg-white dark:bg-[#0E182D]">
          <img
            src={url}
            alt={`${materialTitle} — ${labelPrefix} ${index + 1}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`rounded-lg object-contain transition-all duration-150 ${
              expanded ? 'w-full max-h-[680px]' : 'max-h-[360px] w-auto max-w-full'
            }`}
          />
        </div>
      ) : (
        <div className="p-6 text-center space-y-2">
          <ImageIcon className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-xs text-slate-600 dark:text-slate-300">
            This external diagram could not be loaded directly inside the page.
          </p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Image Link</span>
          </a>
        </div>
      )}
    </figure>
  );
};

export const MaterialViewerModal: React.FC<MaterialViewerModalProps> = ({
  ui,
  material,
  allMaterials = [],
  allQuizzes = [],
  isBookmarked,
  onToggleBookmark,
  onSelectMaterial,
  onApplyContextFilter,
  onLaunchQuiz,
  onClose,
}) => {
  const FONT_SIZE_STEPS = [15, 16, 18, 20, 22] as const;
  const [fontStepIndex, setFontStepIndex] = useState<number>(1);
  const fontSizePx = FONT_SIZE_STEPS[fontStepIndex];
  const [sharedFeedback, setSharedFeedback] = useState(false);
  const [toolbarHiddenMobile, setToolbarHiddenMobile] = useState(false);
  const [readerTab, setReaderTab] = useState<'lesson' | 'pdf'>('lesson');
  const scrollBodyRef = React.useRef<HTMLDivElement>(null);
  const lastScrollTopRef = React.useRef<number>(0);

  const boardContext = useMemo(
    () => (material ? getBoardContext(material.boardOrExam, material.scope) : null),
    [material]
  );

  const {
    preview: pdfInfo,
    isLoading: isPdfLoading,
    isLocalFile,
    fileName: resolvedPdfFileName,
  } = useResolvedPdfUrl(material?.pdfUrl);
  const isOfficialBook = useMemo(
    () => (material ? isOfficialBookResource(material) : false),
    [material]
  );
  const canShowPdfTab = (pdfInfo.canEmbed || isPdfLoading || Boolean(pdfInfo.isIndexedDb)) && !isOfficialBook;
  const safeDiagrams = useMemo(
    () => (material?.diagramUrls ?? []).filter((u) => isSafeHttpUrl(u)),
    [material?.diagramUrls]
  );
  const articleBlocks = useMemo(
    () => parseArticleBlocks(material?.articleContent),
    [material?.articleContent]
  );

  // Reset tab, toolbar visibility, and scroll top whenever a different material is opened
  useEffect(() => {
    if (!material) return;
    setToolbarHiddenMobile(false);
    lastScrollTopRef.current = 0;
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const hasLessonBody =
      Boolean(material.articleContent?.trim()) ||
      Boolean(material.sections && material.sections.length > 0) ||
      safeDiagrams.length > 0;
    if (!hasLessonBody && canShowPdfTab) {
      setReaderTab('pdf');
    } else {
      setReaderTab('lesson');
    }
  }, [material, canShowPdfTab, safeDiagrams.length]);

  useEffect(() => {
    if (!material) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [material, onClose]);

  if (!material) return null;

  const handleModalScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const currentTop = e.currentTarget.scrollTop;
    const delta = currentTop - lastScrollTopRef.current;
    if (currentTop <= 36) {
      setToolbarHiddenMobile(false);
    } else if (delta > 10 && currentTop > 56) {
      setToolbarHiddenMobile(true);
    } else if (delta < -6) {
      setToolbarHiddenMobile(false);
    }
    lastScrollTopRef.current = currentTop;
  };

  const handleNativeShare = async () => {
    const directUrl = buildMaterialShareUrl(material);
    const outcome = await shareOrCopyLink({
      title: `${material.title} | StudyGrid`,
      text: `${material.boardOrExam}${material.classLevel !== 'N/A' ? ` (${material.classLevel})` : ''} · ${material.subject}`,
      url: directUrl,
    });
    if (outcome === 'copied') {
      setSharedFeedback(true);
      setTimeout(() => setSharedFeedback(false), 2000);
    }
  };

  const handlePrint = () => {
    if (readerTab !== 'lesson') {
      setReaderTab('lesson');
      window.setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  // Interleave diagrams neatly inside article blocks or structured sections
  const renderArticleWithDiagrams = () => {
    const rendered: React.ReactNode[] = [];
    let nextDiagramIdx = 0;

    if (articleBlocks.length > 0) {
      const interval = Math.max(
        2,
        Math.ceil(articleBlocks.length / Math.max(1, safeDiagrams.length + 1))
      );

      articleBlocks.forEach((block: ArticleBlock, idx: number) => {
        if (block.type === 'h2') {
          rendered.push(
            <h3
              key={`ab-${idx}`}
              className="font-display font-bold text-lg sm:text-xl text-[#102A56] dark:text-white pt-4 first:pt-0 tracking-tight"
            >
              {block.text}
            </h3>
          );
        } else if (block.type === 'h3') {
          rendered.push(
            <h4
              key={`ab-${idx}`}
              className="font-display font-bold text-base text-[#102A56] dark:text-slate-100 pt-2"
            >
              {block.text}
            </h4>
          );
        } else if (block.type === 'callout') {
          rendered.push(
            <div
              key={`ab-${idx}`}
              className="my-3 px-4 py-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-700 font-mono text-xs sm:text-sm font-medium text-[#102A56] dark:text-[#93C5FD] overflow-x-auto"
            >
              {block.text}
            </div>
          );
        } else if (block.type === 'list') {
          rendered.push(
            <ul
              key={`ab-${idx}`}
              className="list-disc pl-5 space-y-2 leading-relaxed text-slate-700 dark:text-slate-200"
            >
              {block.items.map((item, li) => (
                <li key={li}>{item}</li>
              ))}
            </ul>
          );
        } else {
          rendered.push(
            <p
              key={`ab-${idx}`}
              className="leading-relaxed text-slate-700 dark:text-slate-200"
            >
              {block.text}
            </p>
          );
        }

        // Insert a diagram neatly between paragraphs/sections
        if (
          nextDiagramIdx < safeDiagrams.length &&
          (idx + 1) % interval === 0 &&
          block.type !== 'h2' &&
          block.type !== 'h3'
        ) {
          const dIdx = nextDiagramIdx++;
          rendered.push(
            <DiagramFigure
              key={`diag-inline-${dIdx}`}
              url={safeDiagrams[dIdx]}
              index={dIdx}
              labelPrefix={ui.viewer.figureLabel}
              materialTitle={material.title}
            />
          );
        }
      });
    }

    // Structured built-in sections (also interleave remaining diagrams cleanly!)
    if (material.sections && material.sections.length > 0) {
      material.sections.forEach((section, sIdx) => {
        rendered.push(
          <div
            key={`sec-${sIdx}`}
            className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6"
          >
            <h4 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
              {section.heading}
            </h4>
            <p className="mt-2.5 text-sm sm:text-[15px] leading-7 text-slate-700 dark:text-slate-200">
              {section.body}
            </p>
            {section.formula && (
              <div className="mt-4 px-4 py-3 rounded-lg bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 font-mono text-xs sm:text-sm font-medium text-[#102A56] dark:text-[#93C5FD] overflow-x-auto">
                {section.formula}
              </div>
            )}
          </div>
        );

        if (nextDiagramIdx < safeDiagrams.length) {
          const dIdx = nextDiagramIdx++;
          rendered.push(
            <DiagramFigure
              key={`diag-sec-${dIdx}`}
              url={safeDiagrams[dIdx]}
              index={dIdx}
              labelPrefix={ui.viewer.figureLabel}
              materialTitle={material.title}
            />
          );
        }
      });
    }

    // Any remaining diagrams appear neatly below
    while (nextDiagramIdx < safeDiagrams.length) {
      const dIdx = nextDiagramIdx++;
      rendered.push(
        <DiagramFigure
          key={`diag-tail-${dIdx}`}
          url={safeDiagrams[dIdx]}
          index={dIdx}
          labelPrefix={ui.viewer.figureLabel}
          materialTitle={material.title}
        />
      );
    }

    return rendered;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-modal-title"
      onClick={onClose}
    >
      <div
        id="studygrid-reader-printable"
        className="w-full max-w-5xl max-h-[94vh] rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Single Scrollable Reader Canvas with Auto-Hiding Ultra-Slim Top Toolbar on Mobile */}
        <div
          ref={scrollBodyRef}
          onScroll={handleModalScroll}
          className="flex-1 overflow-y-auto"
        >
          {/* Sticky Ultra-Slim Top Bar: Mobile (<768px) auto-hides on scroll-down & shows Back + 3 icons only; Desktop (>=768px) adds A-/px/A+ & Print with hover tooltips */}
          <header
            className={`no-print sticky top-0 z-30 bg-white/95 dark:bg-[#0E182D]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-transform duration-200 ease-out ${
              toolbarHiddenMobile ? '-translate-y-full md:translate-y-0' : 'translate-y-0'
            }`}
          >
            <div className="py-1.5 px-3 md:py-2.5 md:px-6 flex items-center justify-between gap-2">
              {/* Left: Compact Back Button */}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-700/90 hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                <span>{ui.postDetail.backToHome}</span>
              </button>

              {/* Right: Desktop A-/16px/A+ Zoom + 3 Sleek Icon-Only Actions (+ Print on Desktop/TV) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  className="hidden md:inline-flex items-center rounded-lg border border-slate-200/90 dark:border-slate-700/90 bg-[#F8FAFC] dark:bg-[#111C33] h-9 px-0.5 mr-1 shrink-0"
                  aria-label="Adjust reading font size"
                >
                  <button
                    type="button"
                    onClick={() => setFontStepIndex((i) => Math.max(0, i - 1))}
                    disabled={fontStepIndex === 0}
                    aria-label="Decrease font size"
                    title="Decrease text size"
                    className="inline-flex items-center justify-center gap-0.5 px-2 h-7 rounded-md text-xs font-bold text-[#102A56] dark:text-slate-100 hover:bg-white dark:hover:bg-[#0B1324] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <span>A</span>
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="px-1.5 font-mono text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400 select-none">
                    {fontSizePx}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFontStepIndex((i) => Math.min(FONT_SIZE_STEPS.length - 1, i + 1))
                    }
                    disabled={fontStepIndex === FONT_SIZE_STEPS.length - 1}
                    aria-label="Increase font size"
                    title="Increase text size"
                    className="inline-flex items-center justify-center gap-0.5 px-2 h-7 rounded-md text-xs font-bold text-[#102A56] dark:text-slate-100 hover:bg-white dark:hover:bg-[#0B1324] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <span>A</span>
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* 1. Download PDF (or Official Book Link) */}
                {isOfficialBook && pdfInfo.directUrl && isSafeHttpUrl(pdfInfo.directUrl) ? (
                  <ReaderIconButton label={ui.materials.openOfficialBook} href={pdfInfo.directUrl}>
                    <ExternalLink className="w-4 h-4" />
                  </ReaderIconButton>
                ) : pdfInfo.downloadUrl && isSafePdfUrl(pdfInfo.downloadUrl) ? (
                  <ReaderIconButton
                    label="Download PDF"
                    href={pdfInfo.downloadUrl}
                    download={
                      isLocalFile
                        ? resolvedPdfFileName ||
                          `${material.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'studygrid-note'}.pdf`
                        : undefined
                    }
                  >
                    <Download className="w-4 h-4" />
                  </ReaderIconButton>
                ) : (
                  <ReaderIconButton
                    label="Download PDF"
                    onClick={() => downloadBrandedChapterPdf(material)}
                  >
                    <Download className="w-4 h-4" />
                  </ReaderIconButton>
                )}

                {/* 2. Save / Bookmark */}
                <ReaderIconButton
                  label={isBookmarked ? 'Saved' : 'Save'}
                  active={isBookmarked}
                  onClick={() => onToggleBookmark(material.id)}
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                </ReaderIconButton>

                {/* 3. Share (Native Share Sheet + Clipboard Fallback) */}
                <ReaderIconButton
                  label={sharedFeedback ? 'Copied!' : 'Share'}
                  highlight={sharedFeedback ? 'emerald' : 'none'}
                  onClick={handleNativeShare}
                >
                  {sharedFeedback ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                </ReaderIconButton>

                {/* 4. Print (Desktop / Laptop / TV Only >= 768px) */}
                <ReaderIconButton
                  label="Print"
                  tooltipAlign="right"
                  className="hidden md:inline-flex"
                  onClick={handlePrint}
                >
                  <Printer className="w-4 h-4" />
                </ReaderIconButton>
              </div>
            </div>
          </header>

          {/* Document Header Block (Breadcrumbs, Title, Metadata & Mode Switcher) */}
          <div className="px-4 sm:px-8 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0E182D]">

          {/* Clickable Breadcrumb Trail: Home > State > Board > Class > Subject > Type */}
          {boardContext && onApplyContextFilter && (
            <nav
              aria-label="Resource Breadcrumb"
              className="no-print mb-2.5 flex items-center gap-1 overflow-x-auto pb-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
            >
              <button
                type="button"
                onClick={() => onApplyContextFilter({})}
                className="inline-flex items-center gap-1 hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
              >
                <Home className="w-3 h-3 shrink-0" />
                <span>{ui.recommendations.breadcrumbHome}</span>
              </button>

              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

              <button
                type="button"
                onClick={() => onApplyContextFilter({ scope: material.scope })}
                className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
              >
                {boardContext.stateName}
              </button>

              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

              <button
                type="button"
                onClick={() => onApplyContextFilter({ boardOrExam: material.boardOrExam })}
                className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-semibold text-[#102A56] dark:text-slate-200 transition-colors"
              >
                {material.boardOrExam}
              </button>

              {material.classLevel !== 'N/A' && (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() =>
                      onApplyContextFilter({
                        boardOrExam: material.boardOrExam,
                        classLevel: material.classLevel,
                      })
                    }
                    className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
                  >
                    {material.classLevel}
                  </button>
                </>
              )}

              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

              <button
                type="button"
                onClick={() =>
                  onApplyContextFilter({
                    boardOrExam: material.boardOrExam,
                    classLevel: material.classLevel !== 'N/A' ? material.classLevel : 'All',
                    subject: material.subject,
                  })
                }
                className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors"
              >
                {material.subject}
              </button>

              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

              <button
                type="button"
                onClick={() =>
                  onApplyContextFilter({
                    boardOrExam: material.boardOrExam,
                    classLevel: material.classLevel !== 'N/A' ? material.classLevel : 'All',
                    resourceType: material.resourceType,
                  })
                }
                className="text-[#2563EB] dark:text-[#60A5FA] font-semibold hover:underline"
              >
                {formatResourceTypeLabel(material.resourceType)}
              </button>
            </nav>
          )}

          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                  {material.boardOrExam}
                </span>
                {material.classLevel !== 'N/A' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{material.classLevel}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{material.subject}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {ui.materials.studyMediumPrefix}: {material.medium}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{material.year}</span>
              </div>
              <h2
                id="viewer-modal-title"
                className="mt-1.5 font-display font-bold text-lg sm:text-2xl text-[#102A56] dark:text-white leading-snug"
              >
                {material.title}
              </h2>
            </div>
          </div>

          {/* Segmented Reader Mode Tabs (Lesson Notes vs In-Site PDF Preview) */}
          {canShowPdfTab && (
            <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/90"
                role="tablist"
                aria-label="Study Material View Mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={readerTab === 'lesson'}
                  onClick={() => setReaderTab('lesson')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    readerTab === 'lesson'
                      ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{ui.viewer.lessonTab}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={readerTab === 'pdf'}
                  onClick={() => setReaderTab('pdf')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    readerTab === 'pdf'
                      ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>{ui.viewer.pdfTab}</span>
                </button>
              </div>
            </div>
          )}
          </div>

          {/* Reader Article Body */}
          <div className="px-4 sm:px-8 py-6">
            <div className="max-w-3xl mx-auto space-y-6">
            {/* Verification & Resource Metadata Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
                  {material.isOfficialLink || isOfficialBook ? (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>{ui.materials.officialBookBadge}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{material.verifiedLabel}</span>
                    </>
                  )}
                </span>
                <span>
                  {ui.viewer.resourceTypeLabel}: {formatResourceTypeLabel(material.resourceType)}
                </span>
                {material.estimatedReadMin && (
                  <span className="font-mono tabular-nums">~{material.estimatedReadMin} min</span>
                )}
              </div>
              <span className="text-slate-500 dark:text-slate-400">
                {ui.viewer.originalLangNote} ({material.medium})
              </span>
            </div>

            {/* === VIEW 1: RICH INTERACTIVE LESSON NOTES & DIAGRAMS === */}
            {readerTab === 'lesson' && (
              <div style={{ fontSize: `${fontSizePx}px` }} className="space-y-5">
                {/* Overview Lead */}
                <div>
                  <h3 className="font-display font-bold text-sm text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
                    {ui.viewer.overview}
                  </h3>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                    {material.summary}
                  </p>
                </div>

                {/* Rich Formatted Article + Structured Sections + Interleaved Diagrams */}
                <div className="space-y-4">{renderArticleWithDiagrams()}</div>

                {/* Official NCERT / Board Book Direct Portal Access (Copyright Compliant) */}
                {isOfficialBook && pdfInfo.directUrl && isSafeHttpUrl(pdfInfo.directUrl) ? (
                  <div className="no-print rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-display font-bold text-sm text-[#102A56] dark:text-white inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
                        <span>{ui.materials.officialBookBadge}</span>
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        To strictly respect official textbook copyright, this book opens directly on the authorized government or board portal rather than mirroring PDFs locally.
                      </p>
                    </div>
                    <a
                      href={pdfInfo.directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{ui.materials.openOfficialBook}</span>
                    </a>
                  </div>
                ) : (
                  /* Inline Prompt to Switch to PDF Tab when PDF is attached */
                  canShowPdfTab &&
                  (pdfInfo.embedUrl || isPdfLoading) && (
                    <div className="no-print rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                          {pdfInfo.isGoogleDrive
                            ? ui.viewer.embeddedDrive
                            : resolvedPdfFileName
                              ? `Attached PDF: ${resolvedPdfFileName}`
                              : ui.viewer.externalPdf}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          A full PDF document is attached to this lesson. Preview it right inside StudyGrid or download it directly.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setReaderTab('pdf')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{ui.viewer.pdfTab}</span>
                        </button>
                        {pdfInfo.downloadUrl && isSafePdfUrl(pdfInfo.downloadUrl) && (
                          <a
                            href={pdfInfo.downloadUrl}
                            target={isLocalFile ? undefined : '_blank'}
                            rel={isLocalFile ? undefined : 'noopener noreferrer'}
                            download={
                              isLocalFile
                                ? resolvedPdfFileName ||
                                  `${material.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'studygrid-note'}.pdf`
                                : undefined
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#102A56] dark:text-slate-100 hover:border-[#2563EB]"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{ui.viewer.downloadPdf}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )
                )}

                {/* Key Concepts Covered */}
                {material.keyTopics.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      {ui.viewer.keyConcepts}
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      {material.keyTopics.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* === VIEW 2: IN-SITE PDF PREVIEW (AUTO GOOGLE DRIVE /PREVIEW & INDEXEDDB BLOB) === */}
            {readerTab === 'pdf' && canShowPdfTab && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#2563EB]" />
                    <span>
                      {pdfInfo.isGoogleDrive
                        ? ui.viewer.embeddedDrive
                        : resolvedPdfFileName
                          ? resolvedPdfFileName
                          : ui.viewer.externalPdf}
                    </span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    {pdfInfo.downloadUrl && isSafePdfUrl(pdfInfo.downloadUrl) && (
                      <a
                        href={pdfInfo.downloadUrl}
                        target={isLocalFile ? undefined : '_blank'}
                        rel={isLocalFile ? undefined : 'noopener noreferrer'}
                        download={
                          isLocalFile
                            ? resolvedPdfFileName ||
                              `${material.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'studygrid-note'}.pdf`
                            : undefined
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{ui.viewer.downloadPdf}</span>
                      </a>
                    )}
                    {pdfInfo.directUrl && isSafeHttpUrl(pdfInfo.directUrl) && !isLocalFile && (
                      <a
                        href={pdfInfo.directUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 hover:border-[#2563EB] text-xs font-semibold transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{ui.viewer.openPdfTab}</span>
                      </a>
                    )}
                  </div>
                </div>

                {isPdfLoading ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] h-[360px] flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="w-6 h-6 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin" />
                    <span>Loading PDF document from local storage...</span>
                  </div>
                ) : pdfInfo.embedUrl && isTrustedPdfEmbedUrl(pdfInfo.embedUrl) ? (
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0B1324]">
                    {isLocalFile ? (
                      <iframe
                        src={pdfInfo.embedUrl}
                        title={`PDF preview for ${material.title}`}
                        className="w-full h-[460px] sm:h-[580px] border-0 bg-white"
                      />
                    ) : (
                      <iframe
                        src={pdfInfo.embedUrl}
                        title={`PDF preview for ${material.title}`}
                        className="w-full h-[460px] sm:h-[560px] border-0"
                        allow="autoplay"
                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                      />
                    )}
                  </div>
                ) : pdfInfo.directUrl && isSafeHttpUrl(pdfInfo.directUrl) && !isLocalFile ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] p-6 text-center space-y-3">
                    <FileText className="w-8 h-8 text-[#2563EB] dark:text-[#60A5FA] mx-auto" />
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {ui.viewer.externalPdf}
                    </p>
                    <a
                      href={pdfInfo.directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{ui.viewer.openPdfTab}</span>
                    </a>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-5 text-xs text-amber-900 dark:text-amber-200">
                    Could not load the local PDF file in this browser session. If you imported a backup or re-opened from another device, please re-upload the PDF or import the full JSON backup containing embedded PDFs.
                  </div>
                )}

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {pdfInfo.isGoogleDrive
                    ? 'Google Drive links automatically load via embedded /preview. Make sure file sharing is set to "Anyone with the link can view", or use Download PDF / Open in New Tab above.'
                    : isLocalFile
                      ? 'Uploaded PDF is stored in this browser (IndexedDB). Some mobile browsers prefer downloading the PDF directly if inline preview is unavailable—use the Download PDF button above.'
                      : 'If this external server blocks embedded previews, click Download PDF or Open in New Tab above.'}
                </p>
              </div>
            )}

            {/* Dynamic "More for [Board] [Class] ([State])" Recommendations Grid */}
            {allMaterials.length > 0 && onSelectMaterial && onApplyContextFilter && onLaunchQuiz && (
              <RelatedRecommendationsBlock
                ui={ui}
                material={material}
                allMaterials={allMaterials}
                allQuizzes={allQuizzes}
                onOpenMaterial={onSelectMaterial}
                onApplyContextFilter={onApplyContextFilter}
                onLaunchQuiz={onLaunchQuiz}
              />
            )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
