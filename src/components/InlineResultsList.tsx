import React from 'react';
import { ArrowUpRight, Calendar, ExternalLink } from 'lucide-react';
import { UIStrings } from '../data/translations';
import { ExamResultItem } from '../types';
import { isSafeHttpUrl } from '../utils/urlHelpers';
import { groupByYearDesc } from '../utils/yearSort';
import { SectionEmptyState } from './SectionEmptyState';

interface InlineResultsListProps {
  ui: UIStrings;
  heading: string;
  items: ExamResultItem[];
  showEmptyState?: boolean;
  onBack?: () => void;
  onOpenResultDetail?: (item: ExamResultItem) => void;
  onOpenAllResultsHub?: () => void;
  allHubButtonLabel?: string;
}

export const InlineResultsList: React.FC<InlineResultsListProps> = ({
  ui,
  heading,
  items,
  showEmptyState = false,
  onBack,
  onOpenResultDetail,
  onOpenAllResultsHub,
  allHubButtonLabel,
}) => {
  if (items.length === 0) {
    if (!showEmptyState) return null;
    return (
      <div className="pt-2 space-y-3">
        <SectionEmptyState contextLabel={heading} onBack={onBack} />
      </div>
    );
  }

  const grouped = groupByYearDesc(items);

  return (
    <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
          {heading}
        </h3>
        {onOpenAllResultsHub && (
          <button
            type="button"
            onClick={onOpenAllResultsHub}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
          >
            <span>{allHubButtonLabel || ui.schoolClasses.allBoardResultsBtn}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        {grouped.map((group) => (
          <div key={group.year} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#102A56] dark:text-slate-200 font-mono tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                <span>{group.year}</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                {group.items.length}{' '}
                {group.items.length === 1
                  ? ui.schoolClasses.resultSingular
                  : ui.schoolClasses.resultPlural}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {group.items.map((res) => (
                <div
                  key={res.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {res.boardOrExam}
                      </span>
                      {res.classLevel && res.classLevel !== 'N/A' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{res.classLevel}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{res.year}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          res.status === 'Declared'
                            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            : 'text-amber-600 dark:text-amber-400 font-semibold'
                        }
                      >
                        {res.status}
                      </span>
                    </div>
                    <h4 className="mt-1 font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white leading-snug">
                      {res.title}
                    </h4>
                    {res.updatedNote && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {res.updatedNote}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isSafeHttpUrl(res.officialUrl) && (
                      <a
                        href={res.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px]"
                      >
                        <span>{ui.schoolClasses.openPortalBtn}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {onOpenResultDetail && (
                      <button
                        type="button"
                        onClick={() => onOpenResultDetail(res)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-[#102A56] dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px]"
                      >
                        <span>{ui.schoolClasses.viewDetailsBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
