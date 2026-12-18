import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Minus,
  Plus,
  Printer,
  Share2,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { useResolvedPdfUrl } from '../hooks/useResolvedPdfUrl';
import { AdSenseConfig, StudyMaterial } from '../types';
import { downloadBrandedChapterPdf } from '../utils/pdfExport';
import {
  buildMaterialShareUrl,
  isSafePdfUrl,
  parseArticleBlocks,
  shareOrCopyLink,
} from '../utils/urlHelpers';
import { AdSenseSlot } from './AdSenseSlot';
import { ReaderIconButton } from './ReaderIconButton';

interface ChapterWebReaderProps {
  ui: UIStrings;
  chapter: StudyMaterial;
  bookChapters: StudyMaterial[];
  isBookmarked: boolean;
  adsenseConfig?: AdSenseConfig;
  onToggleBookmark: (id: string) => void;
  onSelectChapter: (chapter: StudyMaterial) => void;
  onClose: () => void;
}

const FONT_SIZE_STEPS = [15, 16, 18, 20, 22] as const;

export const ChapterWebReader: React.FC<ChapterWebReaderProps> = ({
  ui,
  chapter,
  bookChapters,
  isBookmarked,
  adsenseConfig,
  onToggleBookmark,
  onSelectChapter,
  onClose,
}) => {
  const [fontStepIndex, setFontStepIndex] = useState<number>(1); // default 16px
  const [sharedCopied, setSharedCopied] = useState(false);
  const [toolbarHiddenMobile, setToolbarHiddenMobile] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastScrollTopRef = useRef<number>(0);
  const fontSizePx = FONT_SIZE_STEPS[fontStepIndex];

  // Reset scroll position & reveal toolbar when switching chapters
  useEffect(() => {
    setToolbarHiddenMobile(false);
    lastScrollTopRef.current = 0;
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [chapter.id]);

  const handleReaderScroll = (e: React.UIEvent<HTMLDivElement>) => {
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

  const handleShareChapter = async () => {
    const outcome = await shareOrCopyLink({
      title: `${chapter.chapterTitle || chapter.title} | StudyGrid`,
      text: `${chapter.bookTitle ? `${chapter.bookTitle} · ` : ''}${chapter.boardOrExam} ${chapter.classLevel}`,
      url: buildMaterialShareUrl(chapter),
    });
    if (outcome === 'copied') {
      setSharedCopied(true);
      window.setTimeout(() => setSharedCopied(false), 2000);
    }
  };

  // Lock body scroll and support Escape key + keyboard Left/Right chapter navigation
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const currentIndex = useMemo(
    () => bookChapters.findIndex((c) => c.id === chapter.id),
    [bookChapters, chapter.id]
  );

  const prevChapter = currentIndex > 0 ? bookChapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < bookChapters.length - 1
      ? bookChapters[currentIndex + 1]
      : null;

  const articleBlocks = useMemo(
    () => parseArticleBlocks(chapter.articleContent),
    [chapter.articleContent]
  );

  const displayChapterHeading = chapter.chapterTitle?.trim()
    ? chapter.chapterNumber
      ? `${ui.schoolClasses.chapterPrefix} ${chapter.chapterNumber}: ${chapter.chapterTitle.trim()}`
      : chapter.chapterTitle.trim()
    : chapter.title;

  const hasSafeExternalUrl = isSafePdfUrl(chapter.pdfUrl);
  const {
    preview: chapterPdfPreview,
    isLocalFile: isChapterPdfLocal,
    fileName: chapterPdfFileName,
  } = useResolvedPdfUrl(chapter.pdfUrl);

  const renderRichLines = (rawBody: string) => {
    const lines = rawBody.split('\n').filter((l) => l.trim().length > 0);
    if (lines.length <= 1) {
      return (
        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rawBody}</p>
      );
    }
    return (
      <div className="space-y-2">
        {lines.map((line, i) => {
          const trimmed = line.trim();
          const isQuestion = /^(Q\d*[:.]|Question[:.]|प्रश्न[:.]?)/i.test(trimmed);
          const isAnswer = /^(A\d*[:.]|Ans[:.]|Answer[:.]|उत्तर[:.]?)/i.test(trimmed);
          return (
            <p
              key={i}
              className={
                isQuestion
                  ? 'font-semibold text-[#102A56] dark:text-white leading-relaxed pt-1'
                  : isAnswer
                    ? 'text-slate-700 dark:text-slate-200 leading-relaxed'
                    : 'text-slate-700 dark:text-slate-200 leading-relaxed'
              }
            >
              {trimmed}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={displayChapterHeading}
      className="fixed inset-0 z-50 bg-[#F8FAFC] dark:bg-[#0B1324] text-[#0F172A] dark:text-[#F1F5F9] flex flex-col overflow-hidden"
    >
      {/* Scrollable Reading Canvas with Auto-Hiding Ultra-Slim Top Toolbar on Mobile */}
      <div
        ref={scrollContainerRef}
        onScroll={handleReaderScroll}
        className="flex-1 overflow-y-auto"
      >
        <header
          className={`no-print sticky top-0 z-30 bg-white/95 dark:bg-[#111C33]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-transform duration-200 ease-out ${
            toolbarHiddenMobile ? '-translate-y-full md:translate-y-0' : 'translate-y-0'
          }`}
        >
          <div className="max-w-5xl mx-auto py-1.5 px-3 md:py-2.5 md:px-6 flex items-center justify-between gap-2">
            {/* Left: Compact Back Button & Desktop Book Title Context */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border border-slate-200/90 dark:border-slate-700/90 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                <span>{ui.postDetail.backToHome}</span>
              </button>

              {chapter.bookTitle && (
                <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                  <BookOpen className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                  <span className="font-semibold text-[#102A56] dark:text-slate-200 truncate">
                    {chapter.bookTitle}
                  </span>
                </div>
              )}
            </div>

            {/* Right: Desktop A-/16px/A+ Zoom + 3 Sleek Icon-Only Actions (+ Print on Desktop/TV) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Desktop/TV-Only Font Size Zoom Controls (>= 768px) */}
              <div
                className="hidden md:inline-flex items-center rounded-lg border border-slate-200/90 dark:border-slate-700/90 bg-[#F8FAFC] dark:bg-[#0B1324] h-9 px-0.5 mr-1 shrink-0"
                aria-label="Adjust reading font size"
              >
                <button
                  type="button"
                  onClick={() => setFontStepIndex((i) => Math.max(0, i - 1))}
                  disabled={fontStepIndex === 0}
                  aria-label="Decrease font size"
                  title="Decrease text size"
                  className="inline-flex items-center justify-center gap-0.5 px-2 h-7 rounded-md text-xs font-bold text-[#102A56] dark:text-slate-100 hover:bg-white dark:hover:bg-[#111C33] disabled:opacity-40 transition-colors cursor-pointer"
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
                  className="inline-flex items-center justify-center gap-0.5 px-2 h-7 rounded-md text-xs font-bold text-[#102A56] dark:text-slate-100 hover:bg-white dark:hover:bg-[#111C33] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <span>A</span>
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {/* 1. Download PDF (Mobile & Desktop/TV) */}
              <ReaderIconButton
                label="Download PDF"
                onClick={() => downloadBrandedChapterPdf(chapter)}
              >
                <Download className="w-4 h-4" />
              </ReaderIconButton>

              {/* 2. Save / Bookmark (Mobile & Desktop/TV) */}
              <ReaderIconButton
                label={isBookmarked ? 'Saved' : 'Save'}
                active={isBookmarked}
                onClick={() => onToggleBookmark(chapter.id)}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </ReaderIconButton>

              {/* 3. Share (Mobile & Desktop/TV — native share sheet + clipboard fallback) */}
              <ReaderIconButton
                label={sharedCopied ? 'Copied!' : 'Share'}
                highlight={sharedCopied ? 'emerald' : 'none'}
                onClick={handleShareChapter}
              >
                {sharedCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              </ReaderIconButton>

              {/* 4. Print (Desktop/Laptop/TV Only >= 768px) */}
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
        </header>

        <article className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-7">
          {/* Clean Clickable Breadcrumb Trail & Metadata */}
          <header className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
            <nav
              aria-label="Chapter Breadcrumb"
              className="flex items-center gap-1.5 overflow-x-auto text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
            >
              <span>{chapter.boardOrExam}</span>
              {chapter.classLevel !== 'N/A' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{chapter.classLevel}</span>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{chapter.subject}</span>
              {chapter.bookTitle && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={onClose}
                    className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    {chapter.bookTitle}
                  </button>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold text-[#102A56] dark:text-slate-200">
                {chapter.chapterNumber
                  ? `${ui.schoolClasses.chapterPrefix} ${chapter.chapterNumber}`
                  : chapter.title}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{chapter.boardOrExam}</span>
              {chapter.classLevel !== 'N/A' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{chapter.classLevel}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{chapter.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.medium} Medium</span>
              {chapter.estimatedReadMin && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3 h-3" />
                    {chapter.estimatedReadMin} min
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white leading-tight text-balance">
              {displayChapterHeading}
            </h1>

            {hasSafeExternalUrl && (() => {
              const safeChapterHref =
                chapterPdfPreview.downloadUrl ?? chapterPdfPreview.directUrl ?? chapter.pdfUrl;
              return safeChapterHref && isSafePdfUrl(safeChapterHref) ? (
                <div className="pt-1">
                  <a
                    href={safeChapterHref}
                  target={isChapterPdfLocal ? undefined : '_blank'}
                  rel={isChapterPdfLocal ? undefined : 'noopener noreferrer'}
                  download={
                    isChapterPdfLocal
                      ? chapterPdfFileName ||
                        `${chapter.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'studygrid-chapter'}.pdf`
                      : undefined
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  {isChapterPdfLocal ? (
                    <Download className="w-3.5 h-3.5" />
                  ) : (
                    <ExternalLink className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isChapterPdfLocal
                      ? `Download Attached PDF${chapterPdfFileName ? ` (${chapterPdfFileName})` : ''}`
                      : 'Open Original Source / Reference PDF'}
                  </span>
                </a>
              </div>
              ) : null;
            })()}
          </header>

          {/* Reading Body Scaled by User Font Size Toggle */}
          <div style={{ fontSize: `${fontSizePx}px` }} className="space-y-7">
            {/* Chapter Summary */}
            {chapter.summary && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-4 sm:p-5 space-y-1.5">
                <h2 className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                  {ui.schoolClasses.chapterSummaryHeading}
                </h2>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {chapter.summary}
                </p>
              </section>
            )}

            {/* Key Points & Topics */}
            {chapter.keyTopics.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                  {ui.schoolClasses.keyPointsHeading}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-5 list-disc text-slate-700 dark:text-slate-200">
                  {chapter.keyTopics.map((topic, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {topic}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Rich Article Content (Headings, Lists, Formulas, Q&A, Paragraphs) */}
            {articleBlocks.length > 0 && (
              <section className="space-y-4">
                {articleBlocks.map((block, idx) => {
                  if (block.type === 'h2') {
                    return (
                      <h2
                        key={idx}
                        className="font-display font-bold text-lg sm:text-xl text-[#102A56] dark:text-white pt-3"
                      >
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'h3') {
                    return (
                      <h3
                        key={idx}
                        className="font-display font-bold text-base sm:text-lg text-[#1E3A8A] dark:text-[#93C5FD] pt-2"
                      >
                        {block.text}
                      </h3>
                    );
                  }
                  if (block.type === 'callout') {
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] px-4 py-3 font-mono text-sm font-semibold text-[#102A56] dark:text-[#93C5FD] overflow-x-auto"
                      >
                        {block.text}
                      </div>
                    );
                  }
                  if (block.type === 'list') {
                    return (
                      <ul
                        key={idx}
                        className="space-y-1.5 pl-5 list-disc text-slate-700 dark:text-slate-200"
                      >
                        {block.items.map((item, j) => (
                          <li key={j} className="leading-relaxed">
                            {item}
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return <div key={idx}>{renderRichLines(block.text)}</div>;
                })}
              </section>
            )}

            {/* Structured Study Sections (with Formula Callouts) */}
            {chapter.sections && chapter.sections.length > 0 && (
              <div className="space-y-6">
                {chapter.sections.map((sec, idx) => (
                  <section
                    key={idx}
                    className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 first:border-t-0 first:pt-0"
                  >
                    <h2 className="font-display font-bold text-lg sm:text-xl text-[#102A56] dark:text-white">
                      {sec.heading}
                    </h2>
                    {renderRichLines(sec.body)}
                    {sec.formula && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] px-4 py-3 font-mono text-sm font-semibold text-[#102A56] dark:text-[#93C5FD] overflow-x-auto">
                        {sec.formula}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Branded PDF Callout & Previous / Next Chapter Navigation */}
          <footer className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                  Save this chapter for offline revision
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Prints a clean StudyGrid formatted PDF with subtle StudyGrid • Structured Learning Hub footer branding.
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadBrandedChapterPdf(chapter)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{ui.schoolClasses.downloadBrandedPdfBtn}</span>
              </button>
            </div>

            {(prevChapter || nextChapter) && (
              <nav
                aria-label="Chapter pagination"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {prevChapter ? (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(prevChapter)}
                    className="group text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors flex flex-col justify-between gap-1"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{ui.schoolClasses.prevChapterLabel}</span>
                    </span>
                    <span className="font-display font-bold text-sm text-[#102A56] dark:text-white line-clamp-1">
                      {prevChapter.chapterNumber
                        ? `${ui.schoolClasses.chapterPrefix} ${prevChapter.chapterNumber}: `
                        : ''}
                      {prevChapter.chapterTitle || prevChapter.title}
                    </span>
                  </button>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(nextChapter)}
                    className="group text-right p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors flex flex-col items-end justify-between gap-1"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      <span>{ui.schoolClasses.nextChapterLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-display font-bold text-sm text-[#102A56] dark:text-white line-clamp-1">
                      {nextChapter.chapterNumber
                        ? `${ui.schoolClasses.chapterPrefix} ${nextChapter.chapterNumber}: `
                        : ''}
                      {nextChapter.chapterTitle || nextChapter.title}
                    </span>
                  </button>
                )}
              </nav>
            )}

            {adsenseConfig && (
              <AdSenseSlot config={adsenseConfig} slotKey="readerFooter" />
            )}
          </footer>
        </article>
      </div>
    </div>
  );
};
