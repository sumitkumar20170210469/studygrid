import React from 'react';
import { ArrowRight, BookOpen, FileText } from 'lucide-react';
import { StudyMaterial, UILanguage } from '../types';
import { isSafePdfUrl } from '../utils/urlHelpers';

interface RecentUploadsSectionProps {
  language: UILanguage;
  materials: StudyMaterial[];
  onOpenMaterial: (mat: StudyMaterial) => void;
  onViewAllMaterials: () => void;
}

export const RecentUploadsSection: React.FC<RecentUploadsSectionProps> = ({
  language,
  materials,
  onOpenMaterial,
  onViewAllMaterials,
}) => {
  if (materials.length === 0) return null;

  const recentItems = materials.slice(0, 6);
  const heading =
    language === 'hi'
      ? 'नए प्रकाशित नोट्स और PDF'
      : 'Latest Published Notes & PDFs';
  const subheading =
    language === 'hi'
      ? 'सीधे बिल्ट-इन रीडर और PDF व्यूअर में खोलने के लिए किसी भी कार्ड पर टैप करें।'
      : 'Tap any resource to open it immediately inside StudyGrid’s built-in reader & PDF viewer.';

  return (
    <section
      id="latest-materials"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9"
      aria-labelledby="latest-materials-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3.5">
        <div>
          <h2
            id="latest-materials-heading"
            className="font-display font-bold text-lg sm:text-xl text-[#102A56] dark:text-white tracking-tight"
          >
            {heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {subheading}
          </p>
        </div>
        {materials.length > 0 && (
          <button
            type="button"
            onClick={onViewAllMaterials}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline self-start sm:self-auto cursor-pointer"
          >
            <span>
              {language === 'hi'
                ? `और देखें (${materials.length})`
                : `View More (${materials.length})`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {recentItems.map((mat) => {
          const hasPdf = isSafePdfUrl(mat.pdfUrl);
          return (
            <button
              key={mat.id}
              type="button"
              onClick={() => onOpenMaterial(mat)}
              className="group text-left rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-4 transition-colors flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA]">
                    {hasPdf ? (
                      <FileText className="w-3 h-3 shrink-0" />
                    ) : (
                      <BookOpen className="w-3 h-3 shrink-0" />
                    )}
                    <span>{hasPdf ? 'PDF Ready' : mat.resourceType}</span>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    {mat.boardOrExam}
                    {mat.classLevel !== 'N/A' ? ` · ${mat.classLevel}` : ''}
                  </span>
                </div>

                <h3 className="mt-2 font-display font-bold text-sm sm:text-[15px] text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] leading-snug line-clamp-2">
                  {mat.title}
                </h3>

                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {mat.summary}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  {mat.subject} · {mat.medium}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                  <span>{hasPdf ? 'Open PDF' : 'Read Notes'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {materials.length > 6 && (
        <div className="mt-4 flex justify-center sm:justify-end">
          <button
            type="button"
            onClick={onViewAllMaterials}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] hover:border-[#2563EB] text-xs sm:text-sm font-semibold text-[#102A56] dark:text-white transition-colors cursor-pointer"
          >
            <span>
              {language === 'hi'
                ? `सभी ${materials.length} सामग्री देखें`
                : `View More Resources (${materials.length})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
};
