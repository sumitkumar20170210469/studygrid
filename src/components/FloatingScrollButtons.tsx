import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

interface FloatingScrollButtonsProps {
  hidden?: boolean;
}

export const FloatingScrollButtons: React.FC<FloatingScrollButtonsProps> = ({
  hidden = false,
}) => {
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const updateScrollState = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewportHeight = window.innerHeight || 0;
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    );

    const hasScrollableRoom = docHeight > viewportHeight + 120;
    setCanScrollUp(scrollY > 140);
    setCanScrollDown(hasScrollableRoom && scrollY + viewportHeight < docHeight - 140);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(() => updateScrollState());
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [updateScrollState]);

  if (hidden || (!canScrollUp && !canScrollDown)) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    );
    window.scrollTo({ top: docHeight, behavior: 'smooth' });
  };

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col gap-2 no-print"
      aria-label="Page scroll controls"
    >
      {canScrollUp && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Scroll to top"
          className="w-10 h-10 rounded-full bg-white/95 dark:bg-[#111C33]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-[#102A56] dark:text-white shadow-lg hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA] flex items-center justify-center transition-all active:scale-95 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
      {canScrollDown && (
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="Scroll to bottom"
          title="Scroll to bottom"
          className="w-10 h-10 rounded-full bg-white/95 dark:bg-[#111C33]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-[#102A56] dark:text-white shadow-lg hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA] flex items-center justify-center transition-all active:scale-95 cursor-pointer"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
