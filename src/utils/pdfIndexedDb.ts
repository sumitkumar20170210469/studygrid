import { StudyMaterial } from '../types';

export const IDB_PDF_PREFIX = 'idb-pdf://';
const DB_NAME = 'studygrid_pdf_db';
const DB_VERSION = 1;
const STORE_NAME = 'pdfs';

interface StoredPdfRecord {
  id: string;
  blob: Blob;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: number;
}

// In-memory fallback cache so uploaded PDFs still work even if IndexedDB is blocked in a strict sandbox
const memoryPdfFallback = new Map<string, StoredPdfRecord>();

export function isIdbPdfUrl(url?: string): boolean {
  return Boolean(url && url.trim().startsWith(IDB_PDF_PREFIX));
}

export function extractIdbPdfKey(url: string): string {
  return url.trim().slice(IDB_PDF_PREFIX.length);
}

function openPdfDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function fileLooksLikePdf(file: File): Promise<boolean> {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.pdf') || file.type === 'application/pdf') {
    return true;
  }
  try {
    const headerSlice = file.slice(0, 16);
    const buffer = await headerSlice.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const ascii = String.fromCharCode(...bytes);
    return ascii.includes('%PDF-');
  } catch {
    return false;
  }
}

export async function savePdfBlobToIndexedDb(
  file: Blob,
  fileName = 'document.pdf',
  explicitKey?: string
): Promise<{ pdfUrl: string; storedInIdb: boolean }> {
  const key =
    explicitKey ||
    `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const normalizedBlob =
    file.type === 'application/pdf'
      ? file
      : new Blob([file], { type: 'application/pdf' });

  const record: StoredPdfRecord = {
    id: key,
    blob: normalizedBlob,
    fileName,
    mimeType: 'application/pdf',
    size: normalizedBlob.size,
    createdAt: Date.now(),
  };

  memoryPdfFallback.set(key, record);

  const db = await openPdfDatabase();
  if (!db) {
    return { pdfUrl: `${IDB_PDF_PREFIX}${key}`, storedInIdb: false };
  }

  const storedInIdb = await new Promise<boolean>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
      tx.onabort = () => {
        db.close();
        resolve(false);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore close failure
      }
      resolve(false);
    }
  });

  return { pdfUrl: `${IDB_PDF_PREFIX}${key}`, storedInIdb };
}

export async function getPdfRecordFromIndexedDb(
  pdfUrl: string
): Promise<StoredPdfRecord | null> {
  if (!isIdbPdfUrl(pdfUrl)) return null;
  const key = extractIdbPdfKey(pdfUrl);
  if (!key) return null;

  const mem = memoryPdfFallback.get(key);
  if (mem) return mem;

  const db = await openPdfDatabase();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const result = (req.result as StoredPdfRecord | undefined) ?? null;
        if (result) {
          memoryPdfFallback.set(key, result);
        }
        db.close();
        resolve(result);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve(null);
    }
  });
}

export async function deletePdfFromIndexedDb(pdfUrl?: string): Promise<void> {
  if (!pdfUrl || !isIdbPdfUrl(pdfUrl)) return;
  const key = extractIdbPdfKey(pdfUrl);
  if (!key) return;
  memoryPdfFallback.delete(key);

  const db = await openPdfDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve();
    }
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to serialize PDF blob'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/data:([^;]+);base64/i);
    const mime = mimeMatch?.[1] || 'application/pdf';
    const binary = window.atob(parts[1]);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export interface ExportedPdfEntry {
  dataUrl: string;
  fileName: string;
}

export async function exportAllIndexedDbPdfsAsDataUrls(
  materials: StudyMaterial[]
): Promise<Record<string, ExportedPdfEntry>> {
  const result: Record<string, ExportedPdfEntry> = {};
  const idbKeys = Array.from(
    new Set(
      materials
        .map((m) => m.pdfUrl)
        .filter((u): u is string => Boolean(u && isIdbPdfUrl(u)))
    )
  );

  for (const pdfUrl of idbKeys) {
    try {
      const rec = await getPdfRecordFromIndexedDb(pdfUrl);
      if (rec?.blob) {
        const dataUrl = await blobToDataUrl(rec.blob);
        if (dataUrl.startsWith('data:')) {
          result[extractIdbPdfKey(pdfUrl)] = {
            dataUrl,
            fileName: rec.fileName || 'studygrid-note.pdf',
          };
        }
      }
    } catch {
      // Skip unreadable entry cleanly without blocking backup
    }
  }

  return result;
}

export async function restoreIndexedDbPdfsFromBackup(
  pdfs?: Record<string, { dataUrl: string; fileName?: string }>
): Promise<number> {
  if (!pdfs || typeof pdfs !== 'object') return 0;
  let restored = 0;
  for (const [key, entry] of Object.entries(pdfs)) {
    if (!entry || typeof entry.dataUrl !== 'string') continue;
    const blob = dataUrlToBlob(entry.dataUrl);
    if (!blob) continue;
    await savePdfBlobToIndexedDb(blob, entry.fileName || `${key}.pdf`, key);
    restored += 1;
  }
  return restored;
}

export async function downloadIndexedDbPdf(
  pdfUrl: string,
  fallbackTitle = 'studygrid-material'
): Promise<boolean> {
  const rec = await getPdfRecordFromIndexedDb(pdfUrl);
  if (!rec?.blob) return false;
  const objUrl = URL.createObjectURL(rec.blob);
  const safeBase = fallbackTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
  const fileName = rec.fileName?.toLowerCase().endsWith('.pdf')
    ? rec.fileName
    : `${safeBase || 'studygrid-material'}.pdf`;

  const a = document.createElement('a');
  a.href = objUrl;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objUrl), 1500);
  return true;
}
