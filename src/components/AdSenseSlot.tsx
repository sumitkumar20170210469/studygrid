import React, { useEffect, useRef } from 'react';
import { AdSenseConfig } from '../types';
import { isValidAdSensePublisherId } from '../utils/storage';

type AdSlotKey = keyof AdSenseConfig['slots'];

interface AdSenseSlotProps {
  config: AdSenseConfig;
  slotKey: AdSlotKey;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const ADSENSE_SCRIPT_ID = 'studygrid-adsense-script';

function ensureAdSenseScriptLoaded(publisherId: string): void {
  if (typeof document === 'undefined') return;
  if (!isValidAdSensePublisherId(publisherId)) return;

  const existing = document.getElementById(ADSENSE_SCRIPT_ID) as HTMLScriptElement | null;
  const expectedSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId)}`;

  if (existing) {
    if (existing.src === expectedSrc) return;
    existing.remove();
  }

  const script = document.createElement('script');
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.src = expectedSrc;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}

/**
 * Layout-safe Google AdSense slot.
 * Renders nothing (zero layout impact) unless AdSense is enabled with a validated ca-pub-xxxxxxxxxxxxxxxx ID
 * and the specific slot toggle is active in Admin Panel -> AdSense Settings.
 */
export const AdSenseSlot: React.FC<AdSenseSlotProps> = ({
  config,
  slotKey,
  className = '',
}) => {
  const pushedRef = useRef(false);
  const publisherId = config.publisherId.trim();
  const slotId = config.slotIds?.[slotKey]?.trim() || '';
  const isSlotActive =
    config.enabled &&
    Boolean(config.slots?.[slotKey]) &&
    isValidAdSensePublisherId(publisherId);

  useEffect(() => {
    if (!isSlotActive) return;
    ensureAdSenseScriptLoaded(publisherId);

    if (!pushedRef.current) {
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        pushedRef.current = true;
      } catch {
        // AdSense auto-retry safely ignored in dev/preview or when ad-blocked
      }
    }
  }, [isSlotActive, publisherId, slotId]);

  if (!isSlotActive) return null;

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`w-full overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-[#0E182D]/70 px-3 py-2.5 text-center ${className}`}
    >
      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
        Advertisement
      </div>
      <div className="min-h-[90px] w-full flex items-center justify-center">
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: 90 }}
          data-ad-client={publisherId}
          {...(slotId && /^\d{6,16}$/.test(slotId) ? { 'data-ad-slot': slotId } : {})}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
