import React from 'react';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbSegment {
  label: string;
  onClick?: () => void;
}

interface ViewNavHeaderProps {
  onBack: () => void;
  backLabel?: string;
  breadcrumbs: BreadcrumbSegment[];
  rightSlot?: React.ReactNode;
  variant?: 'page' | 'compact';
  className?: string;
}

export const ViewNavHeader: React.FC<ViewNavHeaderProps> = ({
  onBack,
  backLabel = 'Back',
  breadcrumbs,
  rightSlot,
  variant = 'page',
  className = '',
}) => {
  const isCompact = variant === 'compact';

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 ${
        isCompact
          ? 'px-4 sm:px-5 py-2.5 bg-slate-50/90 dark:bg-[#0B1324]/80 border-b border-slate-200/80 dark:border-slate-800'
          : 'mb-4 sm:mb-5 pb-3 border-b border-slate-200/80 dark:border-slate-800/80'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#60A5FA] font-semibold text-[#102A56] dark:text-white shadow-2xs transition-colors whitespace-nowrap shrink-0 active:scale-[0.98] cursor-pointer ${
            isCompact ? 'px-2.5 py-1.5 text-xs min-h-[32px]' : 'px-3.5 py-2 text-xs sm:text-[13px] min-h-[36px]'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
          <span>{backLabel}</span>
        </button>

        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1 text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 min-w-0"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                  )}
                  {isLast || !crumb.onClick ? (
                    <span
                      aria-current={isLast ? 'page' : undefined}
                      className={`inline-flex items-center gap-1 truncate max-w-[180px] sm:max-w-[260px] ${
                        isLast
                          ? 'font-bold text-[#102A56] dark:text-white'
                          : 'font-medium text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isFirst && <Home className="w-3.5 h-3.5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />}
                      <span className="truncate">{crumb.label}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={crumb.onClick}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-[#2563EB] dark:hover:text-[#60A5FA] hover:underline transition-colors truncate max-w-[160px] sm:max-w-[220px] cursor-pointer"
                    >
                      {isFirst && <Home className="w-3.5 h-3.5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />}
                      <span className="truncate">{crumb.label}</span>
                    </button>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};
