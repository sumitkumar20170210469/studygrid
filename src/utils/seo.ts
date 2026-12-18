export interface PageSeoMetadata {
  title: string;
  description: string;
  canonicalPath?: string;
}

export const DEFAULT_SEO: PageSeoMetadata = {
  title: 'StudyGrid — NCERT Notes, Board Exams, Govt Jobs & STEM Labs',
  description:
    'Free Indian learning hub with NCERT & State Board books, chapter web reader, branded PDFs, UPSC/SSC/Railway prep, and interactive STEM simulators.',
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * Dynamically updates document title, meta description, OpenGraph, Twitter cards,
 * and canonical URL as the user navigates across Classes, Boards, Exams, Chapters,
 * Simulators, or Legal pages for improved Google Search SEO.
 */
export function updatePageSeo(meta: PageSeoMetadata): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const cleanTitle = meta.title.trim() || DEFAULT_SEO.title;
  const cleanDesc = meta.description.trim() || DEFAULT_SEO.description;
  const canonicalUrl = meta.canonicalPath
    ? `${window.location.origin}${meta.canonicalPath.startsWith('/') ? meta.canonicalPath : `/${meta.canonicalPath}`}`
    : `${window.location.origin}${window.location.pathname}`;
  const ogImageUrl = `${window.location.origin}/og-image.jpg`;

  document.title = cleanTitle;
  upsertMeta('name', 'description', cleanDesc);
  upsertMeta('property', 'og:title', cleanTitle);
  upsertMeta('property', 'og:description', cleanDesc);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImageUrl);
  upsertMeta('name', 'twitter:title', cleanTitle);
  upsertMeta('name', 'twitter:description', cleanDesc);
  upsertMeta('name', 'twitter:image', ogImageUrl);
  upsertCanonical(canonicalUrl);
}
