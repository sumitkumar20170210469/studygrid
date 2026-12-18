import { useEffect, useMemo, useState } from 'react';
import { getPdfRecordFromIndexedDb, isIdbPdfUrl } from '../utils/pdfIndexedDb';
import { PdfPreviewInfo, resolvePdfPreview } from '../utils/urlHelpers';

export interface ResolvedPdfState {
  preview: PdfPreviewInfo;
  isLoading: boolean;
  isLocalFile: boolean;
  fileName?: string;
}

export function useResolvedPdfUrl(rawPdfUrl?: string): ResolvedPdfState {
  const basePreview = useMemo(() => resolvePdfPreview(rawPdfUrl), [rawPdfUrl]);
  const isIdb = isIdbPdfUrl(rawPdfUrl);
  const [resolvedBlobUrl, setResolvedBlobUrl] = useState<string | null>(null);
  const [resolvedFileName, setResolvedFileName] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(isIdb);

  useEffect(() => {
    let cancelled = false;
    let createdObjectUrl: string | null = null;

    if (!rawPdfUrl || !isIdbPdfUrl(rawPdfUrl)) {
      setResolvedBlobUrl(null);
      setResolvedFileName(undefined);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    void getPdfRecordFromIndexedDb(rawPdfUrl)
      .then((rec) => {
        if (cancelled) return;
        if (rec?.blob) {
          createdObjectUrl = URL.createObjectURL(rec.blob);
          setResolvedBlobUrl(createdObjectUrl);
          setResolvedFileName(rec.fileName);
        } else {
          setResolvedBlobUrl(null);
          setResolvedFileName(undefined);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedBlobUrl(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [rawPdfUrl]);

  const preview = useMemo<PdfPreviewInfo>(() => {
    if (!isIdb) return basePreview;
    if (!resolvedBlobUrl) {
      return {
        canEmbed: false,
        embedUrl: null,
        directUrl: null,
        downloadUrl: null,
        isGoogleDrive: false,
        isIndexedDb: true,
      };
    }
    return {
      canEmbed: true,
      embedUrl: resolvedBlobUrl,
      directUrl: resolvedBlobUrl,
      downloadUrl: resolvedBlobUrl,
      isGoogleDrive: false,
      isIndexedDb: true,
    };
  }, [isIdb, basePreview, resolvedBlobUrl]);

  const isLocalFile = Boolean(
    isIdb ||
      rawPdfUrl?.trim().startsWith('data:application/pdf') ||
      rawPdfUrl?.trim().startsWith('blob:')
  );

  return {
    preview,
    isLoading,
    isLocalFile,
    fileName: resolvedFileName,
  };
}
