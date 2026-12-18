/**
 * Unified 2-Column Compact Card Design System shared across all 10 StudyGrid Learning Tracks.
 * Matches the exact homepage "Explore Learning Tracks" dark-navy rounded card aesthetic.
 */

export const COMPACT_GRID_2COL = 'grid grid-cols-2 gap-3';
export const COMPACT_GRID_2COL_RESPONSIVE = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3';
export const COMPACT_GRID_2COL_THREE = 'grid grid-cols-2 sm:grid-cols-3 gap-3';

export function compactCardClass(isSelected: boolean): string {
  return `group text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-150 flex flex-col justify-start min-h-[104px] sm:min-h-[112px] active:scale-[0.98] ${
    isSelected
      ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-sm'
      : 'bg-white dark:bg-[#111C33] border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-[#102A56] dark:text-white'
  }`;
}

export function compactIconBoxClass(isSelected: boolean, accentClass: string): string {
  return `w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
    isSelected
      ? 'bg-white/15 text-white'
      : `bg-[#F8FAFC] dark:bg-[#0B1324] ${accentClass} group-hover:bg-[#2563EB]/10`
  }`;
}

export function compactCountClass(isSelected: boolean): string {
  return `font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap pt-1 ${
    isSelected ? 'text-blue-100' : 'text-[#2563EB] dark:text-[#60A5FA]'
  }`;
}

export function compactSubtitleClass(isSelected: boolean): string {
  return `text-[11px] sm:text-xs mt-1 leading-snug line-clamp-1 ${
    isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
  }`;
}

export const COMPACT_BACK_BTN_CLASS =
  'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-[#102A56] dark:text-white transition-colors whitespace-nowrap shrink-0 min-h-[38px] active:scale-[0.98]';
