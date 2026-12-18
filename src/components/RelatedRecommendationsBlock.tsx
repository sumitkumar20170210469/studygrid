import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatClassLabel, UIStrings } from '../data/translations';
import { FilterState, QuizQuestion, StudyMaterial, StudyMedium } from '../types';
import {
  buildMaterialRecommendations,
  QuizRecommendationItem,
} from '../utils/recommendations';
import { isOfficialBookResource, isSafeHttpUrl } from '../utils/urlHelpers';
import { formatResourceTypeLabel } from '../utils/yearSort';

interface RelatedRecommendationsBlockProps {
  ui: UIStrings;
  material: StudyMaterial;
  allMaterials: StudyMaterial[];
  allQuizzes: QuizQuestion[];
  onOpenMaterial: (mat: StudyMaterial) => void;
  onApplyContextFilter: (partial: Partial<FilterState>) => void;
  onLaunchQuiz: (quizRec: QuizRecommendationItem) => void;
}

export const RelatedRecommendationsBlock: React.FC<RelatedRecommendationsBlockProps> = ({
  ui,
  material,
  allMaterials,
  allQuizzes,
  onOpenMaterial,
  onApplyContextFilter,
  onLaunchQuiz,
}) => {
  const bundle = useMemo(
    () => buildMaterialRecommendations(material, allMaterials, allQuizzes),
    [material, allMaterials, allQuizzes]
  );

  const classLabel =
    material.classLevel !== 'N/A' ? ` ${formatClassLabel(material.classLevel, ui)}` : '';
  const streamLabel = bundle.lockedStream
    ? ` · ${ui.streamHub.streamLabels[bundle.lockedStream].title}`
    : '';
  const coreContextLabel = `${material.boardOrExam}${classLabel}${streamLabel} (${bundle.context.stateName})`;
  const headingText = [
    ui.recommendations.moreForPrefix,
    coreContextLabel,
    ui.recommendations.moreForSuffix,
  ]
    .filter(Boolean)
    .join(' ');

  const renderCompactCard = (item: StudyMaterial) => {
    const isOfficialBook = isOfficialBookResource(item);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onOpenMaterial(item)}
        className="group text-left p-3.5 rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors flex flex-col justify-between gap-2"
      >
        <div>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
              {item.boardOrExam}
            </span>
            {item.classLevel !== 'N/A' && (
              <>
                <span aria-hidden="true">·</span>
                <span>{formatClassLabel(item.classLevel, ui)}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{item.subject}</span>
            <span aria-hidden="true">·</span>
            <span>{item.medium}</span>
          </div>
          <p className="mt-1 font-display font-bold text-xs sm:text-sm text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug line-clamp-2">
            {item.title}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400 truncate">
            {formatResourceTypeLabel(item.resourceType)}
            {isOfficialBook ? ` · ${ui.materials.officialBookBadge}` : ''}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0 transition-transform group-hover:translate-x-0.5" />
        </div>
      </button>
    );
  };

  const handleSubjectClick = (subject: string) => {
    onApplyContextFilter({
      category: material.category,
      boardOrExam: material.boardOrExam,
      classLevel: material.classLevel !== 'N/A' ? material.classLevel : 'All',
      stream: bundle.lockedStream ?? 'All',
      subject,
    });
  };

  const handleMediumClick = (medium: StudyMedium) => {
    onApplyContextFilter({
      category: material.category,
      boardOrExam: material.boardOrExam,
      classLevel: material.classLevel !== 'N/A' ? material.classLevel : 'All',
      stream: bundle.lockedStream ?? 'All',
      medium,
    });
  };

  return (
    <section
      aria-label={headingText}
      className="no-print mt-8 pt-7 border-t border-slate-200 dark:border-slate-800 space-y-6"
    >
      {/* Contextual Header + Board/State Medium Shortcuts */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white leading-snug">
                {headingText}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {bundle.lockedStream
                  ? `${ui.streamHub.streamLockedLabel}: ${ui.streamHub.streamLabels[bundle.lockedStream].title} · ${ui.recommendations.exploreSubjectHint}`
                  : ui.recommendations.exploreSubjectHint}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-0.5">
              {ui.recommendations.availableMediumsLabel}:
            </span>
            {bundle.context.recommendedMediums.map((med) => (
              <button
                key={med}
                type="button"
                onClick={() => handleMediumClick(med)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  med === material.medium
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
                }`}
              >
                {med}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Subsection 1: Other Subjects for this Board, Class & Stream */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
          <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white">
            {ui.recommendations.otherSubjectsHeading}{' '}
            {material.classLevel !== 'N/A'
              ? `${formatClassLabel(material.classLevel, ui)}${streamLabel}`
              : material.boardOrExam}
          </h4>
        </div>

        {/* Board/State-Adapted Subject Selector Chips */}
        <div className="flex flex-wrap gap-1.5">
          {bundle.contextualSubjects.map(({ subject, availableCount }) => {
            const isCurrent = subject.toLowerCase() === material.subject.toLowerCase();
            return (
              <button
                key={subject}
                type="button"
                onClick={() => handleSubjectClick(subject)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  isCurrent
                    ? 'bg-[#102A56] text-white dark:bg-[#2563EB]'
                    : 'bg-white dark:bg-[#0B1324] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-[#60A5FA]'
                }`}
              >
                <span>{subject}</span>
                {availableCount > 0 && (
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isCurrent ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    ({availableCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {bundle.otherSubjectMaterials.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {bundle.otherSubjectMaterials.map(renderCompactCard)}
          </div>
        )}
      </div>

      {/* Subsection 2: Previous Year Papers (PYQs) & Sample Papers */}
      {bundle.pyqAndSampleMaterials.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
            <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white">
              {ui.recommendations.pyqHeading}
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bundle.pyqAndSampleMaterials.map(renderCompactCard)}
          </div>
        </div>
      )}

      {/* Subsection 3: Textbooks & Official NCERT / Board Books */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
          <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white">
            {ui.recommendations.booksHeading}
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {bundle.textbookMaterials.map(renderCompactCard)}

          {/* Always-Available Verified Official NCERT / State Board Textbook Portal */}
          {isSafeHttpUrl(bundle.context.officialPortal.url) && (
            <a
              href={bundle.context.officialPortal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/80 hover:border-[#0D9488] transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{ui.materials.officialBookBadge}</span>
                </div>
                <p className="mt-1 font-display font-bold text-xs sm:text-sm text-[#102A56] dark:text-white group-hover:text-[#0F766E] dark:group-hover:text-[#5EEAD4] leading-snug">
                  {bundle.context.officialPortal.name}
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                  {bundle.context.officialPortal.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-teal-200/70 dark:border-teal-800/60 text-[11px] font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
                <span>{ui.recommendations.openBookPortalBtn}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </div>
            </a>
          )}
        </div>
      </div>

      {/* Subsection 4: Practice Quizzes & Formula Sheets */}
      {(bundle.formulaAndGuideMaterials.length > 0 || bundle.matchingQuizzes.length > 0) && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            <h4 className="font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white">
              {ui.recommendations.quizFormulaHeading}
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bundle.matchingQuizzes.map((qRec) => (
              <button
                key={qRec.id}
                type="button"
                onClick={() => onLaunchQuiz(qRec)}
                className="group text-left p-3.5 rounded-xl bg-[#102A56] hover:bg-[#173A73] text-white transition-colors flex flex-col justify-between gap-2.5"
              >
                <div>
                  <span className="text-[11px] font-mono text-teal-300 tabular-nums">
                    {qRec.questionCount} {ui.recommendations.questionsCountLabel}
                  </span>
                  <p className="mt-1 font-display font-bold text-xs sm:text-sm text-white leading-snug">
                    {qRec.title}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-white/15 text-xs font-semibold text-blue-200 group-hover:text-white">
                  <span>{ui.recommendations.startQuizBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}

            {bundle.formulaAndGuideMaterials.map(renderCompactCard)}
          </div>
        </div>
      )}
    </section>
  );
};
