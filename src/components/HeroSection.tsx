import React, { useState } from 'react';
import { ArrowRight, Monitor, RotateCcw, Search, X } from 'lucide-react';
import { matchComputerGuidesByQuery } from '../data/computerSkillGuides';
import { ComputerSkillGuide, StudyMaterial, StudyMedium } from '../types';
import { UIStrings } from '../data/translations';

interface HeroSectionProps {
  ui: UIStrings;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  heroSearchRef?: React.RefObject<HTMLDivElement | null>;
  materials: StudyMaterial[];
  computerGuides?: ComputerSkillGuide[];
  activeFilterCount: number;
  onClearFilters: () => void;
  onQuickChip: (preset: {
    search?: string;
    boardOrExam?: string;
    classLevel?: string;
    category?: 'All' | 'School' | 'Entrance' | 'Govt Jobs' | 'College';
    subject?: string;
    medium?: 'All' | StudyMedium;
  }) => void;
  onPreviewMaterial: (mat: StudyMaterial) => void;
  onOpenComputerGuide?: (guide: ComputerSkillGuide, searchIntent: string) => void;
  onSearchComputerHub?: (searchIntent: string) => void;
  onJumpToMaterials: () => void;
  showEmptySections?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  ui,
  searchQuery,
  onSearchChange,
  searchInputRef,
  heroSearchRef,
  materials,
  computerGuides = [],
  activeFilterCount,
  onClearFilters,
  onQuickChip,
  onPreviewMaterial,
  onOpenComputerGuide,
  onSearchComputerHub,
  onJumpToMaterials,
  showEmptySections = false,
}) => {
  const [searchFocused, setSearchFocused] = useState(false);

  const trimmed = searchQuery.trim().toLowerCase();
  const liveMatches =
    trimmed.length >= 2
      ? materials
          .filter((m) =>
            `${m.title} ${m.boardOrExam} ${m.subject} ${m.classLevel} ${m.medium} ${m.resourceType} ${m.summary}`
              .toLowerCase()
              .includes(trimmed)
          )
          .slice(0, 4)
      : [];
  const liveComputerMatches =
    trimmed.length >= 2 ? matchComputerGuidesByQuery(computerGuides, trimmed).slice(0, 4) : [];

  const quickTrendingChips = [
    {
      label: 'Class 10',
      preset: { category: 'School' as const, classLevel: 'Class 10' },
      hasItems: materials.some((m) => m.category === 'School' && m.classLevel === 'Class 10'),
    },
    {
      label: 'Class 12',
      preset: { category: 'School' as const, classLevel: 'Class 12' },
      hasItems: materials.some((m) => m.category === 'School' && m.classLevel === 'Class 12'),
    },
    {
      label: 'SSC MTS',
      preset: { category: 'Govt Jobs' as const, boardOrExam: 'SSC MTS / CGL' },
      hasItems: materials.some(
        (m) => m.category === 'Govt Jobs' && m.boardOrExam === 'SSC MTS / CGL'
      ),
    },
    {
      label: 'JEE / NEET',
      preset: { category: 'Entrance' as const },
      hasItems: materials.some((m) => m.category === 'Entrance'),
    },
    {
      label: 'B.Tech / College',
      preset: { category: 'College' as const },
      hasItems: materials.some((m) => m.category === 'College'),
    },
  ].filter((chip) => showEmptySections || chip.hasItems);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    if (
      searchQuery.trim().length >= 2 &&
      liveComputerMatches.length > 0 &&
      liveMatches.length === 0 &&
      onSearchComputerHub
    ) {
      onSearchComputerHub(searchQuery.trim());
      return;
    }
    if (searchQuery.trim().length > 0 || activeFilterCount > 0) {
      onJumpToMaterials();
    }
  };

  return (
    <section
      id="home"
      className="relative bg-white dark:bg-[#0E182D] border-b border-slate-200/80 dark:border-slate-800"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 text-center">
        <p className="text-[11px] sm:text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] mb-1 tracking-wide">
          {ui.hero.kicker}
        </p>

        <h1 className="font-display font-extrabold text-[1.35rem] sm:text-3xl lg:text-[2.2rem] leading-[1.18] tracking-tight text-[#102A56] dark:text-white text-balance mx-auto max-w-2xl">
          {ui.hero.headline}
        </h1>

        <p className="mt-1.5 text-xs sm:text-sm leading-snug text-slate-600 dark:text-slate-300 mx-auto max-w-xl">
          {ui.hero.subtext}
        </p>

        {/* Main Global Search Bar */}
        <div
          id="hero-search-bar"
          ref={heroSearchRef}
          className="relative mt-3.5 sm:mt-4 max-w-2xl mx-auto text-left"
        >
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search
              className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 dark:text-slate-500 absolute left-3.5 sm:left-4 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={ui.hero.searchPlaceholder}
              aria-label={ui.nav.search}
              className="w-full h-11 sm:h-12 pl-10 sm:pl-12 pr-24 sm:pr-28 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm sm:text-[15px] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#111C33] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-20 sm:right-24 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 h-8 sm:h-9 px-3.5 sm:px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {ui.hero.searchButton}
            </button>
          </form>

          {/* Live Instant Search Dropdown */}
          {searchFocused && trimmed.length >= 2 && (
            <div className="absolute left-0 right-0 mt-2 rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 shadow-xl z-30 overflow-hidden">
              {liveMatches.length > 0 || liveComputerMatches.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {liveComputerMatches.length > 0 && (
                    <div className="bg-slate-50/80 dark:bg-[#0B1324]/70">
                      <div className="px-4 py-1.5 flex items-center justify-between text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        <span className="inline-flex items-center gap-1.5">
                          <Monitor className="w-3.5 h-3.5" />
                          <span>Computer, CCC &amp; Govt Typing Hub</span>
                        </span>
                        {onSearchComputerHub && (
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSearchFocused(false);
                              onSearchComputerHub(searchQuery.trim());
                            }}
                            className="hover:underline"
                          >
                            View all matches
                          </button>
                        )}
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {liveComputerMatches.map((guide) => (
                          <button
                            key={guide.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onOpenComputerGuide?.(guide, searchQuery.trim());
                              setSearchFocused(false);
                            }}
                            className="w-full px-4 py-2.5 text-left hover:bg-white dark:hover:bg-slate-800/70 transition-colors flex items-start justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#102A56] dark:text-white truncate">
                                {guide.title}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                {guide.topicName}
                                {guide.examOrTarget ? ` · ${guide.examOrTarget}` : ''}
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF] shrink-0 mt-1" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {liveMatches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onPreviewMaterial(item);
                        setSearchFocused(false);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#102A56] dark:text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {item.boardOrExam} · {item.subject} · {item.year}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" />
                    </button>
                  ))}

                  {liveMatches.length > 0 && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchFocused(false);
                        onJumpToMaterials();
                      }}
                      className="w-full px-4 py-2.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-center"
                    >
                      {ui.hero.viewAllSearch}
                    </button>
                  )}
                </div>
              ) : (
                <div className="px-4 py-4 text-sm text-slate-600 dark:text-slate-300">
                  {ui.hero.noInstantMatch}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Trending Chips (shown only when active items/filters exist; Filters button removed from Home) */}
        {(quickTrendingChips.length > 0 || activeFilterCount > 0) && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
            {quickTrendingChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => onQuickChip(chip.preset)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-[#102A56] dark:text-slate-200 hover:bg-[#2563EB] hover:text-white dark:hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 min-h-[32px]"
              >
                {chip.label}
              </button>
            ))}

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors whitespace-nowrap shrink-0 min-h-[32px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ui.filter.clearAll}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
