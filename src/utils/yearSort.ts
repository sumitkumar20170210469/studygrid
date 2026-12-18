import { ExamResultItem, StudyMaterial } from '../types';

/**
 * Extract the primary 4-digit calendar year (e.g., 2028, 2027, 2026) from a year string
 * or fallback date string so items sort newest-first (descending).
 */
export function extractYearNumber(year?: string, fallbackDate?: string): number {
  const candidates = [year, fallbackDate];
  for (const raw of candidates) {
    if (!raw) continue;
    const matches = raw.match(/\b(20\d{2}|19\d{2})\b/g);
    if (matches && matches.length > 0) {
      // Pick the latest year mentioned (e.g. "2026-27" -> 2026, "2025-2026" -> 2026)
      const parsed = matches.map((m) => parseInt(m, 10)).filter((n) => !Number.isNaN(n));
      if (parsed.length > 0) return Math.max(...parsed);
    }
  }
  return 0;
}

export function extractYearLabel(year?: string, fallbackDate?: string): string {
  const num = extractYearNumber(year, fallbackDate);
  if (num > 0) return String(num);
  return year?.trim() || 'Latest';
}

export function sortByYearDesc<T extends { year?: string; publishedDate?: string; title?: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const ya = extractYearNumber(a.year, a.publishedDate);
    const yb = extractYearNumber(b.year, b.publishedDate);
    if (yb !== ya) return yb - ya;
    if (a.publishedDate && b.publishedDate && a.publishedDate !== b.publishedDate) {
      return b.publishedDate.localeCompare(a.publishedDate);
    }
    return (a.title ?? '').localeCompare(b.title ?? '');
  });
}

export interface YearGroup<T> {
  year: string;
  items: T[];
}

export function groupByYearDesc<T extends { year?: string; publishedDate?: string; title?: string }>(
  items: T[]
): YearGroup<T>[] {
  const sorted = sortByYearDesc(items);
  const map = new Map<string, T[]>();
  for (const item of sorted) {
    const label = extractYearLabel(item.year, item.publishedDate);
    const list = map.get(label);
    if (list) {
      list.push(item);
    } else {
      map.set(label, [item]);
    }
  }
  return Array.from(map.entries()).map(([year, groupItems]) => ({
    year,
    items: groupItems,
  }));
}

/**
 * Shared material card types used across Entrance, Govt Jobs, and College tracks.
 */
export type TrackMaterialCardId =
  | 'job-notifications'
  | 'results'
  | 'admit-cards'
  | 'assignments'
  | 'exam-pattern'
  | 'mcqs'
  | 'pyq'
  | 'sample-papers'
  | 'syllabus'
  | 'syllabus-notes'
  | 'notes'
  | 'books';

export function formatResourceTypeLabel(type: StudyMaterial['resourceType'] | 'All'): string {
  switch (type) {
    case 'All':
      return 'All';
    case 'Syllabus & Blueprint':
      return 'Syllabus';
    case 'Books / Textbooks':
      return 'Books';
    case 'Notes':
      return 'Notes';
    case 'MCQs':
      return 'MCQs';
    case 'Sample Paper':
      return 'Sample Papers';
    case 'PYQ':
      return 'Previous Year Question Paper';
    default:
      return type;
  }
}

export function matchesTrackMaterialCard(
  material: StudyMaterial,
  cardId: TrackMaterialCardId
): boolean {
  switch (cardId) {
    case 'assignments':
      return (
        material.resourceType === 'Assignment Question Paper' ||
        material.resourceType === 'Solved Assignment / Answer Key'
      );
    case 'books':
      return material.resourceType === 'Books / Textbooks';
    case 'notes':
      return (
        material.resourceType === 'Notes' ||
        material.resourceType === 'Revision Guide' ||
        material.resourceType === 'Formula Sheet'
      );
    case 'syllabus-notes':
      return (
        material.resourceType === 'Notes' ||
        material.resourceType === 'Revision Guide' ||
        material.resourceType === 'Formula Sheet'
      );
    case 'mcqs':
      return material.resourceType === 'MCQs';
    case 'pyq':
      return material.resourceType === 'PYQ';
    case 'sample-papers':
      return material.resourceType === 'Sample Paper';
    case 'syllabus':
      return material.resourceType === 'Syllabus & Blueprint';
    case 'exam-pattern':
    case 'job-notifications':
    case 'results':
    case 'admit-cards':
      return false;
  }
}

export function isJobNotificationResult(item: ExamResultItem): boolean {
  if (item.itemType === 'Notification') return true;
  if (item.itemType === 'Admit Card' || item.itemType === 'Result') return false;
  const hay = `${item.title} ${item.updatedNote ?? ''}`.toLowerCase();
  return (
    hay.includes('notification') ||
    hay.includes('vacancy') ||
    hay.includes('recruitment') ||
    hay.includes('eligibility') ||
    hay.includes('apply online')
  );
}

export function isAdmitCardResult(item: ExamResultItem): boolean {
  if (item.itemType === 'Admit Card') return true;
  if (item.itemType === 'Notification' || item.itemType === 'Result') return false;
  const hay = `${item.title} ${item.updatedNote ?? ''}`.toLowerCase();
  return (
    hay.includes('admit card') ||
    hay.includes('hall ticket') ||
    hay.includes('call letter') ||
    hay.includes('city intimation')
  );
}

export function isDeclaredExamResult(item: ExamResultItem): boolean {
  return !isJobNotificationResult(item) && !isAdmitCardResult(item);
}

export function isAdmitCardOrNotificationResult(item: ExamResultItem): boolean {
  return isAdmitCardResult(item) || isJobNotificationResult(item);
}
