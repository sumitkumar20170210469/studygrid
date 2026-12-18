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
  StudyMaterial,
} from '../types';
import {
  loadAdSenseConfig,
  loadStoredArray,
  loadStoredComputerGuides,
  loadStoredCurrentAffairs,
  loadStoredLiveNotifications,
  loadStoredMaterials,
  loadStoredNotices,
  loadStoredQuizzes,
  loadStoredResults,
  normalizeQuizQuestion,
  saveStoredValue,
  STORAGE_KEYS,
} from '../utils/storage';
import {
  auth,
  firebaseConfig,
  firebaseDatabaseId,
  firebaseProjectId,
  isAuthorizedAdminUser,
} from '../firebase';
import {
  saveAdSenseConfigToFirestore,
  syncComputerGuidesBatchToFirestore,
  syncCurrentAffairsBatchToFirestore,
  syncCustomGraphsBatchToFirestore,
  syncNoteRequestsBatchToFirestore,
  syncNoticesBatchToFirestore,
  syncNotificationsBatchToFirestore,
  syncQuizzesBatchToFirestore,
  syncResultsBatchToFirestore,
} from './collectionsFirestore';
import { syncMaterialsBatchToFirestore } from './studyMaterialsFirestore';

/**
 * StudyGrid Pluggable Cloud Database Adapter (`dataService`)
 * -----------------------------------------------------------------------------
 * Organizes all StudyGrid content storage (Books, Chapters, Papers, Results,
 * Computer/CCC Guides, Notifications, Notices, Quizzes, Current Affairs,
 * Custom Graphs & AdSense Config) behind a single, clean adapter layer.
 *
 * ONE-STEP CLOUD SETUP (add to your hosting environment variables or `.env`):
 *
 * Option A — Firebase Firestore (Free Spark Plan):
 *   VITE_FIREBASE_API_KEY=...
 *   VITE_FIREBASE_AUTH_DOMAIN=...
 *   VITE_FIREBASE_PROJECT_ID=...
 *   VITE_FIREBASE_STORAGE_BUCKET=...
 *   VITE_FIREBASE_MESSAGING_SENDER_ID=...
 *   VITE_FIREBASE_APP_ID=...
 *
 * Option B — Supabase Postgres (Free Tier):
 *   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
 *   VITE_SUPABASE_ANON_KEY=...
 *   SQL table to create once in Supabase SQL Editor:
 *     create table if not exists studygrid_collections (
 *       id text primary key,
 *       payload jsonb not null,
 *       updated_at timestamptz default now()
 *     );
 *     -- Row Level Security must be enabled on studygrid_collections with write access restricted to the admin only.
 *     alter table studygrid_collections enable row level security;
 *
 * When cloud keys are blank or unset, StudyGrid runs seamlessly on LocalStorage.
 */

export type DataProviderMode = 'local' | 'firebase' | 'supabase';

export interface DataProviderStatus {
  mode: DataProviderMode;
  label: string;
  description: string;
  configured: boolean;
  endpointSummary: string;
  envKeysReady: {
    firebase: boolean;
    supabase: boolean;
  };
}

export interface CloudEnvConfig {
  provider: string;
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
  supabase: {
    url: string;
    anonKey: string;
  };
}

export type CollectionKey =
  | 'materials'
  | 'quizzes'
  | 'notices'
  | 'results'
  | 'currentAffairs'
  | 'noteRequests'
  | 'liveNotifications'
  | 'customGraphs'
  | 'computerGuides'
  | 'adsenseConfig';

export interface CloudSyncPayload {
  materials?: StudyMaterial[];
  quizzes?: QuizQuestion[];
  notices?: NoticeItem[];
  results?: ExamResultItem[];
  currentAffairs?: CurrentAffairsItem[];
  noteRequests?: NoteRequestItem[];
  liveNotifications?: LiveNotificationItem[];
  customGraphs?: InteractiveGraphItem[];
  computerGuides?: ComputerSkillGuide[];
  adsenseConfig?: AdSenseConfig;
}

export interface SaveCollectionOptions {
  skipCloud?: boolean;
}

export interface CloudPushResult {
  ok: boolean;
  providerLabel: string;
  syncedCount: number;
  failedCollections: CollectionKey[];
}

interface RemoteStorageAdapter {
  readonly mode: Exclude<DataProviderMode, 'local'>;
  fetchCollection(collectionKey: CollectionKey): Promise<unknown | null>;
  saveCollection(collectionKey: CollectionKey, data: unknown): Promise<boolean>;
}

const COLLECTION_TO_STORAGE_KEY: Record<CollectionKey, string> = {
  materials: STORAGE_KEYS.MATERIALS,
  quizzes: STORAGE_KEYS.QUIZZES,
  notices: STORAGE_KEYS.NOTICES,
  results: STORAGE_KEYS.RESULTS,
  currentAffairs: STORAGE_KEYS.CURRENT_AFFAIRS,
  noteRequests: STORAGE_KEYS.NOTE_REQUESTS,
  liveNotifications: STORAGE_KEYS.LIVE_NOTIFICATIONS,
  customGraphs: STORAGE_KEYS.CUSTOM_GRAPHS,
  computerGuides: STORAGE_KEYS.COMPUTER_GUIDES,
  adsenseConfig: STORAGE_KEYS.ADSENSE_CONFIG,
};

const ALL_COLLECTIONS = Object.keys(COLLECTION_TO_STORAGE_KEY) as CollectionKey[];

function readEnvValue(key: string): string {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const raw = (env?.[key] || '').trim();
  if (!raw || /^(your_|placeholder|changeme|xxx)/i.test(raw)) {
    return '';
  }
  return raw;
}

export function getCloudEnvConfig(): CloudEnvConfig {
  return {
    provider: readEnvValue('VITE_DATA_PROVIDER').toLowerCase() || 'auto',
    firebase: {
      apiKey: readEnvValue('VITE_FIREBASE_API_KEY') || firebaseConfig.apiKey || '',
      authDomain: readEnvValue('VITE_FIREBASE_AUTH_DOMAIN') || firebaseConfig.authDomain || '',
      projectId: readEnvValue('VITE_FIREBASE_PROJECT_ID') || firebaseProjectId || '',
      storageBucket:
        readEnvValue('VITE_FIREBASE_STORAGE_BUCKET') || firebaseConfig.storageBucket || '',
      messagingSenderId:
        readEnvValue('VITE_FIREBASE_MESSAGING_SENDER_ID') || firebaseConfig.messagingSenderId || '',
      appId: readEnvValue('VITE_FIREBASE_APP_ID') || firebaseConfig.appId || '',
    },
    supabase: {
      url: readEnvValue('VITE_SUPABASE_URL').replace(/\/+$/, ''),
      anonKey: readEnvValue('VITE_SUPABASE_ANON_KEY'),
    },
  };
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function detectDataProvider(): DataProviderMode {
  const cfg = getCloudEnvConfig();
  const hasFirebase = Boolean(cfg.firebase.projectId && cfg.firebase.apiKey);
  const hasSupabase = Boolean(cfg.supabase.url && cfg.supabase.anonKey && isSafeHttpUrl(cfg.supabase.url));

  if (cfg.provider === 'local') return 'local';
  if (cfg.provider === 'firebase' && hasFirebase) return 'firebase';
  if (cfg.provider === 'supabase' && hasSupabase) return 'supabase';

  if (hasFirebase) return 'firebase';
  if (hasSupabase) return 'supabase';
  return 'local';
}

export function getDataProviderStatus(): DataProviderStatus {
  const cfg = getCloudEnvConfig();
  const mode = detectDataProvider();
  const envKeysReady = {
    firebase: Boolean(cfg.firebase.projectId && cfg.firebase.apiKey),
    supabase: Boolean(cfg.supabase.url && cfg.supabase.anonKey && isSafeHttpUrl(cfg.supabase.url)),
  };

  if (mode === 'firebase') {
    return {
      mode: 'firebase',
      label: 'Firebase Firestore (Connected)',
      description:
        'Content syncs in real time via Firebase Modular SDK (onSnapshot) across study_materials, quizzes, notices, results, current_affairs, notifications, note_requests, adsense_config, computer_guides & custom_graphs.',
      configured: true,
      endpointSummary: `Project: ${cfg.firebase.projectId} · DB: ${firebaseDatabaseId} · Native Firestore Collections`,
      envKeysReady,
    };
  }

  if (mode === 'supabase') {
    let host = 'Configured';
    try {
      host = new URL(cfg.supabase.url).hostname;
    } catch {
      host = 'Configured URL';
    }
    return {
      mode: 'supabase',
      label: 'Supabase Postgres (Connected)',
      description:
        'Live cloud sync enabled via Supabase REST API (table: studygrid_collections) with LocalStorage offline fallback.',
      configured: true,
      endpointSummary: `Host: ${host}`,
      envKeysReady,
    };
  }

  return {
    mode: 'local',
    label: 'LocalStorage Fallback (Offline-First)',
    description:
      'All content (Books, Chapters, Papers, Results, Computer/CCC Guides & Notifications) is persisted locally. Add VITE_FIREBASE_* or VITE_SUPABASE_* env keys to activate cloud sync in one step.',
    configured: true,
    endpointSummary: 'Browser LocalStorage (Zero-Config Fallback)',
    envKeysReady,
  };
}

// =============================================================================
// Remote Provider Adapters (Firebase Firestore REST & Supabase PostgREST)
// =============================================================================

const CLOUD_FETCH_TIMEOUT_MS = 5000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = CLOUD_FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timerId);
  }
}

const firebaseAdapter: RemoteStorageAdapter = {
  mode: 'firebase',
  async fetchCollection(_collectionKey: CollectionKey): Promise<unknown | null> {
    // All collections are hydrated natively via Firebase Modular SDK `onSnapshot` listeners in App.tsx.
    return null;
  },

  async saveCollection(_collectionKey: CollectionKey, _data: unknown): Promise<boolean> {
    // All Firebase writes go directly to their dedicated Firestore collections with strict rules.
    return true;
  },
};

const supabaseAdapter: RemoteStorageAdapter = {
  mode: 'supabase',
  async fetchCollection(collectionKey: CollectionKey): Promise<unknown | null> {
    const { url: baseUrl, anonKey } = getCloudEnvConfig().supabase;
    if (!baseUrl || !anonKey || !isSafeHttpUrl(baseUrl)) return null;

    const url = `${baseUrl}/rest/v1/studygrid_collections?id=eq.${encodeURIComponent(collectionKey)}&select=payload`;
    const res = await fetchWithTimeout(url, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
    });
    if (!res.ok) return null;

    const rows = (await res.json()) as Array<{ payload?: unknown }>;
    return rows?.[0]?.payload ?? null;
  },

  // Row Level Security must be enabled on studygrid_collections with write access restricted to the admin only.
  async saveCollection(collectionKey: CollectionKey, data: unknown): Promise<boolean> {
    if (!isAuthorizedAdminUser(auth.currentUser)) {
      return false;
    }

    const { url: baseUrl, anonKey } = getCloudEnvConfig().supabase;
    if (!baseUrl || !anonKey || !isSafeHttpUrl(baseUrl)) return false;

    const url = `${baseUrl}/rest/v1/studygrid_collections`;
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: collectionKey,
        payload: data,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  },
};

function getActiveRemoteAdapter(): RemoteStorageAdapter | null {
  const mode = detectDataProvider();
  if (mode === 'firebase') return firebaseAdapter;
  if (mode === 'supabase') return supabaseAdapter;
  return null;
}

// =============================================================================
// Core Collection Read / Write Helpers (LocalStorage + Optional Cloud Mirror)
// =============================================================================

export function saveCollection<T>(
  collectionKey: CollectionKey,
  storageKey: string,
  data: T,
  options?: SaveCollectionOptions
): void {
  saveStoredValue(storageKey, data);

  if (options?.skipCloud) return;
  const remote = getActiveRemoteAdapter();
  if (!remote) return;

  void remote.saveCollection(collectionKey, data).catch(() => {
    // Silent fallback — LocalStorage always holds the authoritative local copy
  });
}

// =============================================================================
// Organized Content Storage Functions
// (Books, Chapters, Papers, Results, Computer/CCC Guides & Notifications)
// =============================================================================

export function loadMaterials(): StudyMaterial[] {
  return loadStoredMaterials();
}

export function saveMaterials(items: StudyMaterial[], options?: SaveCollectionOptions): void {
  if (detectDataProvider() === 'firebase') {
    // Study materials live directly in Firestore `study_materials` documents
    return;
  }
  saveCollection('materials', STORAGE_KEYS.MATERIALS, items, options);
}

/** Returns all Book / Chapter-based StudyMaterials (full books & chapter entries). */
export function getBooks(source?: StudyMaterial[]): StudyMaterial[] {
  const list = source ?? loadMaterials();
  return list.filter(
    (item) =>
      item.resourceType === 'Books / Textbooks' ||
      Boolean(item.bookTitle && item.bookTitle.trim().length > 0)
  );
}

/** Returns ordered Chapters belonging to a specific Book title. */
export function getChaptersByBook(bookTitle: string, source?: StudyMaterial[]): StudyMaterial[] {
  const list = source ?? loadMaterials();
  const target = bookTitle.trim().toLowerCase();
  if (!target) return [];
  return list
    .filter((item) => (item.bookTitle || '').trim().toLowerCase() === target)
    .sort((a, b) => (a.chapterNumber ?? 999) - (b.chapterNumber ?? 999));
}

/** Returns all Question Papers (PYQs, Sample Papers & Assignment Question Papers) sorted newest-first. */
export function getPapers(source?: StudyMaterial[]): StudyMaterial[] {
  const list = source ?? loadMaterials();
  return list
    .filter(
      (item) =>
        item.resourceType === 'PYQ' ||
        item.resourceType === 'Sample Paper' ||
        item.resourceType === 'Assignment Question Paper'
    )
    .sort((a, b) => (Number.parseInt(b.year, 10) || 0) - (Number.parseInt(a.year, 10) || 0));
}

export function loadResults(): ExamResultItem[] {
  return loadStoredResults();
}

export function saveResults(items: ExamResultItem[], options?: SaveCollectionOptions): void {
  saveCollection('results', STORAGE_KEYS.RESULTS, items, options);
}

export function loadComputerGuides(): ComputerSkillGuide[] {
  return loadStoredComputerGuides();
}

export function saveComputerGuides(
  items: ComputerSkillGuide[],
  options?: SaveCollectionOptions
): void {
  saveCollection('computerGuides', STORAGE_KEYS.COMPUTER_GUIDES, items, options);
}

export function loadNotifications(): LiveNotificationItem[] {
  return loadStoredLiveNotifications();
}

export function saveNotifications(
  items: LiveNotificationItem[],
  options?: SaveCollectionOptions
): void {
  saveCollection('liveNotifications', STORAGE_KEYS.LIVE_NOTIFICATIONS, items, options);
}

export function loadNotices(): NoticeItem[] {
  return loadStoredNotices();
}

export function saveNotices(items: NoticeItem[], options?: SaveCollectionOptions): void {
  saveCollection('notices', STORAGE_KEYS.NOTICES, items, options);
}

export function loadQuizzes(): QuizQuestion[] {
  return loadStoredQuizzes();
}

export function saveQuizzes(items: QuizQuestion[], options?: SaveCollectionOptions): void {
  saveCollection('quizzes', STORAGE_KEYS.QUIZZES, items, options);
}

export function loadCurrentAffairs(): CurrentAffairsItem[] {
  return loadStoredCurrentAffairs();
}

export function saveCurrentAffairs(
  items: CurrentAffairsItem[],
  options?: SaveCollectionOptions
): void {
  saveCollection('currentAffairs', STORAGE_KEYS.CURRENT_AFFAIRS, items, options);
}

export function loadNoteRequests(): NoteRequestItem[] {
  return loadStoredArray<NoteRequestItem>(STORAGE_KEYS.NOTE_REQUESTS, []);
}

export function saveNoteRequests(
  items: NoteRequestItem[],
  options?: SaveCollectionOptions
): void {
  saveCollection('noteRequests', STORAGE_KEYS.NOTE_REQUESTS, items, options);
}

export function loadCustomGraphs(): InteractiveGraphItem[] {
  return loadStoredArray<InteractiveGraphItem>(STORAGE_KEYS.CUSTOM_GRAPHS, []);
}

export function saveCustomGraphs(
  items: InteractiveGraphItem[],
  options?: SaveCollectionOptions
): void {
  saveCollection('customGraphs', STORAGE_KEYS.CUSTOM_GRAPHS, items, options);
}

export function loadAdSenseSettings(): AdSenseConfig {
  return loadAdSenseConfig();
}

export function saveAdSenseSettings(
  config: AdSenseConfig,
  options?: SaveCollectionOptions
): void {
  saveCollection('adsenseConfig', STORAGE_KEYS.ADSENSE_CONFIG, config, options);
}

// =============================================================================
// Device-Local User Preferences (Never synced over public cloud collections)
// =============================================================================

export function loadReadNotificationIds(): string[] {
  const current = loadStoredArray<string>(STORAGE_KEYS.READ_NOTIFICATION_IDS, []);
  if (current.length > 0) return current;
  return loadStoredArray<string>('studygrid_read_notifications_v1', []);
}

export function saveReadNotificationIds(ids: string[]): void {
  saveStoredValue(STORAGE_KEYS.READ_NOTIFICATION_IDS, ids);
}

export function loadBookmarks(): string[] {
  return loadStoredArray<string>(STORAGE_KEYS.BOOKMARKS, []);
}

export function saveBookmarks(ids: string[]): void {
  saveStoredValue(STORAGE_KEYS.BOOKMARKS, ids);
}

export function loadSavedCurrentAffairs(): string[] {
  return loadStoredArray<string>(STORAGE_KEYS.SAVED_CA, []);
}

export function saveSavedCurrentAffairs(ids: string[]): void {
  saveStoredValue(STORAGE_KEYS.SAVED_CA, ids);
}

export function loadRecentSearches(): string[] {
  return loadStoredArray<string>(STORAGE_KEYS.RECENT_SEARCHES, []);
}

export function saveRecentSearches(queries: string[]): void {
  saveStoredValue(STORAGE_KEYS.RECENT_SEARCHES, queries);
}

// =============================================================================
// Full Cloud Hydration (Pull) & One-Click Admin Seed (Push)
// =============================================================================

/**
 * Hydrates all StudyGrid content collections from the configured cloud provider
 * (Firebase Firestore or Supabase) on app boot, normalizing records and caching locally.
 * Returns null immediately in LocalStorage-only mode or if remote fetch is unavailable.
 */
export async function syncAllFromCloud(): Promise<CloudSyncPayload | null> {
  const remote = getActiveRemoteAdapter();
  if (!remote || remote.mode === 'firebase') return null;

  const result: CloudSyncPayload = {};
  let fetchedAny = false;

  await Promise.all(
    ALL_COLLECTIONS.map(async (key) => {
      try {
        if (key === 'materials') return;
        const data = await remote.fetchCollection(key);
        if (data === null || data === undefined) return;

        if (key === 'quizzes' && Array.isArray(data)) {
          const normalized = (data as QuizQuestion[]).map((q) => normalizeQuizQuestion(q));
          result.quizzes = normalized;
          saveStoredValue(COLLECTION_TO_STORAGE_KEY[key], normalized);
          fetchedAny = true;
          return;
        }

        (result as Record<string, unknown>)[key] = data;
        saveStoredValue(COLLECTION_TO_STORAGE_KEY[key], data);
        fetchedAny = true;
      } catch {
        // Ignore individual collection failure and preserve local fallback state
      }
    })
  );

  return fetchedAny ? result : null;
}

/**
 * Pushes all current local StudyGrid collections to the configured cloud provider
 * in one step — ideal for seeding Firebase or Supabase right after connecting keys.
 */
export async function pushAllToCloud(payload: CloudSyncPayload): Promise<CloudPushResult> {
  const status = getDataProviderStatus();
  const remote = getActiveRemoteAdapter();

  if (!remote) {
    return {
      ok: false,
      providerLabel: status.label,
      syncedCount: 0,
      failedCollections: [],
    };
  }

  let syncedCount = 0;
  const failedCollections: CollectionKey[] = [];

  await Promise.all(
    ALL_COLLECTIONS.map(async (key) => {
      const data = payload[key];
      if (data === undefined) return;
      try {
        if (remote.mode === 'firebase') {
          if (key === 'materials' && Array.isArray(data)) {
            await syncMaterialsBatchToFirestore(data as StudyMaterial[]);
            syncedCount += 1;
            return;
          }
          if (key === 'quizzes' && Array.isArray(data)) {
            await syncQuizzesBatchToFirestore(data as QuizQuestion[]);
            syncedCount += 1;
            return;
          }
          if (key === 'notices' && Array.isArray(data)) {
            await syncNoticesBatchToFirestore(data as NoticeItem[]);
            syncedCount += 1;
            return;
          }
          if (key === 'results' && Array.isArray(data)) {
            await syncResultsBatchToFirestore(data as ExamResultItem[]);
            syncedCount += 1;
            return;
          }
          if (key === 'currentAffairs' && Array.isArray(data)) {
            await syncCurrentAffairsBatchToFirestore(data as CurrentAffairsItem[]);
            syncedCount += 1;
            return;
          }
          if (key === 'liveNotifications' && Array.isArray(data)) {
            await syncNotificationsBatchToFirestore(data as LiveNotificationItem[]);
            syncedCount += 1;
            return;
          }
          if (key === 'noteRequests' && Array.isArray(data)) {
            await syncNoteRequestsBatchToFirestore(data as NoteRequestItem[]);
            syncedCount += 1;
            return;
          }
          if (key === 'customGraphs' && Array.isArray(data)) {
            await syncCustomGraphsBatchToFirestore(data as InteractiveGraphItem[]);
            syncedCount += 1;
            return;
          }
          if (key === 'computerGuides' && Array.isArray(data)) {
            await syncComputerGuidesBatchToFirestore(data as ComputerSkillGuide[]);
            syncedCount += 1;
            return;
          }
          if (key === 'adsenseConfig' && data && typeof data === 'object') {
            await saveAdSenseConfigToFirestore(data as AdSenseConfig);
            syncedCount += 1;
            return;
          }
        }
        const ok = await remote.saveCollection(key, data);
        if (ok) {
          syncedCount += 1;
        } else {
          failedCollections.push(key);
        }
      } catch {
        failedCollections.push(key);
      }
    })
  );

  return {
    ok: failedCollections.length === 0 && syncedCount > 0,
    providerLabel: status.label,
    syncedCount,
    failedCollections,
  };
}

export const dataService = {
  // Provider configuration & diagnostics
  getCloudEnvConfig,
  detectDataProvider,
  getDataProviderStatus,

  // Books, Chapters & Question Papers (Materials)
  loadMaterials,
  saveMaterials,
  getBooks,
  getChaptersByBook,
  getPapers,

  // Exam Results & Official Links
  loadResults,
  saveResults,

  // Computer, CCC & Govt Typing Hub Guides
  loadComputerGuides,
  saveComputerGuides,

  // Live Notifications & Notice Ticker
  loadNotifications,
  saveNotifications,
  loadNotices,
  saveNotices,

  // Practice Quizzes, Current Affairs, Note Requests, Custom Graphs & AdSense
  loadQuizzes,
  saveQuizzes,
  loadCurrentAffairs,
  saveCurrentAffairs,
  loadNoteRequests,
  saveNoteRequests,
  loadCustomGraphs,
  saveCustomGraphs,
  loadAdSenseSettings,
  saveAdSenseSettings,

  // Device-local reader & user preferences
  loadReadNotificationIds,
  saveReadNotificationIds,
  loadBookmarks,
  saveBookmarks,
  loadSavedCurrentAffairs,
  saveSavedCurrentAffairs,
  loadRecentSearches,
  saveRecentSearches,

  // Generic & Batch Cloud Sync
  saveCollection,
  syncAllFromCloud,
  pushAllToCloud,
};
