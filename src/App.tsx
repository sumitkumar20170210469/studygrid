import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getRedirectResult, onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AlertTriangle, X } from 'lucide-react';
import { formatLocalDateYmd } from './utils/date';
import {
  AdminLoginModal,
  UNAUTHORIZED_ADMIN_ERROR,
  verifyFirebaseAdminUser,
} from './components/AdminLoginModal';
import { AdSenseSlot } from './components/AdSenseSlot';
import { CategoriesGrid, CategoryActionId } from './components/CategoriesGrid';
import { ChapterWebReader } from './components/ChapterWebReader';
import { CollegeExplorer } from './components/CollegeExplorer';
import { ComputerHubLaunchPreset, ComputerSkillHub } from './components/ComputerSkillHub';
import { CurrentAffairsSection } from './components/CurrentAffairsSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExamResultsSection } from './components/ExamResultsSection';
import { ExamTracksGrid } from './components/ExamTracksGrid';
import { FloatingScrollButtons } from './components/FloatingScrollButtons';
import { Footer } from './components/Footer';
import { GovtJobsExplorer } from './components/GovtJobsExplorer';
import { HeroSection } from './components/HeroSection';
import { InteractiveLab, InteractiveLabLaunchPreset } from './components/InteractiveLab';
import { LegalModals } from './components/LegalModals';
import { MaterialsSection } from './components/MaterialsSection';
import { MaterialViewerModal } from './components/MaterialViewerModal';
import { Navbar, NavTarget } from './components/Navbar';
import { OfficialResourcesSection } from './components/OfficialResourcesSection';
import { ActivePostDetail, PostDetailModal } from './components/PostDetailModal';
import { PracticeQuizSection, QuizLaunchPreset } from './components/PracticeQuizSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RecentUploadsSection } from './components/RecentUploadsSection';
import { RequestNoteModal, RequestNotePrefill } from './components/RequestNoteModal';
import { SavedLibraryModal } from './components/SavedLibraryModal';
import {
  matchesSchoolMaterialCard,
  SchoolClassesGrid,
} from './components/SchoolClassesGrid';
import { DrawerTab, SideMenuDrawer } from './components/SideMenuDrawer';
import { SectionEmptyState } from './components/SectionEmptyState';
import { BUILTIN_GEOGRAPHY_ITEMS } from './components/GeographyFiguresHub';
import {
  BUILTIN_INTERACTIVE_GRAPHS,
  BUILTIN_SCIENCE_SIMULATORS,
} from './components/GraphSimulators';
import { HUMAN_ANATOMY_CARDS } from './components/HumanAnatomySimulators';
import { StudyToolsModal } from './components/StudyToolsModal';
import { SubjectTrackExplorer } from './components/SubjectTrackExplorer';
import { TrendingUpdatesPanel } from './components/TrendingUpdatesPanel';
import { ViewNavHeader } from './components/ViewNavHeader';

const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((module) => ({ default: module.AdminDashboard }))
);
import {
  DEFAULT_CURRENT_AFFAIRS,
  DEFAULT_LIVE_NOTIFICATIONS,
  DEFAULT_NOTICES,
  DEFAULT_QUIZZES,
  DEFAULT_RESULTS,
  ENTRANCE_EXAM_SUBJECTS,
  getGovtBodyByKey,
  isSeniorSecondaryClass,
  materialMatchesCollegeTrack,
  materialMatchesSchoolBoard,
  normalizeCollegeCourseName,
  resolveMaterialCollegeMeta,
  resolveMaterialGovtMeta,
  resolveMaterialStream,
  SCHOOL_CLASS_LEVELS,
  STREAM_SUBJECTS_MAP,
  subjectMatchesFilter,
} from './data/defaultData';
import { DEFAULT_COMPUTER_GUIDES } from './data/computerSkillGuides';
import { getUIStrings } from './data/translations';
import {
  AcademicStream,
  AdSenseConfig,
  ComputerSkillGuide,
  CurrentAffairsItem,
  ExamResultItem,
  FilterState,
  GraphSchoolClass,
  InteractiveGraphItem,
  LegalModalType,
  LiveNotificationItem,
  NoteRequestItem,
  NoticeItem,
  QuizQuestion,
  ResultCategory,
  SchoolMaterialCardId,
  SiteVisibilitySettings,
  StudyMaterial,
  TrendingExpiryDuration,
  UILanguage,
} from './types';
import {
  loadInitialLanguage,
  loadShowEmptyPreview,
  safeStorageSet,
  STORAGE_KEYS,
} from './utils/storage';
import { deletePdfFromIndexedDb, isIdbPdfUrl } from './utils/pdfIndexedDb';
import {
  auth,
  extractFirestoreErrorMessage,
  isAuthorizedAdminUser,
  signInAdminWithGoogle,
} from './firebase';
import {
  deleteStudyMaterialFromFirestore,
  saveStudyMaterialToFirestore,
  subscribeToStudyMaterials,
  syncMaterialsBatchToFirestore,
} from './services/studyMaterialsFirestore';
import {
  clearAllCurrentAffairsInFirestore,
  clearAllNoticesInFirestore,
  clearAllNotificationsInFirestore,
  clearAllQuizzesInFirestore,
  clearAllResultsInFirestore,
  createNoteRequestInFirestore,
  DEFAULT_SITE_VISIBILITY_SETTINGS,
  deleteComputerGuideFromFirestore,
  deleteCurrentAffairsFromFirestore,
  deleteCustomGraphFromFirestore,
  deleteNoteRequestFromFirestore,
  deleteNoticeFromFirestore,
  deleteNotificationFromFirestore,
  deleteQuizFromFirestore,
  deleteResultFromFirestore,
  markComputerGuidesInitializedInFirestore,
  reorderNotificationsInFirestore,
  restoreDefaultQuizzesInFirestore,
  saveAdSenseConfigToFirestore,
  saveComputerGuideToFirestore,
  saveCurrentAffairsToFirestore,
  saveCustomGraphToFirestore,
  saveNoticeToFirestore,
  saveNotificationToFirestore,
  saveQuizToFirestore,
  saveResultToFirestore,
  saveSiteSettingsToFirestore,
  subscribeToAdSenseConfig,
  subscribeToComputerGuides,
  subscribeToComputerGuidesInitializedMeta,
  subscribeToCurrentAffairs,
  subscribeToCustomGraphs,
  subscribeToNoteRequests,
  subscribeToNotices,
  subscribeToNotifications,
  subscribeToQuizzes,
  subscribeToResults,
  subscribeToSiteSettings,
  syncComputerGuidesBatchToFirestore,
  syncCurrentAffairsBatchToFirestore,
  syncCustomGraphsBatchToFirestore,
  syncNoteRequestsBatchToFirestore,
  syncNoticesBatchToFirestore,
  syncNotificationsBatchToFirestore,
  syncQuizzesBatchToFirestore,
  syncResultsBatchToFirestore,
  toggleNoticeActiveInFirestore,
  updateNoteRequestStatusInFirestore,
  updateNotificationFieldsInFirestore,
} from './services/collectionsFirestore';
import { dataService } from './services/dataService';
import { DEFAULT_SEO, updatePageSeo } from './utils/seo';
import { parseDeepLinkContext, QuizRecommendationItem } from './utils/recommendations';
import {
  computeExpiresAt,
  isTrendingExpired,
  resolveSixTrendingSlots,
  TrendingSlotEntry,
} from './utils/trending';
import { getPostSlug, isSafeHttpUrl, resolveDeepLinkTarget } from './utils/urlHelpers';
import { matchesTrackMaterialCard, TrackMaterialCardId } from './utils/yearSort';

const DEFAULT_DOCUMENT_TITLE = DEFAULT_SEO.title;
const DEFAULT_META_DESCRIPTION = DEFAULT_SEO.description;

function updateDocumentSeo(title: string, description?: string) {
  updatePageSeo({
    title,
    description: (description || DEFAULT_META_DESCRIPTION).slice(0, 160),
  });
}

const INITIAL_FILTERS: FilterState = {
  search: '',
  scope: 'All',
  category: 'All',
  govtType: 'All',
  govtState: 'All',
  jobGroup: 'All',
  govtPost: 'All',
  boardOrExam: 'All',
  classLevel: 'All',
  stream: 'All',
  university: 'All',
  collegeGroup: 'All',
  collegeTrack: 'All',
  yearSemester: 'All',
  medium: 'All',
  subject: 'All',
  resourceType: 'All',
  bookmarkedOnly: false,
};

export default function App() {
  // === Persisted Theme & UI Language ===
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [language, setLanguage] = useState<UILanguage>(() => loadInitialLanguage());
  const [showEmptySections, setShowEmptySections] = useState<boolean>(() =>
    loadShowEmptyPreview()
  );
  const [siteSettings, setSiteSettings] = useState<SiteVisibilitySettings>(() => ({
    ...DEFAULT_SITE_VISIBILITY_SETTINGS,
    hideEmptySections: !loadShowEmptyPreview(),
  }));
  const [siteSettingsLoaded, setSiteSettingsLoaded] = useState<boolean>(
    () => dataService.detectDataProvider() !== 'firebase'
  );

  // === Live Firestore Collections via Real-Time `onSnapshot` ===
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isFirebaseAdminReady, setIsFirebaseAdminReady] = useState(false);
  const [firestoreBannerError, setFirestoreBannerError] = useState<string | null>(null);
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [liveNotifications, setLiveNotifications] = useState<LiveNotificationItem[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() =>
    dataService.loadReadNotificationIds()
  );
  const [results, setResults] = useState<ExamResultItem[]>([]);
  const [currentAffairs, setCurrentAffairs] = useState<CurrentAffairsItem[]>([]);
  const [noteRequests, setNoteRequests] = useState<NoteRequestItem[]>(() =>
    dataService.detectDataProvider() === 'firebase' ? [] : dataService.loadNoteRequests()
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() => dataService.loadBookmarks());
  const [savedCaIds, setSavedCaIds] = useState<string[]>(() =>
    dataService.loadSavedCurrentAffairs()
  );
  const [customGraphs, setCustomGraphs] = useState<InteractiveGraphItem[]>(() =>
    dataService.detectDataProvider() === 'firebase' ? [] : dataService.loadCustomGraphs()
  );
  const [computerGuides, setComputerGuides] = useState<ComputerSkillGuide[]>(() =>
    dataService.detectDataProvider() === 'firebase' ? [] : dataService.loadComputerGuides()
  );
  const [adsenseConfig, setAdsenseConfig] = useState<AdSenseConfig>(() =>
    dataService.loadAdSenseSettings()
  );
  // Tracks whether `computer_guides` collection has any admin-persisted docs or deletions in Firestore
  const firestoreHasComputerGuidesRef = useRef<boolean>(false);
  const firestoreComputerGuidesReadyRef = useRef<boolean>(
    dataService.detectDataProvider() !== 'firebase'
  );
  const computerGuidesSyncRef = useRef<{
    guidesLoaded: boolean;
    metaLoaded: boolean;
    docs: ComputerSkillGuide[];
    metaExists: boolean;
  }>({
    guidesLoaded: false,
    metaLoaded: false,
    docs: [],
    metaExists: false,
  });
  // Prevents initial-mount effects from pushing local seed defaults over remote cloud data before hydration
  const cloudWriteEnabledRef = useRef<boolean>(false);

  // Public visibility filters controlled via Firestore `site_settings/default`
  const hiddenItemIdSet = useMemo(
    () => new Set(siteSettings.hiddenItemIds),
    [siteSettings.hiddenItemIds]
  );

  const visibleQuizzes = useMemo(
    () => (siteSettingsLoaded ? quizzes.filter((q) => !hiddenItemIdSet.has(q.id)) : []),
    [quizzes, hiddenItemIdSet, siteSettingsLoaded]
  );

  const visibleComputerGuides = useMemo(
    () =>
      siteSettingsLoaded ? computerGuides.filter((g) => !hiddenItemIdSet.has(g.id)) : [],
    [computerGuides, hiddenItemIdSet, siteSettingsLoaded]
  );

  const visibleCustomGraphs = useMemo(
    () =>
      siteSettingsLoaded ? customGraphs.filter((g) => !hiddenItemIdSet.has(g.id)) : [],
    [customGraphs, hiddenItemIdSet, siteSettingsLoaded]
  );

  // === Interactive UI State ===
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [schoolMaterialType, setSchoolMaterialType] = useState<'All' | SchoolMaterialCardId>('All');
  const [trackMaterialType, setTrackMaterialType] = useState<'All' | TrackMaterialCardId>('All');
  const [resultCategoryFilter, setResultCategoryFilter] = useState<'All' | ResultCategory>('All');
  const [resultBoardFilter, setResultBoardFilter] = useState<string>('All');
  const [resultClassFilter, setResultClassFilter] = useState<string>('All');
  const [resultYearFilter, setResultYearFilter] = useState<string>('All');
  const [resultSearchQuery, setResultSearchQuery] = useState<string>('');
  const [activeNav, setActiveNav] = useState<string>('home');
  const [activeCategoryAction, setActiveCategoryAction] = useState<CategoryActionId | null>(null);
  const [activeSectionView, setActiveSectionView] = useState<
    | null
    | 'materials'
    | 'quiz'
    | 'lab'
    | 'current-affairs'
    | 'official'
    | 'computer-hub'
    | 'saved'
    | 'study-tools'
    | 'request-note'
    | 'legal'
    | 'results'
  >(null);
  const [labTab, setLabTab] = useState<'graph' | 'science'>('graph');
  const [labLaunchPreset, setLabLaunchPreset] = useState<InteractiveLabLaunchPreset | null>(null);
  const [computerHubLaunchPreset, setComputerHubLaunchPreset] =
    useState<ComputerHubLaunchPreset | null>(null);
  const [previewMaterial, setPreviewMaterial] = useState<StudyMaterial | null>(null);
  const [activeReaderSession, setActiveReaderSession] = useState<{
    chapter: StudyMaterial;
    bookChapters: StudyMaterial[];
  } | null>(null);
  const [activePostDetail, setActivePostDetail] = useState<ActivePostDetail | null>(null);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const [requestNotePrefill, setRequestNotePrefill] = useState<RequestNotePrefill | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('menu');
  const [quizLaunchPreset, setQuizLaunchPreset] = useState<QuizLaunchPreset | null>(null);
  const subPageReturnRef = useRef<{
    filters: FilterState;
    activeCategoryAction: CategoryActionId | null;
    activeSectionView:
      | null
      | 'materials'
      | 'quiz'
      | 'lab'
      | 'current-affairs'
      | 'official'
      | 'computer-hub'
      | 'saved'
      | 'study-tools'
      | 'request-note'
      | 'legal'
      | 'results';
    schoolMaterialType: 'All' | SchoolMaterialCardId;
    trackMaterialType: 'All' | TrackMaterialCardId;
    activeNav: string;
  } | null>(null);

  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    dataService.loadRecentSearches()
  );
  const [trendingNowMs, setTrendingNowMs] = useState<number>(() => Date.now());
  const [trendingExpanded, setTrendingExpanded] = useState<boolean>(false);
  const [heroSearchVisible, setHeroSearchVisible] = useState<boolean>(true);
  const [quickSearchOpen, setQuickSearchOpen] = useState<boolean>(false);

  // === Admin State ===
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const heroSearchRef = useRef<HTMLDivElement>(null);
  const ui = useMemo(() => getUIStrings(language), [language]);

  const openDrawer = useCallback((tab: DrawerTab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);

  // === Direct Deep-Link URL Routing (?item=<slug-or-id>, /resource/<slug>, /post/<slug>) ===
  const pushDeepLinkSlug = useCallback((slug: string) => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('item') !== slug) {
        url.search = '';
        url.hash = '';
        if (/\/(?:resource|post)\/[^/]+/i.test(url.pathname)) {
          url.pathname = url.pathname.replace(/\/(?:resource|post)\/[^/]+\/?$/i, '/');
        }
        url.searchParams.set('item', slug);
        window.history.pushState({ itemSlug: slug }, '', url.toString());
      }
    } catch {
      // Ignore history restrictions in sandboxed environments
    }
  }, []);

  const clearDeepLinkUrl = useCallback(() => {
    if (typeof window === 'undefined') return;
    updateDocumentSeo(DEFAULT_DOCUMENT_TITLE, DEFAULT_META_DESCRIPTION);
    try {
      const url = new URL(window.location.href);
      const hadDeepLink =
        url.searchParams.has('item') ||
        url.searchParams.has('post') ||
        url.searchParams.has('resource') ||
        url.searchParams.has('material') ||
        url.searchParams.has('guide') ||
        /\/(?:resource|post)\/[^/]+/i.test(url.pathname) ||
        /^#\/?(?:resource|post|item)\//i.test(url.hash);
      if (hadDeepLink) {
        url.searchParams.delete('item');
        url.searchParams.delete('post');
        url.searchParams.delete('resource');
        url.searchParams.delete('material');
        url.searchParams.delete('guide');
        if (/\/(?:resource|post)\/[^/]+/i.test(url.pathname)) {
          url.pathname = url.pathname.replace(/\/(?:resource|post)\/[^/]+\/?$/i, '/');
        }
        if (/^#\/?(?:resource|post|item)\//i.test(url.hash)) {
          url.hash = '';
        }
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // Ignore history restrictions in sandboxed environments
    }
  }, []);

  const resolveSiblingBookChapters = useCallback(
    (chapter: StudyMaterial): StudyMaterial[] => {
      const bookKey = chapter.bookTitle?.trim().toLowerCase();
      if (!bookKey) return [chapter];
      const siblings = materials.filter(
        (m) =>
          m.bookTitle?.trim().toLowerCase() === bookKey &&
          m.classLevel === chapter.classLevel &&
          m.medium === chapter.medium
      );
      if (siblings.length === 0) return [chapter];
      return [...siblings].sort((a, b) => {
        const numA = a.chapterNumber ?? Number.MAX_SAFE_INTEGER;
        const numB = b.chapterNumber ?? Number.MAX_SAFE_INTEGER;
        if (numA !== numB) return numA - numB;
        return (a.chapterTitle || a.title).localeCompare(b.chapterTitle || b.title);
      });
    },
    [materials]
  );

  const openChapterReader = useCallback(
    (chapter: StudyMaterial, bookChapters?: StudyMaterial[]) => {
      setActivePostDetail(null);
      setPreviewMaterial(null);
      const resolvedChapters =
        bookChapters && bookChapters.length > 0
          ? bookChapters
          : resolveSiblingBookChapters(chapter);
      setActiveReaderSession({ chapter, bookChapters: resolvedChapters });
      updateDocumentSeo(`${chapter.title} | StudyGrid`, chapter.summary);
      pushDeepLinkSlug(getPostSlug(chapter));
    },
    [pushDeepLinkSlug, resolveSiblingBookChapters]
  );

  const closeChapterReader = useCallback(() => {
    setActiveReaderSession(null);
    clearDeepLinkUrl();
  }, [clearDeepLinkUrl]);

  const openMaterialViewer = useCallback(
    (mat: StudyMaterial) => {
      if (mat.bookTitle?.trim()) {
        openChapterReader(mat);
        return;
      }
      setActivePostDetail(null);
      setActiveReaderSession(null);
      setPreviewMaterial(mat);
      updateDocumentSeo(`${mat.title} | StudyGrid`, mat.summary);
      pushDeepLinkSlug(getPostSlug(mat));
    },
    [openChapterReader, pushDeepLinkSlug]
  );

  const closeMaterialViewer = useCallback(() => {
    setPreviewMaterial(null);
    setActiveReaderSession(null);
    clearDeepLinkUrl();
  }, [clearDeepLinkUrl]);

  const openPostDetail = useCallback(
    (post: ActivePostDetail) => {
      setPreviewMaterial(null);
      setActiveReaderSession(null);
      setActivePostDetail(post);
      const item = post.item;
      const seoDesc =
        item.description?.replace(/[#>*_`]/g, ' ').replace(/\s+/g, ' ').trim() ||
        `${item.title} — Official portal link, instructions, and live update on StudyGrid.`;
      updateDocumentSeo(`${item.title} | StudyGrid`, seoDesc);
      pushDeepLinkSlug(getPostSlug(item));
    },
    [pushDeepLinkSlug]
  );

  const closePostDetail = useCallback(() => {
    setActivePostDetail(null);
    clearDeepLinkUrl();
  }, [clearDeepLinkUrl]);

  // Immediately open deep-linked Study Material, Result, Admit Card, or Notification on load
  // or browser Back/Forward so Google Search visitors NEVER land on an empty homepage.
  useEffect(() => {
    const syncFromUrl = () => {
      if (typeof window === 'undefined') return;
      const { search, pathname, hash } = window.location;
      const target = resolveDeepLinkTarget(
        materials,
        results,
        liveNotifications,
        search,
        pathname,
        hash
      );

      if (target) {
        if (target.kind === 'material') {
          setActivePostDetail(null);
          if (target.item.bookTitle?.trim()) {
            setPreviewMaterial(null);
            setActiveReaderSession({
              chapter: target.item,
              bookChapters: resolveSiblingBookChapters(target.item),
            });
          } else {
            setActiveReaderSession(null);
            setPreviewMaterial(target.item);
          }
          updateDocumentSeo(`${target.item.title} | StudyGrid`, target.item.summary);
          return;
        }
        setPreviewMaterial(null);
        setActiveReaderSession(null);
        setActivePostDetail(target);
        const seoDesc =
          target.item.description?.replace(/[#>*_`]/g, ' ').replace(/\s+/g, ' ').trim() ||
          `${target.item.title} — Check official portal details and step-by-step instructions on StudyGrid.`;
        updateDocumentSeo(`${target.item.title} | StudyGrid`, seoDesc);
        return;
      }

      const guideIdParam = new URLSearchParams(search).get('guide')?.trim();
      if (guideIdParam) {
        const matchedGuide = visibleComputerGuides.find((g) => g.id === guideIdParam);
        if (matchedGuide) {
          setPreviewMaterial(null);
          setActiveReaderSession(null);
          setActivePostDetail(null);
          setActiveSectionView('computer-hub');
          setComputerHubLaunchPreset((prev) =>
            prev?.guideId === matchedGuide.id
              ? prev
              : { guideId: matchedGuide.id, nonce: Date.now() }
          );
          updateDocumentSeo(`${matchedGuide.title} | StudyGrid`, matchedGuide.summary);
          return;
        }
      }

      const extracted = parseDeepLinkContext(search, pathname, hash);
      if (extracted) {
        setPreviewMaterial(null);
        setActivePostDetail(null);
        setActiveSectionView('materials');
        setFilters({
          ...INITIAL_FILTERS,
          scope: extracted.scope ?? 'All',
          boardOrExam: extracted.boardOrExam ?? 'All',
          classLevel: extracted.classLevel ?? 'All',
          stream: extracted.stream ?? 'All',
          subject: extracted.subject ?? 'All',
          medium: extracted.medium ?? 'All',
          resourceType: extracted.resourceType ?? 'All',
          search:
            !extracted.boardOrExam && !extracted.classLevel && !extracted.subject
              ? extracted.searchFallback
              : '',
        });
        updateDocumentSeo(`${extracted.readableLabel} | StudyGrid`);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      setPreviewMaterial(null);
      setActiveReaderSession(null);
      setActivePostDetail(null);
      updateDocumentSeo(DEFAULT_DOCUMENT_TITLE, DEFAULT_META_DESCRIPTION);
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, [
    materials,
    results,
    liveNotifications,
    visibleComputerGuides,
    resolveSiblingBookChapters,
  ]);

  // Sync Dark Mode to <html> and safe storage
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    safeStorageSet(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
  }, [isDark]);

  // Sync UI Language to safe storage
  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.UI_LANG, language);
  }, [language]);

  // Sync Admin Preview Mode ("Show Empty Sections") to safe storage
  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.SHOW_EMPTY_PREVIEW, String(showEmptySections));
  }, [showEmptySections]);

  // Firebase Auth Readiness, Mobile Google Redirect Handling & Strict Admin Allowlist Check
  useEffect(() => {
    let active = true;

    void getRedirectResult(auth)
      .then(async (result) => {
        if (!active || !result?.user) return;
        if (isAuthorizedAdminUser(result.user)) {
          setIsFirebaseAdminReady(true);
          setAdminAuthError('');
          setAdminLoginOpen(false);
          setIsAdminAuthenticated(true);
        } else {
          await signOut(auth).catch(() => undefined);
          if (!active) return;
          setIsFirebaseAdminReady(false);
          setIsAdminAuthenticated(false);
          setAdminAuthError(UNAUTHORIZED_ADMIN_ERROR);
          setAdminLoginOpen(true);
        }
      })
      .catch(() => {
        // Ignore stale redirect errors on normal page loads
      });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (!user) {
        setIsFirebaseAdminReady(false);
        setIsAdminAuthenticated(false);
        setAuthReady(true);
        return;
      }
      void verifyFirebaseAdminUser()
        .then((res) => {
          setIsFirebaseAdminReady(res.ok);
          if (!res.ok) {
            setIsAdminAuthenticated(false);
          }
        })
        .catch(() => {
          setIsFirebaseAdminReady(false);
          setIsAdminAuthenticated(false);
        })
        .finally(() => {
          setAuthReady(true);
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Real-Time Firestore `onSnapshot` Listeners across public & admin collections
  // Errors never crash the app; they surface as a small non-intrusive inline banner.
  useEffect(() => {
    if (!authReady) return;
    const onListenerError = (label: string) => (err: Error) => {
      const msg = extractFirestoreErrorMessage(
        err,
        `Unable to sync ${label} from Firestore right now.`
      );
      setFirestoreBannerError(msg);
    };

    const unsubMaterials = subscribeToStudyMaterials(
      (docs) => {
        setFirestoreBannerError(null);
        setMaterials(docs);
      },
      onListenerError('study materials'),
      { isAdmin: isFirebaseAdminReady }
    );
    const unsubQuizzes = subscribeToQuizzes(
      (docs) => {
        setQuizzes(docs);
      },
      onListenerError('quizzes')
    );
    const unsubNotices = subscribeToNotices(
      (docs) => {
        setNotices(docs);
      },
      onListenerError('notices')
    );
    const unsubResults = subscribeToResults(
      (docs) => {
        setResults(docs);
      },
      onListenerError('exam results')
    );
    const unsubCa = subscribeToCurrentAffairs(
      (docs) => {
        setCurrentAffairs(docs);
      },
      onListenerError('current affairs')
    );
    const unsubNotifs = subscribeToNotifications(
      (docs) => {
        setLiveNotifications(docs);
      },
      onListenerError('notifications')
    );
    const unsubAdSense = subscribeToAdSenseConfig(
      (cfg) => {
        setAdsenseConfig(cfg);
      },
      onListenerError('AdSense config')
    );
    const resolveComputerGuidesFromSync = () => {
      const state = computerGuidesSyncRef.current;
      if (state.docs.length > 0) {
        firestoreHasComputerGuidesRef.current = true;
        firestoreComputerGuidesReadyRef.current = true;
        setComputerGuides(state.docs);
        return;
      }
      if (!state.guidesLoaded || !state.metaLoaded) return;
      firestoreComputerGuidesReadyRef.current = true;
      if (state.metaExists) {
        firestoreHasComputerGuidesRef.current = true;
        setComputerGuides([]);
      } else {
        setComputerGuides(dataService.loadComputerGuides());
      }
    };

    const unsubComputerGuides = subscribeToComputerGuides(
      (docs) => {
        computerGuidesSyncRef.current.guidesLoaded = true;
        computerGuidesSyncRef.current.docs = docs;
        resolveComputerGuidesFromSync();
      },
      (err) => {
        if (!firestoreComputerGuidesReadyRef.current) {
          firestoreComputerGuidesReadyRef.current = true;
          setComputerGuides(dataService.loadComputerGuides());
        }
        onListenerError('computer guides')(err);
      }
    );
    const unsubComputerGuidesMeta = subscribeToComputerGuidesInitializedMeta(
      (metaExists) => {
        computerGuidesSyncRef.current.metaLoaded = true;
        computerGuidesSyncRef.current.metaExists = metaExists;
        resolveComputerGuidesFromSync();
      },
      (err) => {
        computerGuidesSyncRef.current.metaLoaded = true;
        if (!firestoreComputerGuidesReadyRef.current && computerGuidesSyncRef.current.guidesLoaded) {
          resolveComputerGuidesFromSync();
        }
        onListenerError('computer guides settings')(err);
      }
    );
    const unsubCustomGraphs = subscribeToCustomGraphs(
      (docs) => {
        setCustomGraphs(docs);
      },
      onListenerError('custom graphs')
    );
    const siteSettingsFallbackTimer = window.setTimeout(() => {
      setSiteSettingsLoaded(true);
    }, 6000);
    const unsubSiteSettings = subscribeToSiteSettings(
      (remoteSettings, existsInFirestore) => {
        window.clearTimeout(siteSettingsFallbackTimer);
        if (existsInFirestore) {
          setSiteSettings(remoteSettings);
          setShowEmptySections(!remoteSettings.hideEmptySections);
        }
        setSiteSettingsLoaded(true);
      },
      (err) => {
        window.clearTimeout(siteSettingsFallbackTimer);
        setSiteSettingsLoaded(true);
        onListenerError('site settings')(err);
      }
    );

    const unsubNoteRequests = isFirebaseAdminReady
      ? subscribeToNoteRequests(
          (docs) => {
            setNoteRequests(docs);
          },
          onListenerError('note requests')
        )
      : (() => {
          setNoteRequests([]);
          return null;
        })();

    return () => {
      window.clearTimeout(siteSettingsFallbackTimer);
      unsubMaterials();
      unsubQuizzes();
      unsubNotices();
      unsubResults();
      unsubCa();
      unsubNotifs();
      unsubAdSense();
      unsubComputerGuides();
      unsubComputerGuidesMeta();
      unsubCustomGraphs();
      unsubSiteSettings();
      unsubNoteRequests?.();
    };
  }, [authReady, isFirebaseAdminReady]);

  // Hydrate optional Supabase/local collections on mount (Firebase collections hydrate via onSnapshot above)
  useEffect(() => {
    let cancelled = false;
    void dataService
      .syncAllFromCloud()
      .then((remote) => {
        if (cancelled) return;
        if (remote) {
          if (Array.isArray(remote.noteRequests)) {
            setNoteRequests(remote.noteRequests);
          }
          if (Array.isArray(remote.customGraphs)) {
            setCustomGraphs(remote.customGraphs);
          }
          if (Array.isArray(remote.computerGuides) && remote.computerGuides.length > 0) {
            setComputerGuides(remote.computerGuides);
          }
          if (remote.adsenseConfig && typeof remote.adsenseConfig === 'object') {
            setAdsenseConfig(remote.adsenseConfig);
          }
        }
      })
      .finally(() => {
        if (!cancelled) {
          window.setTimeout(() => {
            cloudWriteEnabledRef.current = true;
          }, 0);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Device-local reader state & local cache mirrors
  useEffect(() => {
    dataService.saveReadNotificationIds(readNotificationIds);
  }, [readNotificationIds]);

  useEffect(() => {
    dataService.saveNoteRequests(noteRequests, {
      skipCloud:
        !cloudWriteEnabledRef.current || dataService.detectDataProvider() === 'firebase',
    });
  }, [noteRequests]);

  useEffect(() => {
    dataService.saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    dataService.saveSavedCurrentAffairs(savedCaIds);
  }, [savedCaIds]);

  useEffect(() => {
    dataService.saveRecentSearches(recentSearches);
  }, [recentSearches]);

  useEffect(() => {
    dataService.saveCustomGraphs(customGraphs, {
      skipCloud:
        !cloudWriteEnabledRef.current || dataService.detectDataProvider() === 'firebase',
    });
  }, [customGraphs]);

  useEffect(() => {
    if (
      dataService.detectDataProvider() === 'firebase' &&
      !firestoreComputerGuidesReadyRef.current
    ) {
      return;
    }
    dataService.saveComputerGuides(computerGuides, {
      skipCloud:
        !cloudWriteEnabledRef.current || dataService.detectDataProvider() === 'firebase',
    });
  }, [computerGuides]);

  useEffect(() => {
    dataService.saveAdSenseSettings(adsenseConfig, {
      skipCloud:
        !cloudWriteEnabledRef.current || dataService.detectDataProvider() === 'firebase',
    });
  }, [adsenseConfig]);

  // Dynamic Page-Level SEO Metadata (Title, Description, OpenGraph, Twitter & Canonical)
  useEffect(() => {
    if (previewMaterial || activeReaderSession || activePostDetail) return;
    if (activeSectionView === 'computer-hub' || activeSectionView === 'lab') return;

    if (activeSectionView === 'legal' && legalModal) {
      const legalTitles: Record<Exclude<LegalModalType, null>, { title: string; desc: string }> = {
        about: {
          title: 'About StudyGrid — Indian Learning Hub for NCERT, Exams & STEM',
          desc: 'Learn about StudyGrid, our mission to provide structured NCERT notes, board Previous Year Question Papers, competitive exam prep, and interactive STEM labs for Indian students.',
        },
        contact: {
          title: 'Contact StudyGrid — Support, Feedback & Content Requests',
          desc: 'Get in touch with the StudyGrid team for study material requests, feedback, partnership inquiries, or content corrections.',
        },
        privacy: {
          title: 'Privacy Policy — StudyGrid (Google AdSense & Cookie Disclosure)',
          desc: 'Read the StudyGrid Privacy Policy covering data protection, browser local storage, and Google AdSense cookie disclosures.',
        },
        disclaimer: {
          title: 'Disclaimer — StudyGrid Educational Portal',
          desc: 'Official disclaimer clarifying that StudyGrid is an independent educational study portal and is not affiliated with NCERT, CBSE, UPSC, or government bodies.',
        },
        terms: {
          title: 'Terms & Conditions — StudyGrid',
          desc: 'Terms of use governing access to StudyGrid study materials, branded PDFs, mock tests, and interactive graph simulators.',
        },
      };
      const meta = legalTitles[legalModal];
      updatePageSeo({ title: meta.title, description: meta.desc });
      return;
    }

    if (activeSectionView === 'saved') {
      updatePageSeo({
        title: 'Saved Items & Bookmarks | StudyGrid',
        description:
          'Access your bookmarked chapters, study notes, textbooks, question papers, and saved current affairs offline on StudyGrid.',
      });
      return;
    }

    if (activeSectionView === 'study-tools') {
      updatePageSeo({
        title: 'Study Tools — Pomodoro Timer, CGPA & Exam Age Calculator | StudyGrid',
        description:
          'Use free student productivity tools: Pomodoro focus timer, marks percentage & CBSE CGPA converter, and government exam age calculator.',
      });
      return;
    }

    if (activeSectionView === 'request-note') {
      updatePageSeo({
        title: 'Request Missing Notes or Question Papers | StudyGrid',
        description:
          'Submit a request for missing board chapters, university notes, or previous year question papers on StudyGrid.',
      });
      return;
    }

    if (activeSectionView === 'results') {
      updatePageSeo({
        title: 'Results, Admit Cards & Exam Notifications | StudyGrid',
        description:
          'Check direct official links for school board results, SSC/UPSC/Railway admit cards, and entrance exam notifications.',
      });
      return;
    }

    if (activeSectionView === 'quiz') {
      updatePageSeo({
        title: 'Free Mock Tests & Practice Quizzes — Board, SSC, Railway & UPSC | StudyGrid',
        description:
          'Practice chapter-wise and exam-wise MCQs with instant explanations for Class 10, Class 12, JEE, NEET, SSC, Railway, Banking, and UPSC.',
      });
      return;
    }

    if (activeSectionView === 'current-affairs') {
      updatePageSeo({
        title: 'Daily Current Affairs & Exam GK Notes — UPSC, SSC & Banking | StudyGrid',
        description:
          'Stay updated with daily Indian and global Current Affairs, exam tips, and GK revision quizzes tailored for competitive exams.',
      });
      return;
    }

    if (filters.category === 'School') {
      const parts = [
        filters.classLevel !== 'All' ? filters.classLevel : 'School Education (Class 1–12)',
        filters.boardOrExam !== 'All' ? filters.boardOrExam : 'NCERT & State Boards',
        filters.subject !== 'All' ? filters.subject : '',
      ].filter(Boolean);
      updatePageSeo({
        title: `${parts.join(' • ')} Syllabus, Books, Notes & Previous Year Question Paper | StudyGrid`,
        description: `Access structured ${parts.join(' ')} syllabus, textbooks, chapter web reader, branded PDF notes, sample papers, Previous Year Question Papers, and interactive graphs on StudyGrid.`,
      });
      return;
    }

    if (filters.category === 'College') {
      const parts = [
        filters.university !== 'All' ? filters.university : 'College & University (IGNOU, DU)',
        filters.boardOrExam !== 'All' ? filters.boardOrExam : '',
        filters.subject !== 'All' ? filters.subject : '',
      ].filter(Boolean);
      updatePageSeo({
        title: `${parts.join(' • ')} Syllabus, Books, Notes & Previous Year Question Paper | StudyGrid`,
        description: `Download ${parts.join(' ')} syllabus, books, subject-wise study notes, solved assignments, Previous Year Question Papers, and interactive subject graphs.`,
      });
      return;
    }

    if (filters.category === 'Govt Jobs' || filters.category === 'Entrance') {
      const label =
        filters.govtPost !== 'All'
          ? filters.govtPost
          : filters.boardOrExam !== 'All'
            ? filters.boardOrExam
            : filters.category === 'Govt Jobs'
              ? 'Govt Job Exams (UPSC, SSC, Railways, Banking)'
              : 'Entrance Exams (JEE, NEET, CUET, GATE)';
      updatePageSeo({
        title: `${label} Syllabus, Books, MCQs & Previous Year Question Paper | StudyGrid`,
        description: `Prepare for ${label} with official syllabus, books, structured notes, MCQs, year-wise Previous Year Question Papers, mock tests, and live exam updates on StudyGrid.`,
      });
      return;
    }

    updatePageSeo(DEFAULT_SEO);
  }, [
    activePostDetail,
    activeReaderSession,
    activeSectionView,
    filters.boardOrExam,
    filters.category,
    filters.classLevel,
    filters.govtPost,
    filters.subject,
    filters.university,
    labTab,
    legalModal,
    previewMaterial,
  ]);

  // Live 60-second clock tick so auto-expiring 24h/48h/72h/7d Home Trending items auto-replace cleanly
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTrendingNowMs(Date.now());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  // Capture user search keywords (debounced) to prioritize matching topics in the 6-slot Trending Panel
  useEffect(() => {
    const trimmed = filters.search.trim();
    if (trimmed.length < 2) return;
    const timer = window.setTimeout(() => {
      setRecentSearches((prev) => {
        const next = [trimmed, ...prev.filter((s) => s.toLowerCase() !== trimmed.toLowerCase())];
        return next.slice(0, 6);
      });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  // Global Keyboard Shortcuts: Ctrl+Shift+A (Admin), Ctrl+K or '/' (Search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (!isAdminAuthenticated) {
          if (isFirebaseAdminReady) {
            setIsAdminAuthenticated(true);
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          } else {
            setAdminLoginOpen(true);
          }
        }
        return;
      }

      if (isAdminAuthenticated) return;

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') ||
        (!isTyping && e.key === '/')
      ) {
        e.preventDefault();
        setQuickSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminAuthenticated]);

  const scrollToTopInstant = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const childStepBackRef = useRef<(() => boolean) | null>(null);
  const registerStepBack = useCallback((fn: (() => boolean) | null) => {
    childStepBackRef.current = fn;
  }, []);

  // === Filtering Logic ===
  const filteredMaterials = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return materials.filter((m) => {
      if (filters.bookmarkedOnly && !bookmarks.includes(m.id)) return false;
      if (filters.scope !== 'All' && m.scope !== filters.scope) return false;
      if (filters.category !== 'All' && m.category !== filters.category) return false;
      if (
        filters.govtType !== 'All' ||
        filters.govtState !== 'All' ||
        filters.jobGroup !== 'All' ||
        filters.govtPost !== 'All'
      ) {
        if (m.category !== 'Govt Jobs') return false;
        const gMeta = resolveMaterialGovtMeta(m);
        if (filters.govtType !== 'All' && gMeta.govtType !== filters.govtType) return false;
        if (filters.govtState !== 'All' && gMeta.govtState !== filters.govtState) return false;
        if (filters.jobGroup !== 'All' && gMeta.jobGroup !== filters.jobGroup) return false;
        if (
          filters.govtPost !== 'All' &&
          gMeta.govtPost.toLowerCase() !== filters.govtPost.toLowerCase()
        ) {
          return false;
        }
      }
      if (
        filters.university !== 'All' ||
        filters.collegeGroup !== 'All' ||
        filters.collegeTrack !== 'All' ||
        filters.yearSemester !== 'All'
      ) {
        if (m.category !== 'College') return false;
        const cMeta = resolveMaterialCollegeMeta(m);
        if (filters.university !== 'All' && cMeta.university !== filters.university) {
          return false;
        }
        if (filters.collegeGroup !== 'All' && cMeta.collegeGroup !== filters.collegeGroup) {
          return false;
        }
        if (
          filters.collegeTrack !== 'All' &&
          !materialMatchesCollegeTrack(m, filters.collegeTrack)
        ) {
          return false;
        }
        if (filters.yearSemester !== 'All' && cMeta.yearSemester !== filters.yearSemester) {
          return false;
        }
      }
      if (filters.boardOrExam !== 'All') {
        if (m.category === 'College') {
          if (
            normalizeCollegeCourseName(m.boardOrExam) !==
            normalizeCollegeCourseName(filters.boardOrExam)
          ) {
            return false;
          }
        } else if (m.category === 'School') {
          if (!materialMatchesSchoolBoard(m, filters.boardOrExam, true)) {
            return false;
          }
        } else if (m.category === 'Govt Jobs') {
          const selectedBody = getGovtBodyByKey(filters.boardOrExam);
          if (selectedBody) {
            const gMeta = resolveMaterialGovtMeta(m);
            if (gMeta.bodyId !== selectedBody.id) return false;
          } else if (m.boardOrExam !== filters.boardOrExam) {
            return false;
          }
        } else if (m.boardOrExam !== filters.boardOrExam) {
          return false;
        }
      }
      if (filters.classLevel !== 'All' && m.classLevel !== filters.classLevel) return false;
      if (filters.stream !== 'All') {
        const matStream = resolveMaterialStream(m);
        const matchesStreamSubject = STREAM_SUBJECTS_MAP[filters.stream].some((sub) =>
          subjectMatchesFilter(m.subject, sub)
        );
        if (matStream && matStream !== filters.stream) return false;
        if (!matStream && !matchesStreamSubject) return false;
      }
      if (filters.medium !== 'All' && m.medium !== filters.medium) return false;
      if (filters.subject !== 'All' && !subjectMatchesFilter(m.subject, filters.subject)) {
        return false;
      }
      if (filters.resourceType !== 'All' && m.resourceType !== filters.resourceType) return false;
      if (
        filters.category === 'School' &&
        schoolMaterialType !== 'All' &&
        !matchesSchoolMaterialCard(m, schoolMaterialType)
      ) {
        return false;
      }
      if (
        (filters.category === 'Entrance' ||
          filters.category === 'Govt Jobs' ||
          filters.category === 'College') &&
        trackMaterialType !== 'All' &&
        !matchesTrackMaterialCard(m, trackMaterialType)
      ) {
        return false;
      }

      if (q) {
        const gMeta = m.category === 'Govt Jobs' ? resolveMaterialGovtMeta(m) : null;
        const cMeta = m.category === 'College' ? resolveMaterialCollegeMeta(m) : null;
        const mStream = resolveMaterialStream(m);
        const haystack =
          `${m.title} ${m.bookTitle ?? ''} ${m.chapterTitle ?? ''} ${m.boardOrExam} ${cMeta?.university ?? ''} ${cMeta?.courseName ?? ''} ${cMeta?.collegeGroup ?? ''} ${cMeta?.yearSemester ?? ''} ${m.subject} ${m.classLevel} ${mStream ?? ''} ${m.medium} ${m.resourceType} ${m.category} ${gMeta?.govtType ?? ''} ${gMeta?.govtState ?? ''} ${gMeta?.jobGroup ?? ''} ${gMeta?.govtPost ?? ''} ${m.summary} ${m.keyTopics.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [materials, filters, bookmarks, schoolMaterialType, trackMaterialType]);

  const availableBoards = useMemo(
    () => Array.from(new Set(materials.map((m) => m.boardOrExam))),
    [materials]
  );

  const availableSubjects = useMemo(
    () => Array.from(new Set(materials.map((m) => m.subject))),
    [materials]
  );

  const classCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const cls of SCHOOL_CLASS_LEVELS) {
      counts[cls] = 0;
    }
    for (const m of materials) {
      if (m.category === 'School' && m.classLevel && m.classLevel !== 'N/A') {
        counts[m.classLevel] = (counts[m.classLevel] ?? 0) + 1;
      }
    }
    return counts;
  }, [materials]);

  const categoryCounts = useMemo<Record<CategoryActionId, number>>(() => {
    return {
      school:
        materials.filter((m) => m.category === 'School').length +
        results.filter((r) => r.category === 'School Board').length,
      entrance:
        materials.filter((m) => m.category === 'Entrance').length +
        results.filter((r) => r.category === 'Entrance Exam').length,
      govt:
        materials.filter((m) => m.category === 'Govt Jobs').length +
        results.filter((r) => r.category === 'Govt Job').length,
      college:
        materials.filter((m) => m.category === 'College').length +
        results.filter((r) => r.category === 'College').length,
      mathematics:
        materials.filter((m) => m.subject.toLowerCase().includes('math')).length +
        (siteSettingsLoaded
          ? BUILTIN_INTERACTIVE_GRAPHS.filter((g) => !hiddenItemIdSet.has(g.id)).length +
            visibleCustomGraphs.filter((g) => g.destination === 'interactive-graphs').length
          : 0),
      science:
        materials.filter((m) =>
          ['science', 'physics', 'chemistry', 'biology', 'geography'].some((s) =>
            m.subject.toLowerCase().includes(s)
          )
        ).length +
        (siteSettingsLoaded
          ? BUILTIN_SCIENCE_SIMULATORS.filter((s) => !hiddenItemIdSet.has(s.id)).length +
            HUMAN_ANATOMY_CARDS.filter((c) => !hiddenItemIdSet.has(c.id)).length +
            BUILTIN_GEOGRAPHY_ITEMS.filter((g) => !hiddenItemIdSet.has(g.id)).length +
            (hiddenItemIdSet.has('diagram-science-heart') ? 0 : 1) +
            (hiddenItemIdSet.has('diagram-science-plant') ? 0 : 1) +
            visibleCustomGraphs.filter((g) => g.destination !== 'interactive-graphs').length
          : 0),
      gk: materials.filter((m) =>
        ['general knowledge', 'polity', 'economy', 'social science', 'current affairs'].some((s) =>
          m.subject.toLowerCase().includes(s)
        )
      ).length,
      'mock-tests': visibleQuizzes.length,
    };
  }, [
    materials,
    results,
    visibleQuizzes.length,
    visibleCustomGraphs,
    hiddenItemIdSet,
    siteSettingsLoaded,
  ]);

  const trackCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const m of materials) {
      if (m.boardOrExam) {
        counts[m.boardOrExam] = (counts[m.boardOrExam] ?? 0) + 1;
      }
    }
    return counts;
  }, [materials]);

  const schoolMaterials = useMemo(
    () => materials.filter((m) => m.category === 'School'),
    [materials]
  );

  const schoolResults = useMemo(
    () => results.filter((r) => r.category === 'School Board'),
    [results]
  );

  const entranceMaterials = useMemo(
    () => materials.filter((m) => m.category === 'Entrance'),
    [materials]
  );

  const entranceResults = useMemo(
    () => results.filter((r) => r.category === 'Entrance Exam'),
    [results]
  );

  const entranceTracks = useMemo(
    () => Array.from(new Set(entranceMaterials.map((m) => m.boardOrExam))),
    [entranceMaterials]
  );

  const govtMaterials = useMemo(
    () => materials.filter((m) => m.category === 'Govt Jobs'),
    [materials]
  );

  const govtResults = useMemo(
    () => results.filter((r) => r.category === 'Govt Job'),
    [results]
  );

  const collegeMaterials = useMemo(
    () => materials.filter((m) => m.category === 'College'),
    [materials]
  );

  const collegeResults = useMemo(
    () => results.filter((r) => r.category === 'College'),
    [results]
  );

  const govtTracks = useMemo(
    () => Array.from(new Set(govtMaterials.map((m) => m.boardOrExam))),
    [govtMaterials]
  );

  const savedMaterialsList = useMemo(
    () => materials.filter((m) => bookmarks.includes(m.id)),
    [materials, bookmarks]
  );

  const savedCurrentAffairsList = useMemo(
    () => currentAffairs.filter((c) => savedCaIds.includes(c.id)),
    [currentAffairs, savedCaIds]
  );

  const totalSavedCount = savedMaterialsList.length + savedCurrentAffairsList.length;

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.scope !== 'All') count += 1;
    if (filters.category !== 'All') count += 1;
    if (filters.govtType !== 'All') count += 1;
    if (filters.govtState !== 'All') count += 1;
    if (filters.jobGroup !== 'All') count += 1;
    if (filters.govtPost !== 'All') count += 1;
    if (filters.boardOrExam !== 'All') count += 1;
    if (filters.classLevel !== 'All') count += 1;
    if (filters.stream !== 'All') count += 1;
    if (filters.university !== 'All') count += 1;
    if (filters.collegeGroup !== 'All') count += 1;
    if (filters.collegeTrack !== 'All') count += 1;
    if (filters.yearSemester !== 'All') count += 1;
    if (filters.medium !== 'All') count += 1;
    if (filters.subject !== 'All') count += 1;
    if (filters.resourceType !== 'All') count += 1;
    if (filters.bookmarkedOnly) count += 1;
    return count;
  }, [filters]);

  const handleFilterChange = (partial: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
    if (
      partial.category !== undefined ||
      partial.classLevel !== undefined ||
      partial.boardOrExam !== undefined ||
      partial.govtPost !== undefined ||
      partial.resourceType !== undefined
    ) {
      setSchoolMaterialType('All');
      setTrackMaterialType('All');
    }
    if (
      partial.search !== undefined ||
      partial.category !== undefined ||
      partial.boardOrExam !== undefined ||
      partial.subject !== undefined
    ) {
      setActiveSectionView(null);
      setLegalModal(null);
      subPageReturnRef.current = null;
    }
    if (partial.category !== undefined) {
      if (partial.category === 'School') setActiveCategoryAction('school');
      else if (partial.category === 'Entrance') setActiveCategoryAction('entrance');
      else if (partial.category === 'Govt Jobs') setActiveCategoryAction('govt');
      else if (partial.category === 'College') setActiveCategoryAction('college');
      else setActiveCategoryAction(null);
    }
  };

  const handleClearFilters = useCallback(() => {
    subPageReturnRef.current = null;
    setFilters(INITIAL_FILTERS);
    setSchoolMaterialType('All');
    setTrackMaterialType('All');
    setActiveCategoryAction(null);
    setActiveSectionView(null);
    setLegalModal(null);
    setActiveNav('home');
    scrollToTopInstant();
  }, [scrollToTopInstant]);

  const handleBackToCleanHome = useCallback(() => {
    subPageReturnRef.current = null;
    setFilters(INITIAL_FILTERS);
    setSchoolMaterialType('All');
    setTrackMaterialType('All');
    setActiveCategoryAction(null);
    setActiveSectionView(null);
    setLegalModal(null);
    setActiveNav('home');
    if (typeof window !== 'undefined' && window.location.search.includes('guide=')) {
      clearDeepLinkUrl();
    }
    scrollToTopInstant();
  }, [clearDeepLinkUrl, scrollToTopInstant]);

  const handleReturnFromSubPage = useCallback(() => {
    const snap = subPageReturnRef.current;
    if (snap) {
      subPageReturnRef.current = null;
      setFilters(snap.filters);
      setActiveCategoryAction(snap.activeCategoryAction);
      setActiveSectionView(snap.activeSectionView);
      setSchoolMaterialType(snap.schoolMaterialType);
      setTrackMaterialType(snap.trackMaterialType);
      setActiveNav(snap.activeNav);
      setLegalModal(null);
      scrollToTopInstant();
      return;
    }
    handleBackToCleanHome();
  }, [handleBackToCleanHome, scrollToTopInstant]);

  const openFullPageSection = useCallback(
    (
      view: 'saved' | 'study-tools' | 'request-note' | 'legal' | 'results',
      options?: {
        legalTab?: Exclude<LegalModalType, null>;
        preserveBack?: boolean;
        resetResultFilters?: boolean;
      }
    ) => {
      if (options?.preserveBack) {
        subPageReturnRef.current = {
          filters,
          activeCategoryAction,
          activeSectionView,
          schoolMaterialType,
          trackMaterialType,
          activeNav,
        };
      } else {
        subPageReturnRef.current = null;
      }

      if (options?.resetResultFilters) {
        setResultCategoryFilter('All');
        setResultBoardFilter('All');
        setResultClassFilter('All');
        setResultYearFilter('All');
        setResultSearchQuery('');
      }

      setDrawerOpen(false);
      setFilters(INITIAL_FILTERS);
      setSchoolMaterialType('All');
      setTrackMaterialType('All');
      setActiveCategoryAction(null);
      setLegalModal(view === 'legal' ? options?.legalTab ?? 'privacy' : null);
      setActiveSectionView(view);
      setActiveNav(view === 'results' ? 'results' : 'home');
      scrollToTopInstant();
    },
    [
      activeCategoryAction,
      activeNav,
      activeSectionView,
      filters,
      schoolMaterialType,
      scrollToTopInstant,
      trackMaterialType,
    ]
  );

  const handleApplyContextFilter = useCallback(
    (partial: Partial<FilterState>) => {
      closeMaterialViewer();
      subPageReturnRef.current = null;
      setLegalModal(null);
      setActiveSectionView(null);
      setSchoolMaterialType('All');
      setTrackMaterialType('All');
      if (partial.category === 'School') setActiveCategoryAction('school');
      else if (partial.category === 'Entrance') setActiveCategoryAction('entrance');
      else if (partial.category === 'Govt Jobs') setActiveCategoryAction('govt');
      else if (partial.category === 'College') setActiveCategoryAction('college');
      else setActiveCategoryAction(null);
      setFilters({
        ...INITIAL_FILTERS,
        ...partial,
      });
      scrollToTopInstant();
    },
    [closeMaterialViewer, scrollToTopInstant]
  );

  const handleLaunchRecommendedQuiz = useCallback(
    (quizRec: QuizRecommendationItem) => {
      closeMaterialViewer();
      subPageReturnRef.current = null;
      setLegalModal(null);
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('mock-tests');
      setActiveSectionView('quiz');
      setActiveNav('quiz');
      setQuizLaunchPreset({
        examGroup: quizRec.examGroup,
        examTrack: quizRec.examTrack,
        subject: quizRec.subject,
        nonce: Date.now(),
      });
      scrollToTopInstant();
    },
    [closeMaterialViewer, scrollToTopInstant]
  );

  const handleOpenRequestNoteModal = useCallback(
    (prefill?: RequestNotePrefill, preserveBack = true) => {
      setRequestNotePrefill(prefill ?? null);
      openFullPageSection('request-note', { preserveBack });
    },
    [openFullPageSection]
  );

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSaveCa = (id: string) => {
    setSavedCaIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStartCaQuiz = () => {
    subPageReturnRef.current = null;
    setLegalModal(null);
    setFilters(INITIAL_FILTERS);
    setActiveCategoryAction('mock-tests');
    setActiveSectionView('quiz');
    setActiveNav('quiz');
    setQuizLaunchPreset({
      examGroup: 'Competitive & Govt Exams',
      examTrack: 'All',
      subject: 'Current Affairs',
      maxQuestions: 5,
      nonce: Date.now(),
    });
    scrollToTopInstant();
  };

  // === Navigation Handlers ===
  const handleNavbarNavigate = (target: NavTarget) => {
    subPageReturnRef.current = null;
    setLegalModal(null);
    setActiveNav(target);
    if (target === 'home') {
      handleBackToCleanHome();
      return;
    }
    if (target === 'school') {
      handleCategorySelect('school');
      return;
    }
    if (target === 'materials') {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction(null);
      setActiveSectionView('materials');
      scrollToTopInstant();
      return;
    }
    if (target === 'results') {
      openFullPageSection('results', { resetResultFilters: true });
      return;
    }
    if (target === 'current-affairs') {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction(null);
      setActiveSectionView('current-affairs');
      scrollToTopInstant();
      return;
    }
    if (target === 'lab') {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('mathematics');
      setActiveSectionView('lab');
      setLabTab('graph');
      setLabLaunchPreset({
        subject: null,
        motive: null,
        schoolClass: null,
        collegeYear: null,
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }
    if (target === 'quiz') {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('mock-tests');
      setActiveSectionView('quiz');
      scrollToTopInstant();
      return;
    }
    if (target === 'official') {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction(null);
      setActiveSectionView('official');
      scrollToTopInstant();
    }
  };

  const handleCategorySelect = (catId: CategoryActionId) => {
    subPageReturnRef.current = null;
    setLegalModal(null);
    setSchoolMaterialType('All');
    setTrackMaterialType('All');
    setActiveCategoryAction(catId);
    if (catId === 'mock-tests') {
      setFilters(INITIAL_FILTERS);
      setActiveSectionView('quiz');
      setActiveNav('quiz');
      scrollToTopInstant();
      return;
    }

    setActiveSectionView(null);
    const next: FilterState = { ...INITIAL_FILTERS };
    if (catId === 'school') {
      next.category = 'School';
      setActiveNav('school');
    } else if (catId === 'entrance') {
      next.category = 'Entrance';
      setActiveNav('materials');
    } else if (catId === 'govt') {
      next.category = 'Govt Jobs';
      setActiveNav('materials');
    } else if (catId === 'college') {
      next.category = 'College';
      setActiveNav('materials');
    } else if (catId === 'mathematics') {
      next.subject = 'Mathematics';
      setActiveNav('materials');
    } else if (catId === 'science') {
      next.subject = 'Science';
      setActiveNav('materials');
    } else if (catId === 'gk') {
      next.subject = 'General Knowledge';
      setActiveNav('materials');
    }

    setFilters(next);
    scrollToTopInstant();
  };

  // === Admin & Student CRUD Handlers ===
  const handleGoogleAdminSignInFromDashboard = async (): Promise<{
    ok: boolean;
    reason?: string;
  }> => {
    try {
      const result = await signInAdminWithGoogle();
      if (result.mode === 'redirect') {
        return { ok: true };
      }
      if (isAuthorizedAdminUser(result.credential.user)) {
        setIsFirebaseAdminReady(true);
        return { ok: true };
      }
      await signOut(auth).catch(() => undefined);
      setIsFirebaseAdminReady(false);
      setIsAdminAuthenticated(false);
      setAdminAuthError(UNAUTHORIZED_ADMIN_ERROR);
      setAdminLoginOpen(true);
      return {
        ok: false,
        reason: UNAUTHORIZED_ADMIN_ERROR,
      };
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      return {
        ok: false,
        reason:
          code === 'auth/popup-closed-by-user'
            ? 'Google sign-in popup was closed.'
            : 'Google Admin sign-in failed. Please try again.',
      };
    }
  };

  const handleSaveMaterial = async (item: StudyMaterial, isEdit: boolean) => {
    if (!isFirebaseAdminReady || !auth.currentUser) {
      throw new Error(
        'permission-denied: Please sign in with your authorized Google Admin account to publish or update study_materials in Firestore.'
      );
    }

    let saved: StudyMaterial;
    try {
      saved = await saveStudyMaterialToFirestore(item, isEdit);
    } catch (error) {
      throw error;
    }

    const now = Date.now();
    const autoNotifId = `notif-mat-${saved.id}`;
    const autoTitle =
      saved.resourceType === 'Syllabus & Blueprint'
        ? `New Syllabus added: ${saved.title}`
        : `New Syllabus/Note added: ${saved.title}`;

    if (!isEdit) {
      const autoNotification: LiveNotificationItem = {
        id: autoNotifId,
        title: autoTitle,
        tag: 'Study Material',
        targetCategory: saved.category,
        date: formatLocalDateYmd(now),
        linkUrl: isSafeHttpUrl(saved.pdfUrl) ? saved.pdfUrl : undefined,
        actionLabel: saved.pdfUrl ? 'Open PDF' : 'Read Notes',
        materialId: saved.id,
        publishedToBell: true,
        showInTrending: true,
        trendingBadge: 'STUDY MATERIAL',
        trendingOrder: 1,
        expiryDuration: '7d',
        createdAt: now,
        expiresAt: computeExpiresAt('7d', now),
        isUserAdded: true,
      };
      try {
        await saveNotificationToFirestore(autoNotification, false);
        setReadNotificationIds((prev) => prev.filter((rid) => rid !== autoNotifId));
      } catch (err) {
        setFirestoreBannerError(
          extractFirestoreErrorMessage(err, 'Saved material, but could not sync notification alert.')
        );
      }
    } else {
      const matched = liveNotifications.filter(
        (n) => n.id === autoNotifId || n.materialId === saved.id
      );
      for (const n of matched) {
        try {
          await saveNotificationToFirestore(
            {
              ...n,
              title: n.id === autoNotifId ? autoTitle : n.title,
              targetCategory: saved.category,
              linkUrl: isSafeHttpUrl(saved.pdfUrl) ? saved.pdfUrl : n.linkUrl,
              actionLabel: saved.pdfUrl ? 'Open PDF' : 'Read Notes',
            },
            true
          );
        } catch (err) {
          setFirestoreBannerError(
            extractFirestoreErrorMessage(err, 'Updated material, but linked alert sync failed.')
          );
        }
      }
    }

    return saved;
  };

  const handleViewMaterialOnSite = useCallback((material: StudyMaterial) => {
    setIsAdminAuthenticated(false);
    setActiveSectionView(null);
    setActiveCategoryAction(null);
    setLabLaunchPreset(null);
    setComputerHubLaunchPreset(null);
    setLegalModal(null);
    setDrawerOpen(false);
    setPreviewMaterial(null);
    setActiveReaderSession(null);
    setFilters({
      ...INITIAL_FILTERS,
      category: material.category,
      scope: material.scope,
      boardOrExam: material.boardOrExam,
      classLevel: material.classLevel !== 'N/A' ? material.classLevel : 'All',
      stream: material.stream ?? 'All',
      university: material.university ?? 'All',
      collegeGroup: material.collegeGroup ?? 'All',
      collegeTrack: material.collegeTrack ?? 'All',
      yearSemester: material.yearSemester ?? 'All',
      govtType: material.govtType ?? 'All',
      govtState: material.govtState ?? 'All',
      jobGroup: material.jobGroup ?? 'All',
      govtPost: material.govtPost ?? 'All',
      subject: material.subject,
      resourceType: material.resourceType,
    });
    setActiveNav('materials');
    scrollToTopInstant();
  }, [scrollToTopInstant]);

  const handleDeleteMaterial = async (id: string) => {
    if (!isFirebaseAdminReady || !auth.currentUser) {
      throw new Error(
        'permission-denied: Please sign in with your authorized Google Admin account to delete documents from Firestore study_materials.'
      );
    }

    const target = materials.find((m) => m.id === id);
    const remaining = materials.filter((m) => m.id !== id);
    try {
      await deleteStudyMaterialFromFirestore(id);
    } catch (error) {
      throw error;
    }

    if (
      target?.pdfUrl &&
      isIdbPdfUrl(target.pdfUrl) &&
      !remaining.some((m) => m.pdfUrl === target.pdfUrl)
    ) {
      void deletePdfFromIndexedDb(target.pdfUrl);
    }
    const autoNotifId = `notif-mat-${id}`;
    setBookmarks((prev) => prev.filter((b) => b !== id));
    const linkedNotifs = liveNotifications.filter(
      (n) => n.id === autoNotifId || n.materialId === id
    );
    for (const linked of linkedNotifs) {
      void deleteNotificationFromFirestore(linked.id).catch(() => undefined);
    }
    setReadNotificationIds((prev) => prev.filter((rid) => rid !== autoNotifId));
  };

  const assertAdminSignedIn = (collectionLabel: string) => {
    if (!isFirebaseAdminReady || !auth.currentUser) {
      throw new Error(
        `permission-denied: Please sign in with your authorized Google Admin account to update ${collectionLabel} in Firestore.`
      );
    }
  };

  const handleSaveQuiz = async (quiz: QuizQuestion, isEdit: boolean) => {
    assertAdminSignedIn('quizzes');
    await saveQuizToFirestore(quiz, isEdit);
  };

  const handleBulkAddQuizzes = async (newQuizzes: QuizQuestion[]) => {
    assertAdminSignedIn('quizzes');
    await syncQuizzesBatchToFirestore(newQuizzes);
  };

  const handleDeleteQuiz = async (id: string) => {
    assertAdminSignedIn('quizzes');
    await deleteQuizFromFirestore(id);
  };

  const handleClearAllQuizzes = async () => {
    assertAdminSignedIn('quizzes');
    await clearAllQuizzesInFirestore(quizzes.map((q) => q.id));
  };

  const handleAddNotice = async (notice: NoticeItem) => {
    assertAdminSignedIn('notices');
    await saveNoticeToFirestore(notice, false);
  };

  const handleToggleNotice = async (id: string) => {
    assertAdminSignedIn('notices');
    const target = notices.find((n) => n.id === id);
    if (!target) return;
    await toggleNoticeActiveInFirestore(id, !target.active);
  };

  const handleDeleteNotice = async (id: string) => {
    assertAdminSignedIn('notices');
    await deleteNoticeFromFirestore(id);
  };

  const handleClearAllNotices = async () => {
    assertAdminSignedIn('notices');
    await clearAllNoticesInFirestore(notices.map((n) => n.id));
  };

  const handleSaveLiveNotification = async (item: LiveNotificationItem, isEdit: boolean) => {
    assertAdminSignedIn('notifications');
    const order =
      isEdit && typeof item.trendingOrder === 'number' && item.trendingOrder > 0
        ? item.trendingOrder
        : 1;
    await saveNotificationToFirestore({ ...item, trendingOrder: order }, isEdit);
    if (!isEdit) {
      setReadNotificationIds((prev) => prev.filter((rid) => rid !== item.id));
    }
  };

  const handleToggleLiveNotificationBell = async (id: string) => {
    assertAdminSignedIn('notifications');
    const target = liveNotifications.find((n) => n.id === id);
    if (!target) return;
    await updateNotificationFieldsInFirestore(id, {
      publishedToBell: !target.publishedToBell,
    });
  };

  const handleToggleLiveNotificationTrending = async (id: string) => {
    assertAdminSignedIn('notifications');
    const target = liveNotifications.find((n) => n.id === id);
    if (!target) return;
    const now = Date.now();
    const nextShow = !(target.showInTrending !== false);
    if (nextShow && isTrendingExpired(target, now)) {
      const dur = target.expiryDuration ?? '72h';
      await updateNotificationFieldsInFirestore(id, {
        showInTrending: true,
        expiresAt: computeExpiresAt(dur, now),
      });
      return;
    }
    await updateNotificationFieldsInFirestore(id, { showInTrending: nextShow });
  };

  const handleReorderLiveNotification = async (id: string, direction: 'up' | 'down') => {
    assertAdminSignedIn('notifications');
    const idx = liveNotifications.findIndex((n) => n.id === id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= liveNotifications.length) return;
    const next = [...liveNotifications];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    await reorderNotificationsInFirestore(
      next.map((entry, index) => ({ id: entry.id, trendingOrder: index + 1 }))
    );
  };

  const handleRenewLiveNotificationTimer = async (
    id: string,
    duration: TrendingExpiryDuration
  ) => {
    assertAdminSignedIn('notifications');
    const now = Date.now();
    await updateNotificationFieldsInFirestore(id, {
      showInTrending: true,
      expiryDuration: duration,
      expiresAt: computeExpiresAt(duration, now),
    });
  };

  const handleDeleteLiveNotification = async (id: string) => {
    assertAdminSignedIn('notifications');
    await deleteNotificationFromFirestore(id);
    setReadNotificationIds((prev) => prev.filter((rid) => rid !== id));
  };

  const handleClearAllLiveNotifications = async () => {
    assertAdminSignedIn('notifications');
    await clearAllNotificationsInFirestore(liveNotifications.map((n) => n.id));
    setReadNotificationIds([]);
  };

  const handleMarkNotificationRead = (id: string) => {
    setReadNotificationIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleMarkAllNotificationsRead = () => {
    const allIds = liveNotifications.map((n) => n.id);
    setReadNotificationIds((prev) => Array.from(new Set([...prev, ...allIds])));
  };

  const handleNotificationAction = (item: LiveNotificationItem) => {
    if (item.materialId) {
      const matched = materials.find((m) => m.id === item.materialId);
      if (matched) {
        openMaterialViewer(matched);
        return;
      }
    }
    openPostDetail({ kind: 'notification', item });
  };

  const handleSelectTrendingSlot = (slot: TrendingSlotEntry) => {
    if (slot.target.kind === 'material') {
      openMaterialViewer(slot.target.item);
      return;
    }
    if (slot.target.kind === 'result') {
      openPostDetail({ kind: 'result', item: slot.target.item });
      return;
    }
    handleNotificationAction(slot.target.item);
  };

  // Context terms for search-matched priority inside the 6-slot Trending Updates Panel
  const trendingContextTerms = useMemo(() => {
    const terms: string[] = [];
    if (filters.search.trim()) terms.push(filters.search.trim());
    if (filters.boardOrExam !== 'All') terms.push(filters.boardOrExam);
    if (filters.classLevel !== 'All') terms.push(filters.classLevel);
    if (filters.subject !== 'All') terms.push(filters.subject);
    if (filters.category !== 'All') terms.push(filters.category);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qParam = params.get('q') || params.get('search') || params.get('topic');
      if (qParam) terms.push(qParam);
    }
    terms.push(...recentSearches);
    return terms;
  }, [
    filters.search,
    filters.boardOrExam,
    filters.classLevel,
    filters.subject,
    filters.category,
    recentSearches,
  ]);

  const trendingResolution = useMemo(
    () =>
      resolveSixTrendingSlots({
        liveNotifications,
        results,
        materials,
        contextTerms: trendingContextTerms,
        nowMs: trendingNowMs,
        maxSlots: trendingExpanded
          ? Math.max(24, materials.length + liveNotifications.length + results.length)
          : 7,
      }),
    [
      liveNotifications,
      results,
      materials,
      trendingContextTerms,
      trendingNowMs,
      trendingExpanded,
    ]
  );

  const handleSaveResult = async (item: ExamResultItem, isEdit: boolean) => {
    assertAdminSignedIn('results');
    await saveResultToFirestore(item, isEdit);
  };

  const handleDeleteResult = async (id: string) => {
    assertAdminSignedIn('results');
    await deleteResultFromFirestore(id);
  };

  const handleClearAllResults = async () => {
    assertAdminSignedIn('results');
    await clearAllResultsInFirestore(results.map((r) => r.id));
  };

  const handleSaveCurrentAffairs = async (item: CurrentAffairsItem, isEdit: boolean) => {
    assertAdminSignedIn('current_affairs');
    await saveCurrentAffairsToFirestore(item, isEdit);
  };

  const handleDeleteCurrentAffairs = async (id: string) => {
    assertAdminSignedIn('current_affairs');
    await deleteCurrentAffairsFromFirestore(id);
    setSavedCaIds((prev) => prev.filter((cid) => cid !== id));
  };

  const handleClearAllCurrentAffairs = async () => {
    assertAdminSignedIn('current_affairs');
    await clearAllCurrentAffairsInFirestore(currentAffairs.map((c) => c.id));
    setSavedCaIds([]);
  };

  const handleSubmitNoteRequest = async (req: NoteRequestItem) => {
    await createNoteRequestInFirestore(req);
  };

  const handleToggleRequestStatus = async (id: string) => {
    assertAdminSignedIn('note_requests');
    const target = noteRequests.find((r) => r.id === id);
    if (!target) return;
    const nextStatus: NoteRequestItem['status'] =
      target.status === 'Pending' ? 'Fulfilled' : 'Pending';
    await updateNoteRequestStatusInFirestore(id, nextStatus);
  };

  const handleDeleteRequest = async (id: string) => {
    assertAdminSignedIn('note_requests');
    await deleteNoteRequestFromFirestore(id);
  };

  const handleSaveGraph = async (graph: InteractiveGraphItem, isEdit: boolean) => {
    assertAdminSignedIn('custom_graphs');
    await saveCustomGraphToFirestore(graph, isEdit);
  };

  const handleDeleteGraph = async (id: string) => {
    assertAdminSignedIn('custom_graphs');
    await deleteCustomGraphFromFirestore(id);
  };

  const handleSaveComputerGuide = async (guide: ComputerSkillGuide, isEdit: boolean) => {
    assertAdminSignedIn('computer_guides');
    if (!firestoreHasComputerGuidesRef.current) {
      const merged = isEdit
        ? computerGuides.map((g) => (g.id === guide.id ? guide : g))
        : [guide, ...computerGuides];
      await Promise.all([
        markComputerGuidesInitializedInFirestore(),
        syncComputerGuidesBatchToFirestore(merged),
      ]);
      firestoreHasComputerGuidesRef.current = true;
      firestoreComputerGuidesReadyRef.current = true;
      setComputerGuides(merged);
      return;
    }
    await markComputerGuidesInitializedInFirestore();
    await saveComputerGuideToFirestore(guide, isEdit);
  };

  const handleDeleteComputerGuide = async (id: string) => {
    assertAdminSignedIn('computer_guides');
    if (!firestoreHasComputerGuidesRef.current) {
      const remaining = computerGuides.filter((g) => g.id !== id);
      await markComputerGuidesInitializedInFirestore();
      if (remaining.length > 0) {
        await syncComputerGuidesBatchToFirestore(remaining);
      }
      firestoreHasComputerGuidesRef.current = true;
      firestoreComputerGuidesReadyRef.current = true;
      setComputerGuides(remaining);
      return;
    }
    await markComputerGuidesInitializedInFirestore();
    await deleteComputerGuideFromFirestore(id);
  };

  const handleUpdateAdSenseConfig = async (config: AdSenseConfig) => {
    assertAdminSignedIn('adsense_config');
    const saved = await saveAdSenseConfigToFirestore(config);
    setAdsenseConfig(saved);
  };

  const handleSaveSiteSettings = async (nextSettings: SiteVisibilitySettings) => {
    assertAdminSignedIn('site_settings');
    const saved = await saveSiteSettingsToFirestore(nextSettings);
    setSiteSettings(saved);
    setShowEmptySections(!saved.hideEmptySections);
  };

  const handleToggleShowEmptySections = async (enabled: boolean) => {
    await handleSaveSiteSettings({
      ...siteSettings,
      hideEmptySections: !enabled,
    });
  };

  const handleOpenComputerHub = (preset?: {
    query?: string;
    guideId?: string;
    topicName?: string;
  }) => {
    const allowedGuideId =
      preset?.guideId && !hiddenItemIdSet.has(preset.guideId) ? preset.guideId : undefined;
    setFilters(INITIAL_FILTERS);
    setActiveCategoryAction(null);
    setSchoolMaterialType('All');
    setTrackMaterialType('All');
    setActiveSectionView('computer-hub');
    setActiveNav('home');
    setComputerHubLaunchPreset({
      query: preset?.query,
      guideId: allowedGuideId,
      topicName: preset?.topicName,
      nonce: Date.now(),
    });
    scrollToTopInstant();
  };

  const handleImportBackup = async (data: {
    materials: StudyMaterial[];
    quizzes: QuizQuestion[];
    notices: NoticeItem[];
    results: ExamResultItem[];
    currentAffairs: CurrentAffairsItem[];
    noteRequests: NoteRequestItem[];
    liveNotifications: LiveNotificationItem[];
    customGraphs?: InteractiveGraphItem[];
    computerGuides?: ComputerSkillGuide[];
    adsenseConfig?: AdSenseConfig;
    siteSettings?: SiteVisibilitySettings;
  }): Promise<{
    succeeded: Array<{ label: string; count: number }>;
    failed: Array<{ label: string; error: string }>;
  }> => {
    assertAdminSignedIn('Firestore backup collections');

    const tasks: Array<{ label: string; count: number; run: () => Promise<unknown> }> = [];
    if (data.materials.length > 0) {
      tasks.push({
        label: 'Study Materials',
        count: data.materials.length,
        run: () => syncMaterialsBatchToFirestore(data.materials),
      });
    }
    if (data.quizzes.length > 0) {
      tasks.push({
        label: 'Practice Quizzes',
        count: data.quizzes.length,
        run: () => syncQuizzesBatchToFirestore(data.quizzes),
      });
    }
    if (data.notices.length > 0) {
      tasks.push({
        label: 'Ticker Notices',
        count: data.notices.length,
        run: () => syncNoticesBatchToFirestore(data.notices),
      });
    }
    if (data.results.length > 0) {
      tasks.push({
        label: 'Exam Results',
        count: data.results.length,
        run: () => syncResultsBatchToFirestore(data.results),
      });
    }
    if (data.currentAffairs.length > 0) {
      tasks.push({
        label: 'Current Affairs',
        count: data.currentAffairs.length,
        run: () => syncCurrentAffairsBatchToFirestore(data.currentAffairs),
      });
    }
    if (data.liveNotifications.length > 0) {
      tasks.push({
        label: 'Live Notifications',
        count: data.liveNotifications.length,
        run: () => syncNotificationsBatchToFirestore(data.liveNotifications),
      });
    }
    if (data.noteRequests.length > 0) {
      tasks.push({
        label: 'Note Requests',
        count: data.noteRequests.length,
        run: () => syncNoteRequestsBatchToFirestore(data.noteRequests),
      });
    }
    if (Array.isArray(data.customGraphs) && data.customGraphs.length > 0) {
      tasks.push({
        label: 'Custom Graphs',
        count: data.customGraphs.length,
        run: () => syncCustomGraphsBatchToFirestore(data.customGraphs!),
      });
    }
    if (Array.isArray(data.computerGuides) && data.computerGuides.length > 0) {
      tasks.push({
        label: 'Computer Guides',
        count: data.computerGuides.length,
        run: async () => {
          const written = await syncComputerGuidesBatchToFirestore(data.computerGuides!);
          firestoreHasComputerGuidesRef.current = true;
          return written;
        },
      });
    }
    if (data.adsenseConfig && typeof data.adsenseConfig === 'object') {
      tasks.push({
        label: 'AdSense Config',
        count: 1,
        run: () => saveAdSenseConfigToFirestore(data.adsenseConfig!),
      });
    }
    if (data.siteSettings && typeof data.siteSettings === 'object') {
      tasks.push({
        label: 'Site Visibility Settings',
        count: 1,
        run: async () => {
          const saved = await saveSiteSettingsToFirestore(data.siteSettings!);
          setSiteSettings(saved);
          setShowEmptySections(!saved.hideEmptySections);
          return saved;
        },
      });
    }

    const settled = await Promise.allSettled(tasks.map((t) => t.run()));
    const succeeded: Array<{ label: string; count: number }> = [];
    const failed: Array<{ label: string; error: string }> = [];

    settled.forEach((outcome, index) => {
      const task = tasks[index];
      if (outcome.status === 'fulfilled') {
        succeeded.push({ label: task.label, count: task.count });
      } else {
        failed.push({
          label: task.label,
          error: extractFirestoreErrorMessage(
            outcome.reason,
            `Failed to import ${task.label} to Firestore.`
          ),
        });
      }
    });

    if (!failed.some((f) => f.label === 'Live Notifications')) {
      setReadNotificationIds((prev) =>
        prev.filter((rid) => data.liveNotifications.some((n) => n.id === rid))
      );
    }

    if (succeeded.length === 0 && failed.length > 0) {
      throw new Error(failed.map((f) => `${f.label}: ${f.error}`).join(' | '));
    }

    return { succeeded, failed };
  };

  const handleResetDefaults = async () => {
    assertAdminSignedIn('default catalog');
    const [quizRestoreRes] = await Promise.all([
      restoreDefaultQuizzesInFirestore(DEFAULT_QUIZZES),
      syncNoticesBatchToFirestore(DEFAULT_NOTICES),
      syncNotificationsBatchToFirestore(DEFAULT_LIVE_NOTIFICATIONS),
      syncResultsBatchToFirestore(DEFAULT_RESULTS),
      syncCurrentAffairsBatchToFirestore(DEFAULT_CURRENT_AFFAIRS),
      syncComputerGuidesBatchToFirestore(DEFAULT_COMPUTER_GUIDES),
    ]);
    firestoreHasComputerGuidesRef.current = true;
    setReadNotificationIds([]);
    return { skippedEditedQuizzes: quizRestoreRes.skippedEdited };
  };

  const handleOpenClassGraphs = (
    classLevel: string,
    subject?: string,
    stream?: 'All' | AcademicStream
  ) => {
    const subjLower = (subject ?? '').trim().toLowerCase();

    if (subjLower.includes('geo')) {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('science');
      setActiveSectionView('lab');
      setLabTab('science');
      setActiveNav('lab');
      setLabLaunchPreset({
        diagramCategory: 'geography',
        geoMotive: 'school',
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }

    if (subjLower.includes('bio') || subjLower === 'science') {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('science');
      setActiveSectionView('lab');
      setLabTab('science');
      setActiveNav('lab');
      setLabLaunchPreset({
        diagramCategory: subjLower.includes('bio') ? 'human-anatomy' : null,
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }

    const graphClasses: GraphSchoolClass[] = ['Class 9', 'Class 10', 'Class 11', 'Class 12'];
    if (graphClasses.includes(classLevel as GraphSchoolClass)) {
      const preferredSubject = subjLower.includes('math')
        ? 'mathematics'
        : subjLower.includes('econ') || subjLower.includes('social')
          ? 'economics'
          : stream === 'Commerce' || stream === 'Arts'
            ? 'economics'
            : 'mathematics';
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('mathematics');
      setActiveSectionView('lab');
      setLabTab('graph');
      setActiveNav('lab');
      setLabLaunchPreset({
        subject: preferredSubject,
        motive: 'school',
        schoolClass: classLevel as GraphSchoolClass,
        collegeYear: null,
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }

    setFilters(INITIAL_FILTERS);
    setActiveCategoryAction('science');
    setActiveSectionView('lab');
    setLabTab('science');
    setActiveNav('lab');
    setLabLaunchPreset({
      diagramCategory: null,
      nonce: Date.now(),
    });
    scrollToTopInstant();
  };

  const handleOpenCollegeSubjectGraphs = (subjectName: string, _courseName: string) => {
    const s = subjectName.toLowerCase();
    if (
      s.includes('econ') ||
      s.includes('commerce') ||
      s.includes('finance') ||
      s.includes('business') ||
      s.includes('account') ||
      s.includes('stat')
    ) {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('mathematics');
      setActiveSectionView('lab');
      setLabTab('graph');
      setActiveNav('lab');
      setLabLaunchPreset({
        subject: 'economics',
        motive: 'college',
        schoolClass: null,
        collegeYear: null,
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }

    if (s.includes('math') || s.includes('calculus') || s.includes('algebra')) {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('mathematics');
      setActiveSectionView('lab');
      setLabTab('graph');
      setActiveNav('lab');
      setLabLaunchPreset({
        subject: 'mathematics',
        motive: 'college',
        schoolClass: null,
        collegeYear: null,
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }

    if (s.includes('geo')) {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('science');
      setActiveSectionView('lab');
      setLabTab('science');
      setActiveNav('lab');
      setLabLaunchPreset({
        diagramCategory: 'geography',
        geoMotive: 'college',
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }

    if (
      s.includes('bio') ||
      s.includes('botany') ||
      s.includes('zoology') ||
      s.includes('anatomy') ||
      s.includes('physio') ||
      s.includes('medical')
    ) {
      setFilters(INITIAL_FILTERS);
      setActiveCategoryAction('science');
      setActiveSectionView('lab');
      setLabTab('science');
      setActiveNav('lab');
      setLabLaunchPreset({
        diagramCategory: 'human-anatomy',
        nonce: Date.now(),
      });
      scrollToTopInstant();
      return;
    }

    if (s.includes('phys') || s.includes('chem') || s.includes('science')) {
      setActiveCategoryAction('science');
      setActiveSectionView(null);
      setFilters({ ...INITIAL_FILTERS, subject: 'Science' });
      scrollToTopInstant();
      return;
    }

    setFilters(INITIAL_FILTERS);
    setActiveCategoryAction('mathematics');
    setActiveSectionView('lab');
    setLabTab('graph');
    setActiveNav('lab');
    setLabLaunchPreset({
      subject: 'economics',
      motive: 'college',
      schoolClass: null,
      collegeYear: null,
      nonce: Date.now(),
    });
    scrollToTopInstant();
  };

  // === Universal Step-by-Step Back & Browser/Mobile Hardware Back Button Support ===
  const isDedicatedViewActive = Boolean(
    activeCategoryAction !== null ||
      activeSectionView !== null ||
      filters.category !== 'All' ||
      activeFilterCount > 0
  );

  // Adaptive Navbar: observe Hero Search visibility so navbar magnifying glass hides at top & reveals on scroll
  useEffect(() => {
    if (isAdminAuthenticated || isDedicatedViewActive) return;
    const el = heroSearchRef.current;
    if (!el) return;

    const updateVisibility = () => {
      const rect = el.getBoundingClientRect();
      setHeroSearchVisible(rect.bottom > 56);
    };

    updateVisibility();

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setHeroSearchVisible(entry.isIntersecting);
          }
        },
        {
          threshold: 0,
          rootMargin: '-56px 0px 0px 0px',
        }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, [isAdminAuthenticated, isDedicatedViewActive]);

  const isAnyOverlayOpen = Boolean(
    activeReaderSession ||
      previewMaterial ||
      activePostDetail ||
      adminLoginOpen ||
      drawerOpen
  );

  const isInNavigableSubView = isDedicatedViewActive || isAnyOverlayOpen;

  const handleUniversalStepBackRef = useRef<() => boolean>(() => false);

  handleUniversalStepBackRef.current = () => {
    if (activeReaderSession) {
      closeChapterReader();
      return isDedicatedViewActive;
    }
    if (previewMaterial) {
      closeMaterialViewer();
      return isDedicatedViewActive;
    }
    if (activePostDetail) {
      closePostDetail();
      return isDedicatedViewActive;
    }
    if (adminLoginOpen) {
      setAdminLoginOpen(false);
      return isDedicatedViewActive;
    }
    if (drawerOpen) {
      setDrawerOpen(false);
      return isDedicatedViewActive;
    }
    if (
      activeSectionView === 'saved' ||
      activeSectionView === 'study-tools' ||
      activeSectionView === 'request-note' ||
      activeSectionView === 'legal' ||
      activeSectionView === 'results'
    ) {
      const hadSnap = Boolean(subPageReturnRef.current);
      handleReturnFromSubPage();
      return hadSnap;
    }
    if (childStepBackRef.current && childStepBackRef.current()) {
      scrollToTopInstant();
      return true;
    }

    if (filters.category === 'School') {
      if (schoolMaterialType !== 'All') {
        setSchoolMaterialType('All');
        scrollToTopInstant();
        return true;
      }
      if (filters.subject !== 'All') {
        setFilters((prev) => ({ ...prev, subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.stream !== 'All') {
        setFilters((prev) => ({ ...prev, stream: 'All', subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.medium !== 'All') {
        setFilters((prev) => ({ ...prev, medium: 'All', stream: 'All', subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.boardOrExam !== 'All') {
        setFilters((prev) => ({
          ...prev,
          boardOrExam: 'All',
          medium: 'All',
          stream: 'All',
          subject: 'All',
        }));
        scrollToTopInstant();
        return true;
      }
      if (filters.classLevel !== 'All') {
        setFilters((prev) => ({
          ...prev,
          classLevel: 'All',
          boardOrExam: 'All',
          medium: 'All',
          stream: 'All',
          subject: 'All',
        }));
        scrollToTopInstant();
        return true;
      }
      handleBackToCleanHome();
      return false;
    }

    if (filters.category === 'Entrance') {
      if (filters.subject !== 'All') {
        setFilters((prev) => ({ ...prev, subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.stream !== 'All') {
        setFilters((prev) => ({ ...prev, stream: 'All', subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (trackMaterialType !== 'All') {
        setTrackMaterialType('All');
        setFilters((prev) => ({ ...prev, subject: 'All', stream: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.boardOrExam !== 'All') {
        setFilters((prev) => ({ ...prev, boardOrExam: 'All', stream: 'All', subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      handleBackToCleanHome();
      return false;
    }

    if (filters.category === 'Govt Jobs') {
      if (filters.subject !== 'All') {
        setFilters((prev) => ({ ...prev, subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (trackMaterialType !== 'All') {
        setTrackMaterialType('All');
        setFilters((prev) => ({ ...prev, subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.govtState !== 'All') {
        setFilters((prev) => ({ ...prev, govtState: 'All', subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.govtPost !== 'All') {
        setFilters((prev) => ({ ...prev, govtPost: 'All', govtState: 'All', subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.boardOrExam !== 'All' || filters.govtType !== 'All') {
        setFilters((prev) => ({
          ...prev,
          govtType: 'All',
          govtState: 'All',
          jobGroup: 'All',
          govtPost: 'All',
          boardOrExam: 'All',
          subject: 'All',
        }));
        scrollToTopInstant();
        return true;
      }
      handleBackToCleanHome();
      return false;
    }

    if (filters.category === 'College') {
      if (trackMaterialType !== 'All' || filters.resourceType !== 'All') {
        setTrackMaterialType('All');
        setFilters((prev) => ({ ...prev, resourceType: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.yearSemester !== 'All') {
        setFilters((prev) => ({ ...prev, yearSemester: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.subject !== 'All') {
        setFilters((prev) => ({ ...prev, subject: 'All', yearSemester: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.medium !== 'All') {
        setFilters((prev) => ({ ...prev, medium: 'All', yearSemester: 'All', subject: 'All' }));
        scrollToTopInstant();
        return true;
      }
      if (filters.collegeTrack !== 'All') {
        setFilters((prev) => ({
          ...prev,
          collegeTrack: 'All',
          medium: 'All',
          yearSemester: 'All',
          subject: 'All',
        }));
        scrollToTopInstant();
        return true;
      }
      if (filters.boardOrExam !== 'All') {
        setFilters((prev) => ({
          ...prev,
          boardOrExam: 'All',
          collegeGroup: 'All',
          collegeTrack: 'All',
          medium: 'All',
          yearSemester: 'All',
          subject: 'All',
        }));
        scrollToTopInstant();
        return true;
      }
      if (filters.university !== 'All') {
        setFilters((prev) => ({
          ...prev,
          university: 'All',
          collegeGroup: 'All',
          collegeTrack: 'All',
          boardOrExam: 'All',
          yearSemester: 'All',
          subject: 'All',
        }));
        scrollToTopInstant();
        return true;
      }
      handleBackToCleanHome();
      return false;
    }

    handleBackToCleanHome();
    return false;
  };

  const [adminInternalCanGoBack, setAdminInternalCanGoBack] = useState(false);
  const adminStepBackRef = useRef<(() => { handled: boolean; hasMore: boolean }) | null>(null);
  const registerAdminBack = useCallback(
    (fn: (() => { handled: boolean; hasMore: boolean }) | null) => {
      adminStepBackRef.current = fn;
    },
    []
  );
  const previewMaterialRef = useRef<StudyMaterial | null>(previewMaterial);
  previewMaterialRef.current = previewMaterial;
  const activeReaderSessionRef = useRef(activeReaderSession);
  activeReaderSessionRef.current = activeReaderSession;
  const adminInternalCanGoBackRef = useRef(adminInternalCanGoBack);
  adminInternalCanGoBackRef.current = adminInternalCanGoBack;
  const hasAdminBackStep = Boolean(
    activeReaderSession || previewMaterial || adminInternalCanGoBack
  );

  // Arm a lightweight browser history entry whenever entering any sub-view (public or Admin) so mobile/browser Back steps cleanly
  useEffect(() => {
    if (isAdminAuthenticated) {
      if (
        hasAdminBackStep &&
        !window.history.state?.studygridAdminTrap &&
        !window.history.state?.itemSlug
      ) {
        window.history.pushState({ studygridAdminTrap: true }, '');
      }
      return;
    }
    if (isInNavigableSubView && !window.history.state?.studygridNavTrap) {
      window.history.pushState({ studygridNavTrap: true }, '');
    }
  }, [isInNavigableSubView, isAdminAuthenticated, hasAdminBackStep]);

  useEffect(() => {
    const onPopState = () => {
      if (isAdminAuthenticated) {
        if (activeReaderSessionRef.current) {
          closeChapterReader();
          if (adminInternalCanGoBackRef.current && !window.history.state?.studygridAdminTrap) {
            window.history.pushState({ studygridAdminTrap: true }, '');
          }
          return;
        }
        if (previewMaterialRef.current) {
          closeMaterialViewer();
          if (adminInternalCanGoBackRef.current && !window.history.state?.studygridAdminTrap) {
            window.history.pushState({ studygridAdminTrap: true }, '');
          }
          return;
        }
        const res = adminStepBackRef.current?.();
        if (res?.handled && res.hasMore) {
          window.history.pushState({ studygridAdminTrap: true }, '');
        }
        return;
      }
      if (!isInNavigableSubView) return;
      const stillInSubView = handleUniversalStepBackRef.current();
      if (stillInSubView) {
        window.history.pushState({ studygridNavTrap: true }, '');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [isInNavigableSubView, isAdminAuthenticated, closeChapterReader, closeMaterialViewer]);

  // Render Dedicated Full-Screen Admin Dashboard when logged in
  if (isAdminAuthenticated) {
    return (
      <ErrorBoundary compact technicalDetails title="Admin Dashboard encountered a display error">
        {firestoreBannerError && (
          <div
            role="alert"
            className="bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-900 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span className="truncate">{firestoreBannerError}</span>
            </div>
            <button
              type="button"
              onClick={() => setFirestoreBannerError(null)}
              aria-label="Dismiss error"
              className="p-1 rounded hover:bg-rose-200/60 dark:hover:bg-rose-900/50 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1324] flex items-center justify-center p-6">
              <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 px-5 py-3.5 text-sm font-semibold text-[#102A56] dark:text-white shadow-xs">
                Loading Admin Panel...
              </div>
            </div>
          }
        >
          <AdminDashboard
            materials={materials}
            quizzes={quizzes}
            notices={notices}
            liveNotifications={liveNotifications}
            results={results}
            currentAffairs={currentAffairs}
            noteRequests={noteRequests}
            customGraphs={customGraphs}
            computerGuides={computerGuides}
            onSaveMaterial={handleSaveMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onPreviewMaterial={openMaterialViewer}
            onViewMaterialOnSite={handleViewMaterialOnSite}
            firebaseAdminEmail={firebaseUser?.email ?? null}
            isFirebaseAdminReady={isFirebaseAdminReady}
            onGoogleAdminSignIn={handleGoogleAdminSignInFromDashboard}
            onSaveQuiz={handleSaveQuiz}
            onBulkAddQuizzes={handleBulkAddQuizzes}
            onDeleteQuiz={handleDeleteQuiz}
            onClearAllQuizzes={handleClearAllQuizzes}
            onAddNotice={handleAddNotice}
            onToggleNotice={handleToggleNotice}
            onDeleteNotice={handleDeleteNotice}
            onClearAllNotices={handleClearAllNotices}
            onSaveLiveNotification={handleSaveLiveNotification}
            onToggleLiveNotificationBell={handleToggleLiveNotificationBell}
            onToggleLiveNotificationTrending={handleToggleLiveNotificationTrending}
            onReorderLiveNotification={handleReorderLiveNotification}
            onRenewLiveNotificationTimer={handleRenewLiveNotificationTimer}
            onDeleteLiveNotification={handleDeleteLiveNotification}
            onClearAllLiveNotifications={handleClearAllLiveNotifications}
            onSaveResult={handleSaveResult}
            onDeleteResult={handleDeleteResult}
            onClearAllResults={handleClearAllResults}
            onSaveCurrentAffairs={handleSaveCurrentAffairs}
            onDeleteCurrentAffairs={handleDeleteCurrentAffairs}
            onClearAllCurrentAffairs={handleClearAllCurrentAffairs}
            onSaveGraph={handleSaveGraph}
            onDeleteGraph={handleDeleteGraph}
            onSaveComputerGuide={handleSaveComputerGuide}
            onDeleteComputerGuide={handleDeleteComputerGuide}
            onToggleRequestStatus={handleToggleRequestStatus}
            onDeleteRequest={handleDeleteRequest}
            onImportBackup={handleImportBackup}
            adsenseConfig={adsenseConfig}
            onUpdateAdSenseConfig={handleUpdateAdSenseConfig}
            siteSettings={siteSettings}
            onSaveSiteSettings={handleSaveSiteSettings}
            showEmptySections={showEmptySections}
            onToggleShowEmptySections={handleToggleShowEmptySections}
            onResetDefaults={handleResetDefaults}
            registerAdminBack={registerAdminBack}
            onAdminBackStateChange={setAdminInternalCanGoBack}
            onLogout={() => {
              setAdminInternalCanGoBack(false);
              setIsAdminAuthenticated(false);
              setIsFirebaseAdminReady(false);
              void signOut(auth).catch(() => undefined);
            }}
          />
        </Suspense>
        <MaterialViewerModal
          ui={ui}
          material={previewMaterial}
          isBookmarked={previewMaterial ? bookmarks.includes(previewMaterial.id) : false}
          onToggleBookmark={handleToggleBookmark}
          onClose={closeMaterialViewer}
        />
        {activeReaderSession && (
          <ChapterWebReader
            ui={ui}
            chapter={activeReaderSession.chapter}
            bookChapters={activeReaderSession.bookChapters}
            isBookmarked={bookmarks.includes(activeReaderSession.chapter.id)}
            onToggleBookmark={handleToggleBookmark}
            onSelectChapter={(ch) =>
              openChapterReader(ch, activeReaderSession.bookChapters)
            }
            onClose={closeChapterReader}
          />
        )}
      </ErrorBoundary>
    );
  }

  const hasActiveResourceQuery = filters.search.trim().length > 0 || activeFilterCount > 0;
  const isSchoolGuidedStepFlow =
    filters.category === 'School' &&
    activeSectionView !== 'materials' &&
    filters.search.trim().length === 0 &&
    filters.resourceType === 'All' &&
    !filters.bookmarkedOnly;
  const isTrackGuidedStepFlow =
    (filters.category === 'Entrance' ||
      filters.category === 'Govt Jobs' ||
      filters.category === 'College') &&
    activeSectionView !== 'materials' &&
    filters.search.trim().length === 0 &&
    filters.resourceType === 'All' &&
    !filters.bookmarkedOnly;
  const isSubjectTrackHubActive =
    (activeCategoryAction === 'mathematics' ||
      activeCategoryAction === 'science' ||
      activeCategoryAction === 'gk') &&
    filters.category === 'All' &&
    activeSectionView !== 'materials' &&
    activeSectionView !== 'lab' &&
    filters.search.trim().length === 0 &&
    filters.resourceType === 'All' &&
    !filters.bookmarkedOnly;
  const isSchoolBookShelfMode =
    isSchoolGuidedStepFlow &&
    filters.subject !== 'All' &&
    (schoolMaterialType === 'books' || schoolMaterialType === 'notes');
  const hasSchoolDynamicBooks =
    isSchoolBookShelfMode && filteredMaterials.some((m) => Boolean(m.bookTitle?.trim()));
  const hasEntranceSubjectStep =
    isTrackGuidedStepFlow &&
    filters.category === 'Entrance' &&
    filters.boardOrExam !== 'All' &&
    trackMaterialType !== 'All' &&
    trackMaterialType !== 'exam-pattern' &&
    trackMaterialType !== 'results' &&
    trackMaterialType !== 'admit-cards' &&
    filters.subject === 'All' &&
    (filters.boardOrExam === 'CUET UG'
      ? showEmptySections || filteredMaterials.length > 0
      : (showEmptySections && (ENTRANCE_EXAM_SUBJECTS[filters.boardOrExam]?.length ?? 0) > 0) ||
        filteredMaterials.length > 0);
  const hasGovtSubjectStep =
    isTrackGuidedStepFlow &&
    filters.category === 'Govt Jobs' &&
    filters.boardOrExam !== 'All' &&
    trackMaterialType !== 'All' &&
    trackMaterialType !== 'exam-pattern' &&
    trackMaterialType !== 'job-notifications' &&
    trackMaterialType !== 'results' &&
    trackMaterialType !== 'admit-cards' &&
    filters.subject === 'All' &&
    (showEmptySections || filteredMaterials.length > 0);

  const isInlineRulesPatternStep =
    (filters.category === 'Entrance' ||
      filters.category === 'Govt Jobs' ||
      filters.category === 'College') &&
    trackMaterialType === 'exam-pattern';

  const materialsForSection = isSchoolBookShelfMode
    ? filteredMaterials.filter((m) => !m.bookTitle?.trim())
    : filteredMaterials;
  const shouldShowMaterialsSection = isSubjectTrackHubActive
    ? false
    : isSchoolGuidedStepFlow
      ? filters.subject !== 'All' &&
        schoolMaterialType !== 'All' &&
        schoolMaterialType !== 'board-results' &&
        !hasSchoolDynamicBooks
      : isTrackGuidedStepFlow
        ? trackMaterialType !== 'All' &&
          !isInlineRulesPatternStep &&
          trackMaterialType !== 'job-notifications' &&
          trackMaterialType !== 'results' &&
          trackMaterialType !== 'admit-cards' &&
          trackMaterialType !== 'assignments' &&
          !hasEntranceSubjectStep &&
          !hasGovtSubjectStep
        : hasActiveResourceQuery || activeSectionView === 'materials';
  const shouldGroupMaterialsByYear =
    schoolMaterialType === 'pyq' ||
    schoolMaterialType === 'sample-papers' ||
    trackMaterialType === 'pyq' ||
    trackMaterialType === 'sample-papers';

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#F8FAFC] dark:bg-[#0B1324] text-[#0F172A] dark:text-[#F1F5F9]">
      {/* 1. Adaptive Single-Row Sticky Top Navbar */}
      <Navbar
        ui={ui}
        language={language}
        onLanguageChange={setLanguage}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        heroSearchVisible={isDedicatedViewActive ? false : heroSearchVisible}
        quickSearchOpen={quickSearchOpen}
        onCloseQuickSearch={() => setQuickSearchOpen(false)}
        searchQuery={filters.search}
        onSubmitQuickSearch={(q) => {
          setActiveSectionView('materials');
          setActiveCategoryAction(null);
          setActiveNav('home');
          setFilters({ ...INITIAL_FILTERS, search: q });
          scrollToTopInstant();
        }}
        materials={materials}
        computerGuides={visibleComputerGuides}
        onPreviewMaterial={openMaterialViewer}
        onOpenComputerGuide={(guide, searchIntent) =>
          handleOpenComputerHub({ guideId: guide.id, query: searchIntent })
        }
        onSearchTrigger={() => setQuickSearchOpen((prev) => !prev)}
        onNavigate={handleNavbarNavigate}
        activeNav={activeNav}
        activeFilterCount={activeFilterCount}
        onOpenDrawer={() => openDrawer('menu')}
        liveNotifications={liveNotifications}
        readNotificationIds={readNotificationIds}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onNotificationAction={handleNotificationAction}
        onViewAllPastUpdates={() =>
          openFullPageSection('results', { resetResultFilters: true })
        }
        onOpenComputerHub={() => handleOpenComputerHub()}
        showEmptySections={showEmptySections}
        hasSchool={categoryCounts.school > 0}
        hasCurrentAffairs={currentAffairs.length > 0}
        hasQuizzes={visibleQuizzes.length > 0}
        hasResults={results.length > 0}
      />

      {/* Offline Status Pill (appears automatically if network disconnects) */}
      <OfflineIndicator />

      <main className="flex-1 min-h-[75vh] pb-24 md:pb-32">
        {/* Non-intrusive inline Firestore sync error banner (never crashes or blanks the site) */}
        {firestoreBannerError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3">
            <div
              role="alert"
              className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>
                  Unable to load content right now. Please check your connection and try again.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFirestoreBannerError(null)}
                aria-label="Dismiss sync warning"
                className="p-1 rounded hover:bg-rose-200/60 dark:hover:bg-rose-900/50 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 2. Clean App-Like Hero Section & 10-Card Grid (Hidden immediately in Dedicated Category/Section Views) */}
        {!isDedicatedViewActive && (
          <>
            <HeroSection
              ui={ui}
              searchQuery={filters.search}
              onSearchChange={(val) => handleFilterChange({ search: val })}
              searchInputRef={searchInputRef}
              heroSearchRef={heroSearchRef}
              materials={materials}
              computerGuides={visibleComputerGuides}
              activeFilterCount={activeFilterCount}
              showEmptySections={showEmptySections}
              onClearFilters={handleBackToCleanHome}
              onQuickChip={(preset) => {
                setActiveSectionView(null);
                setSchoolMaterialType('All');
                setTrackMaterialType('All');
                if (preset.category === 'School') setActiveCategoryAction('school');
                else if (preset.category === 'Entrance') setActiveCategoryAction('entrance');
                else if (preset.category === 'Govt Jobs') setActiveCategoryAction('govt');
                else if (preset.category === 'College') setActiveCategoryAction('college');
                else setActiveCategoryAction(null);
                setFilters({
                  ...INITIAL_FILTERS,
                  search: preset.search ?? '',
                  boardOrExam: preset.boardOrExam ?? 'All',
                  classLevel: preset.classLevel ?? 'All',
                  category: preset.category ?? 'All',
                  subject: preset.subject ?? 'All',
                  medium: preset.medium ?? 'All',
                });
                scrollToTopInstant();
              }}
              onPreviewMaterial={openMaterialViewer}
              onOpenComputerGuide={(guide, searchIntent) =>
                handleOpenComputerHub({ guideId: guide.id, query: searchIntent })
              }
              onSearchComputerHub={(searchIntent) =>
                handleOpenComputerHub({ query: searchIntent })
              }
              onJumpToMaterials={() => {
                setActiveSectionView('materials');
                scrollToTopInstant();
              }}
            />

            {/* 3. Compact 2x2 Explore Learning Categories Grid */}
            <CategoriesGrid
              ui={ui}
              activeCategoryAction={activeCategoryAction}
              categoryCounts={categoryCounts}
              showEmptySections={showEmptySections}
              onSelectCategory={handleCategorySelect}
            />
          </>
        )}

        {/* 4b. Contextual Sub-Navigation:
            - Entrance Exams -> ONLY Entrance Exam Tracks (JEE, NEET, CUET) — NO School Classes
            - Govt Job Exams -> ONLY Govt Job Exam Tracks (SSC, UPSC, Railway, Banking) — NO School Classes
            - School Education (or unfiltered default home) -> School Classes Grid (Class 1–Class 12)
            - Subject / College filters -> Direct to filtered materials (no school classes clutter) */}
        {filters.category === 'Entrance' && (
          <ExamTracksGrid
            ui={ui}
            category="Entrance"
            selectedTrack={filters.boardOrExam}
            selectedStream={filters.stream}
            selectedSubject={filters.subject}
            selectedMaterialType={trackMaterialType}
            trackCounts={trackCounts}
            entranceMaterials={entranceMaterials}
            entranceResults={entranceResults}
            extraTracks={entranceTracks}
            showEmptySections={showEmptySections}
            onSelectTrack={(track) => {
              setActiveCategoryAction('entrance');
              setTrackMaterialType('All');
              setFilters({
                ...INITIAL_FILTERS,
                category: 'Entrance',
                boardOrExam: track,
              });
              scrollToTopInstant();
            }}
            onSelectStream={(stream) => {
              setActiveCategoryAction('entrance');
              setFilters((prev) => ({
                ...prev,
                category: 'Entrance',
                stream,
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectSubject={(subject) => {
              setActiveCategoryAction('entrance');
              setFilters((prev) => ({
                ...prev,
                category: 'Entrance',
                subject,
              }));
              scrollToTopInstant();
            }}
            onSelectMaterialType={(typeId) => {
              setActiveCategoryAction('entrance');
              setTrackMaterialType(typeId);
              setFilters((prev) => ({
                ...prev,
                category: 'Entrance',
                subject: 'All',
                resourceType: 'All',
              }));
              scrollToTopInstant();
            }}
            onOpenResultDetail={(item) => openPostDetail({ kind: 'result', item })}
            onOpenResultsHub={(examName) => {
              setResultCategoryFilter('Entrance Exam');
              setResultBoardFilter(examName);
              setResultClassFilter('All');
              setResultYearFilter('All');
              setResultSearchQuery('');
              openFullPageSection('results', { preserveBack: true });
            }}
            onResetCategory={handleClearFilters}
          />
        )}

        {filters.category === 'Govt Jobs' && (
          <GovtJobsExplorer
            ui={ui}
            govtMaterials={govtMaterials}
            govtResults={govtResults}
            selectedGovtType={filters.govtType}
            selectedState={filters.govtState}
            selectedJobGroup={filters.jobGroup}
            selectedBoardOrExam={filters.boardOrExam}
            selectedGovtPost={filters.govtPost}
            selectedSubject={filters.subject}
            selectedMaterialType={trackMaterialType}
            showEmptySections={showEmptySections}
            onSelectGovtType={(govtType) => {
              setActiveCategoryAction('govt');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...INITIAL_FILTERS,
                category: 'Govt Jobs',
                govtType,
                govtState: 'All',
                jobGroup: 'All',
                govtPost: 'All',
                boardOrExam: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectState={(govtState) => {
              setActiveCategoryAction('govt');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'Govt Jobs',
                govtType: 'State',
                govtState,
                boardOrExam: 'All',
                govtPost: 'All',
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectJobGroup={(jobGroup) => {
              setActiveCategoryAction('govt');
              setFilters((prev) => ({
                ...prev,
                category: 'Govt Jobs',
                jobGroup,
              }));
              scrollToTopInstant();
            }}
            onSelectExam={(boardOrExam) => {
              setActiveCategoryAction('govt');
              setTrackMaterialType('All');
              const matchedBody =
                boardOrExam !== 'All' ? getGovtBodyByKey(boardOrExam) : undefined;
              setFilters((prev) => ({
                ...prev,
                category: 'Govt Jobs',
                govtType:
                  prev.govtType !== 'All'
                    ? prev.govtType
                    : matchedBody
                      ? matchedBody.govtType
                      : 'All',
                govtState: prev.govtType === 'State' ? prev.govtState : 'All',
                jobGroup: 'All',
                govtPost: 'All',
                boardOrExam,
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectGovtPost={(postName, bodyBoardKey, govtType) => {
              setActiveCategoryAction('govt');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'Govt Jobs',
                govtType: govtType ?? prev.govtType,
                govtState: postName === 'All' ? 'All' : prev.govtState,
                jobGroup: 'All',
                boardOrExam: bodyBoardKey ?? prev.boardOrExam,
                govtPost: postName,
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectSubject={(subject) => {
              setActiveCategoryAction('govt');
              setFilters((prev) => ({
                ...prev,
                category: 'Govt Jobs',
                subject,
              }));
              scrollToTopInstant();
            }}
            onSelectMaterialType={(typeId) => {
              setActiveCategoryAction('govt');
              setTrackMaterialType(typeId);
              setFilters((prev) => ({
                ...prev,
                category: 'Govt Jobs',
                subject: 'All',
                resourceType: 'All',
              }));
              scrollToTopInstant();
            }}
            onOpenMaterial={openMaterialViewer}
            onOpenResultDetail={(item) => openPostDetail({ kind: 'result', item })}
            onOpenResultsHub={(examName) => {
              setResultCategoryFilter('Govt Job');
              setResultBoardFilter(examName);
              setResultClassFilter('All');
              setResultYearFilter('All');
              setResultSearchQuery('');
              openFullPageSection('results', { preserveBack: true });
            }}
            onOpenComputerHub={() => handleOpenComputerHub()}
            computerGuidesCount={visibleComputerGuides.length}
            onResetCategory={handleClearFilters}
          />
        )}

        {filters.category === 'College' && (
          <CollegeExplorer
            ui={ui}
            collegeMaterials={collegeMaterials}
            collegeResults={collegeResults}
            selectedUniversity={filters.university}
            selectedCollegeGroup={filters.collegeGroup}
            selectedCourse={filters.boardOrExam}
            selectedCollegeTrack={filters.collegeTrack}
            selectedMedium={filters.medium}
            selectedYearSemester={filters.yearSemester}
            selectedSubject={filters.subject}
            selectedResourceType={filters.resourceType}
            selectedMaterialType={trackMaterialType}
            showEmptySections={showEmptySections}
            onSelectUniversity={(university) => {
              setActiveCategoryAction('college');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...INITIAL_FILTERS,
                category: 'College',
                university,
                boardOrExam: 'All',
                collegeGroup: 'All',
                collegeTrack: 'All',
                medium: 'All',
                yearSemester: 'All',
                subject: 'All',
                resourceType: prev.resourceType,
              }));
              scrollToTopInstant();
            }}
            onSelectCollegeGroup={(collegeGroup) => {
              setActiveCategoryAction('college');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...INITIAL_FILTERS,
                category: 'College',
                university: prev.university,
                collegeGroup,
                collegeTrack: 'All',
                boardOrExam: 'All',
                medium: 'All',
                yearSemester: 'All',
                subject: 'All',
                resourceType: prev.resourceType,
              }));
              scrollToTopInstant();
            }}
            onSelectCourse={(courseName, group) => {
              setActiveCategoryAction('college');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...INITIAL_FILTERS,
                category: 'College',
                university: prev.university,
                collegeGroup: group ?? prev.collegeGroup,
                boardOrExam: courseName,
                collegeTrack: 'All',
                medium: 'All',
                yearSemester: 'All',
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectCollegeTrack={(collegeTrack) => {
              setActiveCategoryAction('college');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'College',
                collegeTrack,
                medium: 'All',
                yearSemester: 'All',
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectMedium={(medium) => {
              setActiveCategoryAction('college');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'College',
                medium,
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectYearSemester={(yearSemester) => {
              setActiveCategoryAction('college');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'College',
                yearSemester,
              }));
              scrollToTopInstant();
            }}
            onSelectSubject={(subject) => {
              setActiveCategoryAction('college');
              setTrackMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'College',
                subject,
                resourceType: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectResourceType={(resourceType) => {
              setActiveCategoryAction('college');
              setFilters((prev) => ({
                ...prev,
                category: 'College',
                resourceType,
              }));
              scrollToTopInstant();
            }}
            onSelectMaterialType={(typeId) => {
              setActiveCategoryAction('college');
              setTrackMaterialType(typeId);
              setFilters((prev) => ({
                ...prev,
                category: 'College',
                resourceType: 'All',
              }));
              scrollToTopInstant();
            }}
            onOpenSubjectGraphs={handleOpenCollegeSubjectGraphs}
            onOpenMaterial={openMaterialViewer}
            onOpenChapterReader={openChapterReader}
            onOpenResultDetail={(item) => openPostDetail({ kind: 'result', item })}
            onOpenResultsHub={(courseName) => {
              setResultCategoryFilter('College');
              setResultBoardFilter(courseName);
              setResultClassFilter('All');
              setResultYearFilter('All');
              setResultSearchQuery('');
              openFullPageSection('results', { preserveBack: true });
            }}
            onResetCategory={handleClearFilters}
          />
        )}

        {isSubjectTrackHubActive &&
          (activeCategoryAction === 'mathematics' ||
            activeCategoryAction === 'science' ||
            activeCategoryAction === 'gk') &&
          (siteSettingsLoaded ? (
            <SubjectTrackExplorer
              ui={ui}
              language={language}
              trackId={activeCategoryAction}
              allMaterials={materials}
              customGraphs={visibleCustomGraphs}
              hiddenItemIds={siteSettings.hiddenItemIds}
              showEmptySections={showEmptySections}
              onOpenMaterial={openMaterialViewer}
              onOpenChapterReader={openChapterReader}
              onOpenInteractiveGraphs={() => {
                setFilters(INITIAL_FILTERS);
                setActiveCategoryAction('mathematics');
                setActiveSectionView('lab');
                setLabTab('graph');
                setLabLaunchPreset({
                  subject: null,
                  motive: null,
                  schoolClass: null,
                  collegeYear: null,
                  nonce: Date.now(),
                });
                setActiveNav('lab');
                scrollToTopInstant();
              }}
              onOpenChartsDiagrams={() => {
                setFilters(INITIAL_FILTERS);
                setActiveCategoryAction('science');
                setActiveSectionView('lab');
                setLabTab('science');
                setLabLaunchPreset({
                  diagramCategory: null,
                  geoMotive: null,
                  nonce: Date.now(),
                });
                setActiveNav('lab');
                scrollToTopInstant();
              }}
              onResetCategory={handleClearFilters}
              registerStepBack={registerStepBack}
            />
          ) : (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <ViewNavHeader
                onBack={handleClearFilters}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                  { label: ui.categories.items[activeCategoryAction]?.title ?? activeCategoryAction },
                ]}
              />
              <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                Loading content...
              </div>
            </section>
          ))}

        {filters.category === 'School' && (
          <SchoolClassesGrid
            ui={ui}
            language={language}
            selectedClass={filters.classLevel}
            selectedBoard={filters.boardOrExam}
            selectedMedium={filters.medium}
            selectedStream={filters.stream}
            selectedMaterialType={schoolMaterialType}
            selectedSubject={filters.subject}
            classCounts={classCounts}
            schoolMaterials={schoolMaterials}
            schoolResults={schoolResults}
            showEmptySections={showEmptySections}
            onSelectClass={(cls) => {
              setActiveCategoryAction('school');
              setSchoolMaterialType('All');
              setFilters({
                ...INITIAL_FILTERS,
                category: 'School',
                classLevel: cls,
                boardOrExam: 'All',
                medium: 'All',
                stream: 'All',
                subject: 'All',
              });
              scrollToTopInstant();
            }}
            onSelectBoard={(boardName) => {
              setActiveCategoryAction('school');
              setSchoolMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'School',
                boardOrExam: boardName,
                medium: 'All',
                stream: 'All',
                subject: 'All',
                resourceType: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectMedium={(medium) => {
              setActiveCategoryAction('school');
              setSchoolMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'School',
                medium,
                stream: 'All',
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectStream={(stream) => {
              setActiveCategoryAction('school');
              setSchoolMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'School',
                stream,
                subject: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectMaterialType={(typeId) => {
              setActiveCategoryAction('school');
              setSchoolMaterialType(typeId);
              setFilters((prev) => ({
                ...prev,
                category: 'School',
                resourceType: 'All',
              }));
              scrollToTopInstant();
            }}
            onSelectSubject={(subject) => {
              setActiveCategoryAction('school');
              setSchoolMaterialType('All');
              setFilters((prev) => ({
                ...prev,
                category: 'School',
                subject,
                resourceType: 'All',
              }));
              scrollToTopInstant();
            }}
            onOpenChapterReader={openChapterReader}
            onOpenClassGraphs={handleOpenClassGraphs}
            onOpenResultDetail={(item) => openPostDetail({ kind: 'result', item })}
            onOpenBoardResultsHub={(boardName, classLevel) => {
              setResultCategoryFilter('School Board');
              setResultBoardFilter(boardName);
              setResultClassFilter(classLevel);
              setResultYearFilter('All');
              setResultSearchQuery('');
              openFullPageSection('results', { preserveBack: true });
            }}
            onResetCategory={handleBackToCleanHome}
            registerStepBack={registerStepBack}
          />
        )}

        {/* Filtered Resource List: Shown in Dedicated Search/Materials View or below Category Sub-Explorer */}
        {shouldShowMaterialsSection && (
          <>
            {!isSchoolGuidedStepFlow && !isTrackGuidedStepFlow && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                <ViewNavHeader
                  onBack={handleBackToCleanHome}
                  backLabel="Back"
                  breadcrumbs={[
                    { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                    ...(filters.search.trim()
                      ? [{ label: `Search: "${filters.search.trim()}"` }]
                      : [{ label: ui.materials.title }]),
                  ]}
                  className="mb-0"
                />
              </div>
            )}
            <ErrorBoundary compact title="Could not display study materials">
              <MaterialsSection
                ui={ui}
                materials={materialsForSection}
                allMaterials={materials}
                allQuizzes={visibleQuizzes}
                filters={filters}
                bookmarks={bookmarks}
                activeFilterCount={activeFilterCount}
                yearGrouped={shouldGroupMaterialsByYear}
                compactTop={true}
                onToggleBookmark={handleToggleBookmark}
                onPreview={openMaterialViewer}
                onClearFilters={handleBackToCleanHome}
                onStepBack={() => {
                  handleUniversalStepBackRef.current();
                }}
                onApplyContextFilter={handleApplyContextFilter}
                onLaunchQuiz={handleLaunchRecommendedQuiz}
                onOpenFilterDrawer={() => openDrawer('filters')}
                onOpenRequestNote={handleOpenRequestNoteModal}
              />
            </ErrorBoundary>
          </>
        )}

        {shouldShowMaterialsSection && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
            <AdSenseSlot config={adsenseConfig} slotKey="inFeedMaterials" />
          </div>
        )}

        {/* 3b. Trending Topics / New Updates Section (Always visible below main learning tracks on Clean Home) */}
        {!isDedicatedViewActive && (
          <ErrorBoundary compact title="Could not load Trending Updates">
            <TrendingUpdatesPanel
              ui={ui}
              slots={trendingResolution.slots}
              totalAvailable={trendingResolution.totalAvailable}
              hasContextBoost={trendingResolution.hasContextBoost}
              isExpanded={trendingExpanded}
              onToggleExpand={() => setTrendingExpanded((prev) => !prev)}
              onSelectSlot={handleSelectTrendingSlot}
              onViewAllMaterials={() => {
                if (materials.length === 0 && results.length > 0) {
                  openFullPageSection('results', { resetResultFilters: true });
                  return;
                }
                setActiveSectionView('materials');
                setActiveCategoryAction(null);
                scrollToTopInstant();
              }}
            />
          </ErrorBoundary>
        )}

        {/* 4. Latest Published Notes & PDFs Showcase (Visible below Trending when Firestore materials exist) */}
        {!isDedicatedViewActive && (
          <ErrorBoundary compact title="Could not load Recent Uploads">
            <RecentUploadsSection
              language={language}
              materials={materials}
              onOpenMaterial={openMaterialViewer}
              onViewAllMaterials={() => {
                setActiveSectionView('materials');
                setActiveCategoryAction(null);
                scrollToTopInstant();
              }}
            />
          </ErrorBoundary>
        )}

        {!isDedicatedViewActive && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
            <AdSenseSlot config={adsenseConfig} slotKey="homeBanner" />
          </div>
        )}

        {/* On-Demand Feature Hubs (Dedicated Full-Screen Views with Universal Back & Breadcrumbs) */}
        {activeSectionView === 'current-affairs' &&
          !showEmptySections &&
          currentAffairs.length === 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
              <ViewNavHeader
                onBack={handleBackToCleanHome}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                  { label: ui.currentAffairs.title },
                ]}
              />
              <SectionEmptyState
                contextLabel={ui.currentAffairs.title}
                onBack={handleBackToCleanHome}
              />
            </section>
          )}

        {(activeSectionView === 'current-affairs' ||
          (activeSectionView === 'materials' &&
            !activeCategoryAction &&
            filters.search.trim().length === 0)) &&
          (showEmptySections || currentAffairs.length > 0) && (
            <>
              {(activeSectionView === 'current-affairs' ||
                (activeSectionView === 'materials' && !shouldShowMaterialsSection)) && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                  <ViewNavHeader
                    onBack={handleBackToCleanHome}
                    backLabel="Back"
                    breadcrumbs={[
                      { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                      { label: ui.currentAffairs.title },
                    ]}
                    className="mb-0"
                  />
                </div>
              )}
              <ErrorBoundary compact title="Could not load Current Affairs">
                <CurrentAffairsSection
                  ui={ui}
                  items={currentAffairs}
                  savedCaIds={savedCaIds}
                  showEmptySections={showEmptySections}
                  canTakeQuiz={visibleQuizzes.length > 0}
                  onToggleSaveCa={handleToggleSaveCa}
                  onStartCaQuiz={handleStartCaQuiz}
                />
              </ErrorBoundary>
            </>
          )}

        {activeSectionView === 'quiz' && (
          <>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
              <ViewNavHeader
                onBack={handleBackToCleanHome}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                  { label: ui.quiz.title },
                ]}
                className={
                  siteSettingsLoaded && (showEmptySections || visibleQuizzes.length > 0)
                    ? 'mb-0'
                    : 'mb-6'
                }
              />
            </div>
            {!siteSettingsLoaded ? (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                  Loading quizzes...
                </div>
              </div>
            ) : showEmptySections || visibleQuizzes.length > 0 ? (
              <ErrorBoundary compact title="Could not load Practice Quizzes">
                <PracticeQuizSection
                  ui={ui}
                  quizzes={visibleQuizzes}
                  launchPreset={quizLaunchPreset}
                  showEmptySections={showEmptySections}
                />
              </ErrorBoundary>
            ) : (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                <SectionEmptyState
                  contextLabel={ui.quiz.title}
                  onBack={handleBackToCleanHome}
                />
              </div>
            )}
          </>
        )}

        {activeSectionView === 'lab' &&
          (siteSettingsLoaded ? (
            <>
              <InteractiveLab
                ui={ui}
                language={language}
                activeTab={labTab}
                onTabChange={(nextTab) => {
                  setLabTab(nextTab);
                  setActiveCategoryAction(nextTab === 'graph' ? 'mathematics' : 'science');
                  scrollToTopInstant();
                }}
                customGraphs={visibleCustomGraphs}
                hiddenItemIds={siteSettings.hiddenItemIds}
                showEmptySections={showEmptySections}
                launchPreset={labLaunchPreset}
                onBackHome={handleBackToCleanHome}
                registerStepBack={registerStepBack}
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                <AdSenseSlot config={adsenseConfig} slotKey="labFooter" />
              </div>
            </>
          ) : (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <ViewNavHeader
                onBack={handleBackToCleanHome}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                  { label: ui.lab.title },
                ]}
              />
              <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                Loading interactive labs...
              </div>
            </section>
          ))}

        {activeSectionView === 'computer-hub' &&
          (siteSettingsLoaded ? (
            <ComputerSkillHub
              guides={visibleComputerGuides}
              launchPreset={computerHubLaunchPreset}
              adsenseConfig={adsenseConfig}
              onBackHome={handleBackToCleanHome}
              registerStepBack={registerStepBack}
            />
          ) : (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <ViewNavHeader
                onBack={handleBackToCleanHome}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                  { label: 'Computer & Skill Hub' },
                ]}
              />
              <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                Loading guides...
              </div>
            </section>
          ))}

        {activeSectionView === 'official' && (
          <>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
              <ViewNavHeader
                onBack={handleBackToCleanHome}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                  { label: ui.official.title },
                ]}
                className="mb-0"
              />
            </div>
            <OfficialResourcesSection ui={ui} />
          </>
        )}

        {activeSectionView === 'results' && (
          <>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
              <ViewNavHeader
                onBack={handleReturnFromSubPage}
                backLabel="Back"
                breadcrumbs={[
                  { label: ui.recommendations.breadcrumbHome, onClick: handleBackToCleanHome },
                  {
                    label: 'Results & Admit Cards',
                    onClick:
                      resultCategoryFilter !== 'All' || resultBoardFilter !== 'All'
                        ? () => {
                            setResultCategoryFilter('All');
                            setResultBoardFilter('All');
                            setResultClassFilter('All');
                            setResultYearFilter('All');
                            setResultSearchQuery('');
                          }
                        : undefined,
                  },
                  ...(resultCategoryFilter !== 'All'
                    ? [
                        {
                          label: resultCategoryFilter,
                          onClick:
                            resultBoardFilter !== 'All'
                              ? () => setResultBoardFilter('All')
                              : undefined,
                        },
                      ]
                    : []),
                  ...(resultBoardFilter !== 'All' ? [{ label: resultBoardFilter }] : []),
                ]}
                className="mb-0"
              />
            </div>
            <ErrorBoundary compact title="Could not load Results & Admit Cards">
              <ExamResultsSection
                ui={ui}
                results={results}
                selectedCategory={resultCategoryFilter}
                onCategoryChange={setResultCategoryFilter}
                selectedBoard={resultBoardFilter}
                onBoardChange={setResultBoardFilter}
                selectedClass={resultClassFilter}
                onClassChange={setResultClassFilter}
                selectedYear={resultYearFilter}
                onYearChange={setResultYearFilter}
                searchQuery={resultSearchQuery}
                onSearchChange={setResultSearchQuery}
                onResetFilters={() => {
                  setResultCategoryFilter('All');
                  setResultBoardFilter('All');
                  setResultClassFilter('All');
                  setResultYearFilter('All');
                  setResultSearchQuery('');
                }}
                onOpenResultDetail={(item) => openPostDetail({ kind: 'result', item })}
                showEmptySections={showEmptySections}
                variant="section"
              />
            </ErrorBoundary>
          </>
        )}

        {activeSectionView === 'saved' && (
          <SavedLibraryModal
            ui={ui}
            open={true}
            onClose={handleReturnFromSubPage}
            savedMaterials={savedMaterialsList}
            savedCurrentAffairs={savedCurrentAffairsList}
            onOpenMaterial={(mat) => {
              if (mat.bookTitle?.trim() || mat.chapterTitle?.trim()) {
                const bookKey = (mat.bookTitle || '').trim().toLowerCase();
                const siblingChapters = bookKey
                  ? materials
                      .filter(
                        (m) =>
                          (m.bookTitle || '').trim().toLowerCase() === bookKey &&
                          m.boardOrExam === mat.boardOrExam &&
                          m.classLevel === mat.classLevel &&
                          m.subject === mat.subject
                      )
                      .sort((a, b) => (a.chapterNumber ?? 999) - (b.chapterNumber ?? 999))
                  : [mat];
                openChapterReader(mat, siblingChapters.length > 0 ? siblingChapters : [mat]);
                return;
              }
              openMaterialViewer(mat);
            }}
            onRemoveMaterial={handleToggleBookmark}
            onRemoveCa={handleToggleSaveCa}
          />
        )}

        {activeSectionView === 'study-tools' && (
          <StudyToolsModal
            ui={ui}
            open={true}
            onClose={handleReturnFromSubPage}
          />
        )}

        {activeSectionView === 'request-note' && (
          <RequestNoteModal
            ui={ui}
            open={true}
            prefill={requestNotePrefill}
            onClose={handleReturnFromSubPage}
            onGoHome={handleBackToCleanHome}
            onSubmitRequest={handleSubmitNoteRequest}
          />
        )}

        {activeSectionView === 'legal' && legalModal && (
          <LegalModals
            ui={ui}
            language={language}
            onLanguageChange={setLanguage}
            activeModal={legalModal}
            onSelectModal={(modal) => {
              setLegalModal(modal);
              scrollToTopInstant();
            }}
            onGoHome={handleBackToCleanHome}
            onClose={handleReturnFromSubPage}
          />
        )}
      </main>

      {/* Footer with 5 Legal Links & Admin Access */}
      <Footer
        ui={ui}
        onOpenLegal={(modal) => openFullPageSection('legal', { legalTab: modal })}
        onOpenAdminLogin={() => {
          if (isFirebaseAdminReady) {
            setIsAdminAuthenticated(true);
            scrollToTopInstant();
          } else {
            setAdminLoginOpen(true);
          }
        }}
      />

      {/* Unified Side Menu Drawer (Menu + Filters + Exam Results) */}
      <SideMenuDrawer
        ui={ui}
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        onNavigate={handleNavbarNavigate}
        activeNav={activeNav}
        activeCategoryAction={activeCategoryAction}
        onSelectCategory={handleCategorySelect}
        onOpenComputerHub={() => handleOpenComputerHub()}
        onOpenLegalPolicies={() => openFullPageSection('legal', { legalTab: 'privacy' })}
        onOpenResultsPage={() => openFullPageSection('results', { resetResultFilters: true })}
        savedCount={totalSavedCount}
        onOpenSavedLibrary={() => openFullPageSection('saved')}
        onOpenStudyTools={() => openFullPageSection('study-tools')}
        onOpenRequestNote={() => {
          setRequestNotePrefill(null);
          openFullPageSection('request-note');
        }}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        filteredMaterialCount={filteredMaterials.length}
        bookmarkCount={bookmarks.length}
        activeFilterCount={activeFilterCount}
        availableBoards={availableBoards}
        availableSubjects={availableSubjects}
        classCounts={classCounts}
        trackCounts={trackCounts}
        entranceTracks={entranceTracks}
        govtTracks={govtTracks}
        schoolMaterials={schoolMaterials}
        entranceMaterials={entranceMaterials}
        govtMaterials={govtMaterials}
        collegeMaterials={collegeMaterials}
        categoryCounts={categoryCounts}
        materialsCount={materials.length}
        currentAffairsCount={currentAffairs.length}
        quizCount={visibleQuizzes.length}
        showEmptySections={showEmptySections}
        onApplyFilters={() => {
          setDrawerOpen(false);
          if (!hasActiveResourceQuery) {
            setActiveSectionView('materials');
          }
          scrollToTopInstant();
        }}
        results={results}
        resultCategory={resultCategoryFilter}
        onResultCategoryChange={setResultCategoryFilter}
        resultBoard={resultBoardFilter}
        onResultBoardChange={setResultBoardFilter}
        resultClass={resultClassFilter}
        onResultClassChange={setResultClassFilter}
        resultYear={resultYearFilter}
        onResultYearChange={setResultYearFilter}
        resultSearch={resultSearchQuery}
        onResultSearchChange={setResultSearchQuery}
        onResetResultFilters={() => {
          setResultCategoryFilter('All');
          setResultBoardFilter('All');
          setResultClassFilter('All');
          setResultYearFilter('All');
          setResultSearchQuery('');
        }}
        onOpenResultDetail={(item) => {
          setDrawerOpen(false);
          openPostDetail({ kind: 'result', item });
        }}
      />

      {/* Dedicated Direct-Link Post Detail View (Results, Admit Cards, Notifications) */}
      <PostDetailModal
        post={activePostDetail}
        ui={ui}
        linkedMaterial={
          activePostDetail?.kind === 'notification' && activePostDetail.item.materialId
            ? materials.find((m) => m.id === activePostDetail.item.materialId) ?? null
            : null
        }
        onOpenMaterial={openMaterialViewer}
        onClose={closePostDetail}
      />

      {/* Modals & Distraction-Free Chapter Web Reader */}
      {activeReaderSession && (
        <ChapterWebReader
          ui={ui}
          chapter={activeReaderSession.chapter}
          bookChapters={activeReaderSession.bookChapters}
          isBookmarked={bookmarks.includes(activeReaderSession.chapter.id)}
          adsenseConfig={adsenseConfig}
          onToggleBookmark={handleToggleBookmark}
          onSelectChapter={(ch) =>
            openChapterReader(ch, activeReaderSession.bookChapters)
          }
          onClose={closeChapterReader}
        />
      )}

      <MaterialViewerModal
        ui={ui}
        material={previewMaterial}
        allMaterials={materials}
        allQuizzes={visibleQuizzes}
        isBookmarked={previewMaterial ? bookmarks.includes(previewMaterial.id) : false}
        onToggleBookmark={handleToggleBookmark}
        onSelectMaterial={openMaterialViewer}
        onApplyContextFilter={handleApplyContextFilter}
        onLaunchQuiz={handleLaunchRecommendedQuiz}
        onClose={closeMaterialViewer}
      />

      <AdminLoginModal
        ui={ui}
        open={adminLoginOpen}
        initialError={adminAuthError}
        onClose={() => {
          setAdminLoginOpen(false);
          setAdminAuthError('');
        }}
        onSuccess={() => {
          setAdminLoginOpen(false);
          setAdminAuthError('');
          setIsFirebaseAdminReady(true);
          setIsAdminAuthenticated(true);
          scrollToTopInstant();
        }}
      />

      <FloatingScrollButtons
        hidden={
          drawerOpen ||
          Boolean(activeReaderSession) ||
          Boolean(previewMaterial) ||
          Boolean(activePostDetail) ||
          adminLoginOpen
        }
      />
    </div>
  );
}
