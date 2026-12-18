import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Megaphone, Pause, Play, ArrowUpRight } from 'lucide-react';
import { NoticeItem } from '../types';
import { UIStrings } from '../data/translations';
import { isSafeHttpUrl } from '../utils/urlHelpers';

interface NoticeTickerProps {
  notices: NoticeItem[];
  ui: UIStrings;
  onNoticeClick: (notice: NoticeItem) => void;
}

export const NoticeTicker: React.FC<NoticeTickerProps> = ({ notices, ui, onNoticeClick }) => {
  const activeNotices = notices.filter((n) => n.active);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = activeNotices.length > 0 ? index % activeNotices.length : 0;

  useEffect(() => {
    if (paused || activeNotices.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeNotices.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, activeNotices.length]);

  if (activeNotices.length === 0) return null;

  const current = activeNotices[safeIndex];
  const hasExternalUrl = isSafeHttpUrl(current.externalUrl);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + activeNotices.length) % activeNotices.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % activeNotices.length);
  };

  return (
    <div
      className="w-full bg-[#102A56] dark:bg-[#0F1E3A] text-white border-b border-[#1E3A6E]"
      role="region"
      aria-label={ui.notice.label}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4] whitespace-nowrap shrink-0">
            <Megaphone className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.notice.label}</span>
          </span>
          <span className="text-slate-500 hidden sm:inline" aria-hidden="true">
            |
          </span>

          {hasExternalUrl ? (
            <a
              href={current.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs sm:text-sm text-slate-100 hover:text-white hover:underline truncate flex items-center gap-1.5 min-w-0"
            >
              <span className="truncate">{current.text}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#5EEAD4]" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onNoticeClick(current)}
              className="text-left text-xs sm:text-sm text-slate-100 hover:text-white hover:underline truncate min-w-0"
            >
              <span className="text-slate-300 font-medium mr-2 hidden md:inline">
                {current.category} · {current.dateLabel}:
              </span>
              <span>{current.text}</span>
            </button>
          )}
        </div>

        {activeNotices.length > 1 && (
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[11px] font-mono tabular-nums text-slate-300 mr-1 hidden sm:inline">
              {safeIndex + 1}/{activeNotices.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              className="p-1.5 rounded hover:bg-white/10 text-slate-200 transition-colors"
              aria-label="Previous update"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="p-1.5 rounded hover:bg-white/10 text-slate-200 transition-colors"
              aria-label={paused ? ui.notice.resume : ui.notice.pause}
              title={paused ? ui.notice.resume : ui.notice.pause}
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1.5 rounded hover:bg-white/10 text-slate-200 transition-colors"
              aria-label="Next update"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
