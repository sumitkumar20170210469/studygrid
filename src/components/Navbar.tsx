import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Check, Globe, Menu, Monitor, Moon, Search, Sun, X } from 'lucide-react';
import { matchComputerGuidesByQuery } from '../data/computerSkillGuides';
import { LANGUAGE_OPTIONS, UIStrings } from '../data/translations';
import { ComputerSkillGuide, LiveNotificationItem, StudyMaterial, UILanguage } from '../types';
import { NotificationBell } from './NotificationBell';

export type NavTarget =
  | 'home'
  | 'school'
  | 'materials'
  | 'results'
  | 'current-affairs'
  | 'lab'
  | 'quiz'
  | 'official';

interface NavbarProps {
  ui: UIStrings;
  language: UILanguage;
  onLanguageChange: (lang: UILanguage) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onSearchTrigger: () => void;
  heroSearchVisible: boolean;
  quickSearchOpen?: boolean;
  onCloseQuickSearch?: () => void;
  searchQuery?: string;
  onSubmitQuickSearch?: (query: string) => void;
  materials?: StudyMaterial[];
  computerGuides?: ComputerSkillGuide[];
  onPreviewMaterial?: (mat: StudyMaterial) => void;
  onOpenComputerGuide?: (guide: ComputerSkillGuide, searchIntent?: string) => void;
  onNavigate: (target: NavTarget) => void;
  activeNav: string;
  activeFilterCount: number;
  onOpenDrawer: () => void;
  liveNotifications: LiveNotificationItem[];
  readNotificationIds: string[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onNotificationAction: (item: LiveNotificationItem) => void;
  onViewAllPastUpdates: () => void;
  onOpenComputerHub?: () => void;
  showEmptySections?: boolean;
  hasSchool?: boolean;
  hasCurrentAffairs?: boolean;
  hasQuizzes?: boolean;
  hasResults?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  ui,
  language,
  onLanguageChange,
  isDark,
  onToggleTheme,
  onSearchTrigger,
  heroSearchVisible,
  quickSearchOpen = false,
  onCloseQuickSearch,
  searchQuery = '',
  onSubmitQuickSearch,
  materials = [],
  computerGuides = [],
  onPreviewMaterial,
  onOpenComputerGuide,
  onNavigate,
  activeNav,
  activeFilterCount,
  onOpenDrawer,
  liveNotifications,
  readNotificationIds,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onNotificationAction,
  onViewAllPastUpdates,
  showEmptySections = true,
  hasSchool = true,
  hasCurrentAffairs = true,
  hasQuizzes = true,
  hasResults = true,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const quickSearchInputRef = useRef<HTMLInputElement>(null);
  const quickSearchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (quickSearchOpen) {
      window.setTimeout(() => quickSearchInputRef.current?.focus(), 40);
    }
  }, [quickSearchOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
      if (
        quickSearchOpen &&
        quickSearchBoxRef.current &&
        !quickSearchBoxRef.current.contains(event.target as Node)
      ) {
        onCloseQuickSearch?.();
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && quickSearchOpen) {
        onCloseQuickSearch?.();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [quickSearchOpen, onCloseQuickSearch]);

  const navItems: Array<{
    id: NavTarget;
    label: string;
  }> = [
    { id: 'home' as NavTarget, label: ui.nav.home, visible: true },
    {
      id: 'school' as NavTarget,
      label: ui.nav.schoolBoards,
      visible: showEmptySections || hasSchool,
    },
    {
      id: 'current-affairs' as NavTarget,
      label: ui.nav.currentAffairs,
      visible: showEmptySections || hasCurrentAffairs,
    },
    {
      id: 'quiz' as NavTarget,
      label: ui.nav.practiceQuiz,
      visible: showEmptySections || hasQuizzes,
    },
    { id: 'lab' as NavTarget, label: ui.nav.interactiveLab, visible: true },
  ].filter((item) => item.visible);

  const currentLangObj = LANGUAGE_OPTIONS.find((l) => l.code === language) ?? LANGUAGE_OPTIONS[0];
  const showCompactNavSearch = !heroSearchVisible;
  const showHeaderSearch = showCompactNavSearch || quickSearchOpen;

  const trimmed = localSearch.trim().toLowerCase();
  const quickMatches =
    trimmed.length >= 2
      ? materials
          .filter((m) =>
            `${m.title} ${m.boardOrExam} ${m.subject} ${m.classLevel} ${m.medium} ${m.resourceType} ${m.summary}`
              .toLowerCase()
              .includes(trimmed)
          )
          .slice(0, 4)
      : [];
  const quickComputerMatches =
    trimmed.length >= 2 ? matchComputerGuidesByQuery(computerGuides, trimmed).slice(0, 3) : [];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = localSearch.trim();
    if (!q) return;
    if (
      quickComputerMatches.length > 0 &&
      quickMatches.length === 0 &&
      onOpenComputerGuide
    ) {
      onOpenComputerGuide(quickComputerMatches[0], q);
      onCloseQuickSearch?.();
      return;
    }
    onSubmitQuickSearch?.(q);
    onCloseQuickSearch?.();
  };

  return (
    <header
      ref={quickSearchBoxRef}
      className="sticky top-0 z-40 w-full overflow-x-clip bg-white/95 dark:bg-[#0B1324]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 transition-all duration-300"
    >
      <div className="w-full max-w-7xl mx-auto px-2 min-[400px]:px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex flex-nowrap items-center justify-between gap-1.5 sm:gap-2">
        {/* Adaptive Brand Zone: Full branding + subtitle at top -> compact logo when scrolled past Hero Search */}
        <button
          type="button"
          onClick={() => {
            onCloseQuickSearch?.();
            onNavigate('home');
          }}
          className="min-w-0 overflow-x-hidden flex items-center gap-1.5 sm:gap-2 text-left whitespace-nowrap shrink group min-h-[36px] sm:min-h-[40px] transition-all duration-300"
          aria-label="StudyGrid Home"
        >
          <span
            className={`rounded-lg bg-[#102A56] dark:bg-[#2563EB] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105 ${
              showCompactNavSearch ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-7 h-7 sm:w-8.5 sm:h-8.5'
            }`}
          >
            <svg
              className="w-4 h-4 sm:w-[17px] sm:h-[17px]"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF" />
              <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" fill="#14B8A6" />
              <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#93C5FD" />
              <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF" />
            </svg>
          </span>
          <span className="flex items-baseline gap-1.5 min-w-0 overflow-x-hidden">
            <span
              className={`font-display font-extrabold tracking-tight text-[#102A56] dark:text-white truncate transition-all duration-300 ${
                showCompactNavSearch
                  ? 'text-[clamp(0.875rem,3.8vw,1.125rem)]'
                  : 'text-[clamp(0.95rem,4.2vw,1.25rem)]'
              }`}
            >
              Study<span className="text-[#2563EB] dark:text-[#60A5FA]">Grid</span>
            </span>
            <span
              aria-hidden={showCompactNavSearch}
              className={`hidden sm:inline-block text-xs font-medium text-slate-500 dark:text-slate-400 overflow-hidden transition-all duration-300 ${
                showCompactNavSearch
                  ? 'max-w-0 opacity-0 -translate-x-1'
                  : 'max-w-[200px] opacity-100 translate-x-0'
              }`}
            >
              • Structured Learning Hub
            </span>
          </span>
        </button>

        {/* Primary Desktop Navigation (5 clean single-line links) */}
        <nav
          className="hidden lg:flex items-center gap-5 xl:gap-7 min-w-0"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onCloseQuickSearch?.();
                  onNavigate(item.id);
                }}
                className={`relative py-2 text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#2563EB] dark:text-[#60A5FA] font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#102A56] dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#2563EB] dark:bg-[#60A5FA] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Uniform Single-Row Right Controls Zone */}
        <div className="flex flex-nowrap items-center shrink-0">
          {/* Scroll-Triggered Quick Search Trigger (Hidden at top while Hero Search is visible; fades & expands smoothly on scroll) */}
          <div
            className={`flex items-center overflow-hidden transition-all duration-300 ease-out shrink-0 ${
              showHeaderSearch
                ? 'w-8 sm:w-9 md:w-10 mr-1 min-[400px]:mr-1.5 sm:mr-2 opacity-100 scale-100'
                : 'w-0 mr-0 opacity-0 scale-75 pointer-events-none'
            }`}
          >
            <button
              type="button"
              onClick={onSearchTrigger}
              tabIndex={showHeaderSearch ? 0 : -1}
              aria-hidden={!showHeaderSearch}
              aria-expanded={quickSearchOpen}
              className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                quickSearchOpen
                  ? 'bg-[#2563EB] border-[#2563EB] text-white'
                  : 'text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-700 border-slate-200/80 dark:border-slate-700'
              }`}
              aria-label={ui.nav.search}
              title={`${ui.nav.search} (Ctrl+K)`}
            >
              {quickSearchOpen ? (
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563EB] dark:text-[#60A5FA]" />
              )}
            </button>
          </div>

          <div className="flex flex-nowrap items-center gap-1 min-[400px]:gap-1.5 sm:gap-2 shrink-0">
            {/* Live Notification Bell (What's New & Updates) */}
            <NotificationBell
              ui={ui}
              notifications={liveNotifications}
              readIds={readNotificationIds}
              showEmptySections={showEmptySections}
              hasResults={hasResults}
              onMarkRead={onMarkNotificationRead}
              onMarkAllRead={onMarkAllNotificationsRead}
              onNotificationAction={onNotificationAction}
              onViewAllPastUpdates={onViewAllPastUpdates}
            />

            {/* Active Language Switcher (Hides short code <400px when scroll Search appears so Menu never overflows) */}
            <div className="relative" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 h-8 sm:h-9 md:h-10 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-all whitespace-nowrap shrink-0 ${
                  showHeaderSearch
                    ? 'w-8 min-[400px]:w-auto px-0 min-[400px]:px-2 sm:px-3'
                    : 'px-2 sm:px-3'
                }`}
                aria-label={`${ui.nav.langMenuTitle}: ${currentLangObj.nativeLabel}`}
                title={ui.nav.langMenuTitle}
              >
                <Globe className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                <span className={showHeaderSearch ? 'hidden min-[400px]:inline sm:hidden' : 'sm:hidden'}>
                  {currentLangObj.shortLabel}
                </span>
                <span className="hidden sm:inline">{currentLangObj.nativeLabel}</span>
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={ui.nav.langMenuTitle}
                  className="absolute right-0 mt-2 w-44 rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-50"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const selected = opt.code === language;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onLanguageChange(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition-colors ${
                          selected
                            ? 'bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA] font-semibold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span>{opt.nativeLabel}</span>
                          {opt.code !== 'en' && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                              ({opt.label})
                            </span>
                          )}
                        </span>
                        {selected && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors shrink-0"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#102A56]" />
              )}
            </button>

            {/* Prominent Menu & Drawer Button (Always 100% Visible on 320px Mobile & Desktop) */}
            <button
              type="button"
              onClick={() => {
                onCloseQuickSearch?.();
                onOpenDrawer();
              }}
              className="relative inline-flex items-center justify-center gap-1.5 w-8 sm:w-9 md:w-auto h-8 sm:h-9 md:h-10 px-0 md:px-3 rounded-lg bg-[#102A56] hover:bg-[#193B75] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors shrink-0"
              aria-label={ui.drawer.title}
              title={ui.drawer.title}
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="hidden md:inline whitespace-nowrap">{ui.drawer.tabMenu}</span>
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 md:static inline-flex items-center justify-center min-w-[16px] h-[16px] md:min-w-[18px] md:h-[18px] px-1 rounded-full bg-teal-400 text-[#0B1324] font-mono text-[9px] md:text-[10px] font-bold tabular-nums ring-2 ring-white dark:ring-[#0B1324] md:ring-0">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Instant Header Search Bar Overlay (Directly Below Header — Works Everywhere on Scroll) */}
      {quickSearchOpen && (
        <div
          className="absolute left-0 right-0 top-full z-40 bg-white dark:bg-[#0E182D] border-b border-slate-200 dark:border-slate-800 shadow-xl"
          role="search"
          aria-label="Quick search"
        >
          <div className="max-w-3xl mx-auto px-3 sm:px-6 py-3">
            <form
              onSubmit={handleQuickSubmit}
              className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-700 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15 px-3 py-1.5"
            >
              <Search className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
              <input
                ref={quickSearchInputRef}
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={ui.hero.searchPlaceholder}
                className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-sm text-slate-900 dark:text-white placeholder:text-slate-400 py-1.5"
                aria-label="Instant search input"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    quickSearchInputRef.current?.focus();
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {ui.hero.searchButton}
              </button>
            </form>

            {/* Instant Search Results */}
            {trimmed.length >= 2 && (
              <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 max-h-[60vh] overflow-y-auto">
                {quickMatches.length > 0 || quickComputerMatches.length > 0 ? (
                  <>
                    {quickMatches.map((mat) => (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => {
                          onPreviewMaterial?.(mat);
                          onCloseQuickSearch?.();
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {mat.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {mat.boardOrExam} · {mat.subject} · {mat.medium}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                          {mat.resourceType}
                        </span>
                      </button>
                    ))}
                    {quickComputerMatches.map((guide) => (
                      <button
                        key={guide.id}
                        type="button"
                        onClick={() => {
                          onOpenComputerGuide?.(guide, localSearch.trim());
                          onCloseQuickSearch?.();
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                            <Monitor className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                            <span className="truncate">{guide.title}</span>
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {guide.topicName} · Computer &amp; CCC Hub
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#0D9488] dark:text-[#2DD4BF]">
                          Guide
                        </span>
                      </button>
                    ))}
                    {onSubmitQuickSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          onSubmitQuickSearch(localSearch.trim());
                          onCloseQuickSearch?.();
                        }}
                        className="w-full px-3.5 py-2.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] bg-slate-50/70 dark:bg-[#0B1324]/70 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>{ui.hero.viewAllSearch}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </>
                ) : (
                  <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                    <span>{ui.hero.noInstantMatch}</span>
                    {onSubmitQuickSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          onSubmitQuickSearch(localSearch.trim());
                          onCloseQuickSearch?.();
                        }}
                        className="text-[#2563EB] dark:text-[#60A5FA] font-semibold hover:underline shrink-0 cursor-pointer"
                      >
                        Search All →
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

