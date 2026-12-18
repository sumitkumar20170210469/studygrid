import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { OFFICIAL_RESOURCES } from '../data/defaultData';
import { UIStrings } from '../data/translations';
import { isSafeHttpUrl } from '../utils/urlHelpers';

interface OfficialResourcesSectionProps {
  ui: UIStrings;
}

export const OfficialResourcesSection: React.FC<OfficialResourcesSectionProps> = ({ ui }) => {
  return (
    <section
      id="official-links"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-16"
      aria-labelledby="official-heading"
    >
      <div className="mb-7">
        <h2
          id="official-heading"
          className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white tracking-tight"
        >
          {ui.official.title}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          {ui.official.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {OFFICIAL_RESOURCES.filter((res) => isSafeHttpUrl(res.url)).map((res) => (
          <a
            key={res.id}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-[#60A5FA] p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                  {res.shortCode} · {ui.official.officialTag}
                </span>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] transition-colors shrink-0" />
              </div>

              <h3 className="mt-2 font-display font-bold text-lg text-[#102A56] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                {res.name}
              </h3>

              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                {res.role}
              </p>

              <p className="mt-2.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {res.highlights}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#102A56] dark:text-slate-200">
              <span className="truncate font-mono text-slate-500 dark:text-slate-400 font-normal">
                {res.url.replace(/^https?:\/\//, '')}
              </span>
              <span className="text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0 ml-2">
                {ui.official.visitPortal} →
              </span>
            </div>
          </a>
        ))}
      </div>

      <div className="mt-6 flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-0.5" />
        <p>{ui.official.independenceNote}</p>
      </div>
    </section>
  );
};
