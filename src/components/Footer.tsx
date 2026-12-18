import React from 'react';
import { Lock } from 'lucide-react';
import { UIStrings } from '../data/translations';
import { LegalModalType } from '../types';

interface FooterProps {
  ui: UIStrings;
  onOpenLegal: (modal: Exclude<LegalModalType, null>) => void;
  onOpenAdminLogin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  ui,
  onOpenLegal,
  onOpenAdminLogin,
}) => {
  return (
    <footer className="mt-16 md:mt-24 bg-white dark:bg-[#0E182D] border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-7 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#102A56] dark:bg-[#2563EB] flex items-center justify-center shrink-0">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF" />
                  <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" fill="#14B8A6" />
                  <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#93C5FD" />
                  <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF" />
                </svg>
              </span>
              <span className="font-display font-extrabold text-lg text-[#102A56] dark:text-white">
                Study<span className="text-[#2563EB] dark:text-[#60A5FA]">Grid</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              {ui.footer.taglineNote}
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-300"
            aria-label="Footer legal links"
          >
            <button
              type="button"
              onClick={() => onOpenLegal('about')}
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
            >
              {ui.footer.about}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
            >
              {ui.footer.privacy}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('disclaimer')}
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
            >
              {ui.footer.disclaimer}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
            >
              {ui.footer.terms}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('contact')}
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
            >
              {ui.footer.contact}
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>{ui.footer.copyright}</p>

          <button
            type="button"
            onClick={onOpenAdminLogin}
            title="Open Content Manager (Shortcut: Ctrl+Shift+A)"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors self-start sm:self-auto"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{ui.footer.admin}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
