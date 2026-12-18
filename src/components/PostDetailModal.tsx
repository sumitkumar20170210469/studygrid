import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  Home,
  Link2,
  Printer,
  Radio,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { ExamResultItem, LiveNotificationItem, StudyMaterial } from '../types';
import {
  ArticleBlock,
  buildItemShareUrl,
  copyTextToClipboard,
  isSafeHttpUrl,
  parseArticleBlocks,
  shareOrCopyLink,
} from '../utils/urlHelpers';

export type ActivePostDetail =
  | { kind: 'result'; item: ExamResultItem }
  | { kind: 'notification'; item: LiveNotificationItem };

interface PostDetailModalProps {
  post: ActivePostDetail | null;
  ui: UIStrings;
  linkedMaterial?: StudyMaterial | null;
  onClose: () => void;
  onOpenMaterial?: (material: StudyMaterial) => void;
}

function getHostname(url?: string): string {
  if (!url || !isSafeHttpUrl(url)) return '';
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

function formatReadableDate(isoOrYear?: string): string {
  if (!isoOrYear) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrYear)) {
    const parsed = new Date(`${isoOrYear}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  return isoOrYear;
}

function buildFallbackInstructions(post: ActivePostDetail, hostLabel: string): string {
  const portalHint = hostLabel ? ` (${hostLabel})` : '';
  if (post.kind === 'result') {
    const r = post.item;
    const itemType = r.itemType ?? 'Result';
    if (itemType === 'Admit Card') {
      return `Official ${r.boardOrExam} ${r.year} Admit Card & exam schedule details for ${r.title}.

## How to Download Your Admit Card
1. Click the "Open Official Portal / Download Link" button below to visit the official portal${portalHint}.
2. Open the Admit Card / Candidate Login section for ${r.boardOrExam} (${r.year}).
3. Enter your Registration Number / Roll Number and Date of Birth carefully.
4. Download the PDF call letter, check your exam date, shift timing, and exam center address, and print a clear copy.

> Carry your printed Admit Card along with an original government-issued photo ID proof on exam day.`;
    }
    if (itemType === 'Notification') {
      return `Official ${r.boardOrExam} ${r.year} recruitment / examination notification details for ${r.title}.

## How to Check Official Notification & Apply
1. Click the "Open Official Portal / Download Link" button below to visit ${hostLabel || 'the official website'}.
2. Download and carefully read the official notification PDF for eligibility, age limit, syllabus, and important dates.
3. Complete online registration before the closing date and keep a copy of your application confirmation receipt.`;
    }
    return `Official ${r.boardOrExam}${r.classLevel !== 'N/A' && r.classLevel !== 'Recruitment' ? ` (${r.classLevel})` : ''} ${r.year} Result portal guide for ${r.title}.

## How to Check Your Result Online
1. Click the "Open Official Portal / Download Link" button below to open the official result website${portalHint}.
2. Select "${r.title}" from the active results list.
3. Enter your Roll Number / Seat Number and any required Admit Card details accurately.
4. Click Submit to view your marksheet and save or print a provisional copy for reference.`;
  }

  const n = post.item;
  if (n.tag === 'Admit Card') {
    return `Official update regarding ${n.title}.

## Steps to Download Admit Card
1. Open the official portal link below${portalHint}.
2. Log in with your Registration Number / Roll Number and Date of Birth.
3. Download and print your e-Admit Card after verifying your photo and exam center details.`;
  }
  if (n.tag === 'Study Material') {
    return `New study material update on StudyGrid: ${n.title}.

## How to Study & Download
1. Tap the button below to open the complete notes, key concepts, and PDF preview directly inside StudyGrid.
2. Bookmark this resource or copy the direct link to revise anytime.`;
  }
  if (n.tag === 'Job Notification') {
    return `Latest recruitment and examination notification: ${n.title}.

## Important Next Steps
1. Open the official portal link below${portalHint} to read the full advertisement PDF.
2. Verify educational qualification, age criteria, and application fee details before applying online.`;
  }
  return `Latest official result update: ${n.title}.

## How to Check Your Result
1. Click the official portal link below${portalHint}.
2. Enter your Roll Number / Registration details as printed on your admit card.
3. Download and save a provisional copy of your scorecard.`;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  ui,
  linkedMaterial,
  onClose,
  onOpenMaterial,
}) => {
  const [copied, setCopied] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);

  useEffect(() => {
    if (!post) return;
    setCopied(false);
    setSharedCopied(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, onClose]);

  const viewModel = useMemo(() => {
    if (!post) return null;

    if (post.kind === 'result') {
      const r = post.item;
      const itemType = r.itemType ?? 'Result';
      const badgeLabel =
        itemType === 'Admit Card'
          ? ui.results.typeAdmitCard
          : itemType === 'Notification'
            ? ui.results.typeNotification
            : ui.results.typeResult;
      const badgeClass =
        itemType === 'Admit Card'
          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
          : itemType === 'Notification'
            ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800'
            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';

      const statusLabel =
        r.status === 'Declared'
          ? ui.results.statusDeclared
          : r.status === 'Active'
            ? ui.results.statusActive
            : ui.results.statusUpcoming;
      const statusClass =
        r.status === 'Declared'
          ? 'text-emerald-700 dark:text-emerald-400'
          : r.status === 'Active'
            ? 'text-[#2563EB] dark:text-[#60A5FA]'
            : 'text-amber-700 dark:text-amber-400';
      const StatusIcon =
        r.status === 'Declared' ? CheckCircle2 : r.status === 'Active' ? Radio : Clock;

      const ctaLabel =
        itemType === 'Admit Card'
          ? ui.postDetail.downloadAdmitBtn
          : itemType === 'Notification'
            ? ui.postDetail.openNotificationBtn
            : ui.postDetail.officialPortalBtn;

      const directUrl = buildItemShareUrl(r);
      const hostLabel = getHostname(r.officialUrl);
      const rawDescription = r.description?.trim() || buildFallbackInstructions(post, hostLabel);

      return {
        id: r.id,
        title: r.title,
        badgeLabel,
        badgeClass,
        boardOrAuthority: r.boardOrExam,
        category: r.category,
        subContext: [
          r.govtState,
          r.category === 'School Board' && r.classLevel !== 'N/A' ? r.classLevel : undefined,
        ]
          .filter(Boolean)
          .join(' · '),
        dateDisplay: formatReadableDate(r.publishedDate || r.year),
        statusLabel,
        statusClass,
        StatusIcon,
        officialUrl: isSafeHttpUrl(r.officialUrl) ? r.officialUrl : undefined,
        hostLabel,
        ctaLabel,
        updatedNote: r.updatedNote,
        directUrl,
        blocks: parseArticleBlocks(rawDescription),
      };
    }

    const n = post.item;
    const badgeLabel =
      n.tag === 'Admit Card'
        ? ui.notifications.tagAdmitCard
        : n.tag === 'Job Notification'
          ? ui.notifications.tagNotification
          : n.tag === 'Study Material'
            ? ui.notifications.tagMaterial
            : ui.notifications.tagResult;
    const badgeClass =
      n.tag === 'Admit Card'
        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
        : n.tag === 'Job Notification'
          ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800'
          : n.tag === 'Study Material'
            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] border-blue-200 dark:border-blue-800'
            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';

    const ctaLabel =
      n.tag === 'Admit Card'
        ? ui.postDetail.downloadAdmitBtn
        : n.tag === 'Job Notification'
          ? ui.postDetail.openNotificationBtn
          : n.tag === 'Study Material'
            ? ui.postDetail.openMaterialBtn
            : ui.postDetail.officialPortalBtn;

    const directUrl = buildItemShareUrl(n);
    const hostLabel = getHostname(n.linkUrl);
    const rawDescription = n.description?.trim() || buildFallbackInstructions(post, hostLabel);

    return {
      id: n.id,
      title: n.title,
      badgeLabel,
      badgeClass,
      boardOrAuthority: n.targetCategory,
      category: n.targetCategory,
      subContext: n.tag,
      dateDisplay: formatReadableDate(n.date),
      statusLabel: ui.results.statusActive,
      statusClass: 'text-[#2563EB] dark:text-[#60A5FA]',
      StatusIcon: Radio,
      officialUrl: isSafeHttpUrl(n.linkUrl) ? n.linkUrl : undefined,
      hostLabel,
      ctaLabel,
      updatedNote: n.actionLabel,
      directUrl,
      blocks: parseArticleBlocks(rawDescription),
    };
  }, [post, ui]);

  if (!post || !viewModel) return null;

  const StatusIcon = viewModel.StatusIcon;

  const handleCopyDirectLink = async () => {
    const ok = await copyTextToClipboard(viewModel.directUrl);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    const outcome = await shareOrCopyLink({
      title: `${viewModel.title} | StudyGrid`,
      text: `${viewModel.badgeLabel} · ${viewModel.boardOrAuthority}${viewModel.dateDisplay ? ` · ${viewModel.dateDisplay}` : ''}`,
      url: viewModel.directUrl,
    });
    if (outcome === 'copied') {
      setSharedCopied(true);
      setTimeout(() => setSharedCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F8FAFC] dark:bg-[#0B1324] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
    >
      {/* Sticky Top Navigation Bar (Device-Smart: Back + Share on mobile; + Copy Link & Print on desktop) */}
      <header className="no-print sticky top-0 z-20 bg-white/95 dark:bg-[#0E182D]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111C33] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            <span>{ui.postDetail.backToHome}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
            >
              {sharedCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-emerald-700 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyDirectLink}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-emerald-700 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dedicated Post / Update Article View */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">
        {/* Clickable Breadcrumb Trail */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 overflow-x-auto text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
        >
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.recommendations.breadcrumbHome}</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={onClose}
            className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-medium transition-colors cursor-pointer"
          >
            {ui.trending.title}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-semibold text-[#102A56] dark:text-slate-200 truncate">
            {viewModel.boardOrAuthority}
          </span>
        </nav>

        <article className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          {/* Post Header Block */}
          <div className="p-5 sm:p-8 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 to-white dark:from-[#0E182D] dark:to-[#111C33]">
            {/* Clean Metadata Row */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded border font-mono text-[10px] font-bold tracking-wider uppercase ${viewModel.badgeClass}`}
              >
                {viewModel.badgeLabel}
              </span>
              <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                {viewModel.boardOrAuthority}
              </span>
              {viewModel.subContext && viewModel.subContext !== viewModel.badgeLabel && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                    ·
                  </span>
                  <span>{viewModel.subContext}</span>
                </>
              )}
              {viewModel.dateDisplay && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {viewModel.dateDisplay}
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className={`inline-flex items-center gap-1 font-semibold ${viewModel.statusClass}`}>
                <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{viewModel.statusLabel}</span>
              </span>
            </div>

            {/* Post Title */}
            <h1
              id="post-detail-title"
              className="mt-3.5 font-display font-extrabold text-2xl sm:text-3xl text-[#102A56] dark:text-white leading-tight [text-wrap:balance]"
            >
              {viewModel.title}
            </h1>

            {viewModel.updatedNote && (
              <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {viewModel.updatedNote}
              </p>
            )}

            {/* Structured Key Facts Row */}
            <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {ui.postDetail.categoryLabel}
                </dt>
                <dd className="mt-0.5 text-xs sm:text-sm font-semibold text-[#102A56] dark:text-white">
                  {viewModel.category}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {ui.postDetail.publishedLabel}
                </dt>
                <dd className="mt-0.5 text-xs sm:text-sm font-mono font-semibold tabular-nums text-[#102A56] dark:text-white">
                  {viewModel.dateDisplay || '2026'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {ui.postDetail.statusLabel}
                </dt>
                <dd className={`mt-0.5 text-xs sm:text-sm font-semibold ${viewModel.statusClass}`}>
                  {viewModel.statusLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {ui.postDetail.portalHostLabel}
                </dt>
                <dd className="mt-0.5 text-xs sm:text-sm font-mono font-medium text-slate-700 dark:text-slate-200 truncate">
                  {viewModel.hostLabel || (linkedMaterial ? 'studygrid.in' : 'Official Portal')}
                </dd>
              </div>
            </dl>
          </div>

          {/* Detailed Description / Instructions Body */}
          <div className="p-5 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <FileText className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
              <h2 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                {ui.postDetail.instructionsHeading}
              </h2>
            </div>

            <div className="space-y-4">
              {viewModel.blocks.map((block: ArticleBlock, idx: number) => {
                if (block.type === 'h2') {
                  return (
                    <h3
                      key={`pb-${idx}`}
                      className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white pt-2 first:pt-0 tracking-tight"
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'h3') {
                  return (
                    <h4
                      key={`pb-${idx}`}
                      className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-slate-100 pt-1"
                    >
                      {block.text}
                    </h4>
                  );
                }
                if (block.type === 'callout') {
                  return (
                    <div
                      key={`pb-${idx}`}
                      className="px-4 py-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-[#102A56] dark:text-[#93C5FD] leading-relaxed"
                    >
                      {block.text}
                    </div>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <ol
                      key={`pb-${idx}`}
                      className="space-y-2.5 pl-1"
                    >
                      {block.items.map((step, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200"
                        >
                          <span className="mt-0.5 w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-[#60A5FA] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {sIdx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  );
                }
                return (
                  <p
                    key={`pb-${idx}`}
                    className="text-sm sm:text-[15px] leading-7 text-slate-700 dark:text-slate-200"
                  >
                    {block.text}
                  </p>
                );
              })}
            </div>

            {/* Prominent Primary CTA Section */}
            {(linkedMaterial || viewModel.officialUrl) && (
              <div className="pt-4 mt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
                {linkedMaterial && onOpenMaterial && (
                  <button
                    type="button"
                    onClick={() => onOpenMaterial(linkedMaterial)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>{ui.postDetail.openMaterialBtn}</span>
                  </button>
                )}

                {viewModel.officialUrl && isSafeHttpUrl(viewModel.officialUrl) && (
                  <a
                    href={viewModel.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>{viewModel.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                )}
              </div>
            )}
          </div>
        </article>

        {/* Independent Verification Disclaimer */}
        <div className="rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/70 px-4 py-3 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {ui.postDetail.disclaimerNote}
          </p>
        </div>
      </main>
    </div>
  );
};
