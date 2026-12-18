import { StudyMaterial } from '../types';
import { parseArticleBlocks } from './urlHelpers';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMultilineParagraphHtml(text: string): string {
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length <= 1) {
    return `<p class="body-p">${escapeHtml(text)}</p>`;
  }
  return lines
    .map((line) => {
      const trimmed = line.trim();
      if (/^(Q\d*[:.]|Question[:.]|प्रश्न[:.]?)/i.test(trimmed)) {
        return `<p class="qa-q">${escapeHtml(trimmed)}</p>`;
      }
      if (/^(A\d*[:.]|Ans[:.]|Answer[:.]|उत्तर[:.]?)/i.test(trimmed)) {
        return `<p class="qa-a">${escapeHtml(trimmed)}</p>`;
      }
      return `<p class="body-p">${escapeHtml(trimmed)}</p>`;
    })
    .join('');
}

/**
 * Generates and triggers a clean formatted A4 PDF print/save dialog for a chapter
 * using a hidden iframe (never window.open) with crisp Unicode/Devanagari support
 * and a subtle StudyGrid logo + watermark footer pinned neatly at the bottom-right corner.
 */
export function downloadBrandedChapterPdf(material: StudyMaterial): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const chapterHeading = material.chapterTitle?.trim()
    ? material.chapterNumber
      ? `Chapter ${material.chapterNumber}: ${material.chapterTitle.trim()}`
      : material.chapterTitle.trim()
    : material.title;

  const metaLineParts = [
    material.bookTitle?.trim(),
    material.boardOrExam,
    material.classLevel !== 'N/A' ? material.classLevel : '',
    material.subject,
    `${material.medium} Medium`,
  ].filter(Boolean);

  const blocks = parseArticleBlocks(material.articleContent);

  const articleBlocksHtml = blocks
    .map((block) => {
      if (block.type === 'h2') {
        return `<h2 class="sec-h2">${escapeHtml(block.text)}</h2>`;
      }
      if (block.type === 'h3') {
        return `<h3 class="sec-h3">${escapeHtml(block.text)}</h3>`;
      }
      if (block.type === 'callout') {
        return `<div class="formula-box">${escapeHtml(block.text)}</div>`;
      }
      if (block.type === 'list') {
        const items = block.items
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('');
        return `<ul class="bullet-list">${items}</ul>`;
      }
      return renderMultilineParagraphHtml(block.text);
    })
    .join('\n');

  const sectionsHtml = (material.sections ?? [])
    .map((sec) => {
      const formulaHtml = sec.formula
        ? `<div class="formula-box">${escapeHtml(sec.formula)}</div>`
        : '';
      return `
        <section class="chapter-section">
          <h2 class="sec-h2">${escapeHtml(sec.heading)}</h2>
          ${renderMultilineParagraphHtml(sec.body)}
          ${formulaHtml}
        </section>
      `;
    })
    .join('\n');

  const keyTopicsHtml =
    material.keyTopics.length > 0
      ? `
        <div class="key-points-box">
          <div class="box-title">Key Points &amp; Topics Covered</div>
          <ul class="key-points-grid">
            ${material.keyTopics.map((topic) => `<li>${escapeHtml(topic)}</li>`).join('')}
          </ul>
        </div>
      `
      : '';

  const safeDiagrams = (material.diagramUrls ?? []).filter((u) => /^https?:\/\//i.test(u));
  const diagramsHtml =
    safeDiagrams.length > 0
      ? `
        <div class="diagram-gallery">
          ${safeDiagrams
            .map(
              (url, idx) => `
            <figure class="diagram-card">
              <img src="${escapeHtml(url)}" alt="${escapeHtml(chapterHeading)} — Figure ${idx + 1}" />
            </figure>
          `
            )
            .join('')}
        </div>
      `
      : '';

  const safeFileSlug = `StudyGrid-${material.classLevel !== 'N/A' ? material.classLevel : material.boardOrExam}-${chapterHeading}`
    .replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);

  const htmlDocument = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(safeFileSlug)}</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 22mm 16mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: "DM Sans", "Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif;
      color: #0F172A;
      background: #FFFFFF;
      line-height: 1.65;
      font-size: 11.5pt;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .doc-wrapper {
      padding-bottom: 18mm;
    }
    .doc-header {
      border-bottom: 1.5px solid #E2E8F0;
      padding-bottom: 12px;
      margin-bottom: 18px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }
    .header-meta {
      font-size: 9pt;
      font-weight: 600;
      color: #2563EB;
      margin-bottom: 6px;
      letter-spacing: 0.01em;
    }
    h1.chapter-title {
      margin: 0;
      font-size: 19pt;
      line-height: 1.25;
      font-weight: 700;
      color: #102A56;
    }
    .doc-subtitle {
      margin: 6px 0 0 0;
      font-size: 9.5pt;
      color: #475569;
    }
    .summary-box {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 12px 14px;
      margin: 14px 0 18px 0;
      page-break-inside: avoid;
    }
    .box-title {
      font-size: 9.5pt;
      font-weight: 700;
      color: #102A56;
      margin-bottom: 6px;
      letter-spacing: 0.02em;
    }
    .summary-box p {
      margin: 0;
      font-size: 10.5pt;
      color: #334155;
    }
    .key-points-box {
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 12px 14px;
      margin: 0 0 18px 0;
      page-break-inside: avoid;
    }
    .key-points-grid {
      margin: 6px 0 0 0;
      padding-left: 18px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px 18px;
      font-size: 10pt;
      color: #1E293B;
    }
    .chapter-section {
      margin-bottom: 16px;
      page-break-inside: avoid;
    }
    .sec-h2 {
      font-size: 13pt;
      font-weight: 700;
      color: #102A56;
      margin: 18px 0 6px 0;
      page-break-after: avoid;
    }
    .sec-h3 {
      font-size: 11.5pt;
      font-weight: 700;
      color: #1E3A8A;
      margin: 14px 0 5px 0;
      page-break-after: avoid;
    }
    .body-p {
      margin: 0 0 8px 0;
      color: #1E293B;
    }
    .qa-q {
      margin: 10px 0 4px 0;
      font-weight: 700;
      color: #102A56;
    }
    .qa-a {
      margin: 0 0 10px 0;
      color: #334155;
    }
    .bullet-list {
      margin: 6px 0 12px 0;
      padding-left: 20px;
      color: #1E293B;
    }
    .bullet-list li {
      margin-bottom: 4px;
    }
    .formula-box {
      margin: 8px 0 12px 0;
      padding: 9px 12px;
      background: #F1F5F9;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
      font-size: 10pt;
      font-weight: 600;
      color: #0F172A;
      page-break-inside: avoid;
    }
    .diagram-gallery {
      margin: 12px 0 18px 0;
      display: grid;
      gap: 12px;
    }
    .diagram-card {
      margin: 0;
      padding: 8px;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      background: #F8FAFC;
      text-align: center;
      page-break-inside: avoid;
    }
    .diagram-card img {
      max-width: 100%;
      max-height: 280px;
      object-fit: contain;
      border-radius: 4px;
    }
    /* Subtle StudyGrid Branded Watermark / Footer pinned neatly at the bottom-right corner */
    .studygrid-watermark-footer {
      position: fixed;
      bottom: 4mm;
      right: 4mm;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 9px;
      border-radius: 6px;
      border: 1px solid rgba(148, 163, 184, 0.32);
      background: rgba(255, 255, 255, 0.92);
      color: #475569;
      font-size: 8.2pt;
      font-weight: 600;
      letter-spacing: 0.01em;
    }
    .studygrid-watermark-footer .brand-name {
      color: #102A56;
      font-weight: 700;
    }
    .studygrid-watermark-footer .brand-sep {
      color: #94A3B8;
    }
    .studygrid-watermark-footer .brand-sub {
      color: #64748B;
      font-weight: 500;
    }
  </style>
</head>
<body>
  <div class="doc-wrapper">
    <header class="doc-header">
      <div>
        <div class="header-meta">${escapeHtml(metaLineParts.join(' · '))}</div>
        <h1 class="chapter-title">${escapeHtml(chapterHeading)}</h1>
        ${
          material.title && material.title !== chapterHeading
            ? `<p class="doc-subtitle">${escapeHtml(material.title)}</p>`
            : ''
        }
      </div>
    </header>

    ${
      material.summary
        ? `<div class="summary-box">
             <div class="box-title">Chapter Summary</div>
             <p>${escapeHtml(material.summary)}</p>
           </div>`
        : ''
    }

    ${keyTopicsHtml}
    ${diagramsHtml}

    <main>
      ${articleBlocksHtml}
      ${sectionsHtml}
    </main>
  </div>

  <footer class="studygrid-watermark-footer" aria-label="StudyGrid Branding">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="2" y="2" width="9" height="9" rx="2" fill="#2563EB"/>
      <rect x="13" y="2" width="9" height="9" rx="2" fill="#102A56"/>
      <rect x="2" y="13" width="9" height="9" rx="2" fill="#102A56"/>
      <rect x="13" y="13" width="9" height="9" rx="2" fill="#14B8A6"/>
    </svg>
    <span class="brand-name">StudyGrid</span>
    <span class="brand-sep">•</span>
    <span class="brand-sub">Structured Learning Hub</span>
  </footer>
</body>
</html>`;

  const previousTitle = document.title;
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const cleanup = () => {
    document.title = previousTitle;
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 800);
  };

  try {
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      cleanup();
      window.print();
      return;
    }
    doc.open();
    doc.write(htmlDocument);
    doc.close();

    document.title = safeFileSlug;

    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.print();
      } finally {
        cleanup();
      }
    }, 180);
  } catch {
    cleanup();
    window.print();
  }
}
