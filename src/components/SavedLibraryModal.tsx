import React, { useState } from 'react';
import { Bookmark, BookOpen, Eye, Newspaper, Trash2 } from 'lucide-react';
import { UIStrings } from '../data/translations';
import { CurrentAffairsItem, StudyMaterial } from '../types';
import { formatResourceTypeLabel } from '../utils/yearSort';
import { ViewNavHeader } from './ViewNavHeader';

interface SavedLibraryModalProps {
  ui: UIStrings;
  open: boolean;
  onClose: () => void;
  savedMaterials: StudyMaterial[];
  savedCurrentAffairs: CurrentAffairsItem[];
  onOpenMaterial: (mat: StudyMaterial) => void;
  onRemoveMaterial: (id: string) => void;
  onRemoveCa: (id: string) => void;
}

export const SavedLibraryModal: React.FC<SavedLibraryModalProps> = ({
  ui,
  open,
  onClose,
  savedMaterials,
  savedCurrentAffairs,
  onOpenMaterial,
  onRemoveMaterial,
  onRemoveCa,
}) => {
  const [tab, setTab] = useState<'materials' | 'ca'>('materials');

  if (!open) return null;

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10"
      aria-labelledby="saved-library-title"
    >
      {/* Universal Back & Breadcrumb Bar */}
      <ViewNavHeader
        onBack={onClose}
        backLabel="Back"
        breadcrumbs={[
          { label: ui.recommendations.breadcrumbHome, onClick: onClose },
          { label: 'Saved Items' },
          {
            label:
              tab === 'materials'
                ? 'Chapters, Notes & Books'
                : ui.savedLibrary.tabCurrentAffairs,
          },
        ]}
      />

      {/* Full-Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#102A56] dark:bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5">
            <Bookmark className="w-5 h-5 fill-current" />
          </span>
          <div>
            <h1
              id="saved-library-title"
              className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white tracking-tight"
            >
              Saved Items
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Bookmarked chapters, notes, books &amp; papers saved on this device
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('materials')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'materials'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Saved Materials ({savedMaterials.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('ca')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'ca'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
          }`}
        >
          <Newspaper className="w-4 h-4" />
          <span>
            {ui.savedLibrary.tabCurrentAffairs} ({savedCurrentAffairs.length})
          </span>
        </button>
      </div>

      {/* Clean Single-Column List */}
      <div className="space-y-4">
        {tab === 'materials' &&
          (savedMaterials.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center">
              <Bookmark className="w-9 h-9 text-slate-400 mx-auto mb-3" />
              <p className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
                No saved items yet
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
                Tap the Save icon inside any chapter, note, book, or question paper to bookmark it for instant access here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {savedMaterials.map((mat) => {
                const isChapter = Boolean(mat.bookTitle?.trim() || mat.chapterTitle?.trim());
                const metaParts = [
                  mat.boardOrExam,
                  mat.classLevel !== 'N/A' ? mat.classLevel : null,
                  mat.subject,
                  mat.bookTitle?.trim() ? mat.bookTitle.trim() : formatResourceTypeLabel(mat.resourceType),
                ].filter(Boolean);
                const displayTitle =
                  mat.chapterTitle?.trim() && mat.chapterNumber
                    ? `Ch. ${mat.chapterNumber}: ${mat.chapterTitle.trim()}`
                    : mat.chapterTitle?.trim() || mat.title;

                return (
                  <div
                    key={mat.id}
                    className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 dark:hover:border-[#60A5FA]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenMaterial(mat)}
                      className="min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <p className="text-[11px] sm:text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] truncate">
                        {metaParts.join(' · ')}
                      </p>
                      <h2 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] mt-0.5 leading-snug transition-colors">
                        {displayTitle}
                      </h2>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {isChapter ? 'Book Chapter' : formatResourceTypeLabel(mat.resourceType)} · {mat.medium} Medium · {mat.year}
                      </p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenMaterial(mat)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{ui.savedLibrary.openMaterial}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveMaterial(mat.id)}
                        aria-label={`Remove ${displayTitle}`}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{ui.savedLibrary.remove}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

        {tab === 'ca' &&
          (savedCurrentAffairs.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center">
              <Newspaper className="w-9 h-9 text-slate-400 mx-auto mb-3" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {ui.savedLibrary.emptyCa}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {savedCurrentAffairs.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {item.category}
                      </span>{' '}
                      · <span className="font-mono tabular-nums">{item.date}</span>
                    </p>
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveCa(item.id)}
                    aria-label={ui.savedLibrary.remove}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{ui.savedLibrary.remove}</span>
                  </button>
                </div>
              ))}
            </div>
          ))}

        {/* Offline Note */}
        <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
          {ui.savedLibrary.offlineHint}
        </div>
      </div>
    </section>
  );
};
