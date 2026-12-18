import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  type User,
  type UserCredential,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseAppletConfig from '../firebase-applet-config.json';

function readEnv(key: string): string {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const raw = (env?.[key] || '').trim();
  if (!raw || /^(your_|placeholder|changeme|xxx)/i.test(raw)) {
    return '';
  }
  return raw;
}

const envProjectId = readEnv('VITE_FIREBASE_PROJECT_ID');
const isExternalProjectOverride =
  Boolean(envProjectId) && envProjectId !== firebaseAppletConfig.projectId;

export const firebaseConfig: FirebaseOptions = {
  apiKey: readEnv('VITE_FIREBASE_API_KEY') || firebaseAppletConfig.apiKey,
  authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN') || firebaseAppletConfig.authDomain,
  projectId: envProjectId || firebaseAppletConfig.projectId,
  storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET') || firebaseAppletConfig.storageBucket,
  messagingSenderId:
    readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || firebaseAppletConfig.messagingSenderId,
  appId: readEnv('VITE_FIREBASE_APP_ID') || firebaseAppletConfig.appId,
};

export const firebaseProjectId = firebaseConfig.projectId || firebaseAppletConfig.projectId;

export const firebaseDatabaseId =
  readEnv('VITE_FIREBASE_DATABASE_ID') ||
  (isExternalProjectOverride ? '(default)' : firebaseAppletConfig.firestoreDatabaseId);

export const ADMIN_BOOTSTRAP_EMAIL = 'sumitkumar20170210469@gmail.com';
export const ADMIN_EMAIL = ADMIN_BOOTSTRAP_EMAIL;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreClient(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
      },
      firebaseDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseDatabaseId);
  }
}

export const db = createFirestoreClient();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function isAuthorizedAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.email || !user.emailVerified) {
    return false;
  }
  return user.email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}

const POPUP_FALLBACK_ERROR_CODES = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment',
  'auth/web-storage-unsupported',
]);

export async function signInAdminWithGoogle(): Promise<
  { mode: 'popup'; credential: UserCredential } | { mode: 'redirect' }
> {
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    return { mode: 'popup', credential };
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (POPUP_FALLBACK_ERROR_CODES.has(code)) {
      await signInWithRedirect(auth, googleProvider);
      return { mode: 'redirect' };
    }
    throw err;
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  errorCode?: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function extractFirestoreErrorMessage(
  error: unknown,
  fallback = 'Firestore operation failed. Please check your connection, permissions, or Firebase configuration.'
): string {
  if (!error) return fallback;
  if (typeof error === 'object' && error !== null && 'code' in error && 'message' in error) {
    const code = String((error as { code?: unknown }).code ?? '').trim();
    const message = String((error as { message?: unknown }).message ?? '').trim();
    if (code && message && !message.includes(code)) {
      return `${code}: ${message}`;
    }
    if (message) return message;
    if (code) return code;
  }
  const raw = error instanceof Error ? error.message : String(error);
  try {
    const parsed = JSON.parse(raw) as { error?: string; errorCode?: string };
    if (parsed?.error) {
      const prefix =
        parsed.errorCode && !parsed.error.includes(parsed.errorCode) ? `${parsed.errorCode}: ` : '';
      return `${prefix}${parsed.error}`;
    }
  } catch {
    // Plain string error
  }
  return raw || fallback;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const rawMsg = error instanceof Error ? error.message : String(error);
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').trim()
      : '';
  const formattedMsg =
    rawCode && !rawMsg.includes(rawCode) ? `${rawCode}: ${rawMsg}` : rawMsg;

  const errInfo: FirestoreErrorInfo = {
    error: formattedMsg,
    ...(rawCode ? { errorCode: rawCode } : {}),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (typeof window !== 'undefined') {
      window.addEventListener(
        'online',
        () => {
          void testConnection();
        },
        { once: true }
      );
    }
    return;
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return;
    } catch (error) {
      const isOfflineError =
        error instanceof Error && error.message.toLowerCase().includes('the client is offline');
      if (!isOfflineError) {
        return;
      }
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }
      if (typeof navigator === 'undefined' || navigator.onLine !== false) {
        console.error('Please check your Firebase configuration.');
      }
    }
  }
}

void testConnection();
