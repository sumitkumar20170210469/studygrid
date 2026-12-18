import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, FileCheck2, Languages, Mail, Send, ShieldCheck } from 'lucide-react';
import { UIStrings } from '../data/translations';
import { LegalModalType, UILanguage } from '../types';
import { ViewNavHeader } from './ViewNavHeader';

interface LegalModalsProps {
  ui: UIStrings;
  language?: UILanguage;
  onLanguageChange?: (lang: UILanguage) => void;
  activeModal: LegalModalType;
  onSelectModal?: (modal: Exclude<LegalModalType, null>) => void;
  onGoHome?: () => void;
  onClose: () => void;
}

const SUPPORT_EMAIL = 'studygrid.help@gmail.com';

const CONTACT_SUBJECTS: Record<UILanguage, string[]> = {
  en: [
    'Report Issue / Broken Link',
    'Request Missing Notes / Paper',
    'Correction / Typing Error Report',
    'Copyright / DMCA Removal Request',
    'General Support / Feedback',
  ],
  hi: [
    'टूटे हुए लिंक / तकनीकी समस्या की रिपोर्ट',
    'अनुपलब्ध नोट्स / प्रश्नपत्र का अनुरोध',
    'सुधार / टाइपिंग त्रुटि की सूचना',
    'कॉपीराइट / DMCA सामग्री हटाने का अनुरोध',
    'सामान्य सहायता / सुझाव',
  ],
};

export const LegalModals: React.FC<LegalModalsProps> = ({
  ui,
  language,
  onLanguageChange,
  activeModal,
  onSelectModal,
  onGoHome,
  onClose,
}) => {
  const [localLang, setLocalLang] = useState<UILanguage>(language ?? 'en');
  const activeLang: UILanguage = language ?? localLang;
  const isHi = activeLang === 'hi';

  const [contactSubject, setContactSubject] = useState(CONTACT_SUBJECTS[activeLang][0]);
  const [contactTopicRef, setContactTopicRef] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [lastMailtoUrl, setLastMailtoUrl] = useState('');
  const [lastMessageText, setLastMessageText] = useState('');
  const [inquiryCopied, setInquiryCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    if (language) {
      setLocalLang(language);
    }
  }, [language]);

  useEffect(() => {
    setContactSubject(CONTACT_SUBJECTS[activeLang][0]);
  }, [activeLang]);

  useEffect(() => {
    if (activeModal !== 'contact') {
      setContactSent(false);
      setEmailCopied(false);
      setInquiryCopied(false);
    }
  }, [activeModal]);

  if (!activeModal) return null;

  const handleSetLanguage = (next: UILanguage) => {
    setLocalLang(next);
    onLanguageChange?.(next);
  };

  const titles: Record<Exclude<LegalModalType, null>, string> = isHi
    ? {
        about: 'StudyGrid के बारे में (About Us)',
        contact: 'StudyGrid संपर्क और सहायता (Contact)',
        privacy: 'StudyGrid गोपनीयता नीति (Privacy Policy)',
        disclaimer: 'StudyGrid अस्वीकरण (Disclaimer)',
        terms: 'उपयोग की शर्तें (Terms of Use)',
      }
    : {
        about: ui.modals.aboutTitle,
        contact: ui.modals.contactTitle,
        privacy: ui.modals.privacyTitle,
        disclaimer: ui.modals.disclaimerTitle,
        terms: ui.modals.termsTitle,
      };

  const tabItems: Array<{ id: Exclude<LegalModalType, null>; label: string }> = isHi
    ? [
        { id: 'about', label: 'हमारे बारे में' },
        { id: 'privacy', label: 'गोपनीयता नीति' },
        { id: 'disclaimer', label: 'अस्वीकरण' },
        { id: 'terms', label: 'उपयोग की शर्तें' },
        { id: 'contact', label: 'संपर्क करें' },
      ]
    : [
        { id: 'about', label: 'About Us' },
        { id: 'privacy', label: 'Privacy Policy' },
        { id: 'disclaimer', label: 'Disclaimer' },
        { id: 'terms', label: 'Terms of Use' },
        { id: 'contact', label: 'Contact' },
      ];

  const quickMailHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    'StudyGrid Support'
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2500);
    } catch {
      setEmailCopied(false);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMsg.trim()) return;
    const subjectLine = `[StudyGrid] ${contactSubject}${
      contactTopicRef.trim() ? ` — ${contactTopicRef.trim()}` : ''
    }`;
    const bodyLines = [
      `${isHi ? 'विषय श्रेणी' : 'Category'}: ${contactSubject}`,
      ...(contactTopicRef.trim()
        ? [`${isHi ? 'कक्षा / परीक्षा / पेज' : 'Class / Exam / Page'}: ${contactTopicRef.trim()}`]
        : []),
      '',
      `${isHi ? 'विवरण' : 'Details'}:`,
      contactMsg.trim(),
    ].join('\n');
    const composedMailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subjectLine
    )}&body=${encodeURIComponent(bodyLines)}`;
    setLastMailtoUrl(composedMailto);
    setLastMessageText(`To: ${SUPPORT_EMAIL}\nSubject: ${subjectLine}\n\n${bodyLines}`);
    setInquiryCopied(false);
    setContactSent(true);
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10"
      aria-labelledby="legal-modal-title"
    >
      {/* Universal Back & Breadcrumb Bar */}
      <ViewNavHeader
        onBack={onClose}
        backLabel={isHi ? 'पीछे' : 'Back'}
        breadcrumbs={[
          {
            label: ui.recommendations.breadcrumbHome,
            onClick: onGoHome ?? onClose,
          },
          { label: titles[activeModal] },
        ]}
      />

      {/* Full-Page Header with Inline English | हिंदी Switch */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#102A56] dark:bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h1
              id="legal-modal-title"
              className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white tracking-tight"
            >
              {titles[activeModal]}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isHi
                ? 'StudyGrid की नीतियाँ, अस्वीकरण और छात्र सहायता जानकारी'
                : 'StudyGrid transparency, policies, disclaimer & student support'}
            </p>
          </div>
        </div>

        {/* Inline English | हिंदी Switch */}
        <div
          className="inline-flex items-center self-start rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] p-1 shadow-xs shrink-0"
          role="group"
          aria-label={isHi ? 'पेज भाषा चुनें' : 'Select page language'}
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Languages className="w-3.5 h-3.5" />
          </span>
          <button
            type="button"
            onClick={() => handleSetLanguage('en')}
            aria-pressed={!isHi}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              !isHi
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => handleSetLanguage('hi')}
            aria-pressed={isHi}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              isHi
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Unified Legal & Policies Tab Switcher */}
      {onSelectModal && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {tabItems.map((tab) => {
            const isCurrent = activeModal === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectModal(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Content Card */}
      <div className="max-w-4xl rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 shadow-xs px-4 sm:px-6 md:px-8 py-6 sm:py-8 text-sm leading-relaxed text-left break-normal [overflow-wrap:break-word] text-slate-700 dark:text-slate-200 space-y-4">
        {/* Document Control Header Badge (Privacy Policy, Terms of Use & Disclaimer) */}
        {(activeModal === 'privacy' || activeModal === 'terms' || activeModal === 'disclaimer') && (
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <FileCheck2 className="w-4 h-4 text-[#102A56] dark:text-[#60A5FA] shrink-0" />
            <span>
              {isHi
                ? 'प्रभावी तिथि: दिसंबर 2026 • दस्तावेज़ कोड: SG-LEG-1.0 • लागू कानून: भारत'
                : 'Effective Date: December 2026 • Document ID: SG-LEG-1.0 • Governing Law: India'}
            </span>
          </div>
        )}

        {/* ======================== ABOUT US ======================== */}
        {activeModal === 'about' && !isHi && (
          <>
            <p>
              <strong className="text-[#102A56] dark:text-white">StudyGrid</strong> is an
              independent, free, mobile-first digital learning platform built for{' '}
              <strong>School students (Classes 1–12)</strong>,{' '}
              <strong>College &amp; University learners (Programme / General and Honours)</strong>,
              and <strong>Government &amp; Entrance Exam aspirants</strong> across India.
            </p>
            <p>
              StudyGrid brings together structured syllabus guides, notes, books, sample papers,
              previous year question papers, and interactive visual graphs and STEM simulators in
              both <strong>English</strong> and <strong>Hindi</strong>—with zero registration or
              login required.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              Core Learning Tracks on StudyGrid
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>School Education (Classes 1–12):</strong> Step-by-step navigation across
                NCERT, CBSE, ICSE, and State Boards with dedicated Syllabus, Books, Notes, Sample
                Papers, Previous Year Question Papers, and Board Result links.
              </li>
              <li>
                <strong>College &amp; University (Programme &amp; Honours):</strong> Clean
                university-wise structure separating Programme / General and Honours streams across
                BA, B.Com, B.Sc, BCA, MA, M.Sc, and M.Com courses.
              </li>
              <li>
                <strong>Government &amp; Entrance Exam Preparation:</strong> Priority Job
                Notifications, Exam Patterns, Syllabus, Notes, Sample Papers, Admit Cards, and
                Results alongside Computer/CCC preparation and timed practice quizzes.
              </li>
              <li>
                <strong>Interactive Visual Graphs &amp; Simulators:</strong> Built-in Mathematics,
                Economics, Geography, Physics, Chemistry, Biology, and Human Anatomy visual labs for
                hands-on concept understanding.
              </li>
            </ul>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              Bilingual Interface Without Compromising Study Medium
            </h3>
            <p>
              StudyGrid separates website navigation controls (English / हिंदी) from the original
              study medium of notes, textbooks, and papers so learners can switch interface
              languages freely while preserving accurate subject terminology. Reach StudyGrid
              support anytime at{' '}
              <strong className="text-[#102A56] dark:text-white">{SUPPORT_EMAIL}</strong>.
            </p>
          </>
        )}

        {activeModal === 'about' && isHi && (
          <>
            <p>
              <strong className="text-[#102A56] dark:text-white">StudyGrid</strong> एक स्वतंत्र,
              निःशुल्क और मोबाइल-फ़र्स्ट डिजिटल लर्निंग प्लेटफ़ॉर्म है, जिसे{' '}
              <strong>स्कूल के छात्रों (कक्षा 1 से 12)</strong>,{' '}
              <strong>कॉलेज व विश्वविद्यालय के विद्यार्थियों (Programme / General तथा Honours)</strong>{' '}
              और <strong>सरकारी नौकरी व प्रवेश परीक्षाओं की तैयारी करने वाले अभ्यर्थियों</strong> के
              लिए बनाया गया है।
            </p>
            <p>
              StudyGrid पर व्यवस्थित सिलेबस गाइड, अध्ययन नोट्स, किताबें, सैंपल पेपर, पिछले वर्षों
              के प्रश्नपत्र और इंटरैक्टिव विज़ुअल ग्राफ़ व STEM सिमुलेटर <strong>अंग्रेज़ी</strong>{' '}
              और <strong>हिंदी</strong> दोनों भाषाओं में बिना किसी लॉगिन या पंजीकरण के उपलब्ध हैं।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              StudyGrid के मुख्य शैक्षणिक विभाग
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>स्कूल शिक्षा (कक्षा 1–12):</strong> NCERT, CBSE, ICSE और राज्य बोर्ड के लिए
                सिलेबस, किताबें, नोट्स, सैंपल पेपर, पिछले वर्ष के प्रश्नपत्र और बोर्ड रिजल्ट के
                आधिकारिक लिंक।
              </li>
              <li>
                <strong>कॉलेज एवं विश्वविद्यालय (Programme और Honours):</strong> BA, B.Com, B.Sc,
                BCA, MA, M.Sc और M.Com पाठ्यक्रमों के लिए विश्वविद्यालय, Programme / General बनाम
                Honours, वर्ष/सेमेस्टर और विषयवार व्यवस्थित अध्ययन सामग्री।
              </li>
              <li>
                <strong>सरकारी नौकरी एवं प्रवेश परीक्षाएं:</strong> जॉब नोटिफिकेशन (प्राथमिकता के
                साथ), परीक्षा पैटर्न, सिलेबस, नोट्स, एडमिट कार्ड, रिजल्ट, कंप्यूटर/CCC गाइड और
                प्रैक्टिस क्विज़।
              </li>
              <li>
                <strong>इंटरैक्टिव विज़ुअल ग्राफ़ एवं सिमुलेटर:</strong> गणित, अर्थशास्त्र, भूगोल,
                भौतिक विज्ञान, रसायन विज्ञान, जीव विज्ञान और मानव शरीर रचना (Anatomy) के इंटरैक्टिव
                लैब्स।
              </li>
            </ul>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              अंग्रेज़ी और हिंदी में सरल उपयोग
            </h3>
            <p>
              StudyGrid वेबसाइट मेनू की भाषा (English / हिंदी) और अध्ययन सामग्री के मूल माध्यम को
              अलग रखता है ताकि नोट्स और प्रश्नपत्र अपने सटीक शैक्षणिक स्वरूप में रहें। किसी भी
              सुझाव या सहायता के लिए{' '}
              <strong className="text-[#102A56] dark:text-white">{SUPPORT_EMAIL}</strong> पर संपर्क
              करें।
            </p>
          </>
        )}

        {/* ======================== PRIVACY POLICY ======================== */}
        {activeModal === 'privacy' && !isHi && (
          <>
            {/* Layer 1: Quick Summary Box */}
            <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/70 p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-100 space-y-2">
              <p className="font-display font-bold text-[#102A56] dark:text-white">
                Quick Summary (At a Glance)
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-200">
                <li>
                  <strong>No Student Accounts:</strong> You can read notes, play quizzes, and use
                  labs without signing up; your bookmarks, saved Current Affairs, read notification
                  IDs, recent searches, theme, and language stay in your browser&apos;s{' '}
                  <code className="font-mono text-xs">localStorage</code> and offline PWA cache.
                </li>
                <li>
                  <strong>Note Requests in Firestore (Admin-Only):</strong> Submitting the Note
                  Request form saves your optional nickname (or blank), board/exam, class/post, and
                  topic in Firebase Firestore (<code className="font-mono text-xs">note_requests</code>),
                  visible only to the authorized admin.
                </li>
                <li>
                  <strong>Services Not Used:</strong> StudyGrid does <strong>not</strong> use
                  student login accounts, <strong>Firebase Analytics</strong>, or{' '}
                  <strong>Firebase Cloud Storage</strong>.
                </li>
                <li>
                  <strong>External &amp; Network Services:</strong> Standard hosting access logs,
                  Google Fonts, external Google Drive / official portal links, and Google AdSense
                  (only when enabled by admin) apply their standard technical or third-party rules.
                </li>
                <li>
                  <strong>Deletions &amp; Grievances:</strong> Email{' '}
                  <strong>{SUPPORT_EMAIL}</strong> anytime to delete a note request or raise a
                  privacy concern (acknowledged within 24–48 hours).
                </li>
              </ul>
            </div>

            <p>
              At <strong className="text-[#102A56] dark:text-white">StudyGrid</strong>, we follow
              a <strong>No Student Account / Minimal Data Processing</strong> approach. This
              Privacy Policy explains accurately what happens in our codebase when you use StudyGrid
              and applies to our website and Progressive Web App (PWA).
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              1. Information Stored in Firebase (and Services Not Used)
            </h3>
            <p>
              Public visitors and students do <strong>not</strong> register or sign in to browse
              StudyGrid. When our app boots, it performs only a lightweight read-only check on
              Firestore (<code className="font-mono text-xs">test/connection</code>) to verify
              connectivity and loads public educational content collections. User-submitted data in
              Firebase is limited strictly to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Note Requests (<code className="font-mono text-xs">note_requests</code> in Firebase Firestore):</strong>{' '}
                If you submit the <em>Request Missing Notes / Paper</em> form, we store your{' '}
                <strong>optional nickname</strong> (or an empty string if left blank, max 100
                characters), board/exam, class/post, requested subject/topic, date label, and
                request status (<code className="font-mono text-xs">Pending</code> /{' '}
                <code className="font-mono text-xs">Fulfilled</code>). Firestore security rules
                restrict reading, updating, and deleting <code className="font-mono text-xs">note_requests</code>{' '}
                strictly to the authorized administrator—other visitors cannot view your requests.
              </li>
              <li>
                <strong>Administrator Google Sign-In (Firebase Authentication):</strong> Firebase
                Authentication with Google Sign-In is used <strong>exclusively</strong> by the
                authorized website administrator to manage content and note requests. General
                visitors and students never sign in with Google on StudyGrid.
              </li>
              <li>
                <strong>Services Explicitly NOT Used:</strong> StudyGrid does{' '}
                <strong>not</strong> use <strong>Firebase Analytics</strong>,{' '}
                <strong>Firebase Cloud Storage</strong>, Firebase Cloud Messaging, or student user
                accounts/profiles. Any optional <em>Send via WhatsApp</em> button only opens
                WhatsApp on your device with pre-filled text when you choose to click it.
              </li>
            </ul>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              2. Browser Local Storage &amp; Offline Service Worker Cache
            </h3>
            <p>
              To preserve your study experience on your own device without accounts, StudyGrid
              stores items locally in your browser&apos;s{' '}
              <code className="font-mono text-xs">localStorage</code>: bookmarked study materials,
              saved Current Affairs items, locally marked read notification IDs, recent searches,
              Light/Dark theme preference, interface language (English/Hindi), and local caches of
              public study content.
            </p>
            <p>
              Our PWA service worker also caches essential app shell files, static assets, and
              Google Font files locally in browser Cache Storage so pages load faster and remain
              available offline. Local browser storage is never uploaded to our servers (and
              local-only browser IndexedDB PDFs are blocked from Firestore publishing).
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              3. Hosting Server Logs &amp; Google Fonts
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Hosting Access Logs:</strong> Like standard websites, our web hosting and
                CDN infrastructure automatically processes standard HTTP access logs—including IP
                address, browser/device user-agent, timestamp, and requested URL—for delivery,
                reliability, and security protection.
              </li>
              <li>
                <strong>Google Fonts:</strong> StudyGrid loads fonts from{' '}
                <code className="font-mono text-xs">fonts.googleapis.com</code> and{' '}
                <code className="font-mono text-xs">fonts.gstatic.com</code>. When your browser
                requests font files, Google receives standard request headers and your IP address.
              </li>
            </ul>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              4. Google Drive, External Links &amp; Third-Party Exclusions
            </h3>
            <p>
              StudyGrid embeds or links to external PDFs on <strong>Google Drive</strong> (
              <code className="font-mono text-xs">drive.google.com</code>) as well as official
              education board, university, and government portals. Opening or previewing these
              resources connects your browser directly to those third-party platforms. StudyGrid has
              no control over, and accepts no responsibility for, the privacy practices, cookies,
              content accuracy, or uptime of third-party websites, Google Drive, WhatsApp, or ad
              services—each is governed strictly by its own privacy policy and terms.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              5. Advertising (Google AdSense)
            </h3>
            <p>
              When enabled by the administrator with a valid Publisher ID, StudyGrid loads{' '}
              <strong>Google AdSense</strong> (and no other advertising networks) to support free
              educational access. When active, Google and its partners use{' '}
              <strong>cookies (including advertising / DART cookies)</strong> to serve ads based on
              your visits to StudyGrid and other sites on the internet.
            </p>
            <p>
              You can manage preferences or opt out of personalized advertising anytime through{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] dark:text-[#60A5FA] hover:underline font-medium"
              >
                Google Ads Settings
              </a>{' '}
              and review{' '}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] dark:text-[#60A5FA] hover:underline font-medium"
              >
                Google&apos;s Advertising Privacy Policy
              </a>
              .
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              6. Data Retention &amp; Deletion Requests by Email
            </h3>
            <p>
              <strong>Retention:</strong> Note requests stored in Firebase Firestore are retained
              until fulfilled and periodically cleared by the administrator, or until you request
              deletion. Browser <code className="font-mono text-xs">localStorage</code> and PWA
              cache data stay on your device until you clear your saved items or browser site data.
              Hosting access logs and third-party Google services follow their respective provider
              retention schedules.
            </p>
            <p>
              <strong>Email Deletion Request:</strong> Because note requests do not require an email
              address or account, if you want a submitted note request removed from Firestore, email{' '}
              <strong>{SUPPORT_EMAIL}</strong> with the board/exam, topic, approximate date, and
              optional nickname (if provided) so the administrator can locate and delete it promptly.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              7. Children Under 18
            </h3>
            <p>
              StudyGrid is built for school and college learners, including students under 18 years
              of age, without requiring user registration or accounts. We do not knowingly collect
              real names, email addresses, phone numbers, or personal contact details from minors
              under 18.
            </p>
            <p>
              Users under 18 should browse StudyGrid under parent or guardian guidance, must{' '}
              <strong>not</strong> submit real names or personal contact information in the Note
              Request form (use only an optional nickname or leave that field blank), and should ask
              a parent or guardian to email <strong>{SUPPORT_EMAIL}</strong> regarding any deletion
              or privacy request.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              8. Reasonable Security Practices
            </h3>
            <p>
              We apply reasonable technical and administrative safeguards appropriate to the minimal
              data StudyGrid handles: all web and Firebase communications run over encrypted{' '}
              <strong>HTTPS/TLS</strong>, administrator access is gated behind verified{' '}
              <strong>Firebase Google Authentication</strong>, and strict{' '}
              <strong>Firestore Security Rules</strong> validate field types/lengths and block
              public reading, editing, or deletion of <code className="font-mono text-xs">note_requests</code>.
              However, no method of internet transmission or electronic storage can be guaranteed
              100% secure against every risk.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              9. Grievance Redressal &amp; Policy Updates
            </h3>
            <p>
              <strong>Grievance Officer / Privacy Contact:</strong> For privacy inquiries, data
              deletion requests, or grievance redressal under applicable Indian laws (including the
              Information Technology Act, 2000 and applicable digital privacy rules), please email{' '}
              <strong>{SUPPORT_EMAIL}</strong>. All grievances are acknowledged within{' '}
              <strong>24–48 hours</strong> and resolved expeditiously in accordance with applicable
              Indian law.
            </p>
            <p>
              <strong>Policy Updates:</strong> We may update this Privacy Policy periodically to
              reflect technical or legal changes. Any revision will carry an updated Effective Date
              at the top of this page and takes effect immediately upon posting; continued use of
              StudyGrid after posting constitutes your acceptance of the updated policy.
            </p>
          </>
        )}

        {activeModal === 'privacy' && isHi && (
          <>
            {/* Layer 1: Quick Summary Box */}
            <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/70 p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-100 space-y-2">
              <p className="font-display font-bold text-[#102A56] dark:text-white">
                संक्षेप में (Quick Summary)
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-200">
                <li>
                  <strong>कोई छात्र अकाउंट नहीं:</strong> नोट्स, क्विज़ और लैब्स बिना लॉगिन के
                  उपयोग किए जा सकते हैं; आपके बुकमार्क, सहेजे गए करंट अफेयर्स, पढ़े गए नोटिफ़िकेशन
                  IDs, हाल की खोजें, थीम और भाषा आपके ब्राउज़र के{' '}
                  <code className="font-mono text-xs">localStorage</code> व ऑफ़लाइन PWA कैश में रहते हैं।
                </li>
                <li>
                  <strong>Firestore में नोट्स अनुरोध (केवल एडमिन को दृश्य):</strong> नोट्स अनुरोध
                  फ़ॉर्म भरने पर आपका वैकल्पिक उपनाम (या खाली), बोर्ड/परीक्षा, कक्षा/पद और विषय
                  Firebase Firestore (<code className="font-mono text-xs">note_requests</code>) में
                  सहेजा जाता है, जिसे केवल अधिकृत एडमिन देख सकते हैं।
                </li>
                <li>
                  <strong>जो सेवाएँ उपयोग नहीं होतीं:</strong> StudyGrid छात्रों के अकाउंट,{' '}
                  <strong>Firebase Analytics</strong> या <strong>Firebase Cloud Storage</strong> का
                  उपयोग <strong>नहीं</strong> करता।
                </li>
                <li>
                  <strong>बाहरी व नेटवर्क सेवाएँ:</strong> मानक होस्टिंग लॉग्स, Google Fonts,
                  Google Drive / आधिकारिक पोर्टल लिंक और Google AdSense (केवल एडमिन द्वारा सक्रिय
                  होने पर) पर उनकी अपनी नीतियाँ लागू होती हैं।
                </li>
                <li>
                  <strong>डेटा हटाने और शिकायत के लिए:</strong> किसी भी समय{' '}
                  <strong>{SUPPORT_EMAIL}</strong> पर ईमेल करें (24–48 घंटे में पावती/प्रतिक्रिया)।
                </li>
              </ul>
            </div>

            <p>
              <strong className="text-[#102A56] dark:text-white">StudyGrid</strong>{' '}
              <strong>&ldquo;कोई छात्र अकाउंट नहीं / न्यूनतम डेटा प्रोसेसिंग&rdquo;</strong> सिद्धांत
              का पालन करता है। यह गोपनीयता नीति हमारे कोड में वास्तव में मौजूद डेटा प्रक्रियाओं का
              सटीक विवरण देती है और हमारी वेबसाइट तथा Progressive Web App (PWA) पर लागू होती है।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              1. Firebase में संग्रहीत जानकारी (और जो सेवाएँ उपयोग नहीं होतीं)
            </h3>
            <p>
              सामान्य छात्रों और आगंतुकों को StudyGrid उपयोग करने के लिए पंजीकरण या लॉगिन की
              आवश्यकता <strong>नहीं</strong> होती। ऐप खुलते समय केवल कनेक्शन जांचने हेतु एक हल्का
              read-only परीक्षण (<code className="font-mono text-xs">test/connection</code>) और
              सार्वजनिक शैक्षणिक सामग्री लोड होती है। Firebase में उपयोगकर्ता-संबंधित प्रक्रियाएँ
              केवल इन तक सीमित हैं:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>नोट्स अनुरोध (Firebase Firestore में <code className="font-mono text-xs">note_requests</code>):</strong>{' '}
                यदि आप <em>&ldquo;नोट्स / प्रश्नपत्र का अनुरोध करें&rdquo;</em> फ़ॉर्म सबमिट करते
                हैं, तो आपका <strong>वैकल्पिक उपनाम (Nickname)</strong> (या खाली छोड़ने पर रिक्त
                स्ट्रिंग, अधिकतम 100 अक्षर), बोर्ड/परीक्षा, कक्षा/पद, विषय/अध्याय, तिथि और स्थिति (
                <code className="font-mono text-xs">Pending</code> /{' '}
                <code className="font-mono text-xs">Fulfilled</code>) सहेजे जाते हैं। Firestore
                सुरक्षा नियम इन्हें पढ़ने, अपडेट करने और हटाने की अनुमति केवल अधिकृत एडमिन को
                देते हैं—अन्य आगंतुक इन्हें नहीं देख सकते।
              </li>
              <li>
                <strong>एडमिन गूगल साइन-इन (Firebase Authentication):</strong> Google Sign-In का
                उपयोग <strong>केवल</strong> अधिकृत वेबसाइट एडमिन द्वारा सामग्री और नोट्स अनुरोध
                प्रबंधित करने के लिए किया जाता है। छात्रों के लिए कोई गूगल लॉगिन नहीं है।
              </li>
              <li>
                <strong>जो सेवाएँ उपयोग नहीं होतीं:</strong> StudyGrid{' '}
                <strong>Firebase Analytics</strong>, <strong>Firebase Cloud Storage</strong>,
                Firebase पुश नोटिफिकेशन या छात्र प्रोफ़ाइल का उपयोग <strong>नहीं</strong> करता।
                वैकल्पिक <em>व्हाट्सएप से भेजें</em> बटन केवल आपके क्लिक करने पर आपके डिवाइस में
                व्हाट्सएप खोलता है।
              </li>
            </ul>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              2. ब्राउज़र LocalStorage और ऑफ़लाइन सर्विस वर्कर कैश
            </h3>
            <p>
              बिना अकाउंट के आपकी सुविधा के लिए StudyGrid बुकमार्क, सहेजे गए करंट अफेयर्स, स्थानीय
              रूप से पढ़े गए नोटिफ़िकेशन IDs, हाल की खोजें, डार्क/लाइट थीम, इंटरफ़ेस भाषा और
              सार्वजनिक अध्ययन सामग्री का कैश आपके अपने ब्राउज़र के{' '}
              <code className="font-mono text-xs">localStorage</code> में सुरक्षित रखता है।
            </p>
            <p>
              हमारा PWA सर्विस वर्कर तेज़ लोडिंग और ऑफ़लाइन उपयोग के लिए ऐप शेल, स्टैटिक फ़ाइलें
              और Google Fonts को आपके ब्राउज़र की Cache Storage में सहेजता है। स्थानीय ब्राउज़र डेटा
              कभी सर्वर पर अपलोड नहीं होता (और स्थानीय IndexedDB PDF को Firestore में पब्लिश करने
              की अनुमति नहीं है)।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              3. होस्टिंग सर्वर लॉग्स और Google Fonts
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>होस्टिंग एक्सेस लॉग्स:</strong> सामान्य वेबसाइटों की तरह, हमारा वेब होस्टिंग
                और CDN प्रदाता सुरक्षा व सुचारू सेवा हेतु स्वचालित रूप से मानक HTTP एक्सेस लॉग्स
                (IP पता, ब्राउज़र/डिवाइस यूज़र-एजेंट, समय और अनुरोधित URL) रिकॉर्ड करता है।
              </li>
              <li>
                <strong>Google Fonts:</strong> StudyGrid फ़ॉन्ट लोड करने हेतु{' '}
                <code className="font-mono text-xs">fonts.googleapis.com</code> और{' '}
                <code className="font-mono text-xs">fonts.gstatic.com</code> का उपयोग करता है,
                जिससे फ़ॉन्ट डाउनलोड करते समय Google को मानक ब्राउज़र हेडर और IP पता प्राप्त होता है।
              </li>
            </ul>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              4. Google Drive, बाहरी लिंक एवं तृतीय-पक्ष अपवाद
            </h3>
            <p>
              StudyGrid <strong>Google Drive</strong> (<code className="font-mono text-xs">drive.google.com</code>)
              पर होस्ट PDF तथा आधिकारिक बोर्ड, विश्वविद्यालय और सरकारी वेबसाइटों के लिंक देता है।
              इन लिंक को खोलने पर आपका ब्राउज़र सीधे उन तृतीय-पक्ष सेवाओं से जुड़ता है। StudyGrid का
              तीसरे पक्ष की वेबसाइटों, Google Drive, व्हाट्सएप या विज्ञापन सेवाओं की गोपनीयता नीतियों,
              कुकीज़, सामग्री या उपलब्धता पर कोई नियंत्रण या उत्तरदायित्व नहीं है—उन पर उनकी अपनी
              गोपनीयता नीतियाँ लागू होती हैं।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              5. विज्ञापन (Google AdSense)
            </h3>
            <p>
              जब एडमिन द्वारा मान्य Publisher ID के साथ विज्ञापन सक्रिय किए जाते हैं, तब StudyGrid
              केवल <strong>Google AdSense</strong> लोड करता है (कोई अन्य विज्ञापन नेटवर्क नहीं)।
              सक्रिय होने पर Google और उसके भागीदार विज्ञापन दिखाने के लिए{' '}
              <strong>कुकीज़ (विज्ञापन / DART कुकी सहित)</strong> का उपयोग करते हैं।
            </p>
            <p>
              आप किसी भी समय{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] dark:text-[#60A5FA] hover:underline font-medium"
              >
                Google Ads Settings
              </a>{' '}
              पर जाकर व्यक्तिगत विज्ञापन बंद कर सकते हैं या{' '}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] dark:text-[#60A5FA] hover:underline font-medium"
              >
                Google की विज्ञापन गोपनीयता नीति
              </a>{' '}
              पढ़ सकते हैं।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              6. डेटा प्रतिधारण (Retention) और ईमेल द्वारा हटाने का अनुरोध
            </h3>
            <p>
              <strong>डेटा प्रतिधारण:</strong> Firebase Firestore में सहेजे गए नोट्स अनुरोध तब तक
              रखे जाते हैं जब तक एडमिन उन्हें पूरा करके साफ़ न कर दें या आप हटाने का अनुरोध न करें।
              आपके ब्राउज़र के <code className="font-mono text-xs">localStorage</code> व PWA कैश
              का डेटा तब तक आपके डिवाइस पर रहता है जब तक आप स्वयं उसे साफ़ न कर दें। होस्टिंग लॉग्स
              और Google सेवाएँ अपनी-अपनी नीति के अनुसार डेटा रखती हैं।
            </p>
            <p>
              <strong>ईमेल द्वारा हटाने का अनुरोध:</strong> चूँकि नोट्स अनुरोध में ईमेल या अकाउंट
              नहीं लिया जाता, इसलिए अपना कोई नोट्स अनुरोध Firestore से हटवाने के लिए कृपया{' '}
              <strong>{SUPPORT_EMAIL}</strong> पर बोर्ड/परीक्षा, विषय, अनुमानित तिथि और वैकल्पिक
              उपनाम (यदि दिया हो) लिखकर ईमेल करें।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              7. 18 वर्ष से कम आयु के बच्चे (Children Under 18)
            </h3>
            <p>
              StudyGrid का उपयोग स्कूल और कॉलेज के छात्र करते हैं, जिनमें 18 वर्ष से कम आयु के
              विद्यार्थी भी शामिल हैं, और इसके लिए किसी अकाउंट की आवश्यकता नहीं है। हम 18 वर्ष से
              कम आयु के बच्चों से जानबूझकर असली नाम, ईमेल पता, फ़ोन नंबर या व्यक्तिगत संपर्क विवरण
              एकत्र नहीं करते।
            </p>
            <p>
              यदि आपकी आयु 18 वर्ष से कम है, तो कृपया माता-पिता या अभिभावक के मार्गदर्शन में साइट का
              उपयोग करें, नोट्स अनुरोध फ़ॉर्म में असली नाम या व्यक्तिगत विवरण <strong>न</strong>{' '}
              लिखें (केवल वैकल्पिक उपनाम लिखें या फ़ील्ड खाली छोड़ दें), और किसी अनुरोध को हटवाने या
              गोपनीयता प्रश्न के लिए माता-पिता/अभिभावक के माध्यम से <strong>{SUPPORT_EMAIL}</strong>{' '}
              पर संपर्क करें।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              8. उचित सुरक्षा उपाय (Reasonable Security Practices)
            </h3>
            <p>
              हम अपने न्यूनतम डेटा के अनुरूप उचित तकनीकी और प्रशासनिक सुरक्षा उपाय अपनाते हैं: सभी
              वेब और Firebase संचार एन्क्रिप्टेड <strong>HTTPS/TLS</strong> पर चलते हैं, एडमिन
              पहुँच सत्यापित <strong>Firebase Google Authentication</strong> से सुरक्षित है, और
              कठोर <strong>Firestore सुरक्षा नियम</strong> फ़ील्ड की लंबाई/प्रकार जांचते हैं तथा{' '}
              <code className="font-mono text-xs">note_requests</code> को सार्वजनिक रूप से पढ़ने,
              बदलने या हटाने से रोकते हैं। फिर भी, इंटरनेट पर कोई भी डेटा ट्रांसमिशन या इलेक्ट्रॉनिक
              स्टोरेज 100% पूर्ण सुरक्षा की गारंटी नहीं दे सकता।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              9. शिकायत निवारण (Grievance Redressal) एवं नीति में बदलाव
            </h3>
            <p>
              <strong>शिकायत अधिकारी / गोपनीयता संपर्क:</strong> किसी भी गोपनीयता प्रश्न, डेटा हटाने
              के अनुरोध या लागू भारतीय कानून (सूचना प्रौद्योगिकी अधिनियम, 2000 व लागू डिजिटल
              गोपनीयता नियमों सहित) के अंतर्गत शिकायत निवारण हेतु <strong>{SUPPORT_EMAIL}</strong>{' '}
              पर ईमेल करें। सभी शिकायतों की पावती <strong>24–48 घंटे</strong> के भीतर दी जाती है
              और लागू भारतीय कानून के अनुसार उनका समाधान किया जाता है।
            </p>
            <p>
              <strong>नीति में बदलाव:</strong> तकनीकी या कानूनी आवश्यकताओं के अनुसार इस गोपनीयता नीति
              को समय-समय पर अद्यतन किया जा सकता है। प्रत्येक बदलाव के साथ पृष्ठ के शीर्ष पर प्रभावी
              तिथि अपडेट की जाएगी और यह पोस्ट होते ही प्रभावी मानी जाएगी; अपडेट के बाद प्लेटफ़ॉर्म का
              निरंतर उपयोग संशोधित नीति की स्वीकृति माना जाएगा।
            </p>
          </>
        )}

        {/* ======================== DISCLAIMER ======================== */}
        {activeModal === 'disclaimer' && !isHi && (
          <>
            <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed space-y-2">
              <p>
                <strong>Non-Affiliation Notice:</strong> StudyGrid is a completely{' '}
                <strong>independent educational portal</strong> and is{' '}
                <strong>
                  NOT affiliated with, endorsed by, authorized by, or connected to any government
                  ministry, examination board (such as CBSE, NCERT, ICSE, or State Boards),
                  university (such as IGNOU, DU, BHU, etc.), or recruitment commission (such as SSC,
                  UPSC, Railways, IBPS, etc.)
                </strong>
                .
              </p>
            </div>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              1. 24–48 Hour Update Lag &amp; Official Verification Notice
            </h3>
            <p>
              Updates on StudyGrid regarding admit cards, results, answer keys, exam dates, and
              date sheets may be updated approximately <strong>24 to 48 hours</strong> after their
              release on the official government or board website, and official authorities may
              revise their dates, schedules, or rules at any time without prior notice. Therefore,
              students must not rely solely on information displayed on our platform and must
              always verify final exam dates, admit cards, application forms, and results on the
              respective department or board&apos;s official website.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              2. Syllabus Revisions Across Academic Sessions
            </h3>
            <p>
              Boards, universities, and examination bodies may revise chapters, marking schemes, or
              subject codes across academic sessions. Syllabus guides and notes on StudyGrid are
              intended for reference and revision only; always confirm your current session&apos;s
              official syllabus from your board or university portal.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              3. External Links, Google Drive &amp; Third-Party / User-Side Exclusions
            </h3>
            <p>
              StudyGrid provides direct links to official government portals and external cloud PDF
              files (including Google Drive) for student convenience. We have no control over—and
              bear no liability for—third-party errors, broken external links, cloud outages, content
              changes, or third-party policies. Likewise, StudyGrid is not responsible for user-side
              errors such as misreading exam schedules, device/browser cache issues, or failure to
              verify updates directly on official portals.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              4. Unintentional Typing Errors
            </h3>
            <p>
              While we take great care in preparing and organizing content, unintentional typing,
              formatting, or factual errors may occasionally occur. If you spot any mistake or
              broken link, please report it to <strong>{SUPPORT_EMAIL}</strong> for prompt
              correction.
            </p>
          </>
        )}

        {activeModal === 'disclaimer' && isHi && (
          <>
            <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed space-y-2">
              <p>
                <strong>गैर-संबद्धता सूचना (Non-Affiliation):</strong> StudyGrid एक पूर्णतः{' '}
                <strong>स्वतंत्र शैक्षणिक पोर्टल</strong> है। इसका{' '}
                <strong>
                  किसी भी सरकारी मंत्रालय, परीक्षा बोर्ड (जैसे CBSE, NCERT, ICSE या राज्य बोर्ड),
                  विश्वविद्यालय (जैसे IGNOU, DU, BHU आदि) या भर्ती आयोग (जैसे SSC, UPSC, रेलवे,
                  IBPS आदि) से कोई आधिकारिक संबंध, मान्यता या संबद्धता नहीं है।
                </strong>
              </p>
            </div>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              1. 24–48 घंटे अपडेट अंतराल एवं आधिकारिक वेबसाइट पुष्टि
            </h3>
            <p>
              StudyGrid पर एडमिट कार्ड, रिजल्ट, आंसर की, परीक्षा तिथियों और डेट शीट से जुड़ी
              जानकारी सरकारी या बोर्ड की आधिकारिक वेबसाइट पर जारी होने के लगभग 24 से 48 घंटे बाद
              अपडेट हो सकती है, और आधिकारिक वेबसाइट कभी भी अपनी तिथियों या नियमों में परिवर्तन कर
              सकती है। इसलिए छात्र केवल हमारे प्लेटफ़ॉर्म की जानकारी पर निर्भर न रहें, बल्कि किसी भी
              परीक्षा तिथि, एडमिट कार्ड या रिजल्ट की अंतिम पुष्टि संबंधित विभाग या बोर्ड की आधिकारिक
              वेबसाइट पर अवश्य करें।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              2. शैक्षणिक सत्र के अनुसार सिलेबस में बदलाव
            </h3>
            <p>
              विभिन्न परीक्षा बोर्ड और विश्वविद्यालय समय-समय पर अपने पाठ्यक्रम (Syllabus), अध्याय
              या अंक-विभाजन में परिवर्तन कर सकते हैं। StudyGrid पर उपलब्ध सिलेबस व नोट्स केवल
              सहायता और संदर्भ के लिए हैं; नवीनतम आधिकारिक सिलेबस की पुष्टि संबंधित बोर्ड या
              विश्वविद्यालय की वेबसाइट से अवश्य करें।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              3. बाहरी लिंक, Google Drive एवं थर्ड-पार्टी / उपयोगकर्ता-स्तर अपवाद
            </h3>
            <p>
              छात्रों की सुविधा के लिए StudyGrid आधिकारिक वेबसाइटों और बाहरी क्लाउड PDF लिंक
              (जैसे Google Drive) प्रदान करता है। बाहरी वेबसाइटों की उपलब्धता, थर्ड-पार्टी त्रुटियों,
              सामग्री परिवर्तन या नीतियों पर StudyGrid का कोई नियंत्रण या उत्तरदायित्व नहीं है। इसी
              प्रकार, उपयोगकर्ता-स्तर की त्रुटियों—जैसे तिथि पढ़ने में भूल, डिवाइस/ब्राउज़र कैश समस्या
              या आधिकारिक वेबसाइट से पुष्टि न करने—के लिए StudyGrid उत्तरदायी नहीं होगा।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              4. अनजाने में होने वाली टाइपिंग त्रुटियाँ
            </h3>
            <p>
              सामग्री तैयार करते समय पूरी सावधानी बरती जाती है, फिर भी अनजाने में टाइपिंग या
              प्रारूपण संबंधी त्रुटि संभव है। यदि आपको कोई त्रुटि या टूटा हुआ लिंक दिखाई दे, तो
              कृपया सुधार हेतु <strong>{SUPPORT_EMAIL}</strong> पर ईमेल करें।
            </p>
          </>
        )}

        {/* ======================== TERMS OF USE ======================== */}
        {activeModal === 'terms' && !isHi && (
          <>
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              By accessing, browsing, or using <strong className="text-[#102A56] dark:text-white">StudyGrid</strong>{' '}
              (including its web platform, chapter reader, PDF tools, interactive simulators, and Progressive Web App),
              you acknowledge that you have read, understood, and unconditionally agreed to be bound by these Terms of
              Use, along with our Privacy Policy and Disclaimer. If you do not agree to any provision herein, you must
              discontinue use immediately.
            </div>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              1. &ldquo;AS-IS / AS-AVAILABLE&rdquo; Basis &amp; No Student Account / Minimal Data Processing
            </h3>
            <p>
              All notes, PDFs, syllabus guides, exam dates, question papers, and interactive graphs or simulators on
              StudyGrid are provided strictly on an <strong>&ldquo;AS-IS&rdquo;</strong> and{' '}
              <strong>&ldquo;AS-AVAILABLE&rdquo;</strong> basis, without warranties of any kind—whether express, implied,
              or statutory—including warranties of accuracy, completeness, merchantability, fitness for a particular
              purpose, uninterrupted availability, or examination success.
            </p>
            <p>
              StudyGrid operates on a <strong>No Student Account / Minimal Data Processing</strong> model: bookmarks,
              saved Current Affairs, locally read notification IDs, recent searches, and theme/language settings stay
              strictly in your browser&apos;s <code className="font-mono text-xs">localStorage</code> (with only
              user-submitted note requests stored minimally in Firebase Firestore for admin fulfillment). StudyGrid
              assumes no responsibility or liability for any loss, corruption, or deletion of data stored inside your
              browser&apos;s <code className="font-mono text-xs">localStorage</code> or cache caused by browser updates,
              cache clearing, device changes, or user actions.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              2. Force Majeure &amp; Technical / Third-Party Downtime
            </h3>
            <p>
              StudyGrid and its operators shall bear <strong>zero liability</strong> for any temporary or permanent
              downtime, service interruption, delay, data unavailability, or failure of performance resulting from
              circumstances beyond reasonable control, including without limitation natural disasters (earthquakes,
              floods, cyclones, or pandemics), war, civil unrest, government orders or regulatory restrictions, power
              failures, internet or telecom outages, cyberattacks or DDoS incidents, or the outage, throttling, or
              discontinuation of third-party infrastructure providers (including cloud hosting, Firebase, Google Drive,
              Google Fonts, CDNs, or Google AdSense).
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              3. Strict Limitation of Liability (Capped at INR &#8377;0)
            </h3>
            <p>
              To the maximum extent permitted by applicable Indian law, under no circumstances shall StudyGrid or its
              operators be liable for any direct, indirect, incidental, special, consequential, exemplary, or punitive
              damages—including without limitation missed exam deadlines, application rejections, loss of academic or
              career opportunities, loss of data, third-party link/portal errors, user-side errors, or reliance on any
              content, link, or calculation—even if advised of the possibility of such damages.
            </p>
            <p>
              Because StudyGrid is provided to students completely free of charge, to the maximum extent permitted by
              applicable Indian law, StudyGrid&apos;s maximum aggregate liability to any user under any legal theory
              whatsoever (whether in contract, tort, negligence, strict liability, or statute) is strictly capped at{' '}
              <strong>INR &#8377;0 (Zero Rupees)</strong>.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              4. Indemnification &amp; Hold Harmless
            </h3>
            <p>
              You agree to indemnify, defend, and hold harmless StudyGrid and its operators from and against any and all
              third-party claims, demands, actions, damages, losses, liabilities, penalties, and reasonable legal
              expenses arising out of or relating to your access to, use, or misuse of the platform, your violation of
              these Terms of Use, or your infringement of any intellectual property or legal rights of another party.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              5. Fair Educational Use, Anti-Scraping &amp; DMCA 48-Hour Safe Harbor
            </h3>
            <p>
              StudyGrid resources are licensed strictly for personal, non-commercial study and classroom reference.{' '}
              <strong>
                Automated scraping, bots, crawlers, bulk harvesting, framing/mirroring, or unauthorized commercial
                redistribution or resale
              </strong>{' '}
              of StudyGrid content, database listings, or UI assets is strictly prohibited.
            </p>
            <p>
              StudyGrid respects intellectual property rights and operates a prompt{' '}
              <strong>48-hour DMCA / copyright safe-harbor takedown procedure</strong>. Any copyright holder or
              authorized representative who believes material or an external link listed on StudyGrid infringes their
              rights may submit a detailed takedown request (with the exact resource title, URL/location, and proof of
              ownership) to <strong>{SUPPORT_EMAIL}</strong>. Verified requests are reviewed and removed within{' '}
              <strong>48 hours</strong>.
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              6. No Fiduciary Relationship, Severability, Modification &amp; Exclusive Jurisdiction
            </h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>No Advisory or Fiduciary Relationship:</strong> Nothing on StudyGrid creates any fiduciary,
                academic-counseling, legal, or agency relationship between you and StudyGrid. All career, exam, and
                academic decisions remain solely your responsibility after verifying official notifications.
              </li>
              <li>
                <strong>Severability:</strong> If any provision of these Terms of Use is held invalid, unlawful, or
                unenforceable by a court of competent jurisdiction, such provision shall be enforced to the maximum
                extent permissible, and the remaining provisions shall continue in full force and effect.
              </li>
              <li>
                <strong>Right to Modify Without Prior Notice:</strong> StudyGrid reserves the absolute right to update,
                amend, suspend, or replace any part of these Terms of Use or any platform feature at any time without
                prior individual notice. Continued use after any update constitutes acceptance of the revised Terms.
              </li>
              <li>
                <strong>Governing Law &amp; Exclusive Jurisdiction:</strong> These Terms of Use and any dispute arising
                hereunder shall be governed exclusively by and construed in accordance with the{' '}
                <strong>Laws of India</strong>, without regard to conflict-of-law principles, and{' '}
                <strong>exclusive jurisdiction shall vest solely in the competent courts of India</strong>.
              </li>
            </ul>
          </>
        )}

        {activeModal === 'terms' && isHi && (
          <>
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="text-[#102A56] dark:text-white">StudyGrid</strong> (वेब प्लेटफ़ॉर्म, वेब रीडर,
              PDF टूल्स, इंटरैक्टिव सिमुलेटर और PWA सहित) का उपयोग करके आप इन उपयोग की शर्तों, हमारी गोपनीयता नीति और
              अस्वीकरण से बिना किसी शर्त के सहमत होते हैं। यदि आप इनमें से किसी भी शर्त से असहमत हैं, तो कृपया प्लेटफ़ॉर्म
              का उपयोग तुरंत बंद कर दें।
            </div>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              1. &ldquo;AS-IS / AS-AVAILABLE&rdquo; आधार एवं कोई छात्र अकाउंट नहीं / न्यूनतम डेटा प्रोसेसिंग
            </h3>
            <p>
              StudyGrid पर उपलब्ध सभी नोट्स, PDF, सिलेबस गाइड, परीक्षा तिथियाँ, प्रश्नपत्र और इंटरैक्टिव ग्राफ़ व
              सिमुलेटर पूर्णतः <strong>&ldquo;जैसा है&rdquo; (AS-IS)</strong> तथा{' '}
              <strong>&ldquo;जैसा उपलब्ध है&rdquo; (AS-AVAILABLE)</strong> आधार पर प्रदान किए जाते हैं। StudyGrid
              सटीकता, पूर्णता, निरंतर उपलब्धता या किसी परीक्षा में सफलता की कोई प्रत्यक्ष, अप्रत्यक्ष या वैधानिक वारंटी
              नहीं देता है।
            </p>
            <p>
              StudyGrid <strong>कोई छात्र अकाउंट नहीं / न्यूनतम डेटा प्रोसेसिंग</strong> मॉडल पर कार्य करता है:
              बुकमार्क, सहेजे गए करंट अफेयर्स, पढ़े गए नोटिफ़िकेशन IDs, हाल की खोजें और थीम/भाषा सेटिंग्स केवल आपके
              ब्राउज़र के <code className="font-mono text-xs">localStorage</code> में रहती हैं (जबकि केवल
              उपयोगकर्ता द्वारा भेजे गए नोट्स अनुरोध न्यूनतम रूप से एडमिन पूर्ति हेतु Firebase Firestore में सहेजे जाते
              हैं)। ब्राउज़र अपडेट, कैश साफ़ करने, डिवाइस बदलने या उपयोगकर्ता की किसी क्रिया से आपके{' '}
              <code className="font-mono text-xs">localStorage</code> या कैश डेटा के नष्ट होने की कोई ज़िम्मेदारी
              StudyGrid की नहीं होगी।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              2. अप्रत्याशित घटना (Force Majeure) एवं तकनीकी / थर्ड-पार्टी डाउनटाइम
            </h3>
            <p>
              प्राकृतिक आपदाओं (भूकंप, बाढ़, चक्रवात, महामारी), युद्ध, सरकारी आदेशों या नियामक प्रतिबंधों, बिजली या
              इंटरनेट व्यवधान, साइबर हमले/DDoS घटनाओं, अथवा थर्ड-पार्टी प्रदाताओं (जैसे क्लाउड होस्टिंग, Firebase,
              Google Drive, Google Fonts, CDN या Google AdSense) के डाउनटाइम या सेवा बंद होने से उत्पन्न किसी भी
              अस्थायी या स्थायी व्यवधान, देरी या सामग्री अनुपलब्धता के लिए StudyGrid और उसके संचालकों का कोई दायित्व
              (Zero Liability) नहीं होगा।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              3. दायित्व की कठोर सीमा (INR &#8377;0 तक सीमित)
            </h3>
            <p>
              लागू भारतीय कानून द्वारा अनुमत अधिकतम सीमा तक, किसी भी परिस्थिति में StudyGrid या उसके संचालक किसी भी
              प्रत्यक्ष, अप्रत्यक्ष, आकस्मिक, विशेष, परिणामी या दंडात्मक क्षति—जिसमें परीक्षा या आवेदन की अंतिम तिथि
              चूकना, आवेदन अस्वीकृति, शैक्षणिक/करियर अवसर की हानि, डेटा हानि, थर्ड-पार्टी लिंक/पोर्टल त्रुटियाँ,
              उपयोगकर्ता-स्तर की भूल या किसी सामग्री पर निर्भरता से हुई हानि शामिल है—के लिए उत्तरदायी नहीं होंगे।
            </p>
            <p>
              चूँकि StudyGrid विद्यार्थियों के लिए पूर्णतः निःशुल्क सेवा है, अतः लागू भारतीय कानून द्वारा अनुमत अधिकतम
              सीमा तक, किसी भी विधिक सिद्धांत (अनुबंध, अपकृत्य, लापरवाही या कानून) के अंतर्गत StudyGrid की कुल अधिकतम
              देयता कठोर रूप से <strong>INR &#8377;0 (शून्य रुपये)</strong> तक सीमित है।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              4. क्षतिपूर्ति एवं दायित्व-मुक्ति (Indemnification &amp; Hold Harmless)
            </h3>
            <p>
              आप सहमत हैं कि आपके द्वारा StudyGrid के उपयोग या दुरुपयोग, इन शर्तों के उल्लंघन, अथवा किसी तीसरे पक्ष के
              अधिकारों के उल्लंघन से उत्पन्न किसी भी दावे, हानि, देयता या विधिक व्यय से StudyGrid और उसके संचालकों को
              क्षतिपूर्ति (Indemnify), रक्षा (Defend) और पूर्णतः दायित्व-मुक्त (Hold Harmless) रखेंगे।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              5. एंटी-स्क्रैपिंग एवं 48-घंटे DMCA सेफ हार्बर नीति
            </h3>
            <p>
              StudyGrid की सामग्री केवल व्यक्तिगत एवं गैर-व्यावसायिक अध्ययन के लिए है। प्लेटफ़ॉर्म पर{' '}
              <strong>
                स्वचालित स्क्रैपिंग, बॉट्स, क्रॉलर, बल्क डेटा संग्रहण, मिररिंग या किसी भी प्रकार का अनधिकृत व्यावसायिक
                पुनर्विक्रय/पुनर्वितरण
              </strong>{' '}
              सख्त वर्जित है।
            </p>
            <p>
              StudyGrid बौद्धिक संपदा अधिकारों का सम्मान करता है और{' '}
              <strong>48-घंटे की DMCA / कॉपीराइट सेफ-हार्बर निष्कासन प्रक्रिया</strong> का पालन करता है। यदि किसी
              कॉपीराइट स्वामी को लगता है कि कोई सामग्री या बाहरी लिंक उनके अधिकारों का उल्लंघन करता है, तो कृपया सटीक
              शीर्षक और स्वामित्व विवरण के साथ <strong>{SUPPORT_EMAIL}</strong> पर ईमेल करें; वैध अनुरोध की समीक्षा कर{' '}
              <strong>48 घंटे</strong> के भीतर सामग्री हटा दी जाएगी।
            </p>

            <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white pt-1">
              6. कोई न्यासिक संबंध नहीं, पृथक्करणीयता, संशोधन अधिकार एवं अनन्य क्षेत्राधिकार
            </h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>कोई सलाहकार या न्यासिक (Fiduciary) संबंध नहीं:</strong> StudyGrid के उपयोग से आपके और StudyGrid
                के बीच कोई न्यासिक, परामर्शदाता या एजेंसी संबंध स्थापित नहीं होता है। आधिकारिक वेबसाइट से पुष्टि के पश्चात
                सभी परीक्षा एवं शैक्षणिक निर्णय स्वयं उपयोगकर्ता की ज़िम्मेदारी हैं।
              </li>
              <li>
                <strong>पृथक्करणीयता (Severability):</strong> यदि सक्षम न्यायालय द्वारा इन शर्तों का कोई प्रावधान अमान्य
                या अप्रवर्तनीय पाया जाता है, तो शेष सभी प्रावधान पूर्णतः प्रभावी और लागू रहेंगे।
              </li>
              <li>
                <strong>बिना पूर्व सूचना संशोधन का अधिकार:</strong> StudyGrid बिना किसी पूर्व व्यक्तिगत सूचना के किसी
                भी समय इन उपयोग की शर्तों या प्लेटफ़ॉर्म की किसी सुविधा में संशोधन, अद्यतन या परिवर्तन करने का पूर्ण
                अधिकार सुरक्षित रखता है।
              </li>
              <li>
                <strong>शासी कानून एवं अनन्य क्षेत्राधिकार:</strong> ये शर्तें विशेष रूप से{' '}
                <strong>भारत के कानूनों (Laws of India)</strong> द्वारा शासित होंगी और इनसे उत्पन्न किसी भी विवाद के
                लिए <strong>अनन्य क्षेत्राधिकार केवल भारत के सक्षम न्यायालयों</strong> में निहित होगा।
              </li>
            </ul>
          </>
        )}

        {/* ======================== CONTACT PAGE ======================== */}
        {activeModal === 'contact' && (
          <>
            <p>
              {isHi ? (
                <>
                  क्या आपको कोई टूटा हुआ लिंक रिपोर्ट करना है, नए नोट्स का अनुरोध करना है, या कोई
                  सुझाव/कॉपीराइट सूचना भेजनी है? <strong>StudyGrid</strong> सहायता टीम से सीधे
                  संपर्क करें — हम <strong>24 से 48 घंटे</strong> के भीतर उत्तर देते हैं।
                </>
              ) : (
                <>
                  Need to report a broken link, request missing notes, share feedback, or send a
                  copyright notice? Reach the <strong>StudyGrid</strong> support desk directly—we
                  review and respond within <strong>24–48 hours</strong>.
                </>
              )}
            </p>

            {/* Primary Email & Action Card */}
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isHi
                      ? 'StudyGrid आधिकारिक सहायता ईमेल'
                      : 'Official StudyGrid Support Email'}
                  </div>
                  <p className="text-sm sm:text-lg font-mono font-bold text-[#102A56] dark:text-white mt-0.5 break-normal [overflow-wrap:break-word]">
                    {SUPPORT_EMAIL}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isHi
                      ? 'सहायता प्रतिक्रिया समय: 24–48 घंटे'
                      : 'Support response time: 24–48 hours'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#111C33] border border-slate-300 dark:border-slate-700 hover:border-[#2563EB] text-xs sm:text-sm font-semibold text-[#102A56] dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="text-emerald-700 dark:text-emerald-300">
                          {isHi ? 'कॉपी हो गया! (Copied!)' : 'Copied!'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" />
                        <span>{isHi ? 'ईमेल कॉपी करें (Copy Email)' : 'Copy Email'}</span>
                      </>
                    )}
                  </button>

                  <a
                    href={quickMailHref}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>
                      {isHi ? 'ईमेल भेजें (Open Gmail / Send Email)' : 'Open Gmail / Send Email'}
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Report Issue / Request Notes Composer */}
            <div className="pt-2">
              <h3 className="font-display font-bold text-base text-[#102A56] dark:text-white mb-1">
                {isHi
                  ? 'समस्या रिपोर्ट करें / नोट्स का अनुरोध करें (Report Issue / Request Notes)'
                  : 'Report Issue / Request Notes'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                {isHi ? (
                  <>
                    नीचे विवरण भरें और सबमिट करें — आपका ईमेल ऐप{' '}
                    <strong>{SUPPORT_EMAIL}</strong> के लिए पहले से भरे संदेश के साथ खुल जाएगा
                    (24–48 घंटे में उत्तर)।
                  </>
                ) : (
                  <>
                    Fill in the details below and click Send — your email app will open pre-filled
                    and addressed to <strong>{SUPPORT_EMAIL}</strong> (24–48 hr response).
                  </>
                )}
              </p>

              {contactSent ? (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-5 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-2.5">
                    <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                      {isHi
                        ? 'आपका संदेश आपके ईमेल ऐप में भेजने के लिए तैयार है!'
                        : 'Your message is ready to send via your email app!'}
                    </p>
                    <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
                      {isHi ? (
                        <>
                          यदि आपका ईमेल ऐप अपने आप नहीं खुला है, तो नीचे दिए गए बटन से{' '}
                          <strong>{SUPPORT_EMAIL}</strong> पर पहले से भरा ईमेल खोलें। हम 24–48 घंटे
                          में उत्तर देते हैं।
                        </>
                      ) : (
                        <>
                          If your email app did not open automatically, click below to open a
                          pre-filled email to <strong>{SUPPORT_EMAIL}</strong>. We respond within
                          24–48 hours.
                        </>
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={lastMailtoUrl || quickMailHref}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>
                          {isHi ? 'पहले से भरा ईमेल खोलें' : 'Open Pre-filled Email'}
                        </span>
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!lastMessageText) return;
                          try {
                            await navigator.clipboard.writeText(lastMessageText);
                            setInquiryCopied(true);
                            window.setTimeout(() => setInquiryCopied(false), 2500);
                          } catch {
                            setInquiryCopied(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/30 cursor-pointer"
                      >
                        {inquiryCopied ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {inquiryCopied
                            ? isHi
                              ? 'संदेश कॉपी हो गया!'
                              : 'Message Copied!'
                            : isHi
                              ? 'संदेश कॉपी करें'
                              : 'Copy Message'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setContactSent(false);
                          setInquiryCopied(false);
                          setContactTopicRef('');
                          setContactMsg('');
                        }}
                        className="px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/30 cursor-pointer"
                      >
                        {isHi ? 'एक और संदेश लिखें' : 'Write Another Message'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="c-subject"
                        className="block text-xs font-semibold mb-1.5 text-[#102A56] dark:text-slate-200"
                      >
                        {isHi ? 'अनुरोध / समस्या का प्रकार' : 'Request / Issue Type'}
                      </label>
                      <select
                        id="c-subject"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                      >
                        {CONTACT_SUBJECTS[activeLang].map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="c-topic"
                        className="block text-xs font-semibold mb-1.5 text-[#102A56] dark:text-slate-200"
                      >
                        {isHi
                          ? 'कक्षा / परीक्षा / पेज (वैकल्पिक)'
                          : 'Class / Exam / Page (Optional)'}
                      </label>
                      <input
                        id="c-topic"
                        type="text"
                        value={contactTopicRef}
                        onChange={(e) => setContactTopicRef(e.target.value)}
                        placeholder={
                          isHi
                            ? 'जैसे कक्षा 10 CBSE विज्ञान, IGNOU BA, SSC CGL'
                            : 'e.g. Class 10 CBSE Science, IGNOU BA, SSC CGL'
                        }
                        className="w-full h-11 px-3.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="c-msg"
                      className="block text-xs font-semibold mb-1.5 text-[#102A56] dark:text-slate-200"
                    >
                      {isHi ? 'संदेश / विवरण *' : `${ui.modals.contactMessage} *`}
                    </label>
                    <textarea
                      id="c-msg"
                      rows={4}
                      required
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder={
                        isHi
                          ? 'टूटे हुए लिंक, आवश्यक अध्याय/प्रश्नपत्र या सुधार का विवरण लिखें...'
                          : 'Describe the issue, broken link, missing chapter/paper request, or feedback...'
                      }
                      className="w-full p-3.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {isHi ? 'ईमेल ऐप में खोलें' : 'Open Pre-filled Email App'}
                      </span>
                    </button>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {isHi ? '24–48 घंटे में उत्तर' : '24–48 hr support response'}
                    </span>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
        {/* Corporate Transparency & Governance Closing Note */}
        {(activeModal === 'privacy' || activeModal === 'terms' || activeModal === 'disclaimer') && (
          <div className="mt-6 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-display font-bold text-[#102A56] dark:text-white">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
              <span>
                {isHi
                  ? 'कॉर्पोरेट पारदर्शिता एवं अनुपालन प्रतिबद्धता (Corporate Governance Note)'
                  : 'Corporate Transparency & Governance Commitment'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isHi ? (
                <>
                  <strong>StudyGrid</strong> पारदर्शी डिजिटल शिक्षा, बिना छात्र अकाउंट और न्यूनतम डेटा
                  प्रोसेसिंग गोपनीयता, और भारतीय डिजिटल कानूनों तथा Google AdSense प्रकाशक मानकों के
                  पूर्ण अनुपालन के लिए प्रतिबद्ध है। किसी भी अनुपालन, कॉपीराइट या शिकायत निवारण
                  सहायता के लिए सीधे{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    {SUPPORT_EMAIL}
                  </a>{' '}
                  पर संपर्क करें (24–48 घंटे में पावती)।
                </>
              ) : (
                <>
                  <strong>StudyGrid</strong> is committed to transparent digital education,
                  no-student-account minimal data processing privacy, and compliance with Indian
                  digital laws and Google AdSense publisher standards. For direct grievance
                  redressal, deletion requests, or copyright notices, contact{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    {SUPPORT_EMAIL}
                  </a>{' '}
                  (acknowledged within 24–48 hours).
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
