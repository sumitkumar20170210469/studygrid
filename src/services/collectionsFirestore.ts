import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type FieldValue,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  firebaseConfig,
  firebaseProjectId,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AcademicStream,
  AdSenseConfig,
  CollegeYearSemester,
  ComputerGuideResourceKind,
  ComputerSkillGuide,
  CurrentAffairsCategory,
  CurrentAffairsItem,
  Difficulty,
  ExamResultItem,
  GovtType,
  GraphCollegeYear,
  GraphPlotterTemplateId,
  GraphSchoolClass,
  GraphSubjectId,
  InteractiveGraphItem,
  JobGroup,
  LiveNotificationItem,
  NoteRequestItem,
  NoticeItem,
  NotificationTag,
  QuizExamGroup,
  QuizExamTrack,
  QuizQuestion,
  ResultCategory,
  ResultItemType,
  ResultStatus,
  ScienceBranchId,
  SiteVisibilitySettings,
  StudyCategory,
  StudyMotiveId,
  TrendingBadgeType,
  TrendingExpiryDuration,
} from '../types';
import { DEFAULT_ADSENSE_CONFIG, isValidAdSensePublisherId } from '../utils/storage';
import { formatLocalDateYmd } from '../utils/date';
import { convertGoogleDriveShareToPreviewUrl, isSafeHttpUrl } from '../utils/urlHelpers';
import {
  extractTimestampMs,
  sanitizeMaterialDocId,
  toFirestoreCreatedAtField,
} from './studyMaterialsFirestore';

export const QUIZZES_COLLECTION = 'quizzes';
export const NOTICES_COLLECTION = 'notices';
export const RESULTS_COLLECTION = 'results';
export const CURRENT_AFFAIRS_COLLECTION = 'current_affairs';
export const NOTIFICATIONS_COLLECTION = 'notifications';
export const NOTE_REQUESTS_COLLECTION = 'note_requests';
export const ADSENSE_CONFIG_COLLECTION = 'adsense_config';
export const ADSENSE_CONFIG_DOC_ID = 'default';
export const COMPUTER_GUIDES_COLLECTION = 'computer_guides';
export const CUSTOM_GRAPHS_COLLECTION = 'custom_graphs';
export const SITE_SETTINGS_COLLECTION = 'site_settings';
export const SITE_SETTINGS_DOC_ID = 'default';
export const SITE_SETTINGS_COMPUTER_GUIDES_META_DOC_ID = 'computer_guides_meta';
export const MAX_HIDDEN_SITE_ITEMS = 500;

const VALID_EXAM_GROUPS: ReadonlySet<QuizExamGroup> = new Set([
  'Board Exams',
  'Competitive & Govt Exams',
]);
const VALID_STREAMS: ReadonlySet<AcademicStream> = new Set(['Science', 'Commerce', 'Arts']);
const VALID_GOVT_TYPES: ReadonlySet<GovtType> = new Set(['Central', 'State']);
const VALID_JOB_GROUPS: ReadonlySet<JobGroup> = new Set([
  'Group A',
  'Group B',
  'Group C',
  'Group D',
]);
const VALID_DIFFICULTIES: ReadonlySet<Difficulty> = new Set(['Easy', 'Medium', 'Hard']);
const VALID_NOTICE_TARGETS: ReadonlySet<NonNullable<NoticeItem['targetSection']>> = new Set([
  'materials',
  'quiz',
  'lab',
  'official',
  'results',
  'current-affairs',
]);
const VALID_RESULT_CATEGORIES: ReadonlySet<ResultCategory> = new Set([
  'School Board',
  'Entrance Exam',
  'Govt Job',
  'College',
]);
const VALID_RESULT_STATUSES: ReadonlySet<ResultStatus> = new Set([
  'Declared',
  'Active',
  'Upcoming',
]);
const VALID_RESULT_ITEM_TYPES: ReadonlySet<ResultItemType> = new Set([
  'Result',
  'Admit Card',
  'Notification',
]);
const VALID_CA_CATEGORIES: ReadonlySet<CurrentAffairsCategory> = new Set([
  'National',
  'International',
  'Sports',
  'Awards',
  'Govt Schemes',
]);
const VALID_NOTIF_TAGS: ReadonlySet<NotificationTag> = new Set([
  'Result',
  'Admit Card',
  'Job Notification',
  'Study Material',
]);
const VALID_CATEGORIES: ReadonlySet<StudyCategory> = new Set([
  'School',
  'Entrance',
  'Govt Jobs',
  'College',
]);
const VALID_EXPIRY_DURATIONS: ReadonlySet<TrendingExpiryDuration> = new Set([
  '24h',
  '48h',
  '72h',
  '7d',
  'manual',
]);

function clampString(value: unknown, maxLength: number): string {
  return String(value ?? '').trim().slice(0, maxLength);
}

function assertFirebaseConfigured(): void {
  if (!firebaseConfig.apiKey || !firebaseProjectId) {
    throw new Error('invalid-config: Firebase API key or Project ID is missing.');
  }
}

function wrapListenerError(
  error: unknown,
  path: string,
  onError?: (err: Error) => void
): void {
  try {
    handleFirestoreError(error, OperationType.LIST, path);
  } catch (wrapped) {
    if (onError) {
      onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
    }
  }
}

async function clearCollectionDocsByIds(
  collectionName: string,
  ids: string[]
): Promise<void> {
  if (ids.length === 0) return;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
      const chunk = ids.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const rawId of chunk) {
        const docId = sanitizeMaterialDocId(rawId);
        batch.delete(doc(db, collectionName, docId));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, collectionName);
  }
}

// =============================================================================
// 1. PRACTICE QUIZZES (`quizzes`)
// =============================================================================

function toFirestoreQuizPayload(quiz: QuizQuestion): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    examGroup: VALID_EXAM_GROUPS.has(quiz.examGroup) ? quiz.examGroup : 'Board Exams',
    examTrack: clampString(quiz.examTrack, 120) || 'Class 10',
    subject: clampString(quiz.subject, 120) || 'General',
    difficulty: VALID_DIFFICULTIES.has(quiz.difficulty) ? quiz.difficulty : 'Medium',
    question: clampString(quiz.question, 2000) || 'Untitled Question',
    options: [
      clampString(quiz.options?.[0], 500) || 'Option A',
      clampString(quiz.options?.[1], 500) || 'Option B',
      clampString(quiz.options?.[2], 500) || 'Option C',
      clampString(quiz.options?.[3], 500) || 'Option D',
    ],
    correctIndex:
      typeof quiz.correctIndex === 'number' && quiz.correctIndex >= 0 && quiz.correctIndex <= 3
        ? Math.floor(quiz.correctIndex)
        : 0,
    explanation: clampString(quiz.explanation, 4000),
    isUserAdded: quiz.isUserAdded ?? true,
  };

  if (quiz.stream && VALID_STREAMS.has(quiz.stream)) payload.stream = quiz.stream;
  const collegeCourse = clampString(quiz.collegeCourse, 120);
  if (collegeCourse) payload.collegeCourse = collegeCourse;
  const yearSemester = clampString(quiz.yearSemester, 80);
  if (yearSemester) payload.yearSemester = yearSemester;
  if (quiz.govtType && VALID_GOVT_TYPES.has(quiz.govtType)) payload.govtType = quiz.govtType;
  const govtState = clampString(quiz.govtState, 80);
  if (govtState) payload.govtState = govtState;
  if (quiz.jobGroup && VALID_JOB_GROUPS.has(quiz.jobGroup)) payload.jobGroup = quiz.jobGroup;
  const govtExamName = clampString(quiz.govtExamName, 150);
  if (govtExamName) payload.govtExamName = govtExamName;
  const subjectTag = clampString(quiz.subjectTag, 200);
  if (subjectTag) payload.subjectTag = subjectTag;
  if (typeof quiz.isEdited === 'boolean') payload.isEdited = quiz.isEdited;
  if (auth.currentUser?.uid) payload.authorUid = auth.currentUser.uid;

  return payload;
}

function fromFirestoreQuizDoc(
  docId: string,
  data: Record<string, unknown>
): { item: QuizQuestion; sortMs: number } {
  const rawOpts = Array.isArray(data.options) ? data.options : [];
  const options: [string, string, string, string] = [
    String(rawOpts[0] ?? 'Option A'),
    String(rawOpts[1] ?? 'Option B'),
    String(rawOpts[2] ?? 'Option C'),
    String(rawOpts[3] ?? 'Option D'),
  ];
  const rawIdx = typeof data.correctIndex === 'number' ? Math.floor(data.correctIndex) : 0;
  const correctIndex = (rawIdx >= 0 && rawIdx <= 3 ? rawIdx : 0) as 0 | 1 | 2 | 3;
  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);

  const item: QuizQuestion = {
    id: docId,
    examGroup: VALID_EXAM_GROUPS.has(data.examGroup as QuizExamGroup)
      ? (data.examGroup as QuizExamGroup)
      : 'Board Exams',
    examTrack: (typeof data.examTrack === 'string' && data.examTrack.trim()
      ? data.examTrack
      : 'Class 10') as QuizExamTrack,
    stream: VALID_STREAMS.has(data.stream as AcademicStream)
      ? (data.stream as AcademicStream)
      : undefined,
    collegeCourse: typeof data.collegeCourse === 'string' ? data.collegeCourse : undefined,
    yearSemester:
      typeof data.yearSemester === 'string'
        ? (data.yearSemester as CollegeYearSemester)
        : undefined,
    govtType: VALID_GOVT_TYPES.has(data.govtType as GovtType)
      ? (data.govtType as GovtType)
      : undefined,
    govtState: typeof data.govtState === 'string' ? data.govtState : undefined,
    jobGroup: VALID_JOB_GROUPS.has(data.jobGroup as JobGroup)
      ? (data.jobGroup as JobGroup)
      : undefined,
    govtExamName: typeof data.govtExamName === 'string' ? data.govtExamName : undefined,
    subject: typeof data.subject === 'string' ? data.subject : 'General',
    subjectTag: typeof data.subjectTag === 'string' ? data.subjectTag : 'Practice Quiz',
    difficulty: VALID_DIFFICULTIES.has(data.difficulty as Difficulty)
      ? (data.difficulty as Difficulty)
      : 'Medium',
    question: typeof data.question === 'string' ? data.question : '',
    options,
    correctIndex,
    explanation: typeof data.explanation === 'string' ? data.explanation : '',
    ...(createdMs > 0 ? { createdAt: createdMs } : {}),
    isUserAdded: typeof data.isUserAdded === 'boolean' ? data.isUserAdded : true,
    ...(typeof data.isEdited === 'boolean' ? { isEdited: data.isEdited } : {}),
  };

  return { item, sortMs: updatedMs || createdMs };
}

export function subscribeToQuizzes(
  onData: (quizzes: QuizQuestion[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const colRef = collection(db, QUIZZES_COLLECTION);
  return onSnapshot(
    query(colRef),
    (snapshot) => {
      const parsed = snapshot.docs.map((d) =>
        fromFirestoreQuizDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => b.sortMs - a.sortMs);
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, QUIZZES_COLLECTION, onError)
  );
}

export async function saveQuizToFirestore(
  quiz: QuizQuestion,
  isEdit: boolean
): Promise<QuizQuestion> {
  const docId = sanitizeMaterialDocId(quiz.id);
  const docPath = `${QUIZZES_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(db, QUIZZES_COLLECTION, docId);
    const payload = toFirestoreQuizPayload({
      ...quiz,
      isEdited: isEdit ? true : quiz.isEdited,
    });

    if (isEdit) {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const existingData = snap.data() as Record<string, unknown>;
        const updatePayload: Record<string, unknown | FieldValue> = {
          ...payload,
          isEdited: true,
          updatedAt: serverTimestamp(),
        };
        for (const key of [
          'stream',
          'collegeCourse',
          'yearSemester',
          'govtType',
          'govtState',
          'jobGroup',
          'govtExamName',
        ]) {
          if (payload[key] === undefined && existingData[key] !== undefined) {
            updatePayload[key] = deleteField();
          }
        }
        await updateDoc(docRef, updatePayload);
        return { ...quiz, id: docId, isEdited: true };
      }
    }

    await setDoc(docRef, {
      ...payload,
      createdAt: toFirestoreCreatedAtField(quiz.createdAt),
      updatedAt: serverTimestamp(),
    });
    return { ...quiz, id: docId, ...(isEdit ? { isEdited: true } : {}) };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function syncQuizzesBatchToFirestore(quizzes: QuizQuestion[]): Promise<number> {
  if (quizzes.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < quizzes.length; i += CHUNK_SIZE) {
      const chunk = quizzes.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const q of chunk) {
        const docId = sanitizeMaterialDocId(q.id);
        const docRef = doc(db, QUIZZES_COLLECTION, docId);
        const payload = toFirestoreQuizPayload(q);
        batch.set(
          docRef,
          {
            ...payload,
            createdAt: toFirestoreCreatedAtField(q.createdAt),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, QUIZZES_COLLECTION);
  }
}

function isQuizModifiedFromDefault(existing: QuizQuestion, defQuiz: QuizQuestion): boolean {
  if (existing.isEdited === true) return true;
  if (existing.question.trim() !== defQuiz.question.trim()) return true;
  if (existing.subject.trim() !== defQuiz.subject.trim()) return true;
  if (existing.examTrack !== defQuiz.examTrack) return true;
  if (existing.examGroup !== defQuiz.examGroup) return true;
  if (existing.difficulty !== defQuiz.difficulty) return true;
  if (existing.correctIndex !== defQuiz.correctIndex) return true;
  if (existing.explanation.trim() !== defQuiz.explanation.trim()) return true;
  for (let i = 0; i < 4; i++) {
    if ((existing.options[i] ?? '').trim() !== (defQuiz.options[i] ?? '').trim()) {
      return true;
    }
  }
  return false;
}

export async function restoreDefaultQuizzesInFirestore(
  defaultQuizzes: QuizQuestion[]
): Promise<{ written: number; skippedEdited: number }> {
  if (defaultQuizzes.length === 0) return { written: 0, skippedEdited: 0 };
  try {
    assertFirebaseConfigured();
    const snapshot = await getDocs(collection(db, QUIZZES_COLLECTION));
    const existingById = new Map<string, QuizQuestion>();
    for (const d of snapshot.docs) {
      const parsed = fromFirestoreQuizDoc(d.id, d.data() as Record<string, unknown>);
      existingById.set(d.id, parsed.item);
    }

    const quizzesToRestore: QuizQuestion[] = [];
    let skippedEdited = 0;

    for (const defQuiz of defaultQuizzes) {
      const docId = sanitizeMaterialDocId(defQuiz.id);
      const existing = existingById.get(docId);
      if (existing && isQuizModifiedFromDefault(existing, defQuiz)) {
        skippedEdited += 1;
        continue;
      }
      quizzesToRestore.push({ ...defQuiz, isEdited: false });
    }

    const written =
      quizzesToRestore.length > 0 ? await syncQuizzesBatchToFirestore(quizzesToRestore) : 0;
    return { written, skippedEdited };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, QUIZZES_COLLECTION);
  }
}

export async function deleteQuizFromFirestore(quizId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(quizId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, QUIZZES_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${QUIZZES_COLLECTION}/${docId}`);
  }
}

export async function clearAllQuizzesInFirestore(quizIds: string[]): Promise<void> {
  return clearCollectionDocsByIds(QUIZZES_COLLECTION, quizIds);
}

// =============================================================================
// 2. TICKER NOTICES (`notices`)
// =============================================================================

function toFirestoreNoticePayload(notice: NoticeItem): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    text: clampString(notice.text, 500) || 'Announcement',
    category: clampString(notice.category, 80) || 'Update',
    dateLabel: clampString(notice.dateLabel, 60) || 'Live',
    active: Boolean(notice.active),
  };
  if (notice.targetSection && VALID_NOTICE_TARGETS.has(notice.targetSection)) {
    payload.targetSection = notice.targetSection;
  }
  const url = clampString(notice.externalUrl, 1000);
  if (url && isSafeHttpUrl(url)) {
    payload.externalUrl = url;
  }
  if (auth.currentUser?.uid) payload.authorUid = auth.currentUser.uid;
  return payload;
}

function fromFirestoreNoticeDoc(
  docId: string,
  data: Record<string, unknown>
): { item: NoticeItem; sortMs: number } {
  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);
  const target = String(data.targetSection ?? '') as NonNullable<NoticeItem['targetSection']>;

  const item: NoticeItem = {
    id: docId,
    text: typeof data.text === 'string' ? data.text : '',
    category: typeof data.category === 'string' ? data.category : 'Update',
    dateLabel: typeof data.dateLabel === 'string' ? data.dateLabel : 'Live',
    active: typeof data.active === 'boolean' ? data.active : true,
    targetSection: VALID_NOTICE_TARGETS.has(target) ? target : undefined,
    externalUrl: typeof data.externalUrl === 'string' ? data.externalUrl : undefined,
    ...(createdMs > 0 ? { createdAt: createdMs } : {}),
  };

  return { item, sortMs: updatedMs || createdMs };
}

export function subscribeToNotices(
  onData: (notices: NoticeItem[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const colRef = collection(db, NOTICES_COLLECTION);
  return onSnapshot(
    query(colRef),
    (snapshot) => {
      const parsed = snapshot.docs.map((d) =>
        fromFirestoreNoticeDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => b.sortMs - a.sortMs);
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, NOTICES_COLLECTION, onError)
  );
}

export async function saveNoticeToFirestore(
  notice: NoticeItem,
  isEdit = false
): Promise<NoticeItem> {
  const docId = sanitizeMaterialDocId(notice.id);
  const docPath = `${NOTICES_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(db, NOTICES_COLLECTION, docId);
    const payload = toFirestoreNoticePayload(notice);
    if (isEdit) {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        await updateDoc(docRef, {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        return { ...notice, id: docId };
      }
    }
    await setDoc(docRef, {
      ...payload,
      createdAt: toFirestoreCreatedAtField(notice.createdAt),
      updatedAt: serverTimestamp(),
    });
    return { ...notice, id: docId };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function toggleNoticeActiveInFirestore(
  noticeId: string,
  nextActive: boolean
): Promise<void> {
  const docId = sanitizeMaterialDocId(noticeId);
  try {
    assertFirebaseConfigured();
    await updateDoc(doc(db, NOTICES_COLLECTION, docId), {
      active: nextActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${NOTICES_COLLECTION}/${docId}`);
  }
}

export async function deleteNoticeFromFirestore(noticeId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(noticeId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, NOTICES_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${NOTICES_COLLECTION}/${docId}`);
  }
}

export async function clearAllNoticesInFirestore(noticeIds: string[]): Promise<void> {
  return clearCollectionDocsByIds(NOTICES_COLLECTION, noticeIds);
}

export async function syncNoticesBatchToFirestore(notices: NoticeItem[]): Promise<number> {
  if (notices.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < notices.length; i += CHUNK_SIZE) {
      const chunk = notices.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const n of chunk) {
        const docId = sanitizeMaterialDocId(n.id);
        const docRef = doc(db, NOTICES_COLLECTION, docId);
        const payload = toFirestoreNoticePayload(n);
        batch.set(
          docRef,
          {
            ...payload,
            createdAt: toFirestoreCreatedAtField(n.createdAt),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, NOTICES_COLLECTION);
  }
}

// =============================================================================
// 3. EXAM RESULTS & ADMIT CARDS (`results`)
// =============================================================================

function toFirestoreResultPayload(item: ExamResultItem): Record<string, unknown> {
  const officialUrl = clampString(item.officialUrl, 1000);
  const payload: Record<string, unknown> = {
    title: clampString(item.title, 300) || 'Exam Update',
    category: VALID_RESULT_CATEGORIES.has(item.category) ? item.category : 'Govt Job',
    boardOrExam: clampString(item.boardOrExam, 150) || 'General',
    classLevel: clampString(item.classLevel, 60) || 'N/A',
    year: clampString(item.year, 20) || String(new Date().getFullYear()),
    officialUrl: isSafeHttpUrl(officialUrl) ? officialUrl : 'https://studygrid.in',
    status: VALID_RESULT_STATUSES.has(item.status) ? item.status : 'Active',
    isUserAdded: item.isUserAdded ?? true,
  };

  if (item.slug) payload.slug = clampString(item.slug, 200);
  if (item.university) payload.university = clampString(item.university, 120);
  if (item.govtType && VALID_GOVT_TYPES.has(item.govtType)) payload.govtType = item.govtType;
  if (item.govtState) payload.govtState = clampString(item.govtState, 80);
  if (item.govtPost) payload.govtPost = clampString(item.govtPost, 150);
  if (item.itemType && VALID_RESULT_ITEM_TYPES.has(item.itemType)) payload.itemType = item.itemType;
  if (typeof item.isNew === 'boolean') payload.isNew = item.isNew;
  if (item.updatedNote) payload.updatedNote = clampString(item.updatedNote, 300);
  if (item.publishedDate) payload.publishedDate = clampString(item.publishedDate, 40);
  if (item.description) payload.description = clampString(item.description, 4000);
  if (auth.currentUser?.uid) payload.authorUid = auth.currentUser.uid;

  return payload;
}

function fromFirestoreResultDoc(
  docId: string,
  data: Record<string, unknown>
): { item: ExamResultItem; sortMs: number } {
  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);

  const item: ExamResultItem = {
    id: docId,
    slug: typeof data.slug === 'string' ? data.slug : undefined,
    title: typeof data.title === 'string' ? data.title : 'Exam Update',
    category: VALID_RESULT_CATEGORIES.has(data.category as ResultCategory)
      ? (data.category as ResultCategory)
      : 'Govt Job',
    university: typeof data.university === 'string'
      ? (data.university as ExamResultItem['university'])
      : undefined,
    boardOrExam: typeof data.boardOrExam === 'string' ? data.boardOrExam : 'General',
    govtType: VALID_GOVT_TYPES.has(data.govtType as GovtType)
      ? (data.govtType as GovtType)
      : undefined,
    govtState: typeof data.govtState === 'string' ? data.govtState : undefined,
    govtPost: typeof data.govtPost === 'string' ? data.govtPost : undefined,
    classLevel: typeof data.classLevel === 'string' ? data.classLevel : 'N/A',
    year: typeof data.year === 'string' ? data.year : String(new Date().getFullYear()),
    officialUrl: typeof data.officialUrl === 'string' ? data.officialUrl : '',
    status: VALID_RESULT_STATUSES.has(data.status as ResultStatus)
      ? (data.status as ResultStatus)
      : 'Active',
    itemType: VALID_RESULT_ITEM_TYPES.has(data.itemType as ResultItemType)
      ? (data.itemType as ResultItemType)
      : undefined,
    isNew: typeof data.isNew === 'boolean' ? data.isNew : undefined,
    updatedNote: typeof data.updatedNote === 'string' ? data.updatedNote : undefined,
    publishedDate: typeof data.publishedDate === 'string' ? data.publishedDate : undefined,
    description: typeof data.description === 'string' ? data.description : undefined,
    ...(createdMs > 0 ? { createdAt: createdMs } : {}),
    isUserAdded: typeof data.isUserAdded === 'boolean' ? data.isUserAdded : true,
  };

  return { item, sortMs: updatedMs || createdMs };
}

export function subscribeToResults(
  onData: (results: ExamResultItem[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const colRef = collection(db, RESULTS_COLLECTION);
  return onSnapshot(
    query(colRef),
    (snapshot) => {
      const parsed = snapshot.docs.map((d) =>
        fromFirestoreResultDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => b.sortMs - a.sortMs);
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, RESULTS_COLLECTION, onError)
  );
}

export async function saveResultToFirestore(
  item: ExamResultItem,
  isEdit: boolean
): Promise<ExamResultItem> {
  const docId = sanitizeMaterialDocId(item.id);
  const docPath = `${RESULTS_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(db, RESULTS_COLLECTION, docId);
    const payload = toFirestoreResultPayload(item);

    if (isEdit) {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const existingData = snap.data() as Record<string, unknown>;
        const updatePayload: Record<string, unknown | FieldValue> = {
          ...payload,
          updatedAt: serverTimestamp(),
        };
        for (const key of ['university', 'govtType', 'govtState', 'govtPost', 'description']) {
          if (payload[key] === undefined && existingData[key] !== undefined) {
            updatePayload[key] = deleteField();
          }
        }
        await updateDoc(docRef, updatePayload);
        return { ...item, id: docId };
      }
    }

    await setDoc(docRef, {
      ...payload,
      createdAt: toFirestoreCreatedAtField(item.createdAt),
      updatedAt: serverTimestamp(),
    });
    return { ...item, id: docId };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function deleteResultFromFirestore(resultId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(resultId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, RESULTS_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${RESULTS_COLLECTION}/${docId}`);
  }
}

export async function clearAllResultsInFirestore(resultIds: string[]): Promise<void> {
  return clearCollectionDocsByIds(RESULTS_COLLECTION, resultIds);
}

export async function syncResultsBatchToFirestore(results: ExamResultItem[]): Promise<number> {
  if (results.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < results.length; i += CHUNK_SIZE) {
      const chunk = results.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const r of chunk) {
        const docId = sanitizeMaterialDocId(r.id);
        const docRef = doc(db, RESULTS_COLLECTION, docId);
        const payload = toFirestoreResultPayload(r);
        batch.set(
          docRef,
          {
            ...payload,
            createdAt: toFirestoreCreatedAtField(r.createdAt),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, RESULTS_COLLECTION);
  }
}

// =============================================================================
// 4. DAILY CURRENT AFFAIRS (`current_affairs`)
// =============================================================================

function toFirestoreCurrentAffairsPayload(
  item: CurrentAffairsItem
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    date: clampString(item.date, 30) || formatLocalDateYmd(),
    title: clampString(item.title, 300) || 'Daily Update',
    category: VALID_CA_CATEGORIES.has(item.category) ? item.category : 'National',
    summary: clampString(item.summary, 4000) || 'Summary update.',
    isUserAdded: item.isUserAdded ?? true,
  };
  const examTip = clampString(item.examTip, 1000);
  if (examTip) payload.examTip = examTip;
  if (auth.currentUser?.uid) payload.authorUid = auth.currentUser.uid;
  return payload;
}

function fromFirestoreCurrentAffairsDoc(
  docId: string,
  data: Record<string, unknown>
): { item: CurrentAffairsItem; sortMs: number } {
  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);

  const item: CurrentAffairsItem = {
    id: docId,
    date: typeof data.date === 'string' ? data.date : formatLocalDateYmd(),
    title: typeof data.title === 'string' ? data.title : 'Daily Update',
    category: VALID_CA_CATEGORIES.has(data.category as CurrentAffairsCategory)
      ? (data.category as CurrentAffairsCategory)
      : 'National',
    summary: typeof data.summary === 'string' ? data.summary : '',
    examTip: typeof data.examTip === 'string' ? data.examTip : undefined,
    ...(createdMs > 0 ? { createdAt: createdMs } : {}),
    isUserAdded: typeof data.isUserAdded === 'boolean' ? data.isUserAdded : true,
  };

  return { item, sortMs: updatedMs || createdMs };
}

export function subscribeToCurrentAffairs(
  onData: (items: CurrentAffairsItem[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const colRef = collection(db, CURRENT_AFFAIRS_COLLECTION);
  return onSnapshot(
    query(colRef),
    (snapshot) => {
      const parsed = snapshot.docs.map((d) =>
        fromFirestoreCurrentAffairsDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => {
        const byDate = b.item.date.localeCompare(a.item.date);
        return byDate !== 0 ? byDate : b.sortMs - a.sortMs;
      });
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, CURRENT_AFFAIRS_COLLECTION, onError)
  );
}

export async function saveCurrentAffairsToFirestore(
  item: CurrentAffairsItem,
  isEdit: boolean
): Promise<CurrentAffairsItem> {
  const docId = sanitizeMaterialDocId(item.id);
  const docPath = `${CURRENT_AFFAIRS_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(db, CURRENT_AFFAIRS_COLLECTION, docId);
    const payload = toFirestoreCurrentAffairsPayload(item);

    if (isEdit) {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const existingData = snap.data() as Record<string, unknown>;
        const updatePayload: Record<string, unknown | FieldValue> = {
          ...payload,
          updatedAt: serverTimestamp(),
        };
        if (payload.examTip === undefined && existingData.examTip !== undefined) {
          updatePayload.examTip = deleteField();
        }
        await updateDoc(docRef, updatePayload);
        return { ...item, id: docId };
      }
    }

    await setDoc(docRef, {
      ...payload,
      createdAt: toFirestoreCreatedAtField(item.createdAt),
      updatedAt: serverTimestamp(),
    });
    return { ...item, id: docId };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function deleteCurrentAffairsFromFirestore(itemId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(itemId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, CURRENT_AFFAIRS_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${CURRENT_AFFAIRS_COLLECTION}/${docId}`);
  }
}

export async function clearAllCurrentAffairsInFirestore(itemIds: string[]): Promise<void> {
  return clearCollectionDocsByIds(CURRENT_AFFAIRS_COLLECTION, itemIds);
}

export async function syncCurrentAffairsBatchToFirestore(
  items: CurrentAffairsItem[]
): Promise<number> {
  if (items.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      const chunk = items.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const docId = sanitizeMaterialDocId(item.id);
        const docRef = doc(db, CURRENT_AFFAIRS_COLLECTION, docId);
        const payload = toFirestoreCurrentAffairsPayload(item);
        batch.set(
          docRef,
          {
            ...payload,
            createdAt: toFirestoreCreatedAtField(item.createdAt),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, CURRENT_AFFAIRS_COLLECTION);
  }
}

// =============================================================================
// 5. LIVE NOTIFICATIONS & TRENDING SLOTS (`notifications`)
// =============================================================================

function toFirestoreNotificationPayload(item: LiveNotificationItem): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    title: clampString(item.title, 300) || 'Live Update',
    tag: VALID_NOTIF_TAGS.has(item.tag) ? item.tag : 'Study Material',
    targetCategory: VALID_CATEGORIES.has(item.targetCategory) ? item.targetCategory : 'School',
    date: clampString(item.date, 30) || formatLocalDateYmd(),
    publishedToBell: Boolean(item.publishedToBell),
    isUserAdded: item.isUserAdded ?? true,
  };

  if (item.slug) payload.slug = clampString(item.slug, 200);
  const linkUrl = clampString(item.linkUrl, 1000);
  if (linkUrl && isSafeHttpUrl(linkUrl)) payload.linkUrl = linkUrl;
  const actionLabel = clampString(item.actionLabel, 80);
  if (actionLabel) payload.actionLabel = actionLabel;
  if (item.materialId) payload.materialId = clampString(item.materialId, 128);
  const description = clampString(item.description, 4000);
  if (description) payload.description = description;
  if (typeof item.showInTrending === 'boolean') payload.showInTrending = item.showInTrending;
  if (item.trendingBadge) payload.trendingBadge = clampString(item.trendingBadge, 60);
  if (typeof item.trendingOrder === 'number' && Number.isFinite(item.trendingOrder)) {
    payload.trendingOrder = Math.floor(item.trendingOrder);
  }
  if (item.expiryDuration && VALID_EXPIRY_DURATIONS.has(item.expiryDuration)) {
    payload.expiryDuration = item.expiryDuration;
  }
  if (item.expiresAt === null || (typeof item.expiresAt === 'number' && Number.isFinite(item.expiresAt))) {
    payload.expiresAt = item.expiresAt;
  }
  if (auth.currentUser?.uid) payload.authorUid = auth.currentUser.uid;

  return payload;
}

function fromFirestoreNotificationDoc(
  docId: string,
  data: Record<string, unknown>
): { item: LiveNotificationItem; sortMs: number } {
  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);

  const item: LiveNotificationItem = {
    id: docId,
    slug: typeof data.slug === 'string' ? data.slug : undefined,
    title: typeof data.title === 'string' ? data.title : 'Live Update',
    tag: VALID_NOTIF_TAGS.has(data.tag as NotificationTag)
      ? (data.tag as NotificationTag)
      : 'Study Material',
    targetCategory: VALID_CATEGORIES.has(data.targetCategory as StudyCategory)
      ? (data.targetCategory as StudyCategory)
      : 'School',
    date: typeof data.date === 'string' ? data.date : formatLocalDateYmd(),
    linkUrl: typeof data.linkUrl === 'string' ? data.linkUrl : undefined,
    actionLabel: typeof data.actionLabel === 'string' ? data.actionLabel : undefined,
    materialId: typeof data.materialId === 'string' ? data.materialId : undefined,
    description: typeof data.description === 'string' ? data.description : undefined,
    publishedToBell: typeof data.publishedToBell === 'boolean' ? data.publishedToBell : true,
    showInTrending: typeof data.showInTrending === 'boolean' ? data.showInTrending : true,
    trendingBadge:
      typeof data.trendingBadge === 'string'
        ? (data.trendingBadge as TrendingBadgeType)
        : undefined,
    trendingOrder: typeof data.trendingOrder === 'number' ? data.trendingOrder : undefined,
    expiryDuration: VALID_EXPIRY_DURATIONS.has(data.expiryDuration as TrendingExpiryDuration)
      ? (data.expiryDuration as TrendingExpiryDuration)
      : undefined,
    createdAt: createdMs > 0 ? createdMs : undefined,
    expiresAt:
      data.expiresAt === null || typeof data.expiresAt === 'number'
        ? (data.expiresAt as number | null)
        : undefined,
    isUserAdded: typeof data.isUserAdded === 'boolean' ? data.isUserAdded : true,
  };

  return { item, sortMs: updatedMs || createdMs };
}

export function subscribeToNotifications(
  onData: (items: LiveNotificationItem[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const colRef = collection(db, NOTIFICATIONS_COLLECTION);
  return onSnapshot(
    query(colRef),
    (snapshot) => {
      const parsed = snapshot.docs.map((d) =>
        fromFirestoreNotificationDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => {
        const orderA =
          typeof a.item.trendingOrder === 'number' && a.item.trendingOrder > 0
            ? a.item.trendingOrder
            : Number.MAX_SAFE_INTEGER;
        const orderB =
          typeof b.item.trendingOrder === 'number' && b.item.trendingOrder > 0
            ? b.item.trendingOrder
            : Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) return orderA - orderB;
        return b.sortMs - a.sortMs;
      });
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, NOTIFICATIONS_COLLECTION, onError)
  );
}

export async function saveNotificationToFirestore(
  item: LiveNotificationItem,
  isEdit: boolean
): Promise<LiveNotificationItem> {
  const docId = sanitizeMaterialDocId(item.id);
  const docPath = `${NOTIFICATIONS_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(db, NOTIFICATIONS_COLLECTION, docId);
    const payload = toFirestoreNotificationPayload(item);

    if (isEdit) {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const existingData = snap.data() as Record<string, unknown>;
        const updatePayload: Record<string, unknown | FieldValue> = {
          ...payload,
          updatedAt: serverTimestamp(),
        };
        for (const key of ['linkUrl', 'materialId', 'description']) {
          if (payload[key] === undefined && existingData[key] !== undefined) {
            updatePayload[key] = deleteField();
          }
        }
        await updateDoc(docRef, updatePayload);
        return { ...item, id: docId };
      }
    }

    await setDoc(docRef, {
      ...payload,
      createdAt: toFirestoreCreatedAtField(item.createdAt),
      updatedAt: serverTimestamp(),
    });
    return { ...item, id: docId };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function updateNotificationFieldsInFirestore(
  notifId: string,
  fields: Record<string, unknown>
): Promise<void> {
  const docId = sanitizeMaterialDocId(notifId);
  try {
    assertFirebaseConfigured();
    await updateDoc(doc(db, NOTIFICATIONS_COLLECTION, docId), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${NOTIFICATIONS_COLLECTION}/${docId}`
    );
  }
}

export async function reorderNotificationsInFirestore(
  orderedItems: Array<{ id: string; trendingOrder: number }>
): Promise<void> {
  if (orderedItems.length === 0) return;
  try {
    assertFirebaseConfigured();
    const batch = writeBatch(db);
    for (const entry of orderedItems) {
      const docId = sanitizeMaterialDocId(entry.id);
      batch.update(doc(db, NOTIFICATIONS_COLLECTION, docId), {
        trendingOrder: entry.trendingOrder,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, NOTIFICATIONS_COLLECTION);
  }
}

export async function deleteNotificationFromFirestore(notifId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(notifId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, NOTIFICATIONS_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${NOTIFICATIONS_COLLECTION}/${docId}`
    );
  }
}

export async function clearAllNotificationsInFirestore(notifIds: string[]): Promise<void> {
  return clearCollectionDocsByIds(NOTIFICATIONS_COLLECTION, notifIds);
}

export async function syncNotificationsBatchToFirestore(
  items: LiveNotificationItem[]
): Promise<number> {
  if (items.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      const chunk = items.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const docId = sanitizeMaterialDocId(item.id);
        const docRef = doc(db, NOTIFICATIONS_COLLECTION, docId);
        const payload = toFirestoreNotificationPayload(item);
        batch.set(
          docRef,
          {
            ...payload,
            createdAt: toFirestoreCreatedAtField(item.createdAt),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, NOTIFICATIONS_COLLECTION);
  }
}

// =============================================================================
// 6. STUDENT NOTE REQUESTS (`note_requests`)
// =============================================================================

function formatNoteRequestDateLabel(rawLabel: unknown, fallbackMs?: number): string {
  const cleaned = clampString(rawLabel, 40);
  if (cleaned) return cleaned;
  const dateObj = fallbackMs && fallbackMs > 0 ? new Date(fallbackMs) : new Date();
  return dateObj.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function fromFirestoreNoteRequestDoc(
  docId: string,
  data: Record<string, unknown>
): { item: NoteRequestItem; sortMs: number } {
  const createdMs = extractTimestampMs(data.createdAt);
  const updatedMs = extractTimestampMs(data.updatedAt);
  const status: NoteRequestItem['status'] = data.status === 'Fulfilled' ? 'Fulfilled' : 'Pending';

  return {
    item: {
      id: docId,
      studentName: typeof data.studentName === 'string' ? data.studentName : '',
      boardOrExam: typeof data.boardOrExam === 'string' ? data.boardOrExam : 'General',
      classOrPost: typeof data.classOrPost === 'string' ? data.classOrPost : 'General',
      subjectOrTopic: typeof data.subjectOrTopic === 'string' ? data.subjectOrTopic : '',
      createdAt: formatNoteRequestDateLabel(data.dateLabel, createdMs || updatedMs),
      status,
    },
    sortMs: createdMs || updatedMs,
  };
}

export function subscribeToNoteRequests(
  onData: (items: NoteRequestItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, NOTE_REQUESTS_COLLECTION));
  return onSnapshot(
    q,
    (snap) => {
      const parsed = snap.docs.map((d) =>
        fromFirestoreNoteRequestDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => b.sortMs - a.sortMs);
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, NOTE_REQUESTS_COLLECTION, onError)
  );
}

export async function createNoteRequestInFirestore(
  item: NoteRequestItem
): Promise<NoteRequestItem> {
  const docId = sanitizeMaterialDocId(item.id || `req-${Date.now()}`);
  const docPath = `${NOTE_REQUESTS_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const studentName = clampString(item.studentName, 100);
    const boardOrExam = clampString(item.boardOrExam, 120);
    const classOrPost = clampString(item.classOrPost, 100) || 'General';
    const subjectOrTopic = clampString(item.subjectOrTopic, 1000);
    if (!boardOrExam || !subjectOrTopic) {
      throw new Error('Please fill in the board/exam and topic before submitting.');
    }
    const dateLabel = formatNoteRequestDateLabel(item.createdAt);
    await setDoc(doc(db, NOTE_REQUESTS_COLLECTION, docId), {
      studentName,
      boardOrExam,
      classOrPost,
      subjectOrTopic,
      dateLabel,
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: docId,
      studentName,
      boardOrExam,
      classOrPost,
      subjectOrTopic,
      createdAt: dateLabel,
      status: 'Pending',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateNoteRequestStatusInFirestore(
  requestId: string,
  status: NoteRequestItem['status']
): Promise<void> {
  const docId = sanitizeMaterialDocId(requestId);
  const docPath = `${NOTE_REQUESTS_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    await updateDoc(doc(db, NOTE_REQUESTS_COLLECTION, docId), {
      status: status === 'Fulfilled' ? 'Fulfilled' : 'Pending',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteNoteRequestFromFirestore(requestId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(requestId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, NOTE_REQUESTS_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${NOTE_REQUESTS_COLLECTION}/${docId}`
    );
  }
}

export async function syncNoteRequestsBatchToFirestore(
  items: NoteRequestItem[]
): Promise<number> {
  if (items.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    const existingSnap = await getDocs(collection(db, NOTE_REQUESTS_COLLECTION));
    const existingCreatedAtMap = new Map<string, unknown>();
    for (const d of existingSnap.docs) {
      existingCreatedAtMap.set(d.id, d.data().createdAt);
    }

    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      const chunk = items.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const docId = sanitizeMaterialDocId(item.id || `req-${Date.now()}-${written}`);
        const docRef = doc(db, NOTE_REQUESTS_COLLECTION, docId);
        const existingCreatedAt = existingCreatedAtMap.get(docId);
        batch.set(docRef, {
          studentName: clampString(item.studentName, 100),
          boardOrExam: clampString(item.boardOrExam, 120) || 'General',
          classOrPost: clampString(item.classOrPost, 100) || 'General',
          subjectOrTopic: clampString(item.subjectOrTopic, 1000) || 'Study Notes Request',
          dateLabel: formatNoteRequestDateLabel(item.createdAt),
          status: item.status === 'Fulfilled' ? 'Fulfilled' : 'Pending',
          createdAt: existingCreatedAt ?? toFirestoreCreatedAtField(item.createdAt),
          updatedAt: serverTimestamp(),
        });
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, NOTE_REQUESTS_COLLECTION);
  }
}

// =============================================================================
// 7. SITE-WIDE GOOGLE ADSENSE CONFIG (`adsense_config/default`)
// =============================================================================

function normalizeAdSenseConfigPayload(config: AdSenseConfig): AdSenseConfig {
  const cleanPubId = String(config.publisherId ?? '').trim().slice(0, 40);
  if (cleanPubId && !isValidAdSensePublisherId(cleanPubId)) {
    throw new Error(
      'Publisher ID must be empty or match ca-pub-xxxxxxxxxxxxxxxx (16 digits).'
    );
  }
  if (config.enabled && !cleanPubId) {
    throw new Error('Please enter a valid Google AdSense Publisher ID before enabling ads.');
  }
  return {
    publisherId: cleanPubId,
    enabled: Boolean(config.enabled),
    slots: {
      homeBanner: Boolean(config.slots?.homeBanner),
      inFeedMaterials: Boolean(config.slots?.inFeedMaterials),
      readerFooter: Boolean(config.slots?.readerFooter),
      labFooter: Boolean(config.slots?.labFooter),
    },
    slotIds: {
      homeBanner: clampString(config.slotIds?.homeBanner, 40),
      inFeedMaterials: clampString(config.slotIds?.inFeedMaterials, 40),
      readerFooter: clampString(config.slotIds?.readerFooter, 40),
      labFooter: clampString(config.slotIds?.labFooter, 40),
    },
  };
}

function fromFirestoreAdSenseDoc(data: Record<string, unknown>): AdSenseConfig {
  const rawSlots = (data.slots && typeof data.slots === 'object' ? data.slots : {}) as Record<
    string,
    unknown
  >;
  const rawSlotIds = (
    data.slotIds && typeof data.slotIds === 'object' ? data.slotIds : {}
  ) as Record<string, unknown>;
  return {
    publisherId: typeof data.publisherId === 'string' ? data.publisherId.trim() : '',
    enabled: Boolean(data.enabled),
    slots: {
      homeBanner:
        typeof rawSlots.homeBanner === 'boolean'
          ? rawSlots.homeBanner
          : DEFAULT_ADSENSE_CONFIG.slots.homeBanner,
      inFeedMaterials:
        typeof rawSlots.inFeedMaterials === 'boolean'
          ? rawSlots.inFeedMaterials
          : DEFAULT_ADSENSE_CONFIG.slots.inFeedMaterials,
      readerFooter:
        typeof rawSlots.readerFooter === 'boolean'
          ? rawSlots.readerFooter
          : DEFAULT_ADSENSE_CONFIG.slots.readerFooter,
      labFooter:
        typeof rawSlots.labFooter === 'boolean'
          ? rawSlots.labFooter
          : DEFAULT_ADSENSE_CONFIG.slots.labFooter,
    },
    slotIds: {
      homeBanner: typeof rawSlotIds.homeBanner === 'string' ? rawSlotIds.homeBanner : '',
      inFeedMaterials:
        typeof rawSlotIds.inFeedMaterials === 'string' ? rawSlotIds.inFeedMaterials : '',
      readerFooter: typeof rawSlotIds.readerFooter === 'string' ? rawSlotIds.readerFooter : '',
      labFooter: typeof rawSlotIds.labFooter === 'string' ? rawSlotIds.labFooter : '',
    },
  };
}

export function subscribeToAdSenseConfig(
  onData: (config: AdSenseConfig, existsInFirestore: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const docRef = doc(db, ADSENSE_CONFIG_COLLECTION, ADSENSE_CONFIG_DOC_ID);
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_ADSENSE_CONFIG, false);
        return;
      }
      onData(fromFirestoreAdSenseDoc(snap.data() as Record<string, unknown>), true);
    },
    (error) =>
      wrapListenerError(
        error,
        `${ADSENSE_CONFIG_COLLECTION}/${ADSENSE_CONFIG_DOC_ID}`,
        onError
      )
  );
}

export async function saveAdSenseConfigToFirestore(
  config: AdSenseConfig
): Promise<AdSenseConfig> {
  const docPath = `${ADSENSE_CONFIG_COLLECTION}/${ADSENSE_CONFIG_DOC_ID}`;
  try {
    assertFirebaseConfigured();
    const normalized = normalizeAdSenseConfigPayload(config);
    const docRef = doc(db, ADSENSE_CONFIG_COLLECTION, ADSENSE_CONFIG_DOC_ID);
    const payload: Record<string, unknown> = {
      ...normalized,
      ...(auth.currentUser?.uid ? { authorUid: auth.currentUser.uid } : {}),
    };
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return normalized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

// =============================================================================
// 8. COMPUTER & SKILL HUB GUIDES (`computer_guides`)
// =============================================================================

const VALID_COMP_RESOURCE_KINDS: ReadonlySet<ComputerGuideResourceKind> = new Set([
  'Syllabus',
  'Books',
  'Notes',
  'MCQs',
  'Sample Papers',
  'Previous Year Question Paper',
]);

function toFirestoreComputerGuidePayload(
  guide: ComputerSkillGuide
): Record<string, unknown> {
  const rawPdf = convertGoogleDriveShareToPreviewUrl(String(guide.pdfUrl ?? '').trim()).url;
  const pdfUrl = isSafeHttpUrl(rawPdf) ? rawPdf.slice(0, 1000) : '';
  const rawKeywords = Array.isArray(guide.keywords)
    ? guide.keywords.map((k) => clampString(k, 120)).filter(Boolean).slice(0, 30)
    : [];
  const rawContent = String(guide.articleContent ?? '').trim();
  if (rawContent.length > 60000) {
    throw new Error(
      `Guide content is ${rawContent.length.toLocaleString()} characters, exceeding the 60,000-character Firestore field limit.`
    );
  }

  const payload: Record<string, unknown> = {
    title: clampString(guide.title, 300) || 'Untitled Guide',
    topicName: clampString(guide.topicName, 120) || 'Computer Skills',
    summary: clampString(guide.summary, 2000),
    keywords: rawKeywords,
    articleContent: rawContent || 'Guide details updated via StudyGrid Admin.',
    updatedDate: clampString(guide.updatedDate, 30) || formatLocalDateYmd(),
    isUserAdded: guide.isUserAdded ?? false,
  };

  const slug = clampString(guide.slug, 200);
  if (slug) payload.slug = slug;
  if (guide.resourceKind && VALID_COMP_RESOURCE_KINDS.has(guide.resourceKind)) {
    payload.resourceKind = guide.resourceKind;
  }
  const examOrTarget = clampString(guide.examOrTarget, 200);
  if (examOrTarget) payload.examOrTarget = examOrTarget;
  if (guide.difficulty && VALID_DIFFICULTIES.has(guide.difficulty)) {
    payload.difficulty = guide.difficulty;
  }
  if (
    typeof guide.estimatedReadMin === 'number' &&
    Number.isFinite(guide.estimatedReadMin) &&
    guide.estimatedReadMin >= 1 &&
    guide.estimatedReadMin <= 300
  ) {
    payload.estimatedReadMin = Math.round(guide.estimatedReadMin);
  }
  if (pdfUrl) payload.pdfUrl = pdfUrl;
  if (auth.currentUser?.uid) payload.authorUid = auth.currentUser.uid;

  return payload;
}

function fromFirestoreComputerGuideDoc(
  docId: string,
  data: Record<string, unknown>
): { item: ComputerSkillGuide; sortMs: number } {
  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);
  return {
    item: {
      id: docId,
      slug: typeof data.slug === 'string' ? data.slug : undefined,
      title: typeof data.title === 'string' ? data.title : 'Untitled Guide',
      topicName: typeof data.topicName === 'string' ? data.topicName : 'Computer Skills',
      resourceKind: VALID_COMP_RESOURCE_KINDS.has(data.resourceKind as ComputerGuideResourceKind)
        ? (data.resourceKind as ComputerGuideResourceKind)
        : undefined,
      summary: typeof data.summary === 'string' ? data.summary : '',
      keywords: Array.isArray(data.keywords)
        ? data.keywords.filter((k): k is string => typeof k === 'string')
        : [],
      articleContent: typeof data.articleContent === 'string' ? data.articleContent : '',
      examOrTarget: typeof data.examOrTarget === 'string' ? data.examOrTarget : undefined,
      difficulty: VALID_DIFFICULTIES.has(data.difficulty as Difficulty)
        ? (data.difficulty as Difficulty)
        : undefined,
      estimatedReadMin:
        typeof data.estimatedReadMin === 'number' ? data.estimatedReadMin : undefined,
      updatedDate:
        typeof data.updatedDate === 'string' && data.updatedDate.trim()
          ? data.updatedDate
          : formatLocalDateYmd(),
      pdfUrl: typeof data.pdfUrl === 'string' && data.pdfUrl.trim() ? data.pdfUrl : undefined,
      isUserAdded: typeof data.isUserAdded === 'boolean' ? data.isUserAdded : false,
    },
    sortMs: updatedMs || createdMs,
  };
}

export function subscribeToComputerGuides(
  onData: (guides: ComputerSkillGuide[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, COMPUTER_GUIDES_COLLECTION));
  return onSnapshot(
    q,
    (snap) => {
      const parsed = snap.docs.map((d) =>
        fromFirestoreComputerGuideDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => b.sortMs - a.sortMs);
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, COMPUTER_GUIDES_COLLECTION, onError)
  );
}

export async function saveComputerGuideToFirestore(
  guide: ComputerSkillGuide,
  isEdit: boolean
): Promise<ComputerSkillGuide> {
  const docId = sanitizeMaterialDocId(guide.id);
  const docPath = `${COMPUTER_GUIDES_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(db, COMPUTER_GUIDES_COLLECTION, docId);
    const payload = toFirestoreComputerGuidePayload(guide);
    if (isEdit) {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const existingData = snap.data() as Record<string, unknown>;
        const updatePayload: Record<string, unknown | FieldValue> = {
          ...payload,
          updatedAt: serverTimestamp(),
        };
        for (const key of [
          'slug',
          'resourceKind',
          'examOrTarget',
          'difficulty',
          'estimatedReadMin',
          'pdfUrl',
        ]) {
          if (payload[key] === undefined && existingData[key] !== undefined) {
            updatePayload[key] = deleteField();
          }
        }
        await updateDoc(docRef, updatePayload);
        return { ...guide, id: docId };
      }
    }
    await setDoc(docRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...guide, id: docId };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function deleteComputerGuideFromFirestore(guideId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(guideId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, COMPUTER_GUIDES_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${COMPUTER_GUIDES_COLLECTION}/${docId}`
    );
  }
}

export async function syncComputerGuidesBatchToFirestore(
  items: ComputerSkillGuide[]
): Promise<number> {
  if (items.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      const chunk = items.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const docId = sanitizeMaterialDocId(item.id);
        const docRef = doc(db, COMPUTER_GUIDES_COLLECTION, docId);
        const payload = toFirestoreComputerGuidePayload(item);
        batch.set(
          docRef,
          {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COMPUTER_GUIDES_COLLECTION);
  }
}

// =============================================================================
// 9. CUSTOM GRAPHS, SCIENCE SIMULATORS & GEOGRAPHY FIGURES (`custom_graphs`)
// =============================================================================

const VALID_GRAPH_DESTINATIONS: ReadonlySet<InteractiveGraphItem['destination']> = new Set([
  'interactive-graphs',
  'science',
  'geography-charts',
]);
const VALID_GRAPH_SUBJECTS: ReadonlySet<GraphSubjectId> = new Set(['mathematics', 'economics']);
const VALID_STUDY_MOTIVES: ReadonlySet<StudyMotiveId> = new Set([
  'school',
  'college',
  'competitive',
  'all',
]);
const VALID_SCIENCE_BRANCHES: ReadonlySet<Exclude<ScienceBranchId, 'general-science'>> = new Set([
  'physics',
  'chemistry',
  'biology',
]);

function toFirestoreCustomGraphPayload(
  graph: InteractiveGraphItem
): Record<string, unknown> {
  const destination: InteractiveGraphItem['destination'] = VALID_GRAPH_DESTINATIONS.has(
    graph.destination
  )
    ? graph.destination
    : 'interactive-graphs';

  const payload: Record<string, unknown> = {
    title: clampString(graph.title, 300) || 'Untitled Graph',
    subtitle: clampString(graph.subtitle, 500),
    destination,
    plotterPreset: clampString(graph.plotterPreset, 80) || 'linear',
    isUserAdded: graph.isUserAdded ?? true,
  };

  if (graph.graphSubject && VALID_GRAPH_SUBJECTS.has(graph.graphSubject)) {
    payload.graphSubject = graph.graphSubject;
  }
  if (graph.studyMotive && VALID_STUDY_MOTIVES.has(graph.studyMotive)) {
    payload.studyMotive = graph.studyMotive;
  }
  if (Array.isArray(graph.schoolClasses) && graph.schoolClasses.length > 0) {
    payload.schoolClasses = graph.schoolClasses
      .map((c) => clampString(c, 40))
      .filter(Boolean)
      .slice(0, 10);
  }
  if (Array.isArray(graph.collegeYears) && graph.collegeYears.length > 0) {
    payload.collegeYears = graph.collegeYears
      .map((c) => clampString(c, 40))
      .filter(Boolean)
      .slice(0, 10);
  }
  if (graph.scienceBranch && VALID_SCIENCE_BRANCHES.has(graph.scienceBranch)) {
    payload.scienceBranch = graph.scienceBranch;
  }
  if (
    graph.figureKind === 'interactive-graph' ||
    graph.figureKind === 'figure-diagram' ||
    graph.figureKind === '3d-model'
  ) {
    payload.figureKind = graph.figureKind;
  }
  const formulaLabel = clampString(graph.formulaLabel, 200);
  if (formulaLabel) payload.formulaLabel = formulaLabel;

  const rawDiagramImg = String(graph.diagramImageUrl ?? '').trim();
  if (rawDiagramImg && isSafeHttpUrl(rawDiagramImg)) {
    payload.diagramImageUrl = rawDiagramImg.slice(0, 1000);
  }
  const rawModel3dUrl = String(graph.model3dUrl ?? '').trim();
  if (rawModel3dUrl && isSafeHttpUrl(rawModel3dUrl)) {
    payload.model3dUrl = rawModel3dUrl.slice(0, 1000);
  }
  if (Array.isArray(graph.keyPoints) && graph.keyPoints.length > 0) {
    const cleanPoints = graph.keyPoints
      .map((p) => clampString(p, 300))
      .filter(Boolean)
      .slice(0, 25);
    if (cleanPoints.length > 0) payload.keyPoints = cleanPoints;
  }
  const schoolNote = clampString(graph.schoolNote, 4000);
  if (schoolNote) payload.schoolNote = schoolNote;
  const collegeNote = clampString(graph.collegeNote, 4000);
  if (collegeNote) payload.collegeNote = collegeNote;
  const competitiveNote = clampString(graph.competitiveNote, 4000);
  if (competitiveNote) payload.competitiveNote = competitiveNote;
  const generalNote = clampString(graph.generalNote, 4000);
  if (generalNote) payload.generalNote = generalNote;

  const rawExternalUrl = String(graph.externalUrl ?? '').trim();
  if (rawExternalUrl && isSafeHttpUrl(rawExternalUrl)) {
    payload.externalUrl = rawExternalUrl.slice(0, 1000);
  }
  if (auth.currentUser?.uid) payload.authorUid = auth.currentUser.uid;

  return payload;
}

function fromFirestoreCustomGraphDoc(
  docId: string,
  data: Record<string, unknown>
): { item: InteractiveGraphItem; sortMs: number } {
  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);
  const destination: InteractiveGraphItem['destination'] = VALID_GRAPH_DESTINATIONS.has(
    data.destination as InteractiveGraphItem['destination']
  )
    ? (data.destination as InteractiveGraphItem['destination'])
    : 'interactive-graphs';

  return {
    item: {
      id: docId,
      title: typeof data.title === 'string' ? data.title : 'Untitled Graph',
      subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
      destination,
      graphSubject: VALID_GRAPH_SUBJECTS.has(data.graphSubject as GraphSubjectId)
        ? (data.graphSubject as GraphSubjectId)
        : undefined,
      studyMotive: VALID_STUDY_MOTIVES.has(data.studyMotive as StudyMotiveId)
        ? (data.studyMotive as StudyMotiveId)
        : undefined,
      schoolClasses: Array.isArray(data.schoolClasses)
        ? (data.schoolClasses.filter((c): c is string => typeof c === 'string') as GraphSchoolClass[])
        : undefined,
      collegeYears: Array.isArray(data.collegeYears)
        ? (data.collegeYears.filter((c): c is string => typeof c === 'string') as GraphCollegeYear[])
        : undefined,
      scienceBranch: VALID_SCIENCE_BRANCHES.has(
        data.scienceBranch as Exclude<ScienceBranchId, 'general-science'>
      )
        ? (data.scienceBranch as Exclude<ScienceBranchId, 'general-science'>)
        : undefined,
      figureKind:
        data.figureKind === 'interactive-graph' ||
        data.figureKind === 'figure-diagram' ||
        data.figureKind === '3d-model'
          ? data.figureKind
          : undefined,
      plotterPreset: (typeof data.plotterPreset === 'string' && data.plotterPreset.trim()
        ? data.plotterPreset
        : 'linear') as GraphPlotterTemplateId,
      formulaLabel: typeof data.formulaLabel === 'string' ? data.formulaLabel : undefined,
      diagramImageUrl:
        typeof data.diagramImageUrl === 'string' ? data.diagramImageUrl : undefined,
      model3dUrl: typeof data.model3dUrl === 'string' ? data.model3dUrl : undefined,
      keyPoints: Array.isArray(data.keyPoints)
        ? data.keyPoints.filter((p): p is string => typeof p === 'string')
        : undefined,
      schoolNote: typeof data.schoolNote === 'string' ? data.schoolNote : undefined,
      collegeNote: typeof data.collegeNote === 'string' ? data.collegeNote : undefined,
      competitiveNote:
        typeof data.competitiveNote === 'string' ? data.competitiveNote : undefined,
      generalNote: typeof data.generalNote === 'string' ? data.generalNote : undefined,
      externalUrl: typeof data.externalUrl === 'string' ? data.externalUrl : undefined,
      isUserAdded: typeof data.isUserAdded === 'boolean' ? data.isUserAdded : true,
    },
    sortMs: updatedMs || createdMs,
  };
}

export function subscribeToCustomGraphs(
  onData: (graphs: InteractiveGraphItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, CUSTOM_GRAPHS_COLLECTION));
  return onSnapshot(
    q,
    (snap) => {
      const parsed = snap.docs.map((d) =>
        fromFirestoreCustomGraphDoc(d.id, d.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => b.sortMs - a.sortMs);
      onData(parsed.map((p) => p.item));
    },
    (error) => wrapListenerError(error, CUSTOM_GRAPHS_COLLECTION, onError)
  );
}

export async function saveCustomGraphToFirestore(
  graph: InteractiveGraphItem,
  isEdit: boolean
): Promise<InteractiveGraphItem> {
  const docId = sanitizeMaterialDocId(graph.id);
  const docPath = `${CUSTOM_GRAPHS_COLLECTION}/${docId}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(db, CUSTOM_GRAPHS_COLLECTION, docId);
    const payload = toFirestoreCustomGraphPayload(graph);
    if (isEdit) {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const existingData = snap.data() as Record<string, unknown>;
        const updatePayload: Record<string, unknown | FieldValue> = {
          ...payload,
          updatedAt: serverTimestamp(),
        };
        for (const key of [
          'graphSubject',
          'studyMotive',
          'schoolClasses',
          'collegeYears',
          'scienceBranch',
          'figureKind',
          'formulaLabel',
          'diagramImageUrl',
          'model3dUrl',
          'keyPoints',
          'schoolNote',
          'collegeNote',
          'competitiveNote',
          'generalNote',
          'externalUrl',
        ]) {
          if (payload[key] === undefined && existingData[key] !== undefined) {
            updatePayload[key] = deleteField();
          }
        }
        await updateDoc(docRef, updatePayload);
        return { ...graph, id: docId };
      }
    }
    await setDoc(docRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...graph, id: docId };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function deleteCustomGraphFromFirestore(graphId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(graphId);
  try {
    assertFirebaseConfigured();
    await deleteDoc(doc(db, CUSTOM_GRAPHS_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${CUSTOM_GRAPHS_COLLECTION}/${docId}`
    );
  }
}

export async function syncCustomGraphsBatchToFirestore(
  items: InteractiveGraphItem[]
): Promise<number> {
  if (items.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;
  try {
    assertFirebaseConfigured();
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      const chunk = items.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const docId = sanitizeMaterialDocId(item.id);
        const docRef = doc(db, CUSTOM_GRAPHS_COLLECTION, docId);
        const payload = toFirestoreCustomGraphPayload(item);
        batch.set(
          docRef,
          {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        written += 1;
      }
      await batch.commit();
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, CUSTOM_GRAPHS_COLLECTION);
  }
}

// =============================================================================
// 10. SITE VISIBILITY SETTINGS (`site_settings/default`)
// =============================================================================

export const DEFAULT_SITE_VISIBILITY_SETTINGS: SiteVisibilitySettings = {
  hideEmptySections: false,
  hiddenItemIds: [],
};

function normalizeSiteSettingsPayload(
  settings: SiteVisibilitySettings
): SiteVisibilitySettings {
  const seen = new Set<string>();
  const hiddenItemIds: string[] = [];
  if (Array.isArray(settings.hiddenItemIds)) {
    for (const rawId of settings.hiddenItemIds) {
      const id = clampString(rawId, 128);
      if (id && !seen.has(id)) {
        seen.add(id);
        hiddenItemIds.push(id);
      }
    }
  }
  if (hiddenItemIds.length > MAX_HIDDEN_SITE_ITEMS) {
    throw new Error(
      `Cannot save more than ${MAX_HIDDEN_SITE_ITEMS} hidden items (got ${hiddenItemIds.length}). Please unhide some items first.`
    );
  }
  return {
    hideEmptySections: Boolean(settings.hideEmptySections),
    hiddenItemIds,
  };
}

function fromFirestoreSiteSettingsDoc(data: Record<string, unknown>): SiteVisibilitySettings {
  const seen = new Set<string>();
  const hiddenItemIds: string[] = [];
  if (Array.isArray(data.hiddenItemIds)) {
    for (const raw of data.hiddenItemIds) {
      if (typeof raw === 'string') {
        const clean = raw.trim().slice(0, 128);
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          hiddenItemIds.push(clean);
        }
      }
    }
  }
  return {
    hideEmptySections: Boolean(data.hideEmptySections),
    hiddenItemIds,
  };
}

export function subscribeToSiteSettings(
  onData: (settings: SiteVisibilitySettings, existsInFirestore: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const docRef = doc(db, SITE_SETTINGS_COLLECTION, SITE_SETTINGS_DOC_ID);
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SITE_VISIBILITY_SETTINGS, false);
        return;
      }
      onData(fromFirestoreSiteSettingsDoc(snap.data() as Record<string, unknown>), true);
    },
    (error) =>
      wrapListenerError(
        error,
        `${SITE_SETTINGS_COLLECTION}/${SITE_SETTINGS_DOC_ID}`,
        onError
      )
  );
}

export function subscribeToComputerGuidesInitializedMeta(
  onData: (initializedInFirestore: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const docRef = doc(
    db,
    SITE_SETTINGS_COLLECTION,
    SITE_SETTINGS_COMPUTER_GUIDES_META_DOC_ID
  );
  return onSnapshot(
    docRef,
    (snap) => {
      onData(snap.exists());
    },
    (error) =>
      wrapListenerError(
        error,
        `${SITE_SETTINGS_COLLECTION}/${SITE_SETTINGS_COMPUTER_GUIDES_META_DOC_ID}`,
        onError
      )
  );
}

export async function markComputerGuidesInitializedInFirestore(): Promise<void> {
  const docPath = `${SITE_SETTINGS_COLLECTION}/${SITE_SETTINGS_COMPUTER_GUIDES_META_DOC_ID}`;
  try {
    assertFirebaseConfigured();
    const docRef = doc(
      db,
      SITE_SETTINGS_COLLECTION,
      SITE_SETTINGS_COMPUTER_GUIDES_META_DOC_ID
    );
    const existingSnap = await getDoc(docRef);
    const basePayload: Record<string, unknown> = {
      hideEmptySections: false,
      hiddenItemIds: [],
      ...(auth.currentUser?.uid ? { authorUid: auth.currentUser.uid } : {}),
    };
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        ...basePayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...basePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function saveSiteSettingsToFirestore(
  settings: SiteVisibilitySettings
): Promise<SiteVisibilitySettings> {
  const docPath = `${SITE_SETTINGS_COLLECTION}/${SITE_SETTINGS_DOC_ID}`;
  try {
    assertFirebaseConfigured();
    const normalized = normalizeSiteSettingsPayload(settings);
    const docRef = doc(db, SITE_SETTINGS_COLLECTION, SITE_SETTINGS_DOC_ID);
    const payload: Record<string, unknown> = {
      ...normalized,
      ...(auth.currentUser?.uid ? { authorUid: auth.currentUser.uid } : {}),
    };
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return normalized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}
