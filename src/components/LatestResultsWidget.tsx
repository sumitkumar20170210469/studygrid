import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Radio,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { ExamResultItem, ResultCategory, ResultStatus } from '../types';
import { isSafeHttpUrl } from '../utils/urlHelpers';

interface LatestResultsWidgetProps {
  ui: UIStrings;
  results: ExamResultItem[];
  onOpenResultsDirectory: (category?: 'All' | ResultCategory) => void;
}

function getStatusMeta(status: ResultStatus, ui: UIStrings) {
  if (status === 'Declared') {
    return {
      label: ui.results.statusDeclared,
      className: 'text-emerald-700 dark:text-emerald-400',
      Icon: CheckCircle2,
    };
  }
  if (status === 'Active') {
    return {
      label: ui.results.statusActive,
      className: 'text-[#2563EB] dark:text-[#60A5FA]',
      Icon: Radio,
    };
  }
  return {
    label: ui.results.statusUpcoming,
    className: 'text-amber-700 dark:text-amber-400',
    Icon: Clock,
  };
}

export const LatestResultsWidget: React.FC<LatestResultsWidgetProps> = ({
  ui,
  results,
  onOpenResultsDirectory,
}) => {
  // Prioritize NEW and Declared/Active results for the homepage quick widget
  const featuredResults = [...results]
    .sort((a, b) => {
      const score = (r: ExamResultItem) =>
        (r.isNew ? 4 : 0) + (r.status === 'Declared' ? 2 : r.status === 'Active' ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 6);

  if (featuredResults.length === 0) return null;

  return (
    <section
      aria-labelledby="latest-results-widget-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8"
    >
      <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Prominent Quick Access Header Strip */}
        <div className="px-5 sm:px-6 py-4 bg-[#102A56] text-white flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-white" />
            </span>
            <div className="min-w-0">
              <h2
                id="latest-results-widget-heading"
                className="font-display font-bold text-base sm:text-lg leading-tight text-white"
              >
                {ui.results.widgetTitle}
              </h2>
              <p className="text-xs text-blue-200 mt-0.5 leading-snug">
                {ui.results.widgetSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenResultsDirectory('School Board')}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              {ui.results.categorySchool}
            </button>
            <button
              type="button"
              onClick={() => onOpenResultsDirectory('Entrance Exam')}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              JEE / NEET / CUET
            </button>
            <button
              type="button"
              onClick={() => onOpenResultsDirectory('All')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <span>{ui.results.viewAllBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clean Multi-Column Latest Results Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-slate-200/70 dark:bg-slate-800">
          {featuredResults.map((item) => {
            const safeUrl = isSafeHttpUrl(item.officialUrl) ? item.officialUrl : '#exam-results';
            const statusMeta = getStatusMeta(item.status, ui);
            const StatusIcon = statusMeta.Icon;

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#111C33] p-4 sm:p-5 flex flex-col justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-[#15223D] transition-colors"
              >
                <div>
                  {/* Quiet Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {item.isNew && (
                      <span className="font-mono text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-[#60A5FA]">
                        {ui.results.newBadge}
                      </span>
                    )}
                    <span className="font-semibold text-[#102A56] dark:text-white">
                      {item.boardOrExam}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{item.year}</span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className={`inline-flex items-center gap-1 font-semibold ${statusMeta.className}`}>
                      <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <h3 className="mt-2 font-display font-bold text-sm sm:text-[15px] leading-snug text-[#102A56] dark:text-white line-clamp-2">
                    {item.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {item.classLevel !== 'N/A' ? item.classLevel : item.category}
                  </span>
                  {safeUrl.startsWith('http') ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{ui.results.checkOfficialResult}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenResultsDirectory('All')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{ui.results.viewAllBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
