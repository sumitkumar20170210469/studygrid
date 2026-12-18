import React from 'react';
import { ArrowLeft, BookOpen, FileQuestion } from 'lucide-react';

interface SectionEmptyStateProps {
  contextLabel?: string;
  onBack?: () => void;
  backLabel?: string;
  onRequestNote?: () => void;
  requestLabel?: string;
}

export const SectionEmptyState: React.FC<SectionEmptyStateProps> = ({
  contextLabel,
  onBack,
  backLabel = 'Back',
  onRequestNote,
  requestLabel = 'Request Notes',
}) => {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/90 dark:border-slate-800 px-5 py-8 sm:px-8 sm:py-10 text-center shadow-xs">
      <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/50 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center mx-auto mb-3.5">
        <BookOpen className="w-5 h-5" />
      </div>

      {contextLabel && (
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
          {contextLabel}
        </p>
      )}

      <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white leading-snug max-w-md mx-auto">
        Content for this section is being added soon. Check back shortly!
      </h3>

      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto leading-relaxed">
        Our editorial team is organizing syllabus-aligned chapters, notes, and papers for this section.
      </p>

      {(onBack || onRequestNote) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102A56] hover:bg-[#193C78] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{backLabel}</span>
            </button>
          )}
          {onRequestNote && (
            <button
              type="button"
              onClick={onRequestNote}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <FileQuestion className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
              <span>{requestLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
