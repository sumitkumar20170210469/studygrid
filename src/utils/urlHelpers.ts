import { ExamResultItem, LiveNotificationItem, StudyMaterial } from '../types';

export function normalizeInputUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:application\/pdf;|blob:|idb-pdf:\/\/)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$|\?|#)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

/**
 * Automatically converts standard Google Drive share/open/uc URLs
 * (e.g. `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`)
 * into direct embeddable `/preview` URLs (`https://drive.google.com/file/d/FILE_ID/preview`).
 */
export function convertGoogleDriveShareToPreviewUrl(rawUrl?: string): {
  url: string;
  converted: boolean;
  isGoogleDrive: boolean;
  fileId: string | null;
} {
  const normalized = normalizeInputUrl(rawUrl);
  if (!normalized) {
    return { url: '', converted: false, isGoogleDrive: false, fileId: null };
  }

  const driveFileMatch = normalized.match(
    /^https?:\/\/drive\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i
  );
  if (driveFileMatch?.[1]) {
    const fileId = driveFileMatch[1];
    const previewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
    return {
      url: previewUrl,
      converted: normalized !== previewUrl,
      isGoogleDrive: true,
      fileId,
    };
  }

  const driveIdParamMatch = normalized.match(
    /^https?:\/\/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i
  );
  if (driveIdParamMatch?.[1]) {
    const fileId = driveIdParamMatch[1];
    const previewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
    return {
      url: previewUrl,
      converted: normalized !== previewUrl,
      isGoogleDrive: true,
      fileId,
    };
  }

  const gDocsMatch = normalized.match(
    /^https?:\/\/docs\.google\.com\/(document|presentation|spreadsheets)\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i
  );
  if (gDocsMatch?.[1] && gDocsMatch?.[2]) {
    const docType = gDocsMatch[1].toLowerCase();
    const docId = gDocsMatch[2];
    const previewUrl = `https://docs.google.com/${docType}/d/${docId}/preview`;
    return {
      url: previewUrl,
      converted: normalized !== previewUrl,
      isGoogleDrive: true,
      fileId: docId,
    };
  }

  return {
    url: normalized,
    converted: false,
    isGoogleDrive: false,
    fileId: null,
  };
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafePdfUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (isSafeHttpUrl(trimmed)) return true;
  if (/^idb-pdf:\/\/[a-z0-9_-]+$/i.test(trimmed)) {
    return true;
  }
  if (/^data:application\/pdf(?:;[^,]*)?;base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  if (trimmed.startsWith('blob:')) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'blob:';
    } catch {
      return false;
    }
  }
  return false;
}

export function isTrustedPdfEmbedUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('blob:') ||
    /^data:application\/pdf(?:;[^,]*)?;base64,[a-z0-9+/=]+$/i.test(trimmed) ||
    /^idb-pdf:\/\/[a-z0-9_-]+$/i.test(trimmed)
  ) {
    return isSafePdfUrl(trimmed);
  }
  if (!isSafeHttpUrl(trimmed)) return false;
  try {
    const host = new URL(trimmed).hostname.toLowerCase();
    return (
      host === 'drive.google.com' ||
      host === 'docs.google.com' ||
      host === 'ncert.nic.in' ||
      host.endsWith('.ncert.nic.in') ||
      host === 'epathshala.nic.in' ||
      host.endsWith('.epathshala.nic.in') ||
      host === 'diksha.gov.in' ||
      host.endsWith('.diksha.gov.in')
    );
  } catch {
    return false;
  }
}

export function isOfficialPortalUrl(url?: string): boolean {
  if (!isSafeHttpUrl(url)) return false;
  try {
    const host = new URL(url!.trim()).hostname.toLowerCase();
    return (
      host === 'ncert.nic.in' ||
      host.endsWith('.ncert.nic.in') ||
      host === 'epathshala.nic.in' ||
      host.endsWith('.epathshala.nic.in') ||
      host === 'diksha.gov.in' ||
      host.endsWith('.diksha.gov.in') ||
      host === 'ebalbharati.in' ||
      host.endsWith('.ebalbharati.in') ||
      host.endsWith('.gov.in') ||
      host.endsWith('.nic.in')
    );
  } catch {
    return false;
  }
}

export function isOfficialBookResource(material: StudyMaterial): boolean {
  if (material.resourceType !== 'Books / Textbooks') return false;
  if (!isSafeHttpUrl(material.pdfUrl)) return false;
  return Boolean(material.isOfficialLink) || isOfficialPortalUrl(material.pdfUrl);
}

export interface PdfPreviewInfo {
  canEmbed: boolean;
  embedUrl: string | null;
  directUrl: string | null;
  downloadUrl: string | null;
  isGoogleDrive: boolean;
  isIndexedDb?: boolean;
}

export function resolvePdfPreview(rawUrl?: string): PdfPreviewInfo {
  if (!isSafePdfUrl(rawUrl)) {
    return {
      canEmbed: false,
      embedUrl: null,
      directUrl: null,
      downloadUrl: null,
      isGoogleDrive: false,
    };
  }
  const url = rawUrl!.trim();

  if (url.startsWith('idb-pdf://')) {
    return {
      canEmbed: true,
      embedUrl: null,
      directUrl: null,
      downloadUrl: null,
      isGoogleDrive: false,
      isIndexedDb: true,
    };
  }

  if (url.startsWith('data:application/pdf') || url.startsWith('blob:')) {
    return {
      canEmbed: true,
      embedUrl: url,
      directUrl: url,
      downloadUrl: url,
      isGoogleDrive: false,
    };
  }

  // Google Drive file links:
  // https://drive.google.com/file/d/<ID>/view?usp=sharing or /preview
  const driveFileMatch = url.match(/drive\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    const fileId = driveFileMatch[1];
    return {
      canEmbed: true,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      directUrl: `https://drive.google.com/file/d/${fileId}/view`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      isGoogleDrive: true,
    };
  }

  // Google Drive open?id= or uc?id= or thumbnail?id=
  const driveIdParamMatch = url.match(
    /drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i
  );
  if (driveIdParamMatch?.[1]) {
    const fileId = driveIdParamMatch[1];
    return {
      canEmbed: true,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      directUrl: `https://drive.google.com/file/d/${fileId}/view`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      isGoogleDrive: true,
    };
  }

  // Google Docs / Slides / Sheets
  const gDocsMatch = url.match(
    /docs\.google\.com\/(document|presentation|spreadsheets)\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i
  );
  if (gDocsMatch?.[1] && gDocsMatch?.[2]) {
    const docType = gDocsMatch[1].toLowerCase();
    const docId = gDocsMatch[2];
    return {
      canEmbed: true,
      embedUrl: `https://docs.google.com/${docType}/d/${docId}/preview`,
      directUrl: `https://docs.google.com/${docType}/d/${docId}/view`,
      downloadUrl: `https://docs.google.com/${docType}/d/${docId}/export?format=pdf`,
      isGoogleDrive: true,
    };
  }

  // Direct external PDF or web document URL
  return {
    canEmbed: true,
    embedUrl: url,
    directUrl: url,
    downloadUrl: url,
    isGoogleDrive: false,
  };
}

export type ArticleBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'callout'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string };

/**
 * Safely parses structured plain-text lesson notes into renderable React blocks
 * without using raw HTML injection. Supports:
 *   ## Heading, ### Subheading, - / * / • bullets, > Formula/Key Note, and paragraphs.
 */
export function parseArticleBlocks(rawText?: string): ArticleBlock[] {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const blocks: ArticleBlock[] = [];
  let currentList: string[] = [];
  let currentParagraph: string[] = [];

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      blocks.push({ type: 'paragraph', text: currentParagraph.join(' ') });
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({ type: 'list', items: [...currentList] });
      currentList = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
      continue;
    }

    if (line.startsWith('## ') || line.startsWith('# ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h2', text: line.replace(/^#+\s*/, '').trim() });
      continue;
    }

    if (line.startsWith('> ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'callout', text: line.slice(2).trim() });
      continue;
    }

    if (/^([-*•]|\d+[.)])\s+/.test(line)) {
      flushParagraph();
      currentList.push(line.replace(/^([-*•]|\d+[.)])\s+/, '').trim());
      continue;
    }

    flushList();
    currentParagraph.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}

export function slugifyPostToken(text: string, fallbackId: string): string {
  const slug = text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
  return slug || fallbackId.toLowerCase();
}

export function getPostSlug(item: { id: string; title: string; slug?: string }): string {
  if (item.slug && item.slug.trim()) {
    return slugifyPostToken(item.slug, item.id);
  }
  return slugifyPostToken(item.title, item.id);
}

export function getMaterialSlug(material: Pick<StudyMaterial, 'id' | 'title'>): string {
  return slugifyPostToken(material.title, material.id);
}

export function buildItemShareUrl(item: { id: string; title: string; slug?: string }): string {
  const token = getPostSlug(item);
  if (typeof window === 'undefined') {
    return `https://studygrid.in/?item=${encodeURIComponent(token)}`;
  }
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  if (/\/(?:resource|post)\/[^/]+/i.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\/(?:resource|post)\/[^/]+\/?$/i, '/');
  }
  url.searchParams.set('item', token);
  return url.toString();
}

export function buildMaterialShareUrl(material: Pick<StudyMaterial, 'id' | 'title'>): string {
  return buildItemShareUrl(material);
}

export function extractDeepLinkToken(search: string, pathname: string, hash: string): string | null {
  const params = new URLSearchParams(search);
  let token =
    params.get('item') ||
    params.get('post') ||
    params.get('resource') ||
    params.get('material') ||
    '';

  if (!token) {
    const pathMatch = pathname.match(/\/(?:resource|post)\/([^/?#]+)/i);
    if (pathMatch?.[1]) {
      token = decodeURIComponent(pathMatch[1]);
    }
  }

  if (!token && hash) {
    const hashMatch = hash.match(/^#\/?(?:resource|post|item)\/([^/?#]+)/i);
    if (hashMatch?.[1]) {
      token = decodeURIComponent(hashMatch[1]);
    }
  }

  const normalized = token.trim().toLowerCase();
  return normalized || null;
}

export function findMaterialFromUrl(
  materials: StudyMaterial[],
  search: string,
  pathname: string,
  hash: string
): StudyMaterial | null {
  const normalized = extractDeepLinkToken(search, pathname, hash);
  if (!normalized) return null;

  return (
    materials.find((m) => m.id.toLowerCase() === normalized) ??
    materials.find((m) => getMaterialSlug(m) === normalized) ??
    null
  );
}

export type DeepLinkTarget =
  | { kind: 'material'; item: StudyMaterial }
  | { kind: 'result'; item: ExamResultItem }
  | { kind: 'notification'; item: LiveNotificationItem };

const SLUG_STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'of',
  'in',
  'to',
  'on',
  'a',
  'an',
  'out',
  'now',
  'new',
  'official',
  'portal',
  'link',
  'available',
  'download',
  'check',
]);

function tokenizeSlug(str: string): string[] {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !SLUG_STOP_WORDS.has(w))
    .map((w) => {
      if (w === '10th' || w === 'matric' || w === 'ssc10') return '10';
      if (w === '12th' || w === 'inter' || w === 'intermediate') return '12';
      if (w === 'results') return 'result';
      if (w === 'cards') return 'card';
      if (w === 'notifications') return 'notification';
      return w;
    });
}

/**
 * Resolves a direct-link URL (?item=<slug-or-id>, ?post=..., /resource/<slug>, /post/<slug>)
 * across Study Materials, Exam Results/Admit Cards/Notifications, and Live Bell Updates.
 * Also supports smart keyword-overlap matching for Google Search slug variations
 * (e.g. ?item=cbse-10th-result-2027 -> CBSE Class 10th Board Result).
 */
export function resolveDeepLinkTarget(
  materials: StudyMaterial[],
  results: ExamResultItem[],
  liveNotifications: LiveNotificationItem[],
  search: string,
  pathname: string,
  hash: string
): DeepLinkTarget | null {
  const normalized = extractDeepLinkToken(search, pathname, hash);
  if (!normalized) return null;

  // 1. Exact ID or exact slug match across Study Materials
  const exactMaterial =
    materials.find((m) => m.id.toLowerCase() === normalized) ??
    materials.find((m) => getMaterialSlug(m) === normalized);
  if (exactMaterial) {
    return { kind: 'material', item: exactMaterial };
  }

  // 2. Exact ID or exact slug match across Results / Admit Cards / Notifications
  const exactResult =
    results.find((r) => r.id.toLowerCase() === normalized) ??
    results.find((r) => getPostSlug(r) === normalized);
  if (exactResult) {
    return { kind: 'result', item: exactResult };
  }

  // 3. Exact ID or exact slug match across Live Bell Notifications
  const exactNotif =
    liveNotifications.find((n) => n.id.toLowerCase() === normalized) ??
    liveNotifications.find((n) => getPostSlug(n) === normalized);
  if (exactNotif) {
    return { kind: 'notification', item: exactNotif };
  }

  // 4. Smart token-overlap match for Google Search slug variants (e.g. ?item=cbse-10th-result-2027)
  const queryTokens = tokenizeSlug(normalized);
  if (queryTokens.length < 2) return null;

  const isUpdateIntent = queryTokens.some((t) =>
    ['result', 'admit', 'card', 'vacancy', 'notification', 'scorecard', 'merit', 'recruitment'].includes(t)
  );

  if (isUpdateIntent) {
    let bestResult: { item: ExamResultItem; score: number } | null = null;
    for (const r of results) {
      const hayTokens = new Set(
        tokenizeSlug(`${r.title} ${r.boardOrExam} ${r.classLevel} ${r.year} ${r.itemType ?? 'Result'}`)
      );
      let hits = 0;
      for (const qt of queryTokens) {
        if (hayTokens.has(qt)) hits += /^\d{4}$/.test(qt) ? 0.5 : 1;
      }
      if (hits >= 2 && (!bestResult || hits > bestResult.score)) {
        bestResult = { item: r, score: hits };
      }
    }
    if (bestResult) {
      return { kind: 'result', item: bestResult.item };
    }

    let bestNotif: { item: LiveNotificationItem; score: number } | null = null;
    for (const n of liveNotifications) {
      const hayTokens = new Set(tokenizeSlug(`${n.title} ${n.tag} ${n.targetCategory}`));
      let hits = 0;
      for (const qt of queryTokens) {
        if (hayTokens.has(qt)) hits += /^\d{4}$/.test(qt) ? 0.5 : 1;
      }
      if (hits >= 2 && (!bestNotif || hits > bestNotif.score)) {
        bestNotif = { item: n, score: hits };
      }
    }
    if (bestNotif) {
      return { kind: 'notification', item: bestNotif.item };
    }
  }

  return null;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback for sandboxed iframes
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function shareOrCopyLink(params: {
  title: string;
  text?: string;
  url: string;
}): Promise<'shared' | 'copied' | 'cancelled'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
        url: params.url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if share is blocked/unsupported
    }
  }
  const ok = await copyTextToClipboard(params.url);
  return ok ? 'copied' : 'cancelled';
}

export function buildPostWhatsAppShareUrl(title: string, subtitle: string, directUrl: string): string {
  const lines = [
    `StudyGrid Update: ${title}`,
    subtitle,
    `Check details & official link on StudyGrid: ${directUrl}`,
  ].filter(Boolean);
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppShareUrl(material: StudyMaterial): string {
  const directUrl = buildMaterialShareUrl(material);
  const lines = [
    `StudyGrid Lesson: ${material.title}`,
    `Board/Exam: ${material.boardOrExam}${material.classLevel !== 'N/A' ? ` (${material.classLevel})` : ''}`,
    `Subject: ${material.subject} | Medium: ${material.medium} | Type: ${material.resourceType}`,
    `Open directly on StudyGrid: ${directUrl}`,
  ];
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function downloadStudyNoteFile(material: StudyMaterial): void {
  const lines: string[] = [
    '====================================================================',
    'STUDYGRID — LEARN • EXPLORE • PRACTICE • ACHIEVE',
    '====================================================================',
    `Title:         ${material.title}`,
    `Board / Exam:  ${material.boardOrExam}`,
    `Class:         ${material.classLevel}`,
    `Subject:       ${material.subject}`,
    `Study Medium:  ${material.medium}`,
    `Resource Type: ${material.resourceType}`,
    `Year:          ${material.year}`,
    `Source Note:   ${material.verifiedLabel}`,
    '--------------------------------------------------------------------',
    '',
    'OVERVIEW:',
    material.summary,
    '',
  ];

  if (material.keyTopics.length > 0) {
    lines.push('KEY TOPICS:', material.keyTopics.map((t) => `  • ${t}`).join('\n'), '');
  }

  if (material.articleContent && material.articleContent.trim()) {
    lines.push('FULL LESSON NOTES:', '', material.articleContent.trim(), '');
  }

  if (material.sections && material.sections.length > 0) {
    lines.push('STRUCTURED CONCEPTS & FORMULAS:', '');
    material.sections.forEach((sec) => {
      lines.push(sec.heading);
      lines.push(sec.body);
      if (sec.formula) {
        lines.push(`  Formula: ${sec.formula}`);
      }
      lines.push('');
    });
  }

  if (material.diagramUrls && material.diagramUrls.length > 0) {
    lines.push('ATTACHED DIAGRAM / IMAGE LINKS:', ...material.diagramUrls.map((u) => `  - ${u}`), '');
  }

  if (material.pdfUrl && isSafeHttpUrl(material.pdfUrl)) {
    lines.push('ATTACHED EXTERNAL PDF / DRIVE LINK:', material.pdfUrl, '');
  }

  lines.push(
    '--------------------------------------------------------------------',
    'Disclaimer: Independent educational study material from StudyGrid.',
    'Always verify official syllabi and dates on NCERT / CBSE / NTA / UPSC portals.'
  );

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const safeSlug = material.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 55);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `studygrid-${safeSlug || material.id}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}
