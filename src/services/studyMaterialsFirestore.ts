import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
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
  BoardScope,
  CollegeDegreeTrack,
  CollegeStreamGroup,
  CollegeUniversity,
  CollegeYearSemester,
  GovtType,
  JobGroup,
  MaterialSection,
  ResourceType,
  StudyCategory,
  StudyMaterial,
  StudyMedium,
} from '../types';
import { sanitizeStudyMedium } from '../utils/storage';
import { convertGoogleDriveShareToPreviewUrl, isSafeHttpUrl } from '../utils/urlHelpers';

export const STUDY_MATERIALS_COLLECTION = 'study_materials';

const VALID_SECTIONS: ReadonlySet<StudyCategory> = new Set([
  'School',
  'Entrance',
  'Govt Jobs',
  'College',
]);
const VALID_STREAMS: ReadonlySet<AcademicStream> = new Set(['Science', 'Commerce', 'Arts']);
const VALID_SCOPES: ReadonlySet<BoardScope> = new Set(['National', 'State']);
const VALID_GOVT_TYPES: ReadonlySet<GovtType> = new Set(['Central', 'State']);
const VALID_JOB_GROUPS: ReadonlySet<JobGroup> = new Set([
  'Group A',
  'Group B',
  'Group C',
  'Group D',
]);

export function sanitizeMaterialDocId(rawId: string): string {
  const cleaned = rawId
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 128);
  return cleaned || `mat-${Date.now()}`;
}

function clampString(value: unknown, maxLength: number): string {
  return String(value ?? '').trim().slice(0, maxLength);
}

export function extractTimestampMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis?: unknown }).toMillis === 'function'
  ) {
    try {
      return (val as { toMillis: () => number }).toMillis();
    } catch {
      return 0;
    }
  }
  if (
    val &&
    typeof val === 'object' &&
    'seconds' in val &&
    typeof (val as { seconds?: unknown }).seconds === 'number'
  ) {
    const secs = (val as { seconds: number }).seconds;
    const nanos =
      'nanoseconds' in val && typeof (val as { nanoseconds?: unknown }).nanoseconds === 'number'
        ? (val as { nanoseconds: number }).nanoseconds
        : 0;
    const ms = secs * 1000 + Math.floor(nanos / 1_000_000);
    return Number.isFinite(ms) && ms > 0 ? ms : 0;
  }
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    return val;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return 0;
    if (/^\d+$/.test(trimmed)) {
      const numeric = Number(trimmed);
      return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
    }
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }
  return 0;
}

/**
 * Converts an existing `createdAt` value (epoch ms, ISO string, or Timestamp) into a
 * Firestore `Timestamp` so JSON backup imports preserve original creation timestamps.
 * Falls back to `serverTimestamp()` only when no valid `createdAt` exists.
 */
export function toFirestoreCreatedAtField(rawCreatedAt: unknown): Timestamp | FieldValue {
  const ms = extractTimestampMs(rawCreatedAt);
  if (ms > 0 && Number.isFinite(ms)) {
    return Timestamp.fromMillis(Math.floor(ms));
  }
  return serverTimestamp();
}

export interface StudyMaterialFirestoreRecord {
  title: string;
  classLevel: string;
  section: StudyCategory;
  subject: string;
  resourceType: ResourceType;
  driveUrl: string;
  isPublished: boolean;
  boardOrExam: string;
  scope: BoardScope;
  stream?: AcademicStream;
  medium: StudyMedium;
  year: string;
  summary: string;
  articleContent?: string;
  keyTopics?: string[];
  diagramUrls?: string[];
  isOfficialLink?: boolean;
  verifiedLabel?: string;
  bookTitle?: string;
  chapterNumber?: number;
  chapterTitle?: string;
  university?: CollegeUniversity;
  collegeGroup?: CollegeStreamGroup;
  collegeTrack?: CollegeDegreeTrack;
  yearSemester?: CollegeYearSemester;
  govtType?: GovtType;
  govtState?: string;
  jobGroup?: JobGroup;
  govtPost?: string;
  estimatedReadMin?: number;
  isUserAdded: boolean;
  sections?: MaterialSection[];
  authorUid?: string;
}

/**
 * Normalizes and enforces strict firebase-blueprint.json & firestore.rules bounds
 * before writing any StudyMaterial document to `study_materials`.
 */
export const MAX_ARTICLE_CONTENT_CHARS = 60000;

export function toFirestoreStudyMaterialPayload(
  material: StudyMaterial,
  options?: { allowLegacyIdbFallback?: boolean }
): StudyMaterialFirestoreRecord {
  const section: StudyCategory = VALID_SECTIONS.has(material.category)
    ? material.category
    : 'School';
  const scope: BoardScope = VALID_SCOPES.has(material.scope) ? material.scope : 'National';
  const rawInputPdf = (material.pdfUrl ?? '').trim();
  const isLocalOnlyPdf =
    Boolean(rawInputPdf) &&
    (/^idb-pdf:\/\//i.test(rawInputPdf) ||
      /^data:application\/pdf/i.test(rawInputPdf) ||
      /^blob:/i.test(rawInputPdf));
  if (isLocalOnlyPdf && !options?.allowLegacyIdbFallback) {
    throw new Error(
      'Local-only browser PDFs (idb-pdf://) cannot be published to Firestore. Please upload the PDF to Google Drive and paste the Google Drive share link instead.'
    );
  }
  const rawPdfUrl = isLocalOnlyPdf ? '' : convertGoogleDriveShareToPreviewUrl(rawInputPdf).url;
  const driveUrl = isSafeHttpUrl(rawPdfUrl) ? rawPdfUrl.slice(0, 1000) : '';
  if (rawInputPdf && !isLocalOnlyPdf && !driveUrl) {
    throw new Error(
      'Invalid PDF / Google Drive link. Please provide a valid https:// Google Drive share link.'
    );
  }

  const payload: StudyMaterialFirestoreRecord = {
    title: clampString(material.title, 300) || 'Untitled Study Material',
    classLevel: clampString(material.classLevel, 40) || 'N/A',
    section,
    subject: clampString(material.subject, 120) || 'General',
    resourceType: (clampString(material.resourceType, 80) || 'Notes') as ResourceType,
    driveUrl,
    isPublished: typeof material.isPublished === 'boolean' ? material.isPublished : true,
    boardOrExam: clampString(material.boardOrExam, 150) || 'General',
    scope,
    medium: sanitizeStudyMedium(material.medium),
    year: clampString(material.year, 20) || String(new Date().getFullYear()),
    summary: clampString(material.summary, 2000),
    isUserAdded: material.isUserAdded ?? true,
  };

  if (material.stream && VALID_STREAMS.has(material.stream)) {
    payload.stream = material.stream;
  }
  const rawArticleTrimmed = String(material.articleContent ?? '').trim();
  if (rawArticleTrimmed.length > MAX_ARTICLE_CONTENT_CHARS) {
    if (!options?.allowLegacyIdbFallback) {
      throw new Error(
        `Lesson text is ${rawArticleTrimmed.length.toLocaleString()} characters, exceeding the ${MAX_ARTICLE_CONTENT_CHARS.toLocaleString()}-character Firestore field limit. Please shorten it or split into multiple chapters instead of truncating content.`
      );
    }
    payload.articleContent = rawArticleTrimmed.slice(0, MAX_ARTICLE_CONTENT_CHARS);
  } else if (rawArticleTrimmed) {
    payload.articleContent = rawArticleTrimmed;
  }

  if (Array.isArray(material.keyTopics) && material.keyTopics.length > 0) {
    const cleanTopics = material.keyTopics
      .map((t) => clampString(t, 200))
      .filter(Boolean)
      .slice(0, 25);
    if (cleanTopics.length > 0) payload.keyTopics = cleanTopics;
  }

  if (Array.isArray(material.diagramUrls) && material.diagramUrls.length > 0) {
    const cleanDiagrams = material.diagramUrls
      .map((u) => clampString(u, 1000))
      .filter((u) => isSafeHttpUrl(u))
      .slice(0, 10);
    if (cleanDiagrams.length > 0) payload.diagramUrls = cleanDiagrams;
  }

  if (material.isOfficialLink === true) {
    payload.isOfficialLink = true;
  }
  const verifiedLabel = clampString(material.verifiedLabel, 120);
  if (verifiedLabel) payload.verifiedLabel = verifiedLabel;

  const bookTitle = clampString(material.bookTitle, 200);
  if (bookTitle) payload.bookTitle = bookTitle;

  if (
    typeof material.chapterNumber === 'number' &&
    Number.isFinite(material.chapterNumber) &&
    material.chapterNumber >= 1 &&
    material.chapterNumber <= 500
  ) {
    payload.chapterNumber = Math.floor(material.chapterNumber);
  }

  const chapterTitle = clampString(material.chapterTitle, 200);
  if (chapterTitle) payload.chapterTitle = chapterTitle;

  const university = clampString(material.university, 120);
  if (university) payload.university = university as CollegeUniversity;

  const collegeGroup = clampString(material.collegeGroup, 120);
  if (collegeGroup) payload.collegeGroup = collegeGroup as CollegeStreamGroup;

  const collegeTrack = clampString(material.collegeTrack, 80);
  if (collegeTrack) payload.collegeTrack = collegeTrack as CollegeDegreeTrack;

  const yearSemester = clampString(material.yearSemester, 80);
  if (yearSemester) payload.yearSemester = yearSemester as CollegeYearSemester;

  if (material.govtType && VALID_GOVT_TYPES.has(material.govtType)) {
    payload.govtType = material.govtType;
  }
  const govtState = clampString(material.govtState, 80);
  if (govtState) payload.govtState = govtState;

  if (material.jobGroup && VALID_JOB_GROUPS.has(material.jobGroup)) {
    payload.jobGroup = material.jobGroup;
  }
  const govtPost = clampString(material.govtPost, 150);
  if (govtPost) payload.govtPost = govtPost;

  if (
    typeof material.estimatedReadMin === 'number' &&
    Number.isFinite(material.estimatedReadMin) &&
    material.estimatedReadMin >= 1 &&
    material.estimatedReadMin <= 300
  ) {
    payload.estimatedReadMin = Math.round(material.estimatedReadMin);
  }

  if (Array.isArray(material.sections) && material.sections.length > 0) {
    payload.sections = material.sections.slice(0, 30).map((sec) => ({
      heading: clampString(sec.heading, 300),
      body: clampString(sec.body, 4000),
      ...(sec.formula ? { formula: clampString(sec.formula, 500) } : {}),
    }));
  }

  if (auth.currentUser?.uid) {
    payload.authorUid = auth.currentUser.uid;
  }

  return payload;
}

export function fromFirestoreStudyMaterialDoc(
  docId: string,
  data: Record<string, unknown>
): { material: StudyMaterial; sortMs: number } {
  const sectionRaw = String(data.section ?? 'School') as StudyCategory;
  const category: StudyCategory = VALID_SECTIONS.has(sectionRaw) ? sectionRaw : 'School';
  const scopeRaw = String(data.scope ?? 'National') as BoardScope;
  const scope: BoardScope = VALID_SCOPES.has(scopeRaw) ? scopeRaw : 'National';
  const driveUrl = typeof data.driveUrl === 'string' ? data.driveUrl.trim() : '';

  const updatedMs = extractTimestampMs(data.updatedAt);
  const createdMs = extractTimestampMs(data.createdAt);

  const material: StudyMaterial = {
    id: docId,
    title: typeof data.title === 'string' ? data.title : 'Untitled Study Material',
    category,
    scope,
    boardOrExam:
      typeof data.boardOrExam === 'string' && data.boardOrExam.trim()
        ? data.boardOrExam
        : 'General',
    govtType:
      typeof data.govtType === 'string' && VALID_GOVT_TYPES.has(data.govtType as GovtType)
        ? (data.govtType as GovtType)
        : undefined,
    govtState: typeof data.govtState === 'string' ? data.govtState : undefined,
    jobGroup:
      typeof data.jobGroup === 'string' && VALID_JOB_GROUPS.has(data.jobGroup as JobGroup)
        ? (data.jobGroup as JobGroup)
        : undefined,
    govtPost: typeof data.govtPost === 'string' ? data.govtPost : undefined,
    classLevel: typeof data.classLevel === 'string' ? data.classLevel : 'N/A',
    stream:
      typeof data.stream === 'string' && VALID_STREAMS.has(data.stream as AcademicStream)
        ? (data.stream as AcademicStream)
        : undefined,
    university: typeof data.university === 'string' ? (data.university as CollegeUniversity) : undefined,
    collegeGroup:
      typeof data.collegeGroup === 'string'
        ? (data.collegeGroup as CollegeStreamGroup)
        : undefined,
    collegeTrack:
      typeof data.collegeTrack === 'string'
        ? (data.collegeTrack as CollegeDegreeTrack)
        : undefined,
    yearSemester:
      typeof data.yearSemester === 'string'
        ? (data.yearSemester as CollegeYearSemester)
        : undefined,
    medium: sanitizeStudyMedium(data.medium),
    subject: typeof data.subject === 'string' ? data.subject : 'General',
    resourceType: (typeof data.resourceType === 'string'
      ? data.resourceType
      : 'Notes') as ResourceType,
    bookTitle: typeof data.bookTitle === 'string' ? data.bookTitle : undefined,
    chapterNumber: typeof data.chapterNumber === 'number' ? data.chapterNumber : undefined,
    chapterTitle: typeof data.chapterTitle === 'string' ? data.chapterTitle : undefined,
    year: typeof data.year === 'string' ? data.year : String(new Date().getFullYear()),
    verifiedLabel:
      typeof data.verifiedLabel === 'string' && data.verifiedLabel.trim()
        ? data.verifiedLabel
        : 'Verified Resource',
    isOfficialLink: typeof data.isOfficialLink === 'boolean' ? data.isOfficialLink : undefined,
    pdfUrl: driveUrl || undefined,
    summary: typeof data.summary === 'string' ? data.summary : '',
    articleContent: typeof data.articleContent === 'string' ? data.articleContent : undefined,
    diagramUrls: Array.isArray(data.diagramUrls)
      ? data.diagramUrls.filter((u): u is string => typeof u === 'string')
      : undefined,
    keyTopics: Array.isArray(data.keyTopics)
      ? data.keyTopics.filter((t): t is string => typeof t === 'string')
      : [],
    sections: Array.isArray(data.sections) ? (data.sections as MaterialSection[]) : undefined,
    estimatedReadMin:
      typeof data.estimatedReadMin === 'number' ? data.estimatedReadMin : undefined,
    isPublished: typeof data.isPublished === 'boolean' ? data.isPublished : true,
    ...(createdMs > 0 ? { createdAt: createdMs } : {}),
    isUserAdded: typeof data.isUserAdded === 'boolean' ? data.isUserAdded : true,
  };

  return { material, sortMs: updatedMs || createdMs };
}

/**
 * Real-time `onSnapshot` listener for `study_materials`.
 * Queries `where('isPublished', '==', true)` without a hardcoded 200-item limit
 * so older study materials remain accessible even as the library grows past 200+ items.
 */
export function subscribeToStudyMaterials(
  onData: (materials: StudyMaterial[]) => void,
  onError?: (error: Error) => void,
  options?: { isAdmin?: boolean; limitCount?: number }
): Unsubscribe {
  const colRef = collection(db, STUDY_MATERIALS_COLLECTION);
  const hasLimit = typeof options?.limitCount === 'number' && options.limitCount > 0;
  const q = options?.isAdmin
    ? hasLimit
      ? query(colRef, limit(options.limitCount!))
      : query(colRef)
    : hasLimit
      ? query(colRef, where('isPublished', '==', true), limit(options.limitCount!))
      : query(colRef, where('isPublished', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const parsed = snapshot.docs.map((docSnap) =>
        fromFirestoreStudyMaterialDoc(docSnap.id, docSnap.data() as Record<string, unknown>)
      );
      parsed.sort((a, b) => b.sortMs - a.sortMs);
      onData(parsed.map((entry) => entry.material));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, STUDY_MATERIALS_COLLECTION);
      } catch (wrappedError) {
        if (onError) {
          onError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
      }
    }
  );
}

/**
 * Creates or updates a single study material document in Firestore `study_materials`.
 * Preserves existing `createdAt` if provided (or sets `serverTimestamp()` on new items).
 */
export async function saveStudyMaterialToFirestore(
  material: StudyMaterial,
  isEdit: boolean
): Promise<StudyMaterial> {
  const docId = sanitizeMaterialDocId(material.id);
  const docPath = `${STUDY_MATERIALS_COLLECTION}/${docId}`;

  try {
    if (!firebaseConfig.apiKey || !firebaseProjectId) {
      throw new Error('invalid-config: Firebase API key or Project ID is missing.');
    }
    const docRef = doc(db, STUDY_MATERIALS_COLLECTION, docId);
    const payload = toFirestoreStudyMaterialPayload({ ...material, id: docId });

    if (isEdit) {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Record<string, unknown>;
        const updatePayload: Record<string, unknown | FieldValue> = {
          ...payload,
          updatedAt: serverTimestamp(),
        };
        const optionalKeys: Array<keyof StudyMaterialFirestoreRecord> = [
          'stream',
          'university',
          'collegeGroup',
          'collegeTrack',
          'yearSemester',
          'govtType',
          'govtState',
          'jobGroup',
          'govtPost',
          'bookTitle',
          'chapterNumber',
          'chapterTitle',
          'articleContent',
          'keyTopics',
          'diagramUrls',
          'isOfficialLink',
          'verifiedLabel',
          'estimatedReadMin',
          'sections',
        ];
        for (const key of optionalKeys) {
          if (payload[key] === undefined && existingData[key] !== undefined) {
            updatePayload[key] = deleteField();
          }
        }
        await updateDoc(docRef, updatePayload);
        return { ...material, id: docId, pdfUrl: payload.driveUrl || undefined };
      }
    }

    await setDoc(docRef, {
      ...payload,
      createdAt: toFirestoreCreatedAtField(material.createdAt),
      updatedAt: serverTimestamp(),
    });
    return { ...material, id: docId, pdfUrl: payload.driveUrl || undefined };
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

/**
 * Deletes a single study material document from Firestore `study_materials`.
 */
export async function deleteStudyMaterialFromFirestore(materialId: string): Promise<void> {
  const docId = sanitizeMaterialDocId(materialId);
  const docPath = `${STUDY_MATERIALS_COLLECTION}/${docId}`;
  try {
    if (!firebaseConfig.apiKey || !firebaseProjectId) {
      throw new Error('invalid-config: Firebase API key or Project ID is missing.');
    }
    await deleteDoc(doc(db, STUDY_MATERIALS_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

/**
 * Batch-writes an array of StudyMaterials (e.g., from JSON Backup Import) into `study_materials`,
 * preserving each item's original `createdAt` timestamp when present.
 */
export async function syncMaterialsBatchToFirestore(materials: StudyMaterial[]): Promise<number> {
  if (materials.length === 0) return 0;
  let written = 0;
  const CHUNK_SIZE = 200;

  try {
    if (!firebaseConfig.apiKey || !firebaseProjectId) {
      throw new Error('invalid-config: Firebase API key or Project ID is missing.');
    }
    for (let i = 0; i < materials.length; i += CHUNK_SIZE) {
      const chunk = materials.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const docId = sanitizeMaterialDocId(item.id);
        const docRef = doc(db, STUDY_MATERIALS_COLLECTION, docId);
        const payload = toFirestoreStudyMaterialPayload(
          { ...item, id: docId },
          { allowLegacyIdbFallback: true }
        );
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
    handleFirestoreError(error, OperationType.WRITE, STUDY_MATERIALS_COLLECTION);
  }
}
