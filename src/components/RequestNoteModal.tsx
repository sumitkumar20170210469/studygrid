import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileQuestion, Send, Share2 } from 'lucide-react';
import { UIStrings } from '../data/translations';
import { NoteRequestItem } from '../types';
import { ViewNavHeader } from './ViewNavHeader';

export interface RequestNotePrefill {
  board?: string;
  classLevel?: string;
  subjectTopic?: string;
}

interface RequestNoteModalProps {
  ui: UIStrings;
  open: boolean;
  prefill?: RequestNotePrefill | null;
  onClose: () => void;
  onGoHome?: () => void;
  onSubmitRequest: (req: NoteRequestItem) => Promise<void> | void;
}

export const RequestNoteModal: React.FC<RequestNoteModalProps> = ({
  ui,
  open,
  prefill,
  onClose,
  onGoHome,
  onSubmitRequest,
}) => {
  const [studentName, setStudentName] = useState('');
  const [boardOrExam, setBoardOrExam] = useState('');
  const [classOrPost, setClassOrPost] = useState('');
  const [subjectOrTopic, setSubjectOrTopic] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedItem, setSubmittedItem] = useState<NoteRequestItem | null>(null);

  useEffect(() => {
    if (!open) return;
    setSubmittedItem(null);
    setSubmitError('');
    setSubmitting(false);
    if (prefill) {
      if (prefill.board) setBoardOrExam(prefill.board);
      if (prefill.classLevel) setClassOrPost(prefill.classLevel);
      if (prefill.subjectTopic) setSubjectOrTopic(prefill.subjectTopic);
    }
  }, [open, prefill]);

  if (!open) return null;

  const buildWhatsAppLink = (item: {
    studentName: string;
    boardOrExam: string;
    classOrPost: string;
    subjectOrTopic: string;
  }) => {
    const lines = [
      'StudyGrid — Request Missing Notes / Paper',
      `Nickname: ${item.studentName || 'Anonymous'}`,
      `Board / Exam: ${item.boardOrExam || 'Not specified'}`,
      `Class / Post: ${item.classOrPost || 'Not specified'}`,
      `Subject / Topic: ${item.subjectOrTopic || 'Not specified'}`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError('');

    const cleanName = studentName.trim();
    const cleanBoard = boardOrExam.trim();
    const cleanClass = classOrPost.trim() || 'General';
    const cleanTopic = subjectOrTopic.trim();

    if (!cleanBoard || !cleanTopic) {
      setSubmitError('Please fill in the board/exam and requested subject or topic.');
      return;
    }
    if (cleanName.length > 100) {
      setSubmitError('Nickname must be 100 characters or fewer.');
      return;
    }
    if (cleanBoard.length > 120) {
      setSubmitError('Board / Exam name must be 120 characters or fewer.');
      return;
    }
    if (cleanClass.length > 100) {
      setSubmitError('Class / Post must be 100 characters or fewer.');
      return;
    }
    if (cleanTopic.length > 1000) {
      setSubmitError('Subject / Topic description must be 1,000 characters or fewer.');
      return;
    }

    const newReq: NoteRequestItem = {
      id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentName: cleanName,
      boardOrExam: cleanBoard,
      classOrPost: cleanClass,
      subjectOrTopic: cleanTopic,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Pending',
    };

    setSubmitting(true);
    try {
      await onSubmitRequest(newReq);
      setSubmittedItem(newReq);
    } catch {
      setSubmitError(
        'Unable to submit your note request right now. Please check your internet connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setStudentName('');
    setBoardOrExam('');
    setClassOrPost('');
    setSubjectOrTopic('');
    setSubmitError('');
    setSubmittedItem(null);
  };

  const inputClass =
    'w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB]';

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10"
      aria-labelledby="request-note-title"
    >
      {/* Universal Back & Breadcrumb Bar */}
      <ViewNavHeader
        onBack={onClose}
        backLabel="Back"
        breadcrumbs={[
          { label: ui.recommendations.breadcrumbHome, onClick: onGoHome ?? onClose },
          { label: ui.requestNote.modalTitle },
        ]}
      />

      {/* Full-Page Header */}
      <div className="mb-6 flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#102A56] dark:bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5">
          <FileQuestion className="w-5 h-5" />
        </span>
        <div>
          <h1
            id="request-note-title"
            className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white tracking-tight"
          >
            {ui.requestNote.modalTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {ui.requestNote.modalSubtitle}
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="max-w-2xl rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-7">
          {submittedItem ? (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div>
                <h3 className="font-display font-bold text-lg text-[#102A56] dark:text-white">
                  {ui.requestNote.successTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {ui.requestNote.successDesc}
                </p>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 text-left text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p>
                  <strong className="text-[#102A56] dark:text-white">
                    {ui.requestNote.boardLabel}:{' '}
                  </strong>
                  {submittedItem.boardOrExam} ({submittedItem.classOrPost})
                </p>
                <p>
                  <strong className="text-[#102A56] dark:text-white">
                    {ui.requestNote.subjectTopicLabel}:{' '}
                  </strong>
                  {submittedItem.subjectOrTopic}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={buildWhatsAppLink(submittedItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{ui.requestNote.whatsappBtn}</span>
                </a>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2563EB]"
                >
                  {ui.requestNote.submitAnother}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="req-name"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  {ui.requestNote.nameLabel}
                </label>
                <input
                  id="req-name"
                  type="text"
                  maxLength={100}
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (submitError) setSubmitError('');
                  }}
                  placeholder={ui.requestNote.namePlaceholder}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="req-board"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    {ui.requestNote.boardLabel} *
                  </label>
                  <input
                    id="req-board"
                    type="text"
                    required
                    maxLength={120}
                    value={boardOrExam}
                    onChange={(e) => {
                      setBoardOrExam(e.target.value);
                      if (submitError) setSubmitError('');
                    }}
                    placeholder={ui.requestNote.boardPlaceholder}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="req-class"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    {ui.requestNote.classPostLabel}
                  </label>
                  <input
                    id="req-class"
                    type="text"
                    maxLength={100}
                    value={classOrPost}
                    onChange={(e) => {
                      setClassOrPost(e.target.value);
                      if (submitError) setSubmitError('');
                    }}
                    placeholder={ui.requestNote.classPostPlaceholder}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="req-topic"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  {ui.requestNote.subjectTopicLabel} *
                </label>
                <textarea
                  id="req-topic"
                  rows={3}
                  required
                  maxLength={1000}
                  value={subjectOrTopic}
                  onChange={(e) => {
                    setSubjectOrTopic(e.target.value);
                    if (submitError) setSubmitError('');
                  }}
                  placeholder={ui.requestNote.subjectTopicPlaceholder}
                  className="w-full p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB]"
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting...' : ui.requestNote.submitBtn}</span>
                </button>

                <a
                  href={buildWhatsAppLink({
                    studentName,
                    boardOrExam,
                    classOrPost,
                    subjectOrTopic,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-sm font-semibold transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{ui.requestNote.whatsappBtn}</span>
                </a>
              </div>
            </form>
          )}
      </div>
    </section>
  );
};
