import {
  ExamResultItem,
  LiveNotificationItem,
  StudyMaterial,
  TrendingBadgeType,
  TrendingExpiryDuration,
} from '../types';
import { isSafePdfUrl } from './urlHelpers';

export const TRENDING_BADGE_OPTIONS: TrendingBadgeType[] = [
  'SCHOOL RESULT',
  'GOVT EXAM RESULT',
  'GOVT JOB',
  'STUDY MATERIAL',
  'RAILWAY UPDATE',
  'COLLEGE RESULT',
  'ENTRANCE',
];

export const TRENDING_DURATION_OPTIONS: Array<{
  value: TrendingExpiryDuration;
  label: string;
  hours: number | null;
}> = [
  { value: '24h', label: '24 Hours', hours: 24 },
  { value: '48h', label: '48 Hours', hours: 48 },
  { value: '72h', label: '72 Hours (3 Days - Default)', hours: 72 },
  { value: '7d', label: '7 Days', hours: 168 },
  { value: 'manual', label: 'Manual (Until Removed)', hours: null },
];

export function computeExpiresAt(
  duration: TrendingExpiryDuration = '72h',
  startTimeMs: number = Date.now()
): number | null {
  const match = TRENDING_DURATION_OPTIONS.find((opt) => opt.value === duration);
  if (!match || match.hours === null) return null;
  return startTimeMs + match.hours * 3600 * 1000;
}

export function isTrendingExpired(
  item: Pick<LiveNotificationItem, 'expiresAt' | 'expiryDuration'>,
  nowMs: number = Date.now()
): boolean {
  if (item.expiryDuration === 'manual') return false;
  if (item.expiresAt === null || item.expiresAt === undefined) return false;
  return item.expiresAt <= nowMs;
}

export function formatRemainingTime(
  expiresAt?: number | null,
  duration?: TrendingExpiryDuration,
  nowMs: number = Date.now()
): string {
  if (duration === 'manual' || expiresAt === null || expiresAt === undefined) {
    return 'Manual (Pinned)';
  }
  const diffMs = expiresAt - nowMs;
  if (diffMs <= 0) return 'Expired';
  const totalMins = Math.ceil(diffMs / 60000);
  if (totalMins < 60) return `${totalMins}m left`;
  const totalHours = Math.floor(totalMins / 60);
  if (totalHours < 24) return `${totalHours}h left`;
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  return remHours > 0 ? `${days}d ${remHours}h left` : `${days}d left`;
}

export function inferTrendingBadge(
  item: Pick<LiveNotificationItem, 'trendingBadge' | 'tag' | 'targetCategory' | 'title'>
): TrendingBadgeType {
  if (item.trendingBadge) return item.trendingBadge;
  const hay = item.title.toLowerCase();
  if (hay.includes('railway') || hay.includes('rrb') || hay.includes('ntpc')) {
    return 'RAILWAY UPDATE';
  }
  if (item.tag === 'Study Material') return 'STUDY MATERIAL';
  if (item.targetCategory === 'College') return 'COLLEGE RESULT';
  if (item.targetCategory === 'Entrance') return 'ENTRANCE';
  if (item.targetCategory === 'School') return 'SCHOOL RESULT';
  if (item.tag === 'Result') return 'GOVT EXAM RESULT';
  return 'GOVT JOB';
}

export function inferResultTrendingBadge(r: ExamResultItem): TrendingBadgeType {
  const hay = `${r.title} ${r.boardOrExam}`.toLowerCase();
  if (hay.includes('railway') || hay.includes('rrb') || hay.includes('ntpc')) {
    return 'RAILWAY UPDATE';
  }
  if (r.category === 'School Board') return 'SCHOOL RESULT';
  if (r.category === 'College') return 'COLLEGE RESULT';
  if (r.category === 'Entrance Exam') return 'ENTRANCE';
  if ((r.itemType ?? 'Result') === 'Result') return 'GOVT EXAM RESULT';
  return 'GOVT JOB';
}

export type TrendingSlotTarget =
  | { kind: 'notification'; item: LiveNotificationItem }
  | { kind: 'result'; item: ExamResultItem }
  | { kind: 'material'; item: StudyMaterial };

export interface TrendingSlotEntry {
  key: string;
  title: string;
  badge: TrendingBadgeType;
  metaText: string;
  summary?: string;
  categoryLabel?: string;
  resourceTypeLabel?: string;
  hasPdf?: boolean;
  actionLabel: string;
  isAutoReplacement: boolean;
  isContextMatch: boolean;
  expiresAt?: number | null;
  expiryDuration?: TrendingExpiryDuration;
  target: TrendingSlotTarget;
}

function normalizeTitleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .slice(0, 32);
}

function extractContextTokens(terms: string[]): string[] {
  const stop = new Set(['the', 'and', 'for', 'of', 'in', 'to', 'on', 'all', 'notes', 'pdf']);
  const tokens: string[] = [];
  for (const raw of terms) {
    const parts = raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stop.has(w));
    for (const p of parts) {
      if (!tokens.includes(p)) tokens.push(p);
    }
  }
  return tokens.slice(0, 10);
}

function scoreContextRelevance(haystack: string, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const low = haystack.toLowerCase();
  let score = 0;
  for (const tok of tokens) {
    if (low.includes(tok)) score += 1;
    // Common Indian exam aliases
    if (tok === '10th' && (low.includes('class 10') || low.includes('matric') || low.includes('ssc'))) {
      score += 1;
    }
    if (tok === '12th' && (low.includes('class 12') || low.includes('inter'))) {
      score += 1;
    }
    if (tok === 'railway' && low.includes('rrb')) {
      score += 1;
    }
    if (tok === 'college' && (low.includes('university') || low.includes('semester') || low.includes('b.tech') || low.includes('ba'))) {
      score += 1;
    }
  }
  return score;
}

function formatDateLabel(dateOrYear?: string): string {
  if (!dateOrYear) return '2026';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateOrYear)) {
    const d = new Date(`${dateOrYear}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    }
  }
  return dateOrYear;
}

export function resolveSixTrendingSlots(params: {
  liveNotifications: LiveNotificationItem[];
  results: ExamResultItem[];
  materials: StudyMaterial[];
  contextTerms: string[];
  nowMs?: number;
  maxSlots?: number;
}): {
  slots: TrendingSlotEntry[];
  totalAvailable: number;
  hasContextBoost: boolean;
  expiredCount: number;
} {
  const {
    liveNotifications,
    results,
    materials,
    contextTerms,
    nowMs = Date.now(),
    maxSlots = 7,
  } = params;

  const contextTokens = extractContextTokens(contextTerms);
  const expiredCount = liveNotifications.filter(
    (n) => n.showInTrending !== false && isTrendingExpired(n, nowMs)
  ).length;

  // 1. Active non-expired admin-pinned trending notifications
  const activePinned = liveNotifications
    .filter((n) => n.showInTrending !== false && !isTrendingExpired(n, nowMs))
    .map((item, idx) => {
      const badge = inferTrendingBadge(item);
      const relevance = scoreContextRelevance(
        `${item.title} ${badge} ${item.tag} ${item.targetCategory}`,
        contextTokens
      );
      return {
        order: item.trendingOrder ?? idx + 1,
        createdAt: item.createdAt ?? 0,
        relevance,
        entry: {
          key: `notif-${item.id}`,
          title: item.title,
          badge,
          metaText: `${item.targetCategory} · ${formatDateLabel(item.date)}`,
          summary: item.description?.trim() || undefined,
          categoryLabel: item.targetCategory,
          resourceTypeLabel: item.tag,
          hasPdf: false,
          actionLabel: item.actionLabel?.trim() || 'View Update',
          isAutoReplacement: false,
          isContextMatch: relevance > 0,
          expiresAt: item.expiresAt,
          expiryDuration: item.expiryDuration ?? '72h',
          target: { kind: 'notification' as const, item },
        },
      };
    });

  // Sort: Context-matched items float to top when visitor searched/deep-linked; otherwise respect Admin manual order
  activePinned.sort((a, b) => {
    if (b.relevance !== a.relevance) return b.relevance - a.relevance;
    if (a.order !== b.order) return a.order - b.order;
    return b.createdAt - a.createdAt;
  });

  const allResolved: TrendingSlotEntry[] = [];
  const seenKeys = new Set<string>();

  for (const row of activePinned) {
    const norm = normalizeTitleKey(row.entry.title);
    if (seenKeys.has(norm)) continue;
    seenKeys.add(norm);
    allResolved.push(row.entry);
  }

  // 2. Dynamic Firestore study_materials (already newest-first from onSnapshot) + ExamResults
  const backfillCandidates: Array<{
    priority: number;
    relevance: number;
    recencyIndex: number;
    entry: TrendingSlotEntry;
  }> = [];

  // Prefer newest Firestore study materials first when populating dynamic Trending / New Updates
  materials.forEach((m, idx) => {
    const norm = normalizeTitleKey(m.title);
    if (seenKeys.has(norm)) return;
    const relevance = scoreContextRelevance(
      `${m.title} ${m.boardOrExam} ${m.subject} ${m.classLevel} ${m.category} ${m.resourceType}`,
      contextTokens
    );
    const hasPdf = isSafePdfUrl(m.pdfUrl);
    const classPart = m.classLevel && m.classLevel !== 'N/A' ? ` · ${m.classLevel}` : '';
    backfillCandidates.push({
      priority: 2,
      relevance,
      recencyIndex: idx,
      entry: {
        key: `mat-${m.id}`,
        title: m.title,
        badge: 'STUDY MATERIAL',
        metaText: `${m.boardOrExam}${classPart} · ${m.subject}`,
        summary: m.summary?.trim() || undefined,
        categoryLabel: `${m.category}${classPart}`,
        resourceTypeLabel: hasPdf ? 'PDF Ready' : m.resourceType,
        hasPdf,
        actionLabel: hasPdf ? 'Open PDF' : 'Read Notes',
        isAutoReplacement: true,
        isContextMatch: relevance > 0,
        target: { kind: 'material', item: m },
      },
    });
  });

  results.forEach((r, idx) => {
    const norm = normalizeTitleKey(r.title);
    if (seenKeys.has(norm)) return;
    const badge = inferResultTrendingBadge(r);
    const relevance = scoreContextRelevance(
      `${r.title} ${r.boardOrExam} ${r.category} ${r.classLevel} ${badge} ${r.itemType ?? 'Result'}`,
      contextTokens
    );
    const basePriority =
      (r.isNew ? 3 : 0) + (r.status === 'Declared' || r.status === 'Active' ? 2 : 1);
    backfillCandidates.push({
      priority: basePriority,
      relevance,
      recencyIndex: idx,
      entry: {
        key: `res-${r.id}`,
        title: r.title,
        badge,
        metaText: `${r.boardOrExam} · ${formatDateLabel(r.publishedDate || r.year)}`,
        summary: r.updatedNote?.trim() || r.description?.trim() || undefined,
        categoryLabel: r.category,
        resourceTypeLabel: r.itemType ?? 'Result',
        hasPdf: false,
        actionLabel:
          r.itemType === 'Admit Card'
            ? 'Admit Card'
            : r.itemType === 'Notification'
              ? 'View Notice'
              : 'View Result',
        isAutoReplacement: true,
        isContextMatch: relevance > 0,
        target: { kind: 'result', item: r },
      },
    });
  });

  backfillCandidates.sort((a, b) => {
    if (b.relevance !== a.relevance) return b.relevance - a.relevance;
    if (b.priority !== a.priority) return b.priority - a.priority;
    return a.recencyIndex - b.recencyIndex;
  });

  for (const cand of backfillCandidates) {
    const norm = normalizeTitleKey(cand.entry.title);
    if (seenKeys.has(norm)) continue;
    seenKeys.add(norm);
    allResolved.push(cand.entry);
  }

  // If contextTerms matched a backfill item and user actively searched, re-sort so matching items appear first
  if (contextTokens.length > 0) {
    allResolved.sort((a, b) => Number(b.isContextMatch) - Number(a.isContextMatch));
  }

  const slots = allResolved.slice(0, maxSlots);

  return {
    slots,
    totalAvailable: allResolved.length,
    hasContextBoost: slots.some((s) => s.isContextMatch),
    expiredCount,
  };
}
