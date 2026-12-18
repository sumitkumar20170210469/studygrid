import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  CalendarClock,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { UIStrings } from '../data/translations';
import { playFeedbackTone } from '../utils/sound';
import { ViewNavHeader } from './ViewNavHeader';

interface StudyToolsModalProps {
  ui: UIStrings;
  open: boolean;
  onClose: () => void;
}

type ToolTab = 'pomodoro' | 'percentage' | 'age';

const STUDY_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calculateExactAge(
  dobIso: string,
  cutoffIso: string
): { valid: true; years: number; months: number; days: number } | { valid: false } {
  if (!dobIso || !cutoffIso) return { valid: false };
  const [dy, dm, dd] = dobIso.split('-').map(Number);
  const [cy, cm, cd] = cutoffIso.split('-').map(Number);
  if (!dy || !dm || !dd || !cy || !cm || !cd) return { valid: false };

  const dobDate = new Date(dy, dm - 1, dd);
  const cutoffDate = new Date(cy, cm - 1, cd);
  if (cutoffDate < dobDate) return { valid: false };

  let years = cy - dy;
  let months = cm - dm;
  let days = cd - dd;

  if (days < 0) {
    months -= 1;
    // Number of days in the month immediately preceding the cutoff month
    const prevMonthLastDay = new Date(cy, cm - 1, 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { valid: true, years, months, days };
}

export const StudyToolsModal: React.FC<StudyToolsModalProps> = ({ ui, open, onClose }) => {
  const [activeTab, setActiveTab] = useState<ToolTab>('pomodoro');

  // === Tool 1: Pomodoro Focus Timer ===
  const [pomoMode, setPomoMode] = useState<'study' | 'break'>('study');
  const [secondsLeft, setSecondsLeft] = useState<number>(STUDY_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [chimeOn, setChimeOn] = useState<boolean>(true);
  const [completedSessions, setCompletedSessions] = useState<number>(0);

  // === Tool 2: Percentage & CGPA Converter ===
  const [pctSubMode, setPctSubMode] = useState<'marks' | 'cgpa'>('marks');
  const [obtainedMarks, setObtainedMarks] = useState<string>('438');
  const [totalMarks, setTotalMarks] = useState<string>('500');
  const [cgpaValue, setCgpaValue] = useState<string>('8.8');
  const [pctFromCgpa, setPctFromCgpa] = useState<string>('83.6');

  // === Tool 3: Govt Exam Age Calculator ===
  const [dob, setDob] = useState<string>('2003-06-15');
  const [cutoffDate, setCutoffDate] = useState<string>('2026-08-01');

  // Pomodoro tick effect (runs even if user switches tabs while modal is open)
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (chimeOn) playFeedbackTone('complete');
          if (pomoMode === 'study') {
            setCompletedSessions((c) => c + 1);
            setPomoMode('break');
            setIsRunning(false);
            return BREAK_SECONDS;
          } else {
            setPomoMode('study');
            setIsRunning(false);
            return STUDY_SECONDS;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, pomoMode, chimeOn]);

  const marksPct = useMemo(() => {
    const obt = parseFloat(obtainedMarks);
    const tot = parseFloat(totalMarks);
    if (!Number.isFinite(obt) || !Number.isFinite(tot) || tot <= 0 || obt < 0) return null;
    return Math.min(100, (obt / tot) * 100);
  }, [obtainedMarks, totalMarks]);

  const ageResult = useMemo(() => calculateExactAge(dob, cutoffDate), [dob, cutoffDate]);

  if (!open) return null;

  const totalModeSeconds = pomoMode === 'study' ? STUDY_SECONDS : BREAK_SECONDS;
  const progressPct = ((totalModeSeconds - secondsLeft) / totalModeSeconds) * 100;

  const handleCgpaInputChange = (val: string) => {
    setCgpaValue(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num >= 0 && num <= 10) {
      setPctFromCgpa((num * 9.5).toFixed(2));
    } else if (val.trim() === '') {
      setPctFromCgpa('');
    }
  };

  const handlePercentageInputChange = (val: string) => {
    setPctFromCgpa(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num >= 0 && num <= 100) {
      setCgpaValue((num / 9.5).toFixed(2));
    } else if (val.trim() === '') {
      setCgpaValue('');
    }
  };

  const getDivisionLabel = (pct: number) => {
    if (pct >= 75) return 'Distinction (A1 / First Class with Distinction)';
    if (pct >= 60) return 'First Division';
    if (pct >= 45) return 'Second Division';
    if (pct >= 33) return 'Pass / Third Division';
    return 'Needs Improvement (< 33%)';
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10"
      aria-labelledby="study-tools-title"
    >
      {/* Universal Back & Breadcrumb Bar */}
      <ViewNavHeader
        onBack={onClose}
        backLabel="Back"
        breadcrumbs={[
          { label: ui.recommendations.breadcrumbHome, onClick: onClose },
          { label: ui.studyTools.modalTitle },
          {
            label:
              activeTab === 'pomodoro'
                ? ui.studyTools.tabPomodoro
                : activeTab === 'percentage'
                  ? ui.studyTools.tabPercentage
                  : ui.studyTools.tabAge,
          },
        ]}
      />

      {/* Full-Page Heading */}
      <div className="mb-6 flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#102A56] dark:bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5">
          <Wrench className="w-5 h-5" />
        </span>
        <div>
          <h1
            id="study-tools-title"
            className="font-display font-bold text-2xl sm:text-3xl text-[#102A56] dark:text-white tracking-tight"
          >
            {ui.studyTools.modalTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {ui.studyTools.modalSubtitle}
          </p>
        </div>
      </div>

      {/* 3 Tool Tabs */}
      <div className="mb-5 flex flex-wrap gap-2" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pomodoro'}
          onClick={() => setActiveTab('pomodoro')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'pomodoro'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
          }`}
        >
          <Timer className="w-4 h-4" />
          <span>{ui.studyTools.tabPomodoro}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'percentage'}
          onClick={() => setActiveTab('percentage')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'percentage'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>{ui.studyTools.tabPercentage}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'age'}
          onClick={() => setActiveTab('age')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'age'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2563EB]'
          }`}
        >
          <CalendarClock className="w-4 h-4" />
          <span>{ui.studyTools.tabAge}</span>
        </button>
      </div>

      {/* Tool Card */}
      <div className="max-w-3xl rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-6">
          {/* === TOOL 1: POMODORO FOCUS TIMER === */}
          {activeTab === 'pomodoro' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRunning(false);
                      setPomoMode('study');
                      setSecondsLeft(STUDY_SECONDS);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      pomoMode === 'study'
                        ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ui.studyTools.pomoStudy}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsRunning(false);
                      setPomoMode('break');
                      setSecondsLeft(BREAK_SECONDS);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      pomoMode === 'break'
                        ? 'bg-white dark:bg-[#111C33] text-[#0D9488] dark:text-[#2DD4BF] shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ui.studyTools.pomoBreak}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setChimeOn((c) => !c)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#2563EB]"
                >
                  {chimeOn ? <Volume2 className="w-3.5 h-3.5 text-[#2563EB]" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{chimeOn ? ui.studyTools.pomoChimeOn : ui.studyTools.pomoChimeOff}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {pomoMode === 'study' ? ui.studyTools.pomoStudy : ui.studyTools.pomoBreak}
                </p>
                <div className="mt-3 font-mono font-bold text-5xl sm:text-6xl tracking-tight text-[#102A56] dark:text-white tabular-nums">
                  {formatTimer(secondsLeft)}
                </div>

                <div className="mt-5 max-w-sm mx-auto h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      pomoMode === 'study' ? 'bg-[#2563EB]' : 'bg-[#0D9488]'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
                  />
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsRunning((r) => !r)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors min-w-[130px] justify-center"
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    <span>{isRunning ? ui.studyTools.pomoPause : ui.studyTools.pomoStart}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsRunning(false);
                      setSecondsLeft(pomoMode === 'study' ? STUDY_SECONDS : BREAK_SECONDS);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 text-sm font-semibold hover:border-[#2563EB]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{ui.studyTools.pomoReset}</span>
                  </button>
                </div>

                <p className="mt-5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {ui.studyTools.pomoSessions}:{' '}
                  <strong className="text-[#102A56] dark:text-white">{completedSessions}</strong>
                </p>
              </div>
            </div>
          )}

          {/* === TOOL 2: PERCENTAGE & CGPA CONVERTER === */}
          {activeTab === 'percentage' && (
            <div className="space-y-5">
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1">
                <button
                  type="button"
                  onClick={() => setPctSubMode('marks')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    pctSubMode === 'marks'
                      ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {ui.studyTools.pctMarksMode}
                </button>
                <button
                  type="button"
                  onClick={() => setPctSubMode('cgpa')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    pctSubMode === 'cgpa'
                      ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {ui.studyTools.pctCgpaMode}
                </button>
              </div>

              {pctSubMode === 'marks' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="tool-obtained"
                        className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        {ui.studyTools.obtainedMarks}
                      </label>
                      <input
                        id="tool-obtained"
                        type="number"
                        min={0}
                        step="any"
                        value={obtainedMarks}
                        onChange={(e) => setObtainedMarks(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 font-mono text-base text-slate-900 dark:text-white focus:border-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="tool-total"
                        className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        {ui.studyTools.totalMarks}
                      </label>
                      <input
                        id="tool-total"
                        type="number"
                        min={1}
                        step="any"
                        value={totalMarks}
                        onChange={(e) => setTotalMarks(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 font-mono text-base text-slate-900 dark:text-white focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-5 text-center">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {ui.studyTools.yourPercentage}
                    </p>
                    <p className="mt-1 font-mono font-extrabold text-4xl text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                      {marksPct !== null ? `${marksPct.toFixed(2)}%` : '—'}
                    </p>
                    {marksPct !== null && (
                      <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {getDivisionLabel(marksPct)} · Approx. CBSE CGPA:{' '}
                        <span className="font-mono font-semibold text-[#102A56] dark:text-white">
                          {Math.min(10, marksPct / 9.5).toFixed(2)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="tool-cgpa"
                        className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        {ui.studyTools.cgpaInput}
                      </label>
                      <input
                        id="tool-cgpa"
                        type="number"
                        min={0}
                        max={10}
                        step="0.01"
                        value={cgpaValue}
                        onChange={(e) => handleCgpaInputChange(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 font-mono text-base text-slate-900 dark:text-white focus:border-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="tool-pct"
                        className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        {ui.studyTools.percentageInput}
                      </label>
                      <input
                        id="tool-pct"
                        type="number"
                        min={0}
                        max={100}
                        step="0.1"
                        value={pctFromCgpa}
                        onChange={(e) => handlePercentageInputChange(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 font-mono text-base text-slate-900 dark:text-white focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3">
                    {ui.studyTools.cbseFormulaNote}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* === TOOL 3: GOVT EXAM AGE CALCULATOR === */}
          {activeTab === 'age' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="tool-dob"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    {ui.studyTools.ageDobLabel}
                  </label>
                  <input
                    id="tool-dob"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tool-cutoff"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    {ui.studyTools.ageCutoffLabel}
                  </label>
                  <input
                    id="tool-cutoff"
                    type="date"
                    value={cutoffDate}
                    onChange={(e) => setCutoffDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCutoffDate('2026-08-01')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2563EB] hover:text-white transition-colors"
                >
                  {ui.studyTools.ageCutoffPreset}
                </button>
                <button
                  type="button"
                  onClick={() => setCutoffDate(getTodayIso())}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2563EB] hover:text-white transition-colors"
                >
                  {ui.studyTools.ageTodayPreset}
                </button>
              </div>

              {ageResult.valid ? (
                <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center">
                    {ui.studyTools.ageExactResult}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-3.5">
                      <span className="block font-mono font-extrabold text-2xl sm:text-3xl text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                        {ageResult.years}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {ui.studyTools.ageYears}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-3.5">
                      <span className="block font-mono font-extrabold text-2xl sm:text-3xl text-[#102A56] dark:text-white tabular-nums">
                        {ageResult.months}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {ui.studyTools.ageMonths}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-3.5">
                      <span className="block font-mono font-extrabold text-2xl sm:text-3xl text-[#0D9488] dark:text-[#2DD4BF] tabular-nums">
                        {ageResult.days}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {ui.studyTools.ageDays}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-rose-600 dark:text-rose-400 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-4">
                  {ui.studyTools.ageInvalid}
                </p>
              )}

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {ui.studyTools.ageEligibilityNote}
              </p>
            </div>
          )}
        </div>
    </section>
  );
};
