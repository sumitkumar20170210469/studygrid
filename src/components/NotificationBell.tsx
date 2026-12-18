import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  ExternalLink,
  FileText,
  X,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { LiveNotificationItem, NotificationTag } from '../types';
import { isSafeHttpUrl } from '../utils/urlHelpers';

type BellTab = 'all' | 'Result' | 'Admit Card' | 'Study Material';

interface NotificationBellProps {
  ui: UIStrings;
  notifications: LiveNotificationItem[];
  readIds: string[];
  showEmptySections?: boolean;
  hasResults?: boolean;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNotificationAction: (item: LiveNotificationItem) => void;
  onViewAllPastUpdates: () => void;
}

const TAG_STYLE_MAP: Record<
  NotificationTag,
  { badge: string; dot: string; defaultAction: string }
> = {
  Result: {
    badge:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    defaultAction: 'View Result',
  },
  'Admit Card': {
    badge:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    dot: 'bg-amber-500',
    defaultAction: 'Download',
  },
  'Study Material': {
    badge:
      'bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] border-blue-200 dark:border-blue-800',
    dot: 'bg-[#2563EB]',
    defaultAction: 'Open PDF',
  },
  'Job Notification': {
    badge:
      'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800',
    dot: 'bg-violet-500',
    defaultAction: 'View',
  },
};

function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  ui,
  notifications,
  readIds,
  showEmptySections = false,
  hasResults = true,
  onMarkRead,
  onMarkAllRead,
  onNotificationAction,
  onViewAllPastUpdates,
}) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<BellTab>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  const bellNotifications = useMemo(
    () => notifications.filter((n) => n.publishedToBell),
    [notifications]
  );

  const unreadCount = useMemo(
    () => bellNotifications.filter((n) => !readIds.includes(n.id)).length,
    [bellNotifications, readIds]
  );

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return bellNotifications;
    return bellNotifications.filter((n) => n.tag === activeTab);
  }, [bellNotifications, activeTab]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const getTagLabel = (tag: NotificationTag): string => {
    if (tag === 'Result') return ui.notifications.tagResult;
    if (tag === 'Admit Card') return ui.notifications.tagAdmitCard;
    if (tag === 'Study Material') return ui.notifications.tagMaterial;
    return ui.notifications.tagNotification;
  };

  const tabs: Array<{ id: BellTab; label: string; count: number }> = [
    { id: 'all', label: ui.notifications.tabAll, count: bellNotifications.length },
    {
      id: 'Result',
      label: ui.notifications.tabResults,
      count: bellNotifications.filter((n) => n.tag === 'Result').length,
    },
    {
      id: 'Admit Card',
      label: ui.notifications.tabAdmitCards,
      count: bellNotifications.filter((n) => n.tag === 'Admit Card').length,
    },
    {
      id: 'Study Material',
      label: ui.notifications.tabMaterials,
      count: bellNotifications.filter((n) => n.tag === 'Study Material').length,
    },
  ];

  const visibleTabs = tabs.filter(
    (t) => t.id === 'all' || showEmptySections || t.count > 0 || activeTab === t.id
  );

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={ui.notifications.bellLabel}
        title={ui.notifications.bellLabel}
        className={`relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg border transition-colors shrink-0 ${
          open
            ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] dark:text-[#60A5FA]'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 hover:border-[#2563EB] dark:hover:border-[#60A5FA]'
        }`}
      >
        <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        {unreadCount > 0 && (
          <span
            aria-label={`${unreadCount} unread updates`}
            className="absolute -top-1 -right-1 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-red-600 text-white font-mono text-[9px] sm:text-[10px] font-bold tabular-nums flex items-center justify-center shadow-[0_0_8px_rgba(220,38,38,0.65)] ring-2 ring-white dark:ring-[#0B1324]"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ui.notifications.title}
          className="fixed inset-x-3 top-[60px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[430px] rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 shadow-2xl z-50 overflow-hidden flex flex-col max-h-[82vh]"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0D172B] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-[#2563EB]/10 dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                <Bell className="w-3.5 h-3.5" />
              </span>
              <h2 className="font-display font-bold text-xs sm:text-sm text-[#102A56] dark:text-white truncate">
                {ui.notifications.title}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">{ui.notifications.markAllRead}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={ui.modals.close}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Tabs (strictly hides zero-count tabs for public visitors) */}
          {visibleTabs.length > 1 && (
            <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800/90 bg-white dark:bg-[#111C33] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {visibleTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                      isActive
                        ? 'bg-[#102A56] dark:bg-[#2563EB] text-white border-[#102A56] dark:border-[#2563EB]'
                        : 'bg-slate-50 dark:bg-[#0B1324] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isActive ? 'text-blue-200' : 'text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Chronological Feed */}
          <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[370px]">
            {filteredItems.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {ui.notifications.emptyState}
                </p>
              </div>
            ) : (
              filteredItems.map((item) => {
                const isUnread = !readIds.includes(item.id);
                const style = TAG_STYLE_MAP[item.tag];
                const actionText = item.actionLabel?.trim() || style.defaultAction;

                return (
                  <div
                    key={item.id}
                    className={`px-4 py-3 transition-colors ${
                      isUnread
                        ? 'bg-blue-50/45 dark:bg-blue-950/20 hover:bg-blue-50/80 dark:hover:bg-blue-950/35'
                        : 'bg-white dark:bg-[#111C33] hover:bg-slate-50 dark:hover:bg-[#15223D]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {isUnread && (
                            <span
                              className="w-2 h-2 rounded-full bg-red-500 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded border font-mono text-[10px] font-bold tracking-wide uppercase ${style.badge}`}
                          >
                            {getTagLabel(item.tag)}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {item.targetCategory}
                          </span>
                          {item.date && (
                            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                              · {formatShortDate(item.date)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onMarkRead(item.id);
                            onNotificationAction(item);
                            setOpen(false);
                          }}
                          className="text-left text-xs sm:text-[13px] font-semibold text-[#102A56] dark:text-white hover:text-[#2563EB] dark:hover:text-[#60A5FA] leading-snug transition-colors"
                        >
                          {item.title}
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      {isUnread ? (
                        <button
                          type="button"
                          onClick={() => onMarkRead(item.id)}
                          className="text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                        >
                          Mark read
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                          Read
                        </span>
                      )}

                      <div className="flex items-center gap-1.5">
                        {item.linkUrl && !item.materialId && isSafeHttpUrl(item.linkUrl) && (
                          <a
                            href={item.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              onMarkRead(item.id);
                              setOpen(false);
                            }}
                            title="Open official link directly"
                            className="inline-flex items-center justify-center p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#2563EB] hover:border-[#2563EB] transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onMarkRead(item.id);
                            onNotificationAction(item);
                            setOpen(false);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2563EB]/10 hover:bg-[#2563EB] text-[#2563EB] hover:text-white dark:bg-[#2563EB]/20 dark:text-[#60A5FA] dark:hover:bg-[#2563EB] dark:hover:text-white text-[11px] font-semibold transition-colors"
                        >
                          {item.tag === 'Study Material' && (
                            <FileText className="w-3 h-3 shrink-0" />
                          )}
                          <span>{actionText}</span>
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {(unreadCount > 0 || hasResults || showEmptySections) && (
            <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0D172B] flex items-center justify-between gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="sm:hidden text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
                >
                  {ui.notifications.markAllRead}
                </button>
              )}
              {(hasResults || showEmptySections) && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onViewAllPastUpdates();
                  }}
                  className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  <span>{ui.notifications.viewAllPast}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
