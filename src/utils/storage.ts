import {
  DEFAULT_CURRENT_AFFAIRS,
  DEFAULT_LIVE_NOTIFICATIONS,
  DEFAULT_MATERIALS,
  DEFAULT_NOTICES,
  DEFAULT_QUIZZES,
  DEFAULT_RESULTS,
} from '../data/defaultData';
import { DEFAULT_COMPUTER_GUIDES } from '../data/computerSkillGuides';
import {
  AdSenseConfig,
  ComputerSkillGuide,
  CurrentAffairsItem,
  ExamResultItem,
  InteractiveGraphItem,
  LiveNotificationItem,
  NoteRequestItem,
  NoticeItem,
  QuizQuestion,
  SiteVisibilitySettings,
  StudyGridStoreBackup,
  StudyMaterial,
  StudyMedium,
  UILanguage,
} from '../types';
import { computeExpiresAt } from './trending';

export const STORAGE_KEYS = {
  SHARED_CONTENT: 'studygrid_content',
  MATERIALS: 'studygrid_materials_v1',
  QUIZZES: 'studygrid_quizzes_v2',
  QUIZZES_LEGACY: 'studygrid_quizzes_v1',
  NOTICES: 'studygrid_notices_v1',
  RESULTS: 'studygrid_results_v2',
  CURRENT_AFFAIRS: 'studygrid_current_affairs_v1',
  NOTE_REQUESTS: 'studygrid_note_requests_v1',
  LIVE_NOTIFICATIONS: 'studygrid_live_notifications_v2',
  LIVE_NOTIFICATIONS_LEGACY: 'studygrid_live_notifications_v1',
  READ_NOTIFICATION_IDS: 'studygrid_read_notifications',
  RECENT_SEARCHES: 'studygrid_recent_searches_v1',
  BOOKMARKS: 'studygrid_bookmarks_v1',
  SAVED_CA: 'studygrid_saved_ca_v1',
  THEME: 'studygrid_theme',
  UI_LANG: 'studygrid_ui_lang',
  SHOW_EMPTY_PREVIEW: 'studygrid_show_empty_preview_v6',
  CUSTOM_GRAPHS: 'studygrid_custom_graphs_v1',
  COMPUTER_GUIDES: 'studygrid_computer_guides_v1',
  ADSENSE_CONFIG: 'studygrid_adsense_config_v1',
} as const;

export const STUDYGRID_SYNC_EVENT = 'studygrid-content-updated';

export const ADSENSE_PUBLISHER_ID_REGEX = /^ca-pub-\d{16}$/;

export function isValidAdSensePublisherId(id: string): boolean {
  return ADSENSE_PUBLISHER_ID_REGEX.test(id.trim());
}

export const DEFAULT_ADSENSE_CONFIG: AdSenseConfig = {
  publisherId:
    typeof import.meta !== 'undefined' &&
    typeof import.meta.env?.VITE_ADSENSE_CLIENT_ID === 'string' &&
    isValidAdSensePublisherId(import.meta.env.VITE_ADSENSE_CLIENT_ID)
      ? import.meta.env.VITE_ADSENSE_CLIENT_ID.trim()
      : '',
  enabled: false,
  slots: {
    homeBanner: true,
    inFeedMaterials: true,
    readerFooter: true,
    labFooter: false,
  },
  slotIds: {
    homeBanner: '',
    inFeedMaterials: '',
    readerFooter: '',
    labFooter: '',
  },
};

const memoryFallbackStore = new Map<string, string>();
let lastStorageWriteOk = true;

export function isLocalStorageWritable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const testKey = '__studygrid_storage_probe__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    lastStorageWriteOk = true;
    return true;
  } catch {
    lastStorageWriteOk = false;
    return false;
  }
}

export function hadStorageWriteFailure(): boolean {
  return !lastStorageWriteOk;
}

export function safeStorageGet(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // Fall back to in-memory store when iframe blocks localStorage
  }
  return memoryFallbackStore.get(key) ?? null;
}

export function safeStorageSet(key: string, rawValue: string): boolean {
  memoryFallbackStore.set(key, rawValue);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, rawValue);
      lastStorageWriteOk = true;
      return true;
    }
  } catch {
    lastStorageWriteOk = false;
  }
  return false;
}

export function safeStorageRemove(key: string): void {
  memoryFallbackStore.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage removal errors
  }
}

export function loadAdSenseConfig(): AdSenseConfig {
  try {
    const raw = safeStorageGet(STORAGE_KEYS.ADSENSE_CONFIG);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdSenseConfig>;
      if (parsed && typeof parsed === 'object') {
        return {
          publisherId: typeof parsed.publisherId === 'string' ? parsed.publisherId.trim() : '',
          enabled: Boolean(parsed.enabled),
          slots: {
            homeBanner: parsed.slots?.homeBanner ?? DEFAULT_ADSENSE_CONFIG.slots.homeBanner,
            inFeedMaterials:
              parsed.slots?.inFeedMaterials ?? DEFAULT_ADSENSE_CONFIG.slots.inFeedMaterials,
            readerFooter: parsed.slots?.readerFooter ?? DEFAULT_ADSENSE_CONFIG.slots.readerFooter,
            labFooter: parsed.slots?.labFooter ?? DEFAULT_ADSENSE_CONFIG.slots.labFooter,
          },
          slotIds: {
            homeBanner: typeof parsed.slotIds?.homeBanner === 'string' ? parsed.slotIds.homeBanner.trim() : '',
            inFeedMaterials:
              typeof parsed.slotIds?.inFeedMaterials === 'string'
                ? parsed.slotIds.inFeedMaterials.trim()
                : '',
            readerFooter:
              typeof parsed.slotIds?.readerFooter === 'string'
                ? parsed.slotIds.readerFooter.trim()
                : '',
            labFooter:
              typeof parsed.slotIds?.labFooter === 'string' ? parsed.slotIds.labFooter.trim() : '',
          },
        };
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_ADSENSE_CONFIG;
}

export function loadStoredArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = safeStorageGet(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as T[];
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeStudyMedium(medium: unknown): StudyMedium {
  if (medium === 'English' || medium === 'Hindi') {
    return medium;
  }
  return 'English';
}

const LEGACY_DUMMY_MATERIAL_IDS = new Set([
  'mat-cbse-10-quad',
  'mat-up-10-light-hi',
  'mat-jee-phy-kinematics',
  'mat-neet-bio-genetics',
  'mat-cbse-12-chem-electro',
  'mat-upsc-polity-fr',
  'mat-ssc-mts-quant-bi',
  'mat-bihar-12-math-hi',
  'mat-maha-10-sci',
  'mat-icse-10-eng',
  'mat-cuet-gk-india',
  'mat-college-dsa',
  'mat-ignou-ba-assign-q-2026',
  'mat-ignou-ba-assign-ans-2026',
  'mat-ignou-ba-assign-q-2025',
  'mat-ignou-ba-assign-ans-2025',
  'mat-ignou-ba-pyq-2026',
  'mat-ignou-ba-pyq-2025',
  'mat-ignou-ba-sample-2026',
  'mat-ignou-ba-notes-block1',
  'mat-ignou-bca-assign-ans-2026',
  'mat-du-bcom-notes-2026',
  'mat-banking-di',
  'mat-cbse-10-sst',
  'mat-maha-10-grav-en',
  'mat-cbse-10-hindi-vyakaran',
  'mat-ncert-official-10-math-book',
  'mat-ncert-10-math-ch2',
  'mat-ebalbharati-10-sci-en-book',
  'mat-book-school-9-sci-ncert',
  'mat-book-school-9-math-ncert',
  'mat-demo-class10-sci-ch1',
  'mat-demo-class10-sci-ch2',
  'mat-demo-class10-sci-ch3',
  'mat-book-school-10-sci-ncert',
  'mat-book-school-10-sci-hindi',
  'mat-book-school-10-sst-cbse',
  'mat-book-school-11-phy-ncert',
  'mat-book-school-11-math-ncert',
  'mat-book-school-12-phy-ncert',
  'mat-book-school-12-chem-ncert',
  'mat-book-school-12-bio-ncert',
  'mat-book-school-12-math-ncert',
  'mat-book-jee-physics',
  'mat-book-neet-biology',
  'mat-book-cuet-general-test',
  'mat-book-ssc-cgl-quant',
  'mat-book-rrb-ntpc-science',
  'mat-book-upsc-polity',
  'mat-book-banking-awareness',
  'mat-book-college-ignou-ba-econ',
  'mat-book-college-ignou-bcom',
  'mat-book-college-du-bsc-phy',
  'mat-book-college-btech-dsa',
]);

export function loadStoredMaterials(): StudyMaterial[] {
  const loaded = loadStoredArray<StudyMaterial>(STORAGE_KEYS.MATERIALS, DEFAULT_MATERIALS);
  let merged = loaded.map((m) => ({
    ...m,
    medium: sanitizeStudyMedium(m.medium),
  }));

  try {
    const cleanupFlagKey = 'studygrid_dummy_cleanup_v1';
    if (!safeStorageGet(cleanupFlagKey)) {
      const cleaned = merged.filter(
        (m) => !LEGACY_DUMMY_MATERIAL_IDS.has(m.id) && !m.id.startsWith('mat-demo-')
      );
      if (cleaned.length !== merged.length) {
        merged = cleaned;
        saveStoredValue(STORAGE_KEYS.MATERIALS, merged);
      }
      safeStorageSet(cleanupFlagKey, '1');
    }
  } catch {
    // ignore storage access issues
  }

  return merged;
}

export function loadStoredComputerGuides(): ComputerSkillGuide[] {
  const raw = safeStorageGet(STORAGE_KEYS.COMPUTER_GUIDES);
  if (raw !== null) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        safeStorageSet('studygrid_comp_books_seeded_v1', '1');
        return parsed as ComputerSkillGuide[];
      }
    } catch {
      // ignore invalid JSON and fall back to defaults
    }
  }

  safeStorageSet('studygrid_comp_books_seeded_v1', '1');
  return DEFAULT_COMPUTER_GUIDES;
}

const LEGACY_DUMMY_RESULT_IDS = new Set([
  'res-up-12-2026',
  'res-delhi-police-constable-2026',
  'res-upsssc-vdo-2026',
  'res-cbse-10-2026',
  'res-cbse-12-2026',
  'res-maha-ssc-2026',
  'res-bihar-10-2026',
  'res-jee-main-2026',
  'res-neet-ug-2026',
  'res-cuet-ug-2026',
  'res-ssc-cgl-2026',
  'res-upsc-cse-2025',
  'res-rrb-ntpc-notif-2026',
  'res-ssc-cgl-notif-2026',
  'res-rrb-ntpc-2025',
  'res-ignou-hall-ticket-2026',
  'res-ignou-tee-result-2026',
  'res-ignou-tee-result-2025',
  'res-du-sem-2026',
  'res-icse-10-2024',
]);

const LEGACY_DUMMY_NOTICE_IDS = new Set([
  'notice-1',
  'notice-2',
  'notice-3',
  'notice-4',
  'notice-5',
]);

const LEGACY_DUMMY_CA_IDS = new Set([
  'ca-1',
  'ca-2',
  'ca-3',
  'ca-4',
  'ca-5',
  'ca-6',
  'ca-7',
  'ca-8',
]);

export function loadStoredResults(): ExamResultItem[] {
  let loaded = loadStoredArray<ExamResultItem>(STORAGE_KEYS.RESULTS, DEFAULT_RESULTS);
  try {
    const cleanupFlagKey = 'studygrid_dummy_cleanup_v2_results';
    if (!safeStorageGet(cleanupFlagKey)) {
      const cleaned = loaded.filter(
        (r) => r.isUserAdded === true || !LEGACY_DUMMY_RESULT_IDS.has(r.id)
      );
      if (cleaned.length !== loaded.length) {
        loaded = cleaned;
        saveStoredValue(STORAGE_KEYS.RESULTS, loaded);
      }
      safeStorageSet(cleanupFlagKey, '1');
    }
  } catch {
    // ignore storage access issues
  }
  return loaded;
}

export function loadStoredNotices(): NoticeItem[] {
  let loaded = loadStoredArray<NoticeItem>(STORAGE_KEYS.NOTICES, DEFAULT_NOTICES);
  try {
    const cleanupFlagKey = 'studygrid_dummy_cleanup_v2_notices';
    if (!safeStorageGet(cleanupFlagKey)) {
      const cleaned = loaded.filter((n) => !LEGACY_DUMMY_NOTICE_IDS.has(n.id));
      if (cleaned.length !== loaded.length) {
        loaded = cleaned;
        saveStoredValue(STORAGE_KEYS.NOTICES, loaded);
      }
      safeStorageSet(cleanupFlagKey, '1');
    }
  } catch {
    // ignore storage access issues
  }
  return loaded;
}

export function loadStoredCurrentAffairs(): CurrentAffairsItem[] {
  let loaded = loadStoredArray<CurrentAffairsItem>(
    STORAGE_KEYS.CURRENT_AFFAIRS,
    DEFAULT_CURRENT_AFFAIRS
  );
  try {
    const cleanupFlagKey = 'studygrid_dummy_cleanup_v2_ca';
    if (!safeStorageGet(cleanupFlagKey)) {
      const cleaned = loaded.filter(
        (c) => c.isUserAdded === true || !LEGACY_DUMMY_CA_IDS.has(c.id)
      );
      if (cleaned.length !== loaded.length) {
        loaded = cleaned;
        saveStoredValue(STORAGE_KEYS.CURRENT_AFFAIRS, loaded);
      }
      safeStorageSet(cleanupFlagKey, '1');
    }
  } catch {
    // ignore storage access issues
  }
  return loaded;
}

export function loadStoredLiveNotifications(): LiveNotificationItem[] {
  const now = Date.now();
  const hydrateItem = (
    item: LiveNotificationItem,
    fallbackIndex = 0
  ): LiveNotificationItem => {
    const duration = item.expiryDuration ?? '72h';
    const createdAt = item.createdAt ?? now - fallbackIndex * 3600 * 1000;
    const expiresAt =
      item.expiresAt !== undefined
        ? item.expiresAt
        : computeExpiresAt(duration, createdAt);
    return {
      ...item,
      showInTrending: item.showInTrending ?? true,
      trendingOrder: item.trendingOrder ?? fallbackIndex + 1,
      expiryDuration: duration,
      createdAt,
      expiresAt,
    };
  };

  try {
    const rawV2 = safeStorageGet(STORAGE_KEYS.LIVE_NOTIFICATIONS);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed)) {
        return (parsed as LiveNotificationItem[]).map((n, idx) => hydrateItem(n, idx));
      }
    }

    // One-time migration from legacy v1: preserve only admin-created notifications and drop old pre-filled sample items
    const rawV1 = safeStorageGet(STORAGE_KEYS.LIVE_NOTIFICATIONS_LEGACY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1);
      if (Array.isArray(parsedV1)) {
        const userCreated = (parsedV1 as LiveNotificationItem[])
          .filter((n) => n && n.isUserAdded === true)
          .map((n, idx) => hydrateItem(n, idx));
        saveStoredValue(STORAGE_KEYS.LIVE_NOTIFICATIONS, userCreated);
        return userCreated;
      }
    }
  } catch {
    // ignore storage access issues
  }

  return DEFAULT_LIVE_NOTIFICATIONS;
}

export function normalizeQuizQuestion(raw: Partial<QuizQuestion> & { id: string; question: string; options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3; explanation: string }): QuizQuestion {
  const tag = raw.subjectTag || 'General Practice';
  const isBoard =
    raw.examGroup === 'Board Exams' ||
    /class 10|class 12|board|cbse|icse/i.test(tag);
  return {
    id: raw.id,
    examGroup: raw.examGroup ?? (isBoard ? 'Board Exams' : 'Competitive & Govt Exams'),
    examTrack:
      raw.examTrack ??
      (isBoard
        ? /12/i.test(tag)
          ? 'Class 12'
          : 'Class 10'
        : /jee|neet/i.test(tag)
          ? 'JEE / NEET'
          : /bank/i.test(tag)
            ? 'Banking'
            : /rail|rrb/i.test(tag)
              ? 'Railway NTPC / Group D'
              : 'SSC MTS / CGL / Clerk'),
    subject: raw.subject ?? tag.split('(')[0].trim(),
    subjectTag: tag,
    difficulty: raw.difficulty ?? 'Medium',
    question: raw.question,
    options: raw.options,
    correctIndex: raw.correctIndex,
    explanation: raw.explanation,
    isUserAdded: raw.isUserAdded,
  };
}

export function loadStoredQuizzes(): QuizQuestion[] {
  try {
    const rawV2 = safeStorageGet(STORAGE_KEYS.QUIZZES);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((q) => normalizeQuizQuestion(q));
      }
    }
    // Preserve any custom user-added MCQs from v1 while upgrading to full multi-category bank
    const rawV1 = safeStorageGet(STORAGE_KEYS.QUIZZES_LEGACY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1);
      if (Array.isArray(parsedV1)) {
        const customOnly = parsedV1
          .filter((q: QuizQuestion) => Boolean(q?.isUserAdded))
          .map((q: QuizQuestion) => normalizeQuizQuestion(q));
        return [...customOnly, ...DEFAULT_QUIZZES];
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_QUIZZES;
}

export function saveStoredValue<T>(key: string, value: T): boolean {
  try {
    return safeStorageSet(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export function loadInitialLanguage(): UILanguage {
  try {
    const raw = safeStorageGet(STORAGE_KEYS.UI_LANG);
    if (raw === 'en' || raw === 'hi') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'en';
}

export function loadShowEmptyPreview(): boolean {
  try {
    safeStorageRemove('studygrid_show_empty_preview_v1');
    safeStorageRemove('studygrid_show_empty_preview_v2');
    safeStorageRemove('studygrid_show_empty_preview_v3');
    safeStorageRemove('studygrid_show_empty_preview_v4');
    safeStorageRemove('studygrid_show_empty_preview_v5');
    const raw = safeStorageGet(STORAGE_KEYS.SHOW_EMPTY_PREVIEW);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // ignore
  }
  // Production Launch default: Live Mode (Auto-Hide Empty Sections) is ON (showEmptySections = false).
  // Admins can toggle Live Mode OFF anytime in the Admin Panel to preview or add content to empty sections.
  return false;
}

export interface SharedStudyGridContent {
  version: number;
  updatedAt: string;
  materials: StudyMaterial[];
  liveNotifications: LiveNotificationItem[];
  quizzes: QuizQuestion[];
  notices: NoticeItem[];
  results: ExamResultItem[];
  currentAffairs: CurrentAffairsItem[];
  noteRequests: NoteRequestItem[];
  customGraphs: InteractiveGraphItem[];
  computerGuides: ComputerSkillGuide[];
}

export function syncSharedStudyGridContent(
  snapshot: Omit<SharedStudyGridContent, 'version' | 'updatedAt'>,
  options?: { dispatchEvent?: boolean }
): boolean {
  const payload: SharedStudyGridContent = {
    version: 1,
    updatedAt: new Date().toISOString(),
    ...snapshot,
  };
  const ok = saveStoredValue(STORAGE_KEYS.SHARED_CONTENT, payload);
  if (options?.dispatchEvent !== false && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STUDYGRID_SYNC_EVENT, { detail: payload }));
  }
  return ok;
}

export function loadSharedStudyGridContent(): Partial<SharedStudyGridContent> | null {
  try {
    const raw = safeStorageGet(STORAGE_KEYS.SHARED_CONTENT);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as Partial<SharedStudyGridContent>;
  } catch {
    return null;
  }
}

export function buildBackupJsonString(
  materials: StudyMaterial[],
  quizzes: QuizQuestion[],
  notices: NoticeItem[],
  results: ExamResultItem[],
  currentAffairs: CurrentAffairsItem[],
  noteRequests: NoteRequestItem[],
  liveNotifications?: LiveNotificationItem[],
  customGraphs?: InteractiveGraphItem[],
  adsenseConfig?: AdSenseConfig,
  computerGuides?: ComputerSkillGuide[],
  pdfs?: Record<string, { dataUrl: string; fileName?: string }>,
  siteSettings?: SiteVisibilitySettings
): string {
  const payload: StudyGridStoreBackup = {
    version: 8,
    exportedAt: new Date().toISOString(),
    materials,
    quizzes,
    notices,
    results,
    currentAffairs,
    noteRequests,
    liveNotifications,
    customGraphs,
    computerGuides,
    adsenseConfig,
    ...(siteSettings ? { siteSettings } : {}),
    ...(pdfs && Object.keys(pdfs).length > 0 ? { pdfs } : {}),
  };
  return JSON.stringify(payload, null, 2);
}

export function triggerJsonFileDownload(
  jsonString: string,
  filename = 'studygrid-backup.json'
): boolean {
  try {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

export function exportBackupJson(
  materials: StudyMaterial[],
  quizzes: QuizQuestion[],
  notices: NoticeItem[],
  results: ExamResultItem[],
  currentAffairs: CurrentAffairsItem[],
  noteRequests: NoteRequestItem[],
  liveNotifications?: LiveNotificationItem[],
  customGraphs?: InteractiveGraphItem[],
  adsenseConfig?: AdSenseConfig,
  computerGuides?: ComputerSkillGuide[],
  pdfs?: Record<string, { dataUrl: string; fileName?: string }>,
  siteSettings?: SiteVisibilitySettings
): { jsonString: string; downloadTriggered: boolean } {
  const jsonString = buildBackupJsonString(
    materials,
    quizzes,
    notices,
    results,
    currentAffairs,
    noteRequests,
    liveNotifications,
    customGraphs,
    adsenseConfig,
    computerGuides,
    pdfs,
    siteSettings
  );
  const downloadTriggered = triggerJsonFileDownload(jsonString, 'studygrid-backup.json');
  return { jsonString, downloadTriggered };
}

export function parseAndValidateBackup(rawText: string): {
  ok: true;
  data: {
    materials: StudyMaterial[];
    quizzes: QuizQuestion[];
    notices: NoticeItem[];
    results: ExamResultItem[];
    currentAffairs: CurrentAffairsItem[];
    noteRequests: NoteRequestItem[];
    liveNotifications: LiveNotificationItem[];
    customGraphs: InteractiveGraphItem[];
    computerGuides: ComputerSkillGuide[];
    adsenseConfig?: AdSenseConfig;
    siteSettings?: SiteVisibilitySettings;
    pdfs?: Record<string, { dataUrl: string; fileName?: string }>;
  };
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Invalid JSON structure. Expected a StudyGrid backup object.' };
    }
    const rawMaterials = Array.isArray(parsed.materials)
      ? parsed.materials
      : Array.isArray(parsed.notes)
        ? parsed.notes
        : null;
    const quizzes = Array.isArray(parsed.quizzes) ? parsed.quizzes : null;
    const notices = Array.isArray(parsed.notices) ? parsed.notices : null;
    const rawResults = Array.isArray(parsed.results) ? parsed.results : null;
    const rawCa = Array.isArray(parsed.currentAffairs) ? parsed.currentAffairs : null;
    const rawReqs = Array.isArray(parsed.noteRequests) ? parsed.noteRequests : null;
    const rawNotifs = Array.isArray(parsed.liveNotifications)
      ? parsed.liveNotifications
      : Array.isArray(parsed.notifications)
        ? parsed.notifications
        : null;
    const rawGraphs = Array.isArray(parsed.customGraphs) ? parsed.customGraphs : null;
    const rawCompGuides = Array.isArray(parsed.computerGuides) ? parsed.computerGuides : null;
    const rawAdSense =
      parsed.adsenseConfig && typeof parsed.adsenseConfig === 'object'
        ? (parsed.adsenseConfig as AdSenseConfig)
        : undefined;
    let rawSiteSettings: SiteVisibilitySettings | undefined;
    if (
      parsed.siteSettings &&
      typeof parsed.siteSettings === 'object' &&
      !Array.isArray(parsed.siteSettings)
    ) {
      const rawHidden = (parsed.siteSettings as Record<string, unknown>).hiddenItemIds;
      const dedupedHidden = Array.isArray(rawHidden)
        ? Array.from(
            new Set(rawHidden.map((v) => String(v ?? '').trim()).filter(Boolean))
          )
        : [];
      if (dedupedHidden.length > 500) {
        return {
          ok: false,
          error: `Backup contains ${dedupedHidden.length} hidden items (hiddenItemIds), exceeding the 500-item limit.`,
        };
      }
      rawSiteSettings = {
        hideEmptySections: Boolean(
          (parsed.siteSettings as Record<string, unknown>).hideEmptySections
        ),
        hiddenItemIds: dedupedHidden,
      };
    }
    const rawPdfs =
      parsed.pdfs && typeof parsed.pdfs === 'object' && !Array.isArray(parsed.pdfs)
        ? (parsed.pdfs as Record<string, { dataUrl: string; fileName?: string }>)
        : undefined;

    const hasRecognizedSection = Boolean(
      rawMaterials ||
        quizzes ||
        notices ||
        rawNotifs ||
        rawResults ||
        rawCa ||
        rawReqs ||
        rawGraphs ||
        rawCompGuides ||
        rawAdSense ||
        rawSiteSettings ||
        rawPdfs
    );
    if (!hasRecognizedSection) {
      return {
        ok: false,
        error: 'Backup file does not contain StudyGrid materials, notifications, or quiz data.',
      };
    }

    const validMaterials = (rawMaterials ?? [])
      .filter(
        (m: unknown): m is StudyMaterial =>
          Boolean(m && typeof m === 'object' && 'id' in m && 'title' in m)
      )
      .map((m: StudyMaterial) => ({
        ...m,
        boardOrExam: m.boardOrExam || 'General',
        medium: sanitizeStudyMedium(m.medium),
        isPublished: typeof m.isPublished === 'boolean' ? m.isPublished : true,
      }));
    const validQuizzes = (quizzes ?? [])
      .filter(
        (q: unknown): q is QuizQuestion =>
          Boolean(
            q &&
              typeof q === 'object' &&
              'id' in q &&
              'question' in q &&
              'options' in q &&
              Array.isArray((q as QuizQuestion).options) &&
              (q as QuizQuestion).options.length === 4
          )
      )
      .map((q: QuizQuestion) => normalizeQuizQuestion(q));
    const validNotices = (notices ?? []).filter(
      (n: unknown): n is NoticeItem =>
        Boolean(n && typeof n === 'object' && 'id' in n && 'text' in n)
    );
    const validResults = rawResults
      ? rawResults.filter(
          (r: unknown): r is ExamResultItem =>
            Boolean(
              r &&
                typeof r === 'object' &&
                'id' in r &&
                'title' in r &&
                'officialUrl' in r &&
                'boardOrExam' in r
            )
        )
      : null;
    const validCa = rawCa
      ? rawCa.filter(
          (c: unknown): c is CurrentAffairsItem =>
            Boolean(c && typeof c === 'object' && 'id' in c && 'title' in c && 'date' in c)
        )
      : null;
    const validReqs = rawReqs
      ? rawReqs.filter(
          (r: unknown): r is NoteRequestItem =>
            Boolean(r && typeof r === 'object' && 'id' in r && 'subjectOrTopic' in r)
        )
      : [];
    const validNotifs = rawNotifs
      ? rawNotifs.filter(
          (n: unknown): n is LiveNotificationItem =>
            Boolean(n && typeof n === 'object' && 'id' in n && 'title' in n)
        )
      : null;

    const validGraphs = rawGraphs
      ? rawGraphs.filter(
          (g: unknown): g is InteractiveGraphItem =>
            Boolean(g && typeof g === 'object' && 'id' in g && 'title' in g && 'plotterPreset' in g)
        )
      : [];

    const validCompGuides = rawCompGuides
      ? rawCompGuides.filter(
          (g: unknown): g is ComputerSkillGuide =>
            Boolean(g && typeof g === 'object' && 'id' in g && 'title' in g && 'topicName' in g)
        )
      : null;

    return {
      ok: true,
      data: {
        materials: validMaterials,
        quizzes: validQuizzes.length > 0 ? validQuizzes : DEFAULT_QUIZZES,
        notices: validNotices,
        results: validResults ?? DEFAULT_RESULTS,
        currentAffairs: validCa ?? DEFAULT_CURRENT_AFFAIRS,
        noteRequests: validReqs,
        liveNotifications: validNotifs ?? DEFAULT_LIVE_NOTIFICATIONS,
        customGraphs: validGraphs,
        computerGuides:
          validCompGuides !== null ? validCompGuides : DEFAULT_COMPUTER_GUIDES,
        adsenseConfig: rawAdSense,
        siteSettings: rawSiteSettings,
        pdfs: rawPdfs,
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON file. Please select a valid .json backup.' };
  }
}
