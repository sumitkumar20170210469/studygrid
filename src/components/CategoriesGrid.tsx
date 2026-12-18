import React from 'react';
import {
  Atom,
  Award,
  BookMarked,
  Briefcase,
  Calculator,
  ClipboardCheck,
  Globe2,
  GraduationCap,
} from 'lucide-react';
import { UIStrings } from '../data/translations';

export type CategoryActionId =
  | 'school'
  | 'entrance'
  | 'govt'
  | 'college'
  | 'mathematics'
  | 'science'
  | 'gk'
  | 'mock-tests';

interface CategoriesGridProps {
  ui: UIStrings;
  activeCategoryAction: CategoryActionId | null;
  categoryCounts: Record<CategoryActionId, number>;
  showEmptySections: boolean;
  onSelectCategory: (id: CategoryActionId) => void;
}

const CATEGORY_ICONS: Array<{
  id: CategoryActionId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'school', icon: BookMarked },
  { id: 'entrance', icon: Award },
  { id: 'govt', icon: Briefcase },
  { id: 'college', icon: GraduationCap },
  { id: 'mathematics', icon: Calculator },
  { id: 'science', icon: Atom },
  { id: 'gk', icon: Globe2 },
  { id: 'mock-tests', icon: ClipboardCheck },
];

export const CategoriesGrid: React.FC<CategoriesGridProps> = ({
  ui,
  activeCategoryAction,
  categoryCounts,
  showEmptySections,
  onSelectCategory,
}) => {
  const visibleCategories = CATEGORY_ICONS.filter(
    ({ id }) =>
      Boolean(ui.categories.items[id]?.title?.trim()) &&
      (showEmptySections || (categoryCounts[id] ?? 0) >= 0)
  );

  if (visibleCategories.length === 0) {
    return null;
  }

  return (
    <section
      id="categories"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8"
      aria-labelledby="categories-heading"
    >
      <div className="mb-3.5 sm:mb-4">
        <h2
          id="categories-heading"
          className="font-display font-bold text-lg sm:text-2xl text-[#102A56] dark:text-white tracking-tight"
        >
          {ui.categories.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {ui.categories.subtitle}
        </p>
      </div>

      {/* Compact 2-col on Mobile -> 3-col on Tablet -> 4-col on Desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {visibleCategories.map(({ id, icon: Icon }) => {
          const text = ui.categories.items[id];
          const isSelected = activeCategoryAction === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(id)}
              className={`group w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-150 flex flex-col items-start justify-start min-h-[104px] sm:min-h-[112px] active:scale-[0.98] ${
                isSelected
                  ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-sm'
                  : 'bg-white dark:bg-[#111C33] border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-[#102A56] dark:text-white'
              }`}
            >
              <span
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 mb-2.5 transition-colors ${
                  isSelected
                    ? 'bg-white/15 text-white'
                    : 'bg-[#F8FAFC] dark:bg-[#0B1324] text-[#2563EB] dark:text-[#60A5FA] group-hover:bg-[#2563EB]/10'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>

              <div className="w-full min-w-0">
                <h3
                  className={`w-full font-display font-bold text-[13px] sm:text-sm leading-snug break-words ${
                    isSelected ? 'text-white' : 'text-[#102A56] dark:text-white'
                  }`}
                >
                  {text.title}
                </h3>

                <p
                  className={`w-full text-[11px] sm:text-xs mt-1 leading-snug break-words ${
                    isSelected ? 'text-blue-100' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {text.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
