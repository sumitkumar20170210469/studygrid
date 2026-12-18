import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Layers,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  COMPACT_GRID_2COL,
  COMPACT_GRID_2COL_RESPONSIVE,
  COMPACT_GRID_2COL_THREE,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';
import {
  ACADEMIC_STREAMS,
  BOARD_QUIZ_SUBJECTS,
  BOARD_QUIZ_TRACKS,
  COMPETITIVE_QUIZ_SUBJECTS,
  COMPETITIVE_QUIZ_TRACKS,
  isSeniorSecondaryClass,
  STREAM_SUBJECTS_MAP,
  subjectMatchesFilter,
} from '../data/defaultData';
import { UIStrings } from '../data/translations';
import { AcademicStream, Difficulty, QuizExamGroup, QuizExamTrack, QuizQuestion } from '../types';
import { playFeedbackTone } from '../utils/sound';

export interface QuizLaunchPreset {
  examGroup: QuizExamGroup;
  examTrack?: 'All' | QuizExamTrack;
  subject: string;
  maxQuestions?: number;
  nonce: number;
}

interface PracticeQuizSectionProps {
  ui: UIStrings;
  quizzes: QuizQuestion[];
  showEmptySections?: boolean;
  launchPreset?: QuizLaunchPreset | null;
}

interface AnswerRecord {
  questionId: string;
  selectedIndex: number; // -1 if timed out
  isCorrect: boolean;
}

const SECONDS_PER_QUESTION = 45;

export const PracticeQuizSection: React.FC<PracticeQuizSectionProps> = ({
  ui,
  quizzes,
  showEmptySections = true,
  launchPreset,
}) => {
  const [examGroup, setExamGroup] = useState<QuizExamGroup>('Board Exams');
  const [examTrack, setExamTrack] = useState<'All' | QuizExamTrack>('All');
  const [selectedStream, setSelectedStream] = useState<'All' | AcademicStream>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | Difficulty>('All');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false); // Muted by default

  const [phase, setPhase] = useState<'setup' | 'active' | 'summary'>('setup');
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(SECONDS_PER_QUESTION);
  const [totalSecondsSpent, setTotalSecondsSpent] = useState<number>(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);

  const isSeniorBoardTrack =
    examGroup === 'Board Exams' && isSeniorSecondaryClass(examTrack);

  // Questions within the chosen Exam Group (Board vs Competitive)
  const groupQuizzes = useMemo(
    () => quizzes.filter((q) => q.examGroup === examGroup),
    [quizzes, examGroup]
  );

  // Questions within chosen Group + Track + optional Class 11-12 Stream
  const trackQuizzes = useMemo(
    () =>
      groupQuizzes.filter((q) => {
        if (examTrack !== 'All' && q.examTrack !== examTrack) return false;
        if (isSeniorBoardTrack && selectedStream !== 'All') {
          if (q.stream && q.stream !== selectedStream) return false;
          if (
            !q.stream &&
            !STREAM_SUBJECTS_MAP[selectedStream].some((s) => subjectMatchesFilter(q.subject, s))
          ) {
            return false;
          }
        }
        return true;
      }),
    [groupQuizzes, examTrack, isSeniorBoardTrack, selectedStream]
  );

  const subTracks = useMemo(
    () => (examGroup === 'Board Exams' ? BOARD_QUIZ_TRACKS : COMPETITIVE_QUIZ_TRACKS),
    [examGroup]
  );

  // Combine canonical subjects for the chosen track/stream + any custom admin subjects
  const subjectList = useMemo(() => {
    if (isSeniorBoardTrack && selectedStream !== 'All') {
      const base = STREAM_SUBJECTS_MAP[selectedStream];
      const extras = Array.from(new Set(trackQuizzes.map((q) => q.subject))).filter(
        (s) => !base.includes(s)
      );
      return [...base, ...extras];
    }
    const base =
      examGroup === 'Board Exams' ? BOARD_QUIZ_SUBJECTS : COMPETITIVE_QUIZ_SUBJECTS;
    const extras = Array.from(new Set(trackQuizzes.map((q) => q.subject))).filter(
      (s) => !base.includes(s)
    );
    return [...base, ...extras];
  }, [examGroup, isSeniorBoardTrack, selectedStream, trackQuizzes]);

  const filteredPool = useMemo(() => {
    return trackQuizzes.filter((q) => {
      const subjectOk =
        selectedSubject === 'All' || subjectMatchesFilter(q.subject, selectedSubject);
      const diffOk = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
      return subjectOk && diffOk;
    });
  }, [trackQuizzes, selectedSubject, selectedDifficulty]);

  const boardTotal = useMemo(
    () => quizzes.filter((q) => q.examGroup === 'Board Exams').length,
    [quizzes]
  );
  const compTotal = useMemo(
    () => quizzes.filter((q) => q.examGroup === 'Competitive & Govt Exams').length,
    [quizzes]
  );

  // Auto-switch away from an empty exam group when strict auto-hide is active
  useEffect(() => {
    if (showEmptySections) return;
    if (examGroup === 'Board Exams' && boardTotal === 0 && compTotal > 0) {
      setExamGroup('Competitive & Govt Exams');
      setExamTrack('All');
      setSelectedStream('All');
      setSelectedSubject('All');
    } else if (examGroup === 'Competitive & Govt Exams' && compTotal === 0 && boardTotal > 0) {
      setExamGroup('Board Exams');
      setExamTrack('All');
      setSelectedStream('All');
      setSelectedSubject('All');
    }
  }, [showEmptySections, examGroup, boardTotal, compTotal]);

  const visibleSubTracks = useMemo(
    () =>
      subTracks
        .map((trk) => ({
          track: trk,
          count: groupQuizzes.filter((q) => q.examTrack === trk).length,
        }))
        .filter((entry) => showEmptySections || entry.count > 0 || examTrack === entry.track),
    [subTracks, groupQuizzes, showEmptySections, examTrack]
  );

  const visibleSeniorStreams = useMemo(() => {
    if (!isSeniorBoardTrack) return [];
    const baseTrackOnly = groupQuizzes.filter((q) => examTrack === 'All' || q.examTrack === examTrack);
    return ACADEMIC_STREAMS.filter((st) => {
      if (showEmptySections || selectedStream === st) return true;
      return baseTrackOnly.some((q) => {
        if (q.stream) return q.stream === st;
        return STREAM_SUBJECTS_MAP[st].some((s) => subjectMatchesFilter(q.subject, s));
      });
    });
  }, [isSeniorBoardTrack, groupQuizzes, examTrack, showEmptySections, selectedStream]);

  const visibleSubjectEntries = useMemo(
    () =>
      subjectList
        .map((subj) => ({
          subject: subj,
          count: trackQuizzes.filter((q) => subjectMatchesFilter(q.subject, subj)).length,
        }))
        .filter((entry) => showEmptySections || entry.count > 0 || selectedSubject === entry.subject),
    [subjectList, trackQuizzes, showEmptySections, selectedSubject]
  );

  const visibleDifficulties = useMemo(() => {
    const levels: Difficulty[] = ['Easy', 'Medium', 'Hard'];
    if (showEmptySections) return levels;
    return levels.filter(
      (lvl) =>
        selectedDifficulty === lvl ||
        trackQuizzes.some(
          (q) =>
            q.difficulty === lvl &&
            (selectedSubject === 'All' || subjectMatchesFilter(q.subject, selectedSubject))
        )
    );
  }, [showEmptySections, selectedDifficulty, trackQuizzes, selectedSubject]);

  // Auto-launch preset quiz (e.g., 5-Question Current Affairs Quiz from CA section)
  useEffect(() => {
    if (!launchPreset) return;
    setExamGroup(launchPreset.examGroup);
    const nextTrack = launchPreset.examTrack ?? 'All';
    setExamTrack(nextTrack);
    setSelectedSubject(launchPreset.subject);
    setSelectedDifficulty('All');

    const matching = quizzes.filter((q) => {
      const groupOk = q.examGroup === launchPreset.examGroup;
      const trackOk = nextTrack === 'All' || q.examTrack === nextTrack;
      const subOk = launchPreset.subject === 'All' || q.subject === launchPreset.subject;
      return groupOk && trackOk && subOk;
    });

    if (matching.length > 0) {
      const subset = launchPreset.maxQuestions
        ? matching.slice(0, launchPreset.maxQuestions)
        : matching;
      setSessionQuestions(subset);
      setCurrentIndex(0);
      setSelectedOption(null);
      setTimeLeft(SECONDS_PER_QUESTION);
      setTotalSecondsSpent(0);
      setRecords([]);
      setPhase('active');
    } else {
      setPhase('setup');
    }
  }, [launchPreset, quizzes]);

  const currentQuestion = sessionQuestions[currentIndex] ?? null;
  const isAnswered = selectedOption !== null;

  // Countdown timer during active unanswered question
  useEffect(() => {
    if (phase !== 'active' || !currentQuestion || isAnswered) return;

    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setSelectedOption(-1);
          setRecords((r) => [
            ...r,
            { questionId: currentQuestion.id, selectedIndex: -1, isCorrect: false },
          ]);
          if (soundEnabled) playFeedbackTone('incorrect');
          return 0;
        }
        return prev - 1;
      });
      setTotalSecondsSpent((t) => t + 1);
    }, 1000);

    return () => window.clearInterval(id);
  }, [phase, currentQuestion, isAnswered, soundEnabled]);

  const handleGroupSwitch = (nextGroup: QuizExamGroup) => {
    setExamGroup(nextGroup);
    setExamTrack('All');
    setSelectedStream('All');
    setSelectedSubject('All');
  };

  const startQuiz = () => {
    if (filteredPool.length === 0) return;
    setSessionQuestions(filteredPool);
    setCurrentIndex(0);
    setSelectedOption(null);
    setTimeLeft(SECONDS_PER_QUESTION);
    setTotalSecondsSpent(0);
    setRecords([]);
    setPhase('active');
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQuestion || isAnswered) return;
    const correct = optionIdx === currentQuestion.correctIndex;
    setSelectedOption(optionIdx);
    setRecords((prev) => [
      ...prev,
      { questionId: currentQuestion.id, selectedIndex: optionIdx, isCorrect: correct },
    ]);
    if (soundEnabled) {
      playFeedbackTone(correct ? 'correct' : 'incorrect');
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= sessionQuestions.length) {
      setPhase('summary');
      if (soundEnabled) playFeedbackTone('complete');
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedOption(null);
    setTimeLeft(SECONDS_PER_QUESTION);
  };

  const correctCount = records.filter((r) => r.isCorrect).length;
  const scorePct =
    sessionQuestions.length > 0 ? Math.round((correctCount / sessionQuestions.length) * 100) : 0;

  const optionLetters = ['A', 'B', 'C', 'D'] as const;

  if (!showEmptySections && quizzes.length === 0) {
    return null;
  }

  const showBoardTrackCard = showEmptySections || boardTotal > 0;
  const showCompTrackCard = showEmptySections || compTotal > 0;

  return (
    <section
      id="practice-quiz"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
      aria-labelledby="quiz-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <h2
            id="quiz-heading"
            className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white tracking-tight"
          >
            {ui.quiz.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {ui.quiz.subtitle}
          </p>
        </div>

        {/* Sound Toggle (Muted by default) */}
        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          aria-pressed={soundEnabled}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 ${
            soundEnabled
              ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA]'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] text-slate-600 dark:text-slate-300 hover:border-[#2563EB]'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span>{soundEnabled ? ui.quiz.soundOn : ui.quiz.soundOff}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-5 sm:p-8">
        {/* === PHASE 1: TWO-STEP SETUP (EXAM TRACK -> SUBJECT) === */}
        {phase === 'setup' && (
          <div className="space-y-6">
            {/* Step 1: Choose Exam Track */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA] mb-3">
                {ui.quiz.step1Track}
              </p>

              <div className={COMPACT_GRID_2COL}>
                {/* Track A: Board Exams */}
                {showBoardTrackCard && (
                  <button
                    type="button"
                    onClick={() => handleGroupSwitch('Board Exams')}
                    aria-pressed={examGroup === 'Board Exams'}
                    className={compactCardClass(examGroup === 'Board Exams')}
                  >
                    <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                      <span
                        className={compactIconBoxClass(
                          examGroup === 'Board Exams',
                          'text-[#2563EB] dark:text-[#60A5FA]'
                        )}
                      >
                        <GraduationCap className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                      </span>
                      <span className={compactCountClass(examGroup === 'Board Exams')}>
                        {boardTotal} MCQs
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                      {ui.quiz.trackBoardTitle}
                    </h3>
                    <p className={compactSubtitleClass(examGroup === 'Board Exams')}>
                      {ui.quiz.trackBoardSub}
                    </p>
                  </button>
                )}

                {/* Track B: Competitive & Govt Exams */}
                {showCompTrackCard && (
                  <button
                    type="button"
                    onClick={() => handleGroupSwitch('Competitive & Govt Exams')}
                    aria-pressed={examGroup === 'Competitive & Govt Exams'}
                    className={compactCardClass(examGroup === 'Competitive & Govt Exams')}
                  >
                    <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                      <span
                        className={compactIconBoxClass(
                          examGroup === 'Competitive & Govt Exams',
                          'text-[#0D9488] dark:text-[#2DD4BF]'
                        )}
                      >
                        <Briefcase className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                      </span>
                      <span className={compactCountClass(examGroup === 'Competitive & Govt Exams')}>
                        {compTotal} MCQs
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                      {ui.quiz.trackCompTitle}
                    </h3>
                    <p className={compactSubtitleClass(examGroup === 'Competitive & Govt Exams')}>
                      {ui.quiz.trackCompSub}
                    </p>
                  </button>
                )}
              </div>

              {/* Sub-track compact 2-column cards (Strictly hides zero-question sub-tracks for public visitors) */}
              {visibleSubTracks.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#102A56] dark:text-slate-200">
                      Choose Class / Exam Track
                    </span>
                    {examTrack !== 'All' && (
                      <button
                        type="button"
                        onClick={() => {
                          setExamTrack('All');
                          setSelectedStream('All');
                          setSelectedSubject('All');
                        }}
                        className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                      >
                        {ui.quiz.allExamTracks}
                      </button>
                    )}
                  </div>
                  <div className={COMPACT_GRID_2COL_THREE}>
                    <button
                      type="button"
                      aria-pressed={examTrack === 'All'}
                      onClick={() => {
                        setExamTrack('All');
                        setSelectedStream('All');
                        setSelectedSubject('All');
                      }}
                      className={compactCardClass(examTrack === 'All')}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span
                          className={compactIconBoxClass(
                            examTrack === 'All',
                            'text-[#2563EB] dark:text-[#60A5FA]'
                          )}
                        >
                          <ClipboardCheck className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(examTrack === 'All')}>
                          {groupQuizzes.length} MCQs
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                        {ui.quiz.allExamTracks}
                      </h4>
                      <p className={compactSubtitleClass(examTrack === 'All')}>
                        Mixed practice across all tracks
                      </p>
                    </button>

                    {visibleSubTracks.map(({ track: trk, count }) => {
                      const active = examTrack === trk;
                      return (
                        <button
                          key={trk}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setExamTrack(trk);
                            setSelectedStream('All');
                            setSelectedSubject('All');
                          }}
                          className={compactCardClass(active)}
                        >
                          <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                            <span
                              className={compactIconBoxClass(
                                active,
                                'text-[#2563EB] dark:text-[#60A5FA]'
                              )}
                            >
                              <ClipboardCheck className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </span>
                            <span className={compactCountClass(active)}>{count} MCQs</span>
                          </div>
                          <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                            {trk}
                          </h4>
                          <p className={compactSubtitleClass(active)}>{examGroup}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Class 11 & Class 12 Academic Stream Switcher (2-column compact cards) */}
              {isSeniorBoardTrack && visibleSeniorStreams.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#102A56] dark:text-slate-200">
                      {ui.streamHub.streamLabel}
                    </span>
                    {selectedStream !== 'All' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStream('All');
                          setSelectedSubject('All');
                        }}
                        className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                      >
                        {ui.streamHub.allStreamsLabel}
                      </button>
                    )}
                  </div>
                  <div className={COMPACT_GRID_2COL_THREE}>
                    {visibleSeniorStreams.map((st) => {
                      const active = selectedStream === st;
                      const info = ui.streamHub.streamLabels[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedStream(active ? 'All' : st);
                            setSelectedSubject('All');
                          }}
                          className={compactCardClass(active)}
                        >
                          <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                            <span
                              className={compactIconBoxClass(
                                active,
                                'text-[#0D9488] dark:text-[#2DD4BF]'
                              )}
                            >
                              <Layers className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                            {info.title}
                          </h4>
                          <p className={compactSubtitleClass(active)}>{info.subjectsHint}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Select Subject (2-column compact dark-navy cards) */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                  {ui.quiz.step2Subject}
                </p>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="quiz-difficulty"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0"
                  >
                    {ui.quiz.difficulty}:
                  </label>
                  <select
                    id="quiz-difficulty"
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value as 'All' | Difficulty)}
                    className="h-9 px-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:border-[#2563EB]"
                  >
                    <option value="All">{ui.quiz.allDifficulties}</option>
                    {visibleDifficulties.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={COMPACT_GRID_2COL_RESPONSIVE}>
                <button
                  type="button"
                  onClick={() => setSelectedSubject('All')}
                  aria-pressed={selectedSubject === 'All'}
                  className={compactCardClass(selectedSubject === 'All')}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <span
                      className={compactIconBoxClass(
                        selectedSubject === 'All',
                        'text-[#2563EB] dark:text-[#60A5FA]'
                      )}
                    >
                      <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <span className={compactCountClass(selectedSubject === 'All')}>
                      {trackQuizzes.length} MCQs
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                    {ui.quiz.allSubjects}
                  </h4>
                  <p className={compactSubtitleClass(selectedSubject === 'All')}>
                    Full subject mix
                  </p>
                </button>

                {visibleSubjectEntries.map(({ subject: subj, count }) => {
                  const active = selectedSubject === subj;
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setSelectedSubject(subj)}
                      aria-pressed={active}
                      className={compactCardClass(active)}
                    >
                      <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                        <span
                          className={compactIconBoxClass(
                            active,
                            'text-emerald-600 dark:text-emerald-400'
                          )}
                        >
                          <BookOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className={compactCountClass(active)}>{count} MCQs</span>
                      </div>
                      <h4 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                        {subj}
                      </h4>
                      <p className={compactSubtitleClass(active)}>
                        {examTrack !== 'All' ? examTrack : examGroup}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Bar + Info Strip */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  disabled={filteredPool.length === 0}
                  onClick={startQuiz}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {ui.quiz.startQuiz} ({filteredPool.length})
                  </span>
                </button>
                <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {SECONDS_PER_QUESTION}
                  {ui.quiz.perQuestionNote}
                </span>
                {filteredPool.length === 0 && (
                  <p className="w-full text-xs text-amber-700 dark:text-amber-400">
                    {ui.quiz.noQuizMatch}
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1 text-xs">
                <h3 className="font-display font-bold text-sm text-[#102A56] dark:text-white">
                  {ui.quiz.howItWorksTitle}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {ui.quiz.howItWorksDesc}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{ui.quiz.howItWorksTip}</p>
              </div>
            </div>
          </div>
        )}

        {/* === PHASE 2: ACTIVE QUESTION === */}
        {phase === 'active' && currentQuestion && (
          <div className="max-w-3xl mx-auto">
            {/* Top Session Progress & Timer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="font-mono font-semibold text-[#102A56] dark:text-white tabular-nums">
                  {ui.quiz.questionWord} {currentIndex + 1} / {sessionQuestions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                  {currentQuestion.examTrack} · {currentQuestion.subject}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.difficulty}</span>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-semibold tabular-nums ${
                    timeLeft <= 10 && !isAnswered
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-[#102A56] dark:text-slate-200'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>{timeLeft}s</span>
                </span>
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  {ui.quiz.exit}
                </button>
              </div>
            </div>

            {/* Linear Progress Bar */}
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-4">
              <div
                className="h-full bg-[#2563EB] transition-all duration-200"
                style={{ width: `${((currentIndex + 1) / sessionQuestions.length) * 100}%` }}
              />
            </div>

            {/* Question Stem */}
            <h3 className="mt-6 font-display font-bold text-lg sm:text-xl text-[#102A56] dark:text-white leading-snug">
              {currentQuestion.question}
            </h3>

            {/* Options Grid */}
            <div className="mt-5 grid grid-cols-1 gap-3">
              {currentQuestion.options.map((optText, idx) => {
                const isSelected = selectedOption === idx;
                const isRightOption = idx === currentQuestion.correctIndex;
                const isWrongSelected = isAnswered && isSelected && !isRightOption;
                const isGreenReveal = isAnswered && isRightOption;

                let stateClasses =
                  'border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] hover:border-[#2563EB] text-slate-800 dark:text-slate-100 cursor-pointer';
                let letterBadgeClasses =
                  'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-[#102A56] dark:text-slate-200';

                if (isGreenReveal) {
                  stateClasses =
                    'border-2 border-[#16A34A] bg-[#DCFCE7] dark:bg-green-950/60 text-green-950 dark:text-green-50 font-semibold cursor-not-allowed shadow-xs';
                  letterBadgeClasses = 'bg-[#16A34A] border border-[#16A34A] text-white';
                } else if (isWrongSelected) {
                  stateClasses =
                    'border-2 border-[#DC2626] bg-[#FEE2E2] dark:bg-red-950/60 text-red-950 dark:text-red-50 font-semibold cursor-not-allowed shadow-xs';
                  letterBadgeClasses = 'bg-[#DC2626] border border-[#DC2626] text-white';
                } else if (isAnswered) {
                  stateClasses =
                    'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E182D] opacity-55 text-slate-600 dark:text-slate-400 cursor-not-allowed';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    aria-pressed={isSelected}
                    className={`w-full text-left px-4 py-3.5 rounded-xl transition-all duration-150 flex items-center justify-between gap-3 min-h-[54px] ${stateClasses}`}
                  >
                    <span className="flex items-start gap-3">
                      <span
                        className={`font-mono text-xs font-bold w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors ${letterBadgeClasses}`}
                      >
                        {optionLetters[idx]}
                      </span>
                      <span className="text-sm sm:text-[15px] leading-snug">{optText}</span>
                    </span>

                    {isGreenReveal && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A] dark:text-green-400 shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                        <span aria-hidden="true">✓</span>
                      </span>
                    )}
                    {isWrongSelected && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] dark:text-red-400 shrink-0">
                        <XCircle className="w-5 h-5" />
                        <span aria-hidden="true">✕</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback & Detailed Explanation Panel */}
            {isAnswered && (
              <div
                className={`mt-6 rounded-xl border-2 p-5 ${
                  selectedOption === currentQuestion.correctIndex
                    ? 'border-[#16A34A] bg-[#F0FDF4] dark:bg-green-950/40'
                    : 'border-[#DC2626] bg-[#FEF2F2] dark:bg-red-950/40'
                }`}
              >
                <div className="flex items-center gap-2 font-display font-bold text-sm">
                  {selectedOption === currentQuestion.correctIndex ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-green-400 shrink-0" />
                      <span className="text-[#16A34A] dark:text-green-400">
                        ✓ {ui.quiz.correct}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#DC2626] dark:text-red-400 shrink-0" />
                      <span className="text-[#DC2626] dark:text-red-400">
                        ✕ {selectedOption === -1 ? ui.quiz.timeUp : ui.quiz.incorrect} —{' '}
                        {ui.quiz.correctOptionLabel}: {optionLetters[currentQuestion.correctIndex]}
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-2.5 text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  <strong className="text-[#102A56] dark:text-white">
                    {ui.quiz.explanation}:{' '}
                  </strong>
                  {currentQuestion.explanation}
                </p>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                  >
                    <span>
                      {currentIndex + 1 >= sessionQuestions.length
                        ? ui.quiz.finishQuiz
                        : ui.quiz.nextQuestion}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* === PHASE 3: SCORE CARD === */}
        {phase === 'summary' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-[#102A56] dark:text-white">
                    {ui.quiz.scoreCardTitle}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                    <strong className="text-[#102A56] dark:text-white">
                      {correctCount}/{sessionQuestions.length}
                    </strong>{' '}
                    ({scorePct}%) · {totalSecondsSpent}s
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{ui.quiz.retryQuiz}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2563EB]"
                >
                  {ui.quiz.changeTopic}
                </button>
              </div>
            </div>

            {/* Question Review List */}
            <div className="space-y-3">
              {sessionQuestions.map((q, i) => {
                const rec = records[i];
                const right = rec?.isCorrect ?? false;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-[#102A56] dark:text-white">
                        {i + 1}. {q.question}
                      </p>
                      <span
                        className={`text-xs font-semibold inline-flex items-center gap-1 shrink-0 ${
                          right
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {right ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        <span>{right ? ui.quiz.correctTag : ui.quiz.reviewTag}</span>
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <strong className="text-[#102A56] dark:text-white">
                        {ui.quiz.answerLabel}:{' '}
                      </strong>
                      {q.options[q.correctIndex]} — {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
