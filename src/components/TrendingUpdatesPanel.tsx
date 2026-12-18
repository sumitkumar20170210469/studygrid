import React from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  Flame,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { TrendingSlotEntry } from '../utils/trending';

interface TrendingUpdatesPanelProps {
  ui: UIStrings;
  slots: TrendingSlotEntry[];
  totalAvailable: number;
  hasContextBoost: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelectSlot: (slot: TrendingSlotEntry) => void;
  onViewAllMaterials: () => void;
}

export const TrendingUpdatesPanel: React.FC<TrendingUpdatesPanelProps> = ({
  ui,
  slots,
  totalAvailable,
  hasContextBoost,
  isExpanded,
  onToggleExpand,
  onSelectSlot,
  onViewAllMaterials,
}) => {
  const canExpandInline = totalAvailable > slots.length || isExpanded;
  const remainingCount = Math.max(0, totalAvailable - slots.length);

  return (
    <section
      id="trending-updates"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10"
      aria-labelledby="trending-updates-heading"
    >
      <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Top Section Header with "View More →" Action */}
        <div
          className={`px-4 sm:px-6 py-4 sm:py-5 bg-[#F8FAFC] dark:bg-[#0E182D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            slots.length > 0 ? 'border-b border-slate-200 dark:border-slate-800' : ''
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="mt-0.5 w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
              <Flame className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <h2
                id="trending-updates-heading"
                className="font-display font-bold text-lg sm:text-xl text-[#102A56] dark:text-white tracking-tight"
              >
                {ui.trending.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                {ui.trending.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 pl-12 sm:pl-0">
            {hasContextBoost && (
              <span className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                {ui.trending.matchedForSearch}
              </span>
            )}
            <button
              type="button"
              onClick={canExpandInline ? onToggleExpand : onViewAllMaterials}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              <span>
                {isExpanded
                  ? 'Show Less'
                  : remainingCount > 0
                    ? `${ui.trending.viewAllBtn} (+${remainingCount})`
                    : ui.trending.viewAllBtn}
              </span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : canExpandInline ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
            </button>
            {isExpanded && (
              <button
                type="button"
                onClick={onViewAllMaterials}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              >
                <span>{ui.trending.viewAllBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Featured Update Cards Grid (Rendered whenever Firestore/Trending items exist) */}
        {slots.length > 0 && (
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {slots.map((slot, index) => (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => onSelectSlot(slot)}
                  className="group text-left rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324]/80 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:bg-white dark:hover:bg-[#15223D] p-4 transition-colors flex flex-col justify-between gap-3 cursor-pointer min-h-[144px]"
                >
                  <div className="min-w-0">
                    {/* Clean Unboxed Editorial Metadata Line */}
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA] shrink-0 tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {slot.resourceTypeLabel || slot.badge}
                        </span>
                        {slot.categoryLabel && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                              ·
                            </span>
                            <span className="truncate">{slot.categoryLabel}</span>
                          </>
                        )}
                      </div>
                      {slot.hasPdf ? (
                        <FileText className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                      ) : (
                        <BookOpen className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                      )}
                    </div>

                    <h3 className="mt-2 font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors leading-snug line-clamp-2">
                      {slot.title}
                    </h3>

                    {slot.summary ? (
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {slot.summary}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {slot.metaText}
                      </p>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 truncate">
                      {slot.metaText}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                      <span>{slot.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
