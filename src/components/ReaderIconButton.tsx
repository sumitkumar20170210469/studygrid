import React from 'react';

interface ReaderIconButtonProps {
  label: string;
  onClick?: () => void;
  href?: string;
  download?: string | boolean;
  active?: boolean;
  highlight?: 'emerald' | 'none';
  tooltipPosition?: 'bottom' | 'top';
  tooltipAlign?: 'center' | 'right';
  className?: string;
  children: React.ReactNode;
}

/**
 * Compact square icon-only action button (w-9 h-9, subtle muted outline)
 * with both native `title` and sleek desktop CSS `group-hover` floating tooltip pill.
 */
export const ReaderIconButton: React.FC<ReaderIconButtonProps> = ({
  label,
  onClick,
  href,
  download,
  active = false,
  highlight = 'none',
  tooltipPosition = 'bottom',
  tooltipAlign = 'center',
  className = '',
  children,
}) => {
  const baseClass = `group relative inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
    active
      ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA]'
      : highlight === 'emerald'
        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
        : 'border-slate-200/90 dark:border-slate-700/90 bg-white dark:bg-[#0B1324] text-slate-600 dark:text-slate-300 hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#60A5FA]'
  } ${className}`;

  const tooltipPosClass =
    tooltipPosition === 'top'
      ? 'bottom-full mb-1.5'
      : 'top-full mt-1.5';

  const tooltipAlignClass =
    tooltipAlign === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  const tooltip = (
    <span
      role="tooltip"
      className={`pointer-events-none hidden md:block absolute ${tooltipPosClass} ${tooltipAlignClass} z-40 px-2.5 py-1 rounded-md bg-[#102A56] dark:bg-slate-800 text-white text-[11px] font-semibold tracking-tight whitespace-nowrap shadow-md opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150`}
    >
      {label}
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        target={download ? undefined : '_blank'}
        rel={download ? undefined : 'noopener noreferrer'}
        download={download === true ? '' : download || undefined}
        aria-label={label}
        title={label}
        className={baseClass}
      >
        {children}
        {tooltip}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active || undefined}
      title={label}
      className={baseClass}
    >
      {children}
      {tooltip}
    </button>
  );
};
