import React, { useMemo, useState } from 'react';
import { Bookmark, Calendar, Newspaper, Play } from 'lucide-react';
import { UIStrings } from '../data/translations';
import { CurrentAffairsCategory, CurrentAffairsItem } from '../types';

interface CurrentAffairsSectionProps {
  ui: UIStrings;
  items: CurrentAffairsItem[];
  savedCaIds: string[];
  showEmptySections?: boolean;
  canTakeQuiz?: boolean;
  onToggleSaveCa: (id: string) => void;
  onStartCaQuiz: () => void;
}

const CATEGORIES: Array<'All' | CurrentAffairsCategory> = [
  'All',
  'National',
  'International',
  'Sports',
  'Awards',
  'Govt Schemes',
];

function formatDateHeading(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const CurrentAffairsSection: React.FC<CurrentAffairsSectionProps> = ({
  ui,
  items,
  savedCaIds,
  showEmptySections = false,
  canTakeQuiz = true,
  onToggleSaveCa,
  onStartCaQuiz,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | CurrentAffairsCategory>('All');

  const getCategoryLabel = (cat: 'All' | CurrentAffairsCategory) => {
    if (cat === 'All') return ui.currentAffairs.allCategories;
    if (cat === 'National') return ui.currentAffairs.catNational;
    if (cat === 'International') return ui.currentAffairs.catInternational;
    if (cat === 'Sports') return ui.currentAffairs.catSports;
    if (cat === 'Awards') return ui.currentAffairs.catAwards;
    return ui.currentAffairs.catSchemes;
  };

  const groupedByDate = useMemo(() => {
    const filtered = items.filter(
      (item) => selectedCategory === 'All' || item.category === selectedCategory
    );
    const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
    const map = new Map<string, CurrentAffairsItem[]>();
    for (const entry of sorted) {
      const existing = map.get(entry.date);
      if (existing) {
        existing.push(entry);
      } else {
        map.set(entry.date, [entry]);
      }
    }
    return Array.from(map.entries());
  }, [items, selectedCategory]);

  const visibleCategories = CATEGORIES.map((cat) => ({
    cat,
    count:
      cat === 'All' ? items.length : items.filter((item) => item.category === cat).length,
  })).filter(
    ({ cat, count }) =>
      cat === 'All' || showEmptySections || count > 0 || selectedCategory === cat
  );

  if (!showEmptySections && items.length === 0) {
    return null;
  }

  return (
    <section
      id="current-affairs"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
      aria-labelledby="ca-heading"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2
            id="ca-heading"
            className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white tracking-tight"
          >
            {ui.currentAffairs.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {ui.currentAffairs.subtitle}
          </p>
        </div>

        {(canTakeQuiz || showEmptySections) && (
          <button
            type="button"
            onClick={onStartCaQuiz}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{ui.currentAffairs.takeQuizBtn}</span>
          </button>
        )}
      </div>

      {/* Category Filter Tabs (strictly hides zero-item categories for public visitors) */}
      {visibleCategories.length > 1 && (
        <div
          className="flex flex-wrap items-center gap-2 mb-6"
          role="tablist"
          aria-label="Current Affairs categories"
        >
          {visibleCategories.map(({ cat, count }) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#102A56] dark:bg-[#2563EB] text-white'
                    : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
                }`}
              >
                {getCategoryLabel(cat)}{' '}
                <span className="font-mono text-xs tabular-nums opacity-80">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Date-Grouped Current Affairs Capsules */}
      {groupedByDate.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-10 text-center">
          <Newspaper className="w-9 h-9 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {ui.currentAffairs.emptyState}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDate.map(([dateKey, entries]) => (
            <div
              key={dateKey}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              {/* Date Group Header */}
              <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-[#0E182D] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-[#102A56] dark:text-white">
                  <Calendar className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>{formatDateHeading(dateKey)}</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {entries.length} {entries.length === 1 ? 'Brief' : 'Briefs'}
                </span>
              </div>

              {/* Crisp One-Liner Items */}
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {entries.map((entry) => {
                  const isSaved = savedCaIds.includes(entry.id);
                  return (
                    <li
                      key={entry.id}
                      className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                            {getCategoryLabel(entry.category)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                            ·
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            {entry.date}
                          </span>
                        </div>

                        <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white leading-snug">
                          {entry.title}
                        </h3>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {entry.summary}
                        </p>

                        {entry.examTip && (
                          <p className="text-xs text-[#0F766E] dark:text-[#5EEAD4] font-medium pt-0.5">
                            <strong className="font-semibold">
                              {ui.currentAffairs.examNotePrefix}:{' '}
                            </strong>
                            {entry.examTip}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleSaveCa(entry.id)}
                        aria-label={isSaved ? ui.currentAffairs.savedItem : ui.currentAffairs.saveItem}
                        title={isSaved ? ui.currentAffairs.savedItem : ui.currentAffairs.saveItem}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSaved
                            ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA]'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-slate-600 dark:text-slate-300 hover:border-[#2563EB]'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        <span className="hidden sm:inline">
                          {isSaved ? ui.currentAffairs.savedItem : ui.currentAffairs.saveItem}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
