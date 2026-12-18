import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  FlaskConical,
  HeartPulse,
  Image as ImageIcon,
  Layers,
  LineChart,
  Monitor,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_COMPUTER_GUIDES } from '../data/computerSkillGuides';
import { DEFAULT_QUIZZES } from '../data/defaultData';
import { extractFirestoreErrorMessage } from '../firebase';
import { MAX_HIDDEN_SITE_ITEMS } from '../services/collectionsFirestore';
import {
  ComputerSkillGuide,
  InteractiveGraphItem,
  QuizQuestion,
  SiteVisibilitySettings,
} from '../types';
import { BUILTIN_GEOGRAPHY_ITEMS } from './GeographyFiguresHub';
import {
  BUILTIN_INTERACTIVE_GRAPHS,
  BUILTIN_SCIENCE_SIMULATORS,
} from './GraphSimulators';
import { HUMAN_ANATOMY_CARDS } from './HumanAnatomySimulators';

export type ContentCategoryKey =
  | 'graphs'
  | 'simulators'
  | 'diagrams'
  | 'anatomy-lab'
  | 'quizzes'
  | 'computer-guides';

interface ManagedItem {
  id: string;
  category: ContentCategoryKey;
  title: string;
  subtitle: string;
  isBuiltIn: boolean;
  deleteKind?: 'quiz' | 'computer-guide' | 'custom-graph';
}

interface ManageContentTabProps {
  quizzes: QuizQuestion[];
  computerGuides: ComputerSkillGuide[];
  customGraphs: InteractiveGraphItem[];
  siteSettings: SiteVisibilitySettings;
  isFirebaseAdminReady?: boolean;
  onSaveSiteSettings: (next: SiteVisibilitySettings) => Promise<void>;
  onDeleteQuiz: (id: string) => Promise<void> | void;
  onDeleteComputerGuide: (id: string) => Promise<void> | void;
  onDeleteGraph: (id: string) => Promise<void> | void;
  registerPopupBack?: (fn: (() => boolean) | null) => void;
  onPopupOpenChange?: (open: boolean) => void;
}

const DEFAULT_QUIZ_ID_SET = new Set(DEFAULT_QUIZZES.map((q) => q.id));
const DEFAULT_COMPUTER_GUIDE_ID_SET = new Set(DEFAULT_COMPUTER_GUIDES.map((g) => g.id));

const CATEGORY_META: Array<{
  key: ContentCategoryKey;
  labelHi: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  {
    key: 'graphs',
    labelHi: 'इंटरैक्टिव ग्राफ़',
    labelEn: 'Graphs',
    icon: LineChart,
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    key: 'simulators',
    labelHi: 'साइंस सिमुलेटर',
    labelEn: 'Simulators',
    icon: FlaskConical,
    accent: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  {
    key: 'diagrams',
    labelHi: 'डायग्राम और भूगोल चित्र',
    labelEn: 'Diagrams & Geography',
    icon: ImageIcon,
    accent: 'text-violet-600 dark:text-violet-400',
  },
  {
    key: 'anatomy-lab',
    labelHi: 'एनाटॉमी और लैब मॉडल',
    labelEn: 'Anatomy & Lab Models',
    icon: HeartPulse,
    accent: 'text-rose-600 dark:text-rose-400',
  },
  {
    key: 'quizzes',
    labelHi: 'प्रैक्टिस क्विज़',
    labelEn: 'Quizzes',
    icon: ClipboardList,
    accent: 'text-amber-600 dark:text-amber-400',
  },
  {
    key: 'computer-guides',
    labelHi: 'कंप्यूटर गाइड',
    labelEn: 'Computer Guides',
    icon: Monitor,
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
];

export const BUILTIN_SCIENCE_HOTSPOT_IDS = [
  'diagram-science-heart',
  'diagram-science-plant',
] as const;

export const ManageContentTab: React.FC<ManageContentTabProps> = ({
  quizzes,
  computerGuides,
  customGraphs,
  siteSettings,
  isFirebaseAdminReady = true,
  onSaveSiteSettings,
  onDeleteQuiz,
  onDeleteComputerGuide,
  onDeleteGraph,
  registerPopupBack,
  onPopupOpenChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ContentCategoryKey>('all');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    item: ManagedItem;
    deleting: boolean;
    error: string;
  } | null>(null);

  useEffect(() => {
    onPopupOpenChange?.(Boolean(deleteConfirmModal));
  }, [deleteConfirmModal, onPopupOpenChange]);

  useEffect(() => {
    if (!registerPopupBack) return;
    registerPopupBack(() => {
      if (!deleteConfirmModal) return false;
      if (!deleteConfirmModal.deleting) {
        setDeleteConfirmModal(null);
      }
      return true;
    });
    return () => registerPopupBack(null);
  }, [registerPopupBack, deleteConfirmModal]);

  const hiddenSet = useMemo(
    () => new Set(siteSettings.hiddenItemIds),
    [siteSettings.hiddenItemIds]
  );

  const allManagedItems = useMemo<ManagedItem[]>(() => {
    const graphItems: ManagedItem[] = [
      ...BUILTIN_INTERACTIVE_GRAPHS.map((g) => ({
        id: g.id,
        category: 'graphs' as const,
        title: g.title,
        subtitle: `${g.graphSubject === 'economics' ? 'Economics' : 'Mathematics'} · ${g.subtitle}`,
        isBuiltIn: true,
      })),
      ...customGraphs
        .filter((g) => g.destination === 'interactive-graphs')
        .map((g) => ({
          id: g.id,
          category: 'graphs' as const,
          title: g.title,
          subtitle: `${g.graphSubject === 'economics' ? 'Economics' : 'Mathematics'} · ${g.subtitle}`,
          isBuiltIn: false,
          deleteKind: 'custom-graph' as const,
        })),
    ];

    const simulatorItems: ManagedItem[] = [
      ...BUILTIN_SCIENCE_SIMULATORS.map((s) => ({
        id: s.id,
        category: 'simulators' as const,
        title: s.title,
        subtitle: `${s.scienceBranch ? s.scienceBranch.toUpperCase() : 'Science'} · ${s.subtitle}`,
        isBuiltIn: true,
      })),
      ...customGraphs
        .filter((g) => g.destination === 'science')
        .map((g) => ({
          id: g.id,
          category: 'simulators' as const,
          title: g.title,
          subtitle: `${g.scienceBranch ? g.scienceBranch.toUpperCase() : 'Science'} · ${g.subtitle}`,
          isBuiltIn: false,
          deleteKind: 'custom-graph' as const,
        })),
    ];

    const diagramItems: ManagedItem[] = [
      {
        id: 'diagram-science-heart',
        category: 'diagrams',
        title: 'Human Heart — Labeled Double Circulation Diagram',
        subtitle: 'Science & Biology Hotspot Diagram · 7 Interactive Hotspots',
        isBuiltIn: true,
      },
      {
        id: 'diagram-science-plant',
        category: 'diagrams',
        title: 'Plant Cell & Photosynthesis — Interactive Diagram',
        subtitle: 'Science & Biology Hotspot Diagram · 6 Organelles + Sunlight Lab',
        isBuiltIn: true,
      },
      ...BUILTIN_GEOGRAPHY_ITEMS.map((g) => ({
        id: g.id,
        category: 'diagrams' as const,
        title: g.title,
        subtitle: `Geography Figure · ${g.subtitle}`,
        isBuiltIn: true,
      })),
      ...customGraphs
        .filter((g) => g.destination === 'geography-charts')
        .map((g) => ({
          id: g.id,
          category: 'diagrams' as const,
          title: g.title,
          subtitle: `Geography Figure · ${g.subtitle}`,
          isBuiltIn: false,
          deleteKind: 'custom-graph' as const,
        })),
    ];

    const anatomyItems: ManagedItem[] = HUMAN_ANATOMY_CARDS.map((card) => ({
      id: card.id,
      category: 'anatomy-lab' as const,
      title: `${card.titleEn} (${card.titleHi})`,
      subtitle: card.subtitleEn,
      isBuiltIn: true,
    }));

    const quizItems: ManagedItem[] = quizzes.map((q) => ({
      id: q.id,
      category: 'quizzes' as const,
      title: q.question,
      subtitle: `${q.examTrack} · ${q.subject} · ${q.difficulty}`,
      isBuiltIn: DEFAULT_QUIZ_ID_SET.has(q.id),
      deleteKind: DEFAULT_QUIZ_ID_SET.has(q.id) ? undefined : ('quiz' as const),
    }));

    const guideItems: ManagedItem[] = computerGuides.map((g) => ({
      id: g.id,
      category: 'computer-guides' as const,
      title: g.title,
      subtitle: `${g.topicName}${g.examOrTarget ? ` · ${g.examOrTarget}` : ''}`,
      isBuiltIn: DEFAULT_COMPUTER_GUIDE_ID_SET.has(g.id),
      deleteKind: DEFAULT_COMPUTER_GUIDE_ID_SET.has(g.id)
        ? undefined
        : ('computer-guide' as const),
    }));

    return [
      ...graphItems,
      ...simulatorItems,
      ...diagramItems,
      ...anatomyItems,
      ...quizItems,
      ...guideItems,
    ];
  }, [quizzes, computerGuides, customGraphs]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const itemsByCategory = useMemo(() => {
    const map = new Map<ContentCategoryKey, ManagedItem[]>();
    for (const meta of CATEGORY_META) {
      map.set(meta.key, []);
    }
    for (const item of allManagedItems) {
      map.get(item.category)?.push(item);
    }
    return map;
  }, [allManagedItems]);

  const totalItemsCount = allManagedItems.length;
  const totalHiddenCount = allManagedItems.filter((item) => hiddenSet.has(item.id)).length;
  const totalVisibleCount = totalItemsCount - totalHiddenCount;

  const persistSettings = async (
    nextSettings: SiteVisibilitySettings,
    successMsg: string,
    key: string
  ) => {
    setBusyKey(key);
    setStatusFeedback(null);
    try {
      await onSaveSiteSettings(nextSettings);
      setStatusFeedback({ type: 'success', msg: successMsg });
    } catch (err) {
      const reason = extractFirestoreErrorMessage(
        err,
        'सेटिंग्स Firestore में सेव नहीं हो सकीं। कृपया इंटरनेट और एडमिन लॉगिन जांचें।'
      );
      setStatusFeedback({
        type: 'error',
        msg: `बदलाव सेव नहीं हो सका (पुराना डेटा सुरक्षित है): ${reason}`,
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleItemVisibility = async (item: ManagedItem) => {
    if (busyKey) return;
    const isCurrentlyHidden = hiddenSet.has(item.id);
    const nextHiddenIds = isCurrentlyHidden
      ? siteSettings.hiddenItemIds.filter((id) => id !== item.id)
      : Array.from(new Set([...siteSettings.hiddenItemIds, item.id]));

    if (nextHiddenIds.length > MAX_HIDDEN_SITE_ITEMS) {
      setStatusFeedback({
        type: 'error',
        msg: `अधिकतम ${MAX_HIDDEN_SITE_ITEMS} आइटम ही छिपाए जा सकते हैं (अभी ${nextHiddenIds.length} चुने जा रहे हैं)। पहले कुछ छिपे हुए आइटम वापस दिखाएँ।`,
      });
      return;
    }

    await persistSettings(
      { ...siteSettings, hiddenItemIds: nextHiddenIds },
      isCurrentlyHidden
        ? `"${item.title}" अब वेबसाइट पर सभी छात्रों को दिखेगा।`
        : `"${item.title}" वेबसाइट से छिपा दिया गया है (आप कभी भी वापस दिखा सकते हैं)।`,
      `toggle-${item.id}`
    );
  };

  const handleCategoryBulkVisibility = async (
    category: ContentCategoryKey,
    hideAll: boolean
  ) => {
    if (busyKey) return;
    const catMeta = CATEGORY_META.find((c) => c.key === category);
    const catItems = itemsByCategory.get(category) ?? [];
    if (catItems.length === 0) return;

    const catIds = new Set(catItems.map((i) => i.id));
    const nextHiddenIds = hideAll
      ? Array.from(new Set([...siteSettings.hiddenItemIds, ...catItems.map((i) => i.id)]))
      : siteSettings.hiddenItemIds.filter((id) => !catIds.has(id));

    if (nextHiddenIds.length > MAX_HIDDEN_SITE_ITEMS) {
      setStatusFeedback({
        type: 'error',
        msg: `अधिकतम ${MAX_HIDDEN_SITE_ITEMS} आइटम ही छिपाए जा सकते हैं (${nextHiddenIds.length} आइटम सीमा से अधिक हैं)। कृपया पहले कुछ पुराने छिपे आइटम वापस दिखाएँ।`,
      });
      return;
    }

    await persistSettings(
      { ...siteSettings, hiddenItemIds: nextHiddenIds },
      hideAll
        ? `${catMeta?.labelHi ?? category} के सभी ${catItems.length} आइटम वेबसाइट से छिपा दिए गए।`
        : `${catMeta?.labelHi ?? category} के सभी ${catItems.length} आइटम वेबसाइट पर दिखा दिए गए।`,
      `bulk-${category}`
    );
  };

  const handleToggleHideEmptySections = async () => {
    if (busyKey) return;
    const nextHideEmpty = !siteSettings.hideEmptySections;
    await persistSettings(
      { ...siteSettings, hideEmptySections: nextHideEmpty },
      nextHideEmpty
        ? 'खाली सेक्शन छिपाएँ चालू (ON) हो गया — बिना सामग्री वाले सेक्शन सभी यूज़र्स के लिए छिपे रहेंगे।'
        : 'खाली सेक्शन छिपाएँ बंद (OFF) हो गया — अब खाली सेक्शन भी वेबसाइट पर दिखेंगे।',
      'toggle-hide-empty'
    );
  };

  const visibleCategories = CATEGORY_META.filter(
    (meta) => selectedCategory === 'all' || meta.key === selectedCategory
  );

  return (
    <div className="space-y-5">
      {/* 3-Step Beginner Guide */}
      <div className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/80 dark:bg-blue-950/35 p-4 space-y-2">
        <p className="text-xs sm:text-sm font-display font-bold text-[#102A56] dark:text-blue-100">
          कंटेंट दिखाने/छिपाने और हटाने के 3 आसान चरण
        </p>
        <ol className="space-y-1 text-xs text-slate-700 dark:text-slate-200 list-decimal pl-4">
          <li>किसी भी आइटम के सामने &quot;दिखाएँ / छिपाएँ&quot; स्विच दबाकर उसे तुरंत लाइव वेबसाइट पर चालू या बंद करें।</li>
          <li>एक साथ पूरी श्रेणी बदलने के लिए हर श्रेणी के ऊपर &quot;सब दिखाएँ&quot; या &quot;सब छिपाएँ&quot; बटन दबाएँ।</li>
          <li>इनबिल्ट आइटम केवल छिपते हैं (ताकि बाद में वापस आ सकें), जबकि एडमिन द्वारा जोड़े आइटम आप &quot;Delete&quot; से हमेशा के लिए हटा सकते हैं।</li>
        </ol>
      </div>

      {/* Firebase Admin Warning if offline/unverified */}
      {!isFirebaseAdminReady && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>
            Firestore में बदलाव सेव करने के लिए ऊपर दिए बटन से Google Admin साइन-इन पूरा होना जरूरी है।
          </span>
        </div>
      )}

      {/* Global "Hide Empty Sections" Firestore Setting Card + Summary Counters */}
      <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
            <h2 className="font-display font-bold text-base text-[#102A56] dark:text-white">
              कंटेंट दृश्यता और खाली सेक्शन नियंत्रण (Global Visibility)
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            ये सभी सेटिंग्स Firestore में सेव होती हैं और वेबसाइट खोलने वाले हर छात्र पर लागू होती हैं।
            अभी कुल <strong>{totalVisibleCount}</strong> दिख रहे हैं और{' '}
            <strong>{totalHiddenCount}</strong> छिपे हैं।
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={siteSettings.hideEmptySections}
          disabled={Boolean(busyKey)}
          onClick={() => {
            void handleToggleHideEmptySections();
          }}
          className={`inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 shrink-0 ${
            siteSettings.hideEmptySections
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-slate-50 dark:bg-[#0B1324] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
          }`}
        >
          <span>
            खाली सेक्शन छिपाएँ (Hide Empty Sections):{' '}
            <strong>{siteSettings.hideEmptySections ? 'चालू (ON)' : 'बंद (OFF)'}</strong>
          </span>
          <span
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
              siteSettings.hideEmptySections ? 'bg-emerald-600' : 'bg-slate-400 dark:bg-slate-600'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                siteSettings.hideEmptySections ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Persistent Status Feedback Banner */}
      {statusFeedback && (
        <div
          role={statusFeedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex items-start justify-between gap-3 border ${
            statusFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {statusFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <span className="break-words">{statusFeedback.msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusFeedback(null)}
            aria-label="Close message"
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search & Category Filter Controls */}
      <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="नाम, विषय या श्रेणी से खोजें (जैसे Heart, Quadratic, CCC, Climograph)..."
            aria-label="Search all graphs, simulators, diagrams, quizzes, guides, and models"
            className="w-full h-10 pl-10 pr-9 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter content categories">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#2563EB] text-white'
                : 'bg-slate-100 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>सभी ({totalItemsCount})</span>
          </button>

          {CATEGORY_META.map((meta) => {
            const Icon = meta.icon;
            const catItems = itemsByCategory.get(meta.key) ?? [];
            const active = selectedCategory === meta.key;
            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => setSelectedCategory(meta.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>
                  {meta.labelHi} ({catItems.length})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Sections */}
      <div className="space-y-5">
        {visibleCategories.map((meta) => {
          const Icon = meta.icon;
          const allCatItems = itemsByCategory.get(meta.key) ?? [];
          const filteredCatItems = normalizedSearch
            ? allCatItems.filter((item) =>
                `${item.title} ${item.subtitle} ${item.id} ${meta.labelHi} ${meta.labelEn}`
                  .toLowerCase()
                  .includes(normalizedSearch)
              )
            : allCatItems;

          if (normalizedSearch && filteredCatItems.length === 0) {
            return null;
          }

          const visibleInCat = allCatItems.filter((i) => !hiddenSet.has(i.id)).length;
          const hiddenInCat = allCatItems.length - visibleInCat;

          return (
            <section
              key={meta.key}
              className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              {/* Category Header with Show All / Hide All */}
              <div className="p-4 sm:p-5 bg-[#F8FAFC] dark:bg-[#0B1324]/80 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <Icon className={`w-4.5 h-4.5 ${meta.accent}`} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white truncate">
                      {meta.labelHi} ({meta.labelEn})
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                      दिख रहे: <strong>{visibleInCat}</strong> · छिपे: <strong>{hiddenInCat}</strong> · कुल: {allCatItems.length}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={Boolean(busyKey) || allCatItems.length === 0 || hiddenInCat === 0}
                    onClick={() => {
                      void handleCategoryBulkVisibility(meta.key, false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>सब दिखाएँ (Show All)</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(busyKey) || allCatItems.length === 0 || visibleInCat === 0}
                    onClick={() => {
                      void handleCategoryBulkVisibility(meta.key, true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-800 disabled:opacity-45 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>सब छिपाएँ (Hide All)</span>
                  </button>
                </div>
              </div>

              {/* Category Item Rows */}
              {filteredCatItems.length === 0 ? (
                <div className="p-6 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  इस श्रेणी में अभी कोई आइटम नहीं है।
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredCatItems.map((item) => {
                    const isHidden = hiddenSet.has(item.id);
                    const isItemBusy = busyKey === `toggle-${item.id}`;
                    return (
                      <div
                        key={`${meta.key}-${item.id}`}
                        className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                          isHidden ? 'bg-slate-50/70 dark:bg-[#0B1324]/50 opacity-85' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                item.isBuiltIn
                                  ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                                  : 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-[#2563EB] dark:text-[#60A5FA]'
                              }`}
                            >
                              {item.isBuiltIn ? 'इनबिल्ट (केवल छिपाएँ)' : 'एडमिन द्वारा जोड़ा गया'}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                isHidden
                                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                                  : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              {isHidden ? (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  <span>वेबसाइट पर छिपा है</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3 h-3" />
                                  <span>वेबसाइट पर दिख रहा है</span>
                                </>
                              )}
                            </span>
                          </div>

                          <h4 className="font-display font-bold text-sm text-[#102A56] dark:text-white leading-snug line-clamp-2 break-words">
                            {item.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {item.subtitle}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={!isHidden}
                            disabled={Boolean(busyKey)}
                            onClick={() => {
                              void handleToggleItemVisibility(item);
                            }}
                            className={`inline-flex items-center gap-2.5 px-3 min-h-[38px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                              isHidden
                                ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                            }`}
                          >
                            <span>
                              {isItemBusy
                                ? 'सेव हो रहा है...'
                                : isHidden
                                  ? 'दिखाएँ / छिपाएँ (छिपा)'
                                  : 'दिखाएँ / छिपाएँ (दिख रहा)'}
                            </span>
                            <span
                              className={`relative inline-flex h-4.5 w-8 items-center rounded-full transition-colors ${
                                !isHidden ? 'bg-emerald-600' : 'bg-slate-400 dark:bg-slate-600'
                              }`}
                            >
                              <span
                                className={`inline-block h-3 w-3 rounded-full bg-white shadow-xs transition-transform ${
                                  !isHidden ? 'translate-x-4' : 'translate-x-0.5'
                                }`}
                              />
                            </span>
                          </button>

                          {!item.isBuiltIn && item.deleteKind && (
                            <button
                              type="button"
                              disabled={Boolean(busyKey)}
                              onClick={() =>
                                setDeleteConfirmModal({ item, deleting: false, error: '' })
                              }
                              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>हटाएँ (Delete)</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}

        {normalizedSearch &&
          visibleCategories.every((meta) => {
            const catItems = itemsByCategory.get(meta.key) ?? [];
            return !catItems.some((item) =>
              `${item.title} ${item.subtitle} ${item.id} ${meta.labelHi} ${meta.labelEn}`
                .toLowerCase()
                .includes(normalizedSearch)
            );
          }) && (
            <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
              <p className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                &quot;{searchQuery.trim()}&quot; से मिलता कोई आइटम नहीं मिला
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                कृपया दूसरा शब्द लिखें या सर्च बॉक्स साफ़ करें।
              </p>
            </div>
          )}
      </div>

      {/* Custom In-App Confirmation Modal for Deleting Admin-Added Items */}
      {deleteConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-content-delete-title"
          onClick={() => {
            if (!deleteConfirmModal.deleting) setDeleteConfirmModal(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h3
                  id="manage-content-delete-title"
                  className="font-display font-bold text-base text-[#102A56] dark:text-white"
                >
                  क्या आप पक्का यह आइटम हमेशा के लिए हटाना चाहते हैं?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  यह एडमिन द्वारा जोड़ा गया आइटम है। हटाने के बाद यह वापस नहीं आएगा (केवल छिपाने के लिए &quot;दिखाएँ / छिपाएँ&quot; स्विच इस्तेमाल करें)।
                </p>
                <p className="text-xs font-semibold text-[#102A56] dark:text-slate-200 mt-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 line-clamp-2 break-words">
                  {deleteConfirmModal.item.title}
                </p>
              </div>
            </div>

            {deleteConfirmModal.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span className="break-words">{deleteConfirmModal.error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleteConfirmModal.deleting}
                onClick={() => setDeleteConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                रद्द करें (Cancel)
              </button>
              <button
                type="button"
                disabled={deleteConfirmModal.deleting}
                onClick={async () => {
                  const target = deleteConfirmModal.item;
                  setDeleteConfirmModal((prev) =>
                    prev ? { ...prev, deleting: true, error: '' } : null
                  );
                  try {
                    if (target.deleteKind === 'quiz') {
                      await onDeleteQuiz(target.id);
                    } else if (target.deleteKind === 'computer-guide') {
                      await onDeleteComputerGuide(target.id);
                    } else if (target.deleteKind === 'custom-graph') {
                      await onDeleteGraph(target.id);
                    }
                    if (hiddenSet.has(target.id)) {
                      await onSaveSiteSettings({
                        ...siteSettings,
                        hiddenItemIds: siteSettings.hiddenItemIds.filter(
                          (id) => id !== target.id
                        ),
                      });
                    }
                    setDeleteConfirmModal(null);
                    setStatusFeedback({
                      type: 'success',
                      msg: `"${target.title}" सफलतापूर्वक हटा दिया गया।`,
                    });
                  } catch (err) {
                    const reason = extractFirestoreErrorMessage(
                      err,
                      'आइटम हटाने में समस्या आई। कृपया दोबारा कोशिश करें।'
                    );
                    setDeleteConfirmModal((prev) =>
                      prev ? { ...prev, deleting: false, error: reason } : null
                    );
                  }
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {deleteConfirmModal.deleting ? 'हट रहा है...' : 'हाँ, हटाएँ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
