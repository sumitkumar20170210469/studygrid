import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bone,
  BookOpen,
  Flame,
  GraduationCap,
  HeartPulse,
  Languages,
  Pause,
  Play,
  Wind,
} from 'lucide-react';
import { UILanguage } from '../types';
import {
  COMPACT_BACK_BTN_CLASS,
  COMPACT_GRID_2COL,
  compactCardClass,
  compactCountClass,
  compactIconBoxClass,
  compactSubtitleClass,
} from '../utils/cardStyles';

export type AnatomySimulatorId =
  | 'heart-ecg'
  | 'lungs-breathing'
  | 'digestive-stomach'
  | 'limb-biomechanics';

type LabelLang = 'en' | 'hi';

interface AnatomyCardDef {
  id: AnatomySimulatorId;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  badgeEn: string;
  badgeHi: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
  schoolSummaryEn: string;
  schoolSummaryHi: string;
  neetSummaryEn: string;
  neetSummaryHi: string;
}

export const HUMAN_ANATOMY_CARDS: AnatomyCardDef[] = [
  {
    id: 'heart-ecg',
    titleEn: 'Human Heart & ECG Heartbeat',
    titleHi: 'मानव हृदय और ECG धड़कन सिम्युलेटर',
    subtitleEn: '3D-style chambers, oxygenated/deoxygenated blood flow & live P-QRS-T ECG wave',
    subtitleHi: 'हृदय के 4 कक्ष, शुद्ध-अशुद्ध रक्त प्रवाह और लाइव ECG ग्राफ',
    badgeEn: 'ECG + BPM',
    badgeHi: 'ECG + BPM',
    accent: 'text-rose-600 dark:text-rose-400',
    icon: HeartPulse,
    schoolSummaryEn:
      'NCERT Class 10 & 11 (Body Fluids & Circulation): Human heart is 4-chambered with double circulation. Right side pumps deoxygenated blood to lungs (Pulmonary Circulation); Left side pumps oxygenated blood via Aorta to the body (Systemic Circulation). Normal resting rate = 72 BPM (cardiac cycle = 0.8 sec).',
    schoolSummaryHi:
      'NCERT कक्षा 10 व 11: मानव हृदय में 4 कक्ष होते हैं और दोहरा परिसंचरण होता है। दायां भाग अशुद्ध रक्त को फेफड़ों में भेजता है, जबकि बायां भाग शुद्ध रक्त को महाधमनी (Aorta) द्वारा पूरे शरीर में पंप करता है। सामान्य विश्राम धड़कन = 72 BPM (हृदय चक्र = 0.8 सेकंड)।',
    neetSummaryEn:
      'NEET / Competitive High-Yield: SA Node (pacemaker) initiates the P-wave (atrial depolarization). QRS complex marks ventricular depolarization (systole begins shortly after Q), and T-wave represents ventricular repolarization. Cardiac Output = Stroke Volume (~70 mL) × Heart Rate (~72) ≈ 5 L/min; athletes reach 20+ L/min.',
    neetSummaryHi:
      'NEET / प्रतियोगी परीक्षा टिप: SA नोड (पेसमेकर) P-तरंग (अलिंद विध्रुवण) शुरू करता है। QRS कॉम्प्लेक्स निलय संकुचन (Ventricular Depolarization) तथा T-तरंग निलय विश्रांति (Repolarization) दर्शाती है। कार्डियक आउटपुट = स्ट्रोक वॉल्यूम (~70 mL) × हृदय गति ≈ 5 लीटर/मिनट।',
  },
  {
    id: 'lungs-breathing',
    titleEn: 'Lungs & Breathing Process',
    titleHi: 'फेफड़े और श्वसन प्रक्रिया (Respiratory)',
    subtitleEn: 'Trachea, alveoli & diaphragm motion synced with live Lung Volume spirometry graph',
    subtitleHi: 'श्वास नली, फेफड़े व डायाफ्राम की गति और लाइव फेफड़ों का आयतन ग्राफ',
    badgeEn: 'Spirometry',
    badgeHi: 'श्वसन ग्राफ',
    accent: 'text-sky-600 dark:text-sky-400',
    icon: Wind,
    schoolSummaryEn:
      'NCERT Class 10 & 11 (Breathing & Exchange of Gases): During Inhalation, the Diaphragm contracts and flattens downward while external intercostal muscles lift ribs upward—increasing thoracic volume and lowering intrapulmonary pressure so air rushes in. Exhalation is mostly passive relaxation.',
    schoolSummaryHi:
      'NCERT कक्षा 10 व 11: अंतःश्वसन (Inhalation) के समय डायाफ्राम संकुचित होकर नीचे चपटा हो जाता है और पसलियां ऊपर उठती हैं, जिससे वक्ष गुहा का आयतन बढ़ता है और वायु फेफड़ों में प्रवेश करती है। निःश्वसन (Exhalation) में डायाफ्राम पुनः गुंबद के आकार में लौट आता है।',
    neetSummaryEn:
      'NEET High-Yield Volumes: Tidal Volume (TV) ≈ 500 mL, Inspiratory Reserve Volume (IRV) ≈ 2500–3000 mL, Expiratory Reserve Volume (ERV) ≈ 1000–1100 mL, Residual Volume (RV) ≈ 1100–1200 mL. Vital Capacity (VC) = TV + IRV + ERV. Normal adult breathing rate = 12–16 breaths/min.',
    neetSummaryHi:
      'NEET मुख्य आयतन: टाइडल वॉल्यूम (TV) ≈ 500 mL, IRV ≈ 2500–3000 mL, ERV ≈ 1000–1100 mL, तथा अवशिष्ट आयतन (RV) ≈ 1100–1200 mL। सामान्य वयस्क श्वसन दर = 12–16 बार प्रति मिनट। श्वास नली में C-आकार के उपास्थि छल्ले इसे पिचकने से रोकते हैं।',
  },
  {
    id: 'digestive-stomach',
    titleEn: 'Digestive System & Stomach',
    titleHi: 'पाचन तंत्र और आमाशय प्रक्रिया',
    subtitleEn: 'Interactive Mouth → Esophagus → Stomach → Intestines pathway with enzymes & pH',
    subtitleHi: 'मुखगुहा → ग्रासनली → आमाशय → छोटी व बड़ी आंत: एंजाइम, pH और कार्य',
    badgeEn: '5 Organs · pH',
    badgeHi: '5 अंग · pH',
    accent: 'text-amber-600 dark:text-amber-400',
    icon: Flame,
    schoolSummaryEn:
      'NCERT Class 10 & 11 (Digestion & Absorption): Carbohydrate digestion begins in the Mouth via Salivary Amylase (pH 6.8). Stomach secretes HCl (pH ~1.8) to activate Pepsinogen into Pepsin for protein breakdown. Complete digestion and villi absorption happen inside the Small Intestine.',
    schoolSummaryHi:
      'NCERT कक्षा 10 व 11: स्टार्च का पाचन मुखगुहा में लार एमाइलेज (pH 6.8) से शुरू होता है। आमाशय में HCl (pH ~1.8) पेप्सिन को सक्रिय कर प्रोटीन पचाता है और जीवाणु नष्ट करता है। पूर्ण पाचन एवं रसांकुर (Villi) द्वारा अवशोषण छोटी आंत में होता है।',
    neetSummaryEn:
      'NEET High-Yield Enzymes: Parietal (Oxyntic) cells secrete HCl + Castle’s Intrinsic Factor (essential for Vitamin B₁₂ absorption). Chief cells secrete Pepsinogen. Bile contains NO enzymes—it emulsifies fats using bile salts so Pancreatic Lipase acts efficiently in alkaline duodenum (pH ~7.8).',
    neetSummaryHi:
      'NEET विशेष बिंदु: ऑक्सिंटिक कोशिकाएं HCl व विटामिन B₁₂ अवशोषण हेतु इंट्रिंसिक फैक्टर स्रावित करती हैं। पित्त रस (Bile) में कोई पाचक एंजाइम नहीं होता—यह वसा का पायसीकरण (Emulsification) करता है ताकि क्षारीय ग्रहणी (pH ~7.8) में लाइपेज कार्य कर सके।',
  },
  {
    id: 'limb-biomechanics',
    titleEn: 'Limb Joints & Muscle Movement',
    titleHi: 'हाथ-पैर के जोड़ और मांसपेशी गति',
    subtitleEn: 'Interactive Flexion slider showing Biceps–Triceps & Quadriceps–Hamstrings antagonism',
    subtitleHi: 'कोहनी व घुटने के जोड़ में बाइसेप्स-ट्राइसेप्स का संकुचन व शिथिलन (Flexion)',
    badgeEn: 'Biomechanics',
    badgeHi: 'जोड़ व पेशियां',
    accent: 'text-emerald-600 dark:text-emerald-400',
    icon: Bone,
    schoolSummaryEn:
      'NCERT Class 11 (Locomotion & Movement): Skeletal muscles work in antagonistic pairs because muscles can only pull (contract), never push. Bending the elbow (Flexion) contracts the Biceps (agonist) while relaxing the Triceps (antagonist); straightening (Extension) reverses this pair.',
    schoolSummaryHi:
      'NCERT कक्षा 11 (गमन एवं संचलन): कंकाल पेशियां विपरीत (Antagonistic) जोड़ों में कार्य करती हैं क्योंकि पेशी केवल खिंचाव (संकुचन) उत्पन्न कर सकती है। कोहनी मोड़ते समय बाइसेप्स संकुचित होती है और ट्राइसेप्स शिथिल होती है; हाथ सीधा करने पर इसका उल्टा होता है।',
    neetSummaryEn:
      'NEET High-Yield Mechanics: Elbow & Knee are Synovial Hinge Joints (uniaxial movement). Muscle contraction follows the Sliding Filament Theory: Ca²⁺ binds Troponin, exposing actin active sites for Myosin cross-bridge cycling powered by ATP hydrolysis.',
    neetSummaryHi:
      'NEET मुख्य तथ्य: कोहनी और घुटना सिनोवियल कब्ज़ा संधि (Hinge Joint) हैं। पेशी संकुचन स्लाइडिंग फिलामेंट सिद्धांत पर कार्य करता है, जहां Ca²⁺ आयन ट्रोपोनिन से जुड़कर एक्टिन पर मायोसिन क्रॉस-ब्रिज बनने की प्रक्रिया को ATP ऊर्जा द्वारा संचालित करते हैं।',
  },
];

/* ============================================================================
 * 1. HUMAN HEART & SYNCHRONIZED ECG (P-QRS-T) SIMULATOR
 * ============================================================================ */

function ecgVoltageAtPhase(phase: number): number {
  // Normalized phase in [0, 1) across one cardiac cycle
  const p = ((phase % 1) + 1) % 1;
  // P wave (Atrial depolarization) around 0.14
  const pWave = 0.16 * Math.exp(-Math.pow((p - 0.14) / 0.032, 2));
  // Q dip around 0.25
  const qWave = -0.15 * Math.exp(-Math.pow((p - 0.255) / 0.011, 2));
  // Sharp R spike around 0.285
  const rWave = 1.0 * Math.exp(-Math.pow((p - 0.285) / 0.014, 2));
  // S dip around 0.315
  const sWave = -0.28 * Math.exp(-Math.pow((p - 0.315) / 0.012, 2));
  // T wave (Ventricular repolarization) around 0.50
  const tWave = 0.3 * Math.exp(-Math.pow((p - 0.5) / 0.052, 2));
  return pWave + qWave + rWave + sWave + tWave;
}

const HeartEcgSimulator: React.FC<{ lang: LabelLang }> = ({ lang }) => {
  const [bpm, setBpm] = useState<number>(72);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simTime, setSimTime] = useState<number>(0);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setSimTime((prev) => prev + dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const beatsPerSec = bpm / 60;
  const cyclePhase = (simTime * beatsPerSec) % 1;

  // Determine cardiac contraction intensity for 3D-style wall pulse
  const atrialSqueeze = Math.exp(-Math.pow((cyclePhase - 0.16) / 0.07, 2));
  const ventricularSqueeze = Math.exp(-Math.pow((cyclePhase - 0.32) / 0.09, 2));
  const heartScale = 1 - ventricularSqueeze * 0.045 + atrialSqueeze * 0.018;

  // Valve states: AV valves open during diastole/atrial systole, closed during ventricular systole
  const avValvesOpen = cyclePhase < 0.26 || cyclePhase > 0.48;
  const semilunarOpen = cyclePhase >= 0.28 && cyclePhase <= 0.46;

  const activePhaseLabel =
    cyclePhase < 0.22
      ? lang === 'hi'
        ? 'अलिंद संकुचन (Atrial Systole · P-तरंग)'
        : 'Atrial Systole (P-Wave · Atria Contract)'
      : cyclePhase < 0.46
        ? lang === 'hi'
          ? 'निलय संकुचन (Ventricular Systole · QRS)'
          : 'Ventricular Systole (QRS · Pumping Blood)'
        : lang === 'hi'
          ? 'संयुक्त विश्रांति (Joint Diastole · T-तरंग)'
          : 'Joint Diastole (T-Wave · Chambers Fill)';

  const cycleDurationSec = (60 / bpm).toFixed(2);
  const strokeVolMl = bpm > 120 ? 85 : bpm > 95 ? 78 : 70;
  const cardiacOutputL = ((strokeVolMl * bpm) / 1000).toFixed(1);

  // Compute live scrolling ECG polyline (3.0 seconds time window)
  const ecgW = 460;
  const ecgH = 165;
  const ecgBaseline = 114;
  const ecgWindowSec = 2.6;

  const ecgPoints = useMemo(() => {
    const samples = 130;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const xFrac = i / samples;
      const tAtX = simTime - (1 - xFrac) * ecgWindowSec;
      const phase = ((tAtX * beatsPerSec) % 1 + 1) % 1;
      const mv = ecgVoltageAtPhase(phase);
      const x = 14 + xFrac * (ecgW - 28);
      const y = ecgBaseline - mv * 76;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [simTime, beatsPerSec]);

  // Moving blood droplets along deoxygenated (right) & oxygenated (left) paths
  const flowOffset = (simTime * beatsPerSec * 0.85) % 1;
  const lerpPt = (pts: [number, number][], t: number): [number, number] => {
    const clamped = ((t % 1) + 1) % 1;
    const segs = pts.length - 1;
    const scaled = clamped * segs;
    const idx = Math.min(segs - 1, Math.floor(scaled));
    const localT = scaled - idx;
    const [x1, y1] = pts[idx];
    const [x2, y2] = pts[idx + 1];
    return [x1 + (x2 - x1) * localT, y1 + (y2 - y1) * localT];
  };

  const deoxyRoute: [number, number][] = [
    [136, 40],
    [142, 128],
    [156, 174],
    [164, 240],
    [194, 206],
    [206, 122],
    [244, 78],
  ];
  const oxyRoute: [number, number][] = [
    [418, 130],
    [340, 134],
    [320, 174],
    [306, 242],
    [276, 186],
    [264, 96],
    [306, 62],
    [342, 92],
  ];

  const isHi = lang === 'hi';

  return (
    <div className="space-y-4">
      {/* BPM Slider & Presets */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: isHi ? 'विश्राम (72 BPM)' : 'Resting (72 BPM)', val: 72 },
              { label: isHi ? 'तेज चलना (110 BPM)' : 'Brisk Walk (110 BPM)', val: 110 },
              { label: isHi ? 'व्यायाम (150 BPM)' : 'Exercise (150 BPM)', val: 150 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setBpm(p.val)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  bpm === p.val
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-500'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2563EB]"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? (isHi ? 'रोकें' : 'Pause') : isHi ? 'चलाएं' : 'Resume'}</span>
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            <span>{isHi ? 'हृदय गति (Heart Rate Slider)' : 'Heart Rate (BPM Slider)'}</span>
            <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">{bpm} BPM</span>
          </div>
          <input
            type="range"
            min={50}
            max={180}
            step={2}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
        </div>
      </div>

      {/* Main 2-Zone Stage: 3D-Style Heart Cross-Section + Live ECG Waveform */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 3D-Style Animated Heart SVG (7 cols) */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-sky-400">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              {isHi ? 'अशुद्ध रक्त (Deoxygenated · CO₂)' : 'Deoxygenated Blood (Right Heart)'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
              {isHi ? 'शुद्ध रक्त (Oxygenated · O₂)' : 'Oxygenated Blood (Left Heart)'}
            </span>
          </div>

          <svg
            viewBox="0 0 470 330"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="3D-style animated human heart cross section showing chambers, valves, and double circulation"
          >
            <defs>
              <radialGradient id="heartMuscle3d" cx="42%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#991B1B" />
                <stop offset="65%" stopColor="#7F1D1D" />
                <stop offset="100%" stopColor="#450A0A" />
              </radialGradient>
              <radialGradient id="deoxyChamber3d" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="65%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#0C4A6E" />
              </radialGradient>
              <radialGradient id="oxyChamber3d" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="65%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#881337" />
              </radialGradient>
              <linearGradient id="aorta3d" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FCA5A5" />
                <stop offset="45%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>
              <linearGradient id="pulm3d" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#BAE6FD" />
                <stop offset="50%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#075985" />
              </linearGradient>
              <filter id="organShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#020617" floodOpacity="0.55" />
              </filter>
            </defs>

            <g
              transform={`translate(235 170) scale(${heartScale.toFixed(4)}) translate(-235 -170)`}
              filter="url(#organShadow)"
            >
              {/* Superior Vena Cava */}
              <path d="M 118 28 L 154 28 L 154 115 L 118 115 Z" fill="url(#pulm3d)" stroke="#7DD3FC" strokeWidth="1.5" />

              {/* Aorta Arch (3D shaded) */}
              <path
                d="M 248 168 C 246 76, 260 36, 314 44 C 348 49, 360 80, 360 112 L 332 112 C 332 90, 323 72, 304 70 C 279 68, 272 94, 272 168 Z"
                fill="url(#aorta3d)"
                stroke="#FECACA"
                strokeWidth="1.5"
              />

              {/* Pulmonary Artery */}
              <path
                d="M 192 178 C 192 98, 200 72, 266 66 L 266 92 C 222 96, 216 114, 216 178 Z"
                fill="url(#pulm3d)"
                stroke="#BAE6FD"
                strokeWidth="1.5"
              />

              {/* Pulmonary Veins (Right side entering LA) */}
              <path d="M 358 114 L 434 114 L 434 146 L 358 146 Z" fill="url(#aorta3d)" stroke="#FECACA" strokeWidth="1.5" />

              {/* Outer 3D Myocardium Body */}
              <path
                d="M 102 142 C 92 98, 146 76, 198 106 C 216 116, 250 114, 272 104 C 324 78, 378 102, 368 156 C 358 220, 314 288, 240 312 C 166 286, 114 218, 102 142 Z"
                fill="url(#heartMuscle3d)"
                stroke="#F87171"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              {/* 3D Specular Highlight Rim */}
              <path
                d="M 118 145 C 122 112, 160 100, 196 116"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.22"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Right Atrium */}
              <ellipse
                cx={152}
                cy={138}
                rx={36 - atrialSqueeze * 3}
                ry={28 - atrialSqueeze * 2}
                fill="url(#deoxyChamber3d)"
                stroke="#7DD3FC"
                strokeWidth="1.5"
              />
              {/* Right Ventricle */}
              <path
                d="M 128 176 L 218 176 L 218 282 C 168 268, 134 226, 128 176 Z"
                fill="url(#deoxyChamber3d)"
                stroke="#7DD3FC"
                strokeWidth="1.5"
              />

              {/* Left Atrium */}
              <ellipse
                cx={318}
                cy={138}
                rx={36 - atrialSqueeze * 3}
                ry={28 - atrialSqueeze * 2}
                fill="url(#oxyChamber3d)"
                stroke="#FECDD3"
                strokeWidth="1.5"
              />
              {/* Left Ventricle (Thickest wall) */}
              <path
                d="M 252 176 L 342 176 C 334 232, 300 272, 252 284 Z"
                fill="url(#oxyChamber3d)"
                stroke="#FECDD3"
                strokeWidth="1.8"
              />

              {/* Muscular Septum */}
              <rect x={224} y={136} width={22} height={154} rx="10" fill="#450A0A" stroke="#FCA5A5" strokeOpacity="0.35" strokeWidth="1.2" />

              {/* Animated Valves (Tricuspid & Bicuspid/Mitral) */}
              <g stroke="#FDE047" strokeWidth="3" strokeLinecap="round">
                {/* Tricuspid Valve */}
                <line x1={148} y1={170} x2={avValvesOpen ? 154 : 168} y2={avValvesOpen ? 186 : 172} />
                <line x1={188} y1={170} x2={avValvesOpen ? 182 : 168} y2={avValvesOpen ? 186 : 172} />
                {/* Mitral / Bicuspid Valve */}
                <line x1={284} y1={170} x2={avValvesOpen ? 290 : 304} y2={avValvesOpen ? 186 : 172} />
                <line x1={324} y1={170} x2={avValvesOpen ? 318 : 304} y2={avValvesOpen ? 186 : 172} />
                {/* Semilunar Glow Indicator */}
                <circle
                  cx={204}
                  cy={158}
                  r={semilunarOpen ? 5 : 2.5}
                  fill={semilunarOpen ? '#FDE047' : '#64748B'}
                  stroke="none"
                />
                <circle
                  cx={260}
                  cy={152}
                  r={semilunarOpen ? 5 : 2.5}
                  fill={semilunarOpen ? '#FDE047' : '#64748B'}
                  stroke="none"
                />
              </g>

              {/* Animated Blood Flow Particles */}
              {[0, 0.25, 0.5, 0.75].map((off) => {
                const [dx, dy] = lerpPt(deoxyRoute, flowOffset + off);
                const [ox, oy] = lerpPt(oxyRoute, flowOffset + off);
                return (
                  <g key={off}>
                    <circle cx={dx} cy={dy} r="4.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
                    <circle cx={ox} cy={oy} r="4.5" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.5" />
                  </g>
                );
              })}
            </g>

            {/* Clean Bilingual Anatomical Labels */}
            <g fontSize="10" fontWeight="700" fill="#FFFFFF">
              <text x="16" y="42" fill="#7DD3FC">{isHi ? 'महाशिरा (Vena Cava)' : 'Vena Cava'}</text>
              <text x="196" y="48" fill="#BAE6FD">{isHi ? 'फुफ्फुसीय धमनी' : 'Pulmonary Artery'}</text>
              <text x="358" y="44" fill="#FCA5A5">{isHi ? 'महाधमनी (Aorta)' : 'Aorta'}</text>
              <text x="370" y="106" fill="#FECACA">{isHi ? 'फुफ्फुसीय शिरा' : 'Pulmonary Vein'}</text>

              <text x="152" y="141" textAnchor="middle" fontSize="9.5">{isHi ? 'दायां अलिंद' : 'Right Atrium'}</text>
              <text x="174" y="232" textAnchor="middle" fontSize="9.5">{isHi ? 'दायां निलय' : 'Right Ventricle'}</text>
              <text x="318" y="141" textAnchor="middle" fontSize="9.5">{isHi ? 'बायां अलिंद' : 'Left Atrium'}</text>
              <text x="296" y="232" textAnchor="middle" fontSize="9.5">{isHi ? 'बायां निलय' : 'Left Ventricle'}</text>

              <text x="235" y="324" textAnchor="middle" fontSize="9.5" fill="#FDE047">
                {isHi
                  ? `कपाट स्थिति: ${avValvesOpen ? 'AV कपाट खुले (रक्त भराव)' : 'सेमील्यूनर कपाट खुले (पंपिंग)'}`
                  : `Valves: ${avValvesOpen ? 'AV Valves Open (Filling)' : 'Semilunar Open (Ejection)'}`}
              </text>
            </g>
          </svg>
        </div>

        {/* Synchronized Live ECG Graph & Cardiac Metrics (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#050B16] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-emerald-400 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                {isHi ? 'लाइव ECG ग्राफ (P-QRS-T)' : 'Live ECG Monitor (P-QRS-T)'}
              </span>
              <span className="font-mono font-bold text-rose-400">{bpm} BPM</span>
            </div>

            <svg
              viewBox={`0 0 ${ecgW} ${ecgH}`}
              className="w-full h-auto block rounded-lg bg-[#030712] border border-emerald-900/50"
              role="img"
              aria-label="Live synchronized ECG P-QRS-T heartbeat waveform"
            >
              {/* ECG Millimeter Grid */}
              {Array.from({ length: 16 }).map((_, i) => (
                <line
                  key={`gx-${i}`}
                  x1={i * 30}
                  y1={0}
                  x2={i * 30}
                  y2={ecgH}
                  stroke="#064E3B"
                  strokeOpacity="0.45"
                  strokeWidth="0.8"
                />
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <line
                  key={`gy-${i}`}
                  x1={0}
                  y1={i * 30}
                  x2={ecgW}
                  y2={i * 30}
                  stroke="#064E3B"
                  strokeOpacity="0.45"
                  strokeWidth="0.8"
                />
              ))}

              {/* Baseline */}
              <line x1={0} y1={ecgBaseline} x2={ecgW} y2={ecgBaseline} stroke="#10B981" strokeOpacity="0.25" strokeDasharray="4 4" />

              {/* ECG Trace */}
              <polyline
                fill="none"
                stroke="#34D399"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={ecgPoints}
              />

              {/* Live Right-Edge Leading Dot */}
              <circle
                cx={ecgW - 14}
                cy={ecgBaseline - ecgVoltageAtPhase(cyclePhase) * 76}
                r="4.2"
                fill="#6EE7B7"
              />

              {/* Wave Legend */}
              <text x="16" y="18" fontSize="9.5" fontWeight="700" fill="#6EE7B7">
                P = Atrial Systole · QRS = Ventricular Systole · T = Repolarization
              </text>
            </svg>

            <div className="rounded-lg bg-emerald-950/50 border border-emerald-800/60 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
              {activePhaseLabel}
            </div>
          </div>

          {/* Live Cardiac Readout Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isHi ? 'हृदय चक्र समय' : 'Cardiac Cycle'}
              </div>
              <div className="font-mono font-bold text-sm text-[#102A56] dark:text-white mt-0.5">
                {cycleDurationSec} sec
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isHi ? 'कार्डियक आउटपुट' : 'Cardiac Output'}
              </div>
              <div className="font-mono font-bold text-sm text-rose-600 dark:text-rose-400 mt-0.5">
                {cardiacOutputL} L/min
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isHi ? 'स्ट्रोक वॉल्यूम' : 'Stroke Volume'}
              </div>
              <div className="font-mono font-bold text-sm text-[#2563EB] dark:text-[#60A5FA] mt-0.5">
                ~{strokeVolMl} mL/beat
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isHi ? 'अवस्था' : 'State'}
              </div>
              <div className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                {bpm <= 85 ? (isHi ? 'विश्राम' : 'Resting') : bpm <= 125 ? (isHi ? 'सक्रिय' : 'Moderate') : isHi ? 'व्यायाम' : 'Exercise'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. LUNGS & BREATHING PROCESS (RESPIRATORY SYSTEM + LUNG VOLUME GRAPH)
 * ============================================================================ */

type RespOrganId = 'trachea' | 'bronchi' | 'lungs' | 'diaphragm';

const RESP_ORGANS: Record<
  RespOrganId,
  {
    nameEn: string;
    nameHi: string;
    roleEn: string;
    roleHi: string;
    tipEn: string;
    tipHi: string;
  }
> = {
  trachea: {
    nameEn: 'Trachea (Windpipe)',
    nameHi: 'श्वास नली (Trachea)',
    roleEn: 'Conducts inhaled air from the larynx down to the bronchi; lined by ciliated mucus epithelium that traps dust.',
    roleHi: 'यह स्वरयंत्र से वायु को फेफड़ों तक ले जाती है और इसमें मौजूद श्लेष्मा व पक्ष्माभ (Cilia) धूल कणों को रोकते हैं।',
    tipEn: 'NCERT Fact: Supported by incomplete C-shaped hyaline cartilaginous rings to prevent collapsing during exhalation.',
    tipHi: 'NCERT तथ्य: इसमें C-आकार के उपास्थि (Cartilage) छल्ले होते हैं जो श्वास छोड़ते समय इसे पिचकने से रोकते हैं।',
  },
  bronchi: {
    nameEn: 'Bronchi & Bronchioles',
    nameHi: 'श्वसनी और श्वसनिकाएं (Bronchi)',
    roleEn: 'Trachea bifurcates at the 5th thoracic vertebra (T5) into right & left primary bronchi branching into tiny bronchioles.',
    roleHi: 'श्वास नली T5 कशेरुका के स्तर पर दाईं व बाईं श्वसनी में बंटकर पूरे फेफड़ों में शाखाओं का जाल बनाती है।',
    tipEn: 'Terminal bronchioles lead into vascularized sac-like Alveoli—the actual site of O₂/CO₂ gas exchange.',
    tipHi: 'सूक्ष्म श्वसनिकाएं कूपिकाओं (Alveoli) में खुलती हैं जहाँ रक्त के साथ O₂ व CO₂ का वास्तविक विनिमय होता है।',
  },
  lungs: {
    nameEn: 'Lungs & Alveoli (~300 Million)',
    nameHi: 'फेफड़े और वायु कूपिकाएं (Lungs & Alveoli)',
    roleEn: 'Spongy elastic organs enclosed in double-layered pleura; right lung has 3 lobes and left lung has 2 lobes (cardiac notch).',
    roleHi: 'दोहरी प्लूरा झिल्ली में सुरक्षित स्पंजी अंग; दाएं फेफड़े में 3 पालियां और बाएं में 2 पालियां होती हैं।',
    tipEn: 'Alveoli provide ~70 m² diffusion surface area with 1-cell-thick squamous epithelium for rapid O₂ uptake.',
    tipHi: 'कूपिकाओं की पतली भित्ति विसरण (Diffusion) द्वारा ऑक्सीजन को हीमोग्लोबिन तक तेजी से पहुंचाती है।',
  },
  diaphragm: {
    nameEn: 'Diaphragm (Dome-Shaped Muscle)',
    nameHi: 'डायाफ्राम (गुंबदाकार पेशी)',
    roleEn: 'Primary skeletal muscle separating thorax from abdomen. Contracts & flattens downward during inhalation; domes up during exhalation.',
    roleHi: 'वक्ष व उदर को अलग करने वाली मुख्य पेशी। श्वास लेने पर यह नीचे की ओर चपटी होती है और छोड़ने पर ऊपर गुंबद बनाती है।',
    tipEn: 'Contraction increases antero-posterior thoracic volume (~75% of quiet breathing effort).',
    tipHi: 'शांत श्वसन का लगभग 75% कार्य डायाफ्राम के संकुचन और शिथिलन से होता है।',
  },
};

const LungsBreathingSimulator: React.FC<{ lang: LabelLang }> = ({ lang }) => {
  const [breathsPerMin, setBreathsPerMin] = useState<number>(14);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simTime, setSimTime] = useState<number>(0);
  const [selectedOrgan, setSelectedOrgan] = useState<RespOrganId>('diaphragm');

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setSimTime((prev) => prev + dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const freqHz = breathsPerMin / 60;
  // Smooth respiratory wave in [0, 1]: 0 = end-exhalation (FRC 2.3L), 1 = peak inhalation
  const breathCycle = (Math.sin(simTime * freqHz * Math.PI * 2 - Math.PI / 2) + 1) / 2;
  const breathSlope = Math.cos(simTime * freqHz * Math.PI * 2 - Math.PI / 2);
  const isInhaling = breathSlope >= 0;

  const tidalMl = breathsPerMin > 24 ? 750 : breathsPerMin > 18 ? 600 : 500;
  const currentVolumeL = (2.3 + (breathCycle * tidalMl) / 1000).toFixed(2);
  const minuteVentL = ((tidalMl * breathsPerMin) / 1000).toFixed(1);

  const lungScaleX = 1 + breathCycle * 0.12;
  const lungScaleY = 1 + breathCycle * 0.08;
  // Diaphragm domes up at y=252 when exhaling, flattens down to y=282 when inhaling
  const diaphragmPeakY = 250 + breathCycle * 30;

  // Spirometry Live Graph Points
  const gW = 440;
  const gH = 155;
  const windowSec = 10;
  const spiroPoints = useMemo(() => {
    const samples = 110;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const t = simTime - (1 - frac) * windowSec;
      const cyc = (Math.sin(t * freqHz * Math.PI * 2 - Math.PI / 2) + 1) / 2;
      const volL = 2.3 + (cyc * tidalMl) / 1000;
      const x = 36 + frac * (gW - 50);
      // Y scale: 2.0 L (bottom y=132) to 3.4 L (top y=22)
      const y = 132 - ((volL - 2.0) / 1.4) * 108;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [simTime, freqHz, tidalMl]);

  const isHi = lang === 'hi';
  const organInfo = RESP_ORGANS[selectedOrgan];

  return (
    <div className="space-y-4">
      {/* Breathing Rate Controls */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {[
              { label: isHi ? 'सामान्य विश्राम (14/मिनट)' : 'Resting (14/min)', val: 14 },
              { label: isHi ? 'मध्यम गति (22/मिनट)' : 'Moderate (22/min)', val: 22 },
              { label: isHi ? 'तेज व्यायाम (32/मिनट)' : 'Exercise (32/min)', val: 32 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setBreathsPerMin(p.val)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  breathsPerMin === p.val
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-500'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? (isHi ? 'रोकें' : 'Pause') : isHi ? 'चलाएं' : 'Resume'}</span>
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            <span>{isHi ? 'श्वसन दर (Breathing Rate Slider)' : 'Breathing Rate (Breaths / min)'}</span>
            <span className="font-mono text-sky-600 dark:text-sky-400 font-bold">
              {breathsPerMin} / min
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={36}
            step={1}
            value={breathsPerMin}
            onChange={(e) => setBreathsPerMin(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
      </div>

      {/* Main Stage: 3D-Style Lungs SVG + Live Lung Volume Graph & Clickable Labels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                isInhaling
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}
            >
              {isInhaling
                ? isHi
                  ? '↓ अंतःश्वसन (Inhalation · O₂ अंदर)'
                  : '↓ INHALATION (O₂ In · Diaphragm Flattens)'
                : isHi
                  ? '↑ निःश्वसन (Exhalation · CO₂ बाहर)'
                  : '↑ EXHALATION (CO₂ Out · Diaphragm Relaxes)'}
            </span>
            <span className="text-[11px] text-slate-400">
              {isHi ? 'अंग पर क्लिक करें' : 'Click any organ'}
            </span>
          </div>

          <svg
            viewBox="0 0 420 325"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Interactive 3D-style Lungs, Trachea, and Diaphragm breathing simulator"
          >
            <defs>
              <radialGradient id="lung3dLeft" cx="35%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#FDA4AF" />
                <stop offset="60%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#881337" />
              </radialGradient>
              <radialGradient id="lung3dRight" cx="65%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#FDA4AF" />
                <stop offset="60%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#881337" />
              </radialGradient>
              <linearGradient id="trachea3d" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#0284C7" />
              </linearGradient>
              <linearGradient id="diaphragm3d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#9A3412" />
              </linearGradient>
            </defs>

            {/* Airflow Arrow Indicator at Top */}
            <g opacity="0.9">
              <text
                x={210}
                y={18}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={isInhaling ? '#38BDF8' : '#FBBF24'}
              >
                {isInhaling
                  ? isHi
                    ? '⬇ शुद्ध वायु (O₂) प्रवेश'
                    : '⬇ Fresh Air (O₂) Entering'
                  : isHi
                    ? '⬆ कार्बन डाइऑक्साइड (CO₂) बाहर'
                    : '⬆ Air (CO₂) Exhaling'}
              </text>
            </g>

            {/* Trachea (श्वास नली) with C-shaped Cartilage Rings */}
            <g className="cursor-pointer" onClick={() => setSelectedOrgan('trachea')}>
              <rect
                x={198}
                y={28}
                width={24}
                height={96}
                rx="9"
                fill="url(#trachea3d)"
                stroke={selectedOrgan === 'trachea' ? '#FDE047' : '#7DD3FC'}
                strokeWidth={selectedOrgan === 'trachea' ? 2.5 : 1.2}
              />
              {[40, 52, 64, 76, 88, 100, 112].map((ry) => (
                <line key={ry} x1={200} y1={ry} x2={220} y2={ry} stroke="#0369A1" strokeWidth="2.2" />
              ))}
            </g>

            {/* Expanding & Contracting Lungs Group */}
            <g
              transform={`translate(210 185) scale(${lungScaleX.toFixed(3)}, ${lungScaleY.toFixed(3)}) translate(-210 -185)`}
            >
              {/* Right Lung (viewer's left) */}
              <path
                d="M 186 112 C 138 110, 96 154, 90 226 C 88 248, 108 260, 146 254 C 176 250, 192 232, 192 204 L 192 132 Z"
                fill="url(#lung3dLeft)"
                stroke={selectedOrgan === 'lungs' ? '#FDE047' : '#FECDD3'}
                strokeWidth={selectedOrgan === 'lungs' ? 2.8 : 1.4}
                className="cursor-pointer"
                onClick={() => setSelectedOrgan('lungs')}
              />
              {/* Left Lung (viewer's right, slight cardiac notch) */}
              <path
                d="M 234 112 C 282 110, 324 154, 330 226 C 332 248, 312 260, 274 254 C 248 250, 232 234, 230 206 C 238 192, 236 168, 228 156 L 228 132 Z"
                fill="url(#lung3dRight)"
                stroke={selectedOrgan === 'lungs' ? '#FDE047' : '#FECDD3'}
                strokeWidth={selectedOrgan === 'lungs' ? 2.8 : 1.4}
                className="cursor-pointer"
                onClick={() => setSelectedOrgan('lungs')}
              />

              {/* Bronchi & Bronchioles Tree */}
              <g
                stroke={selectedOrgan === 'bronchi' ? '#FDE047' : '#BAE6FD'}
                strokeLinecap="round"
                fill="none"
                className="cursor-pointer"
                onClick={() => setSelectedOrgan('bronchi')}
              >
                <path d="M 206 118 L 166 152 L 136 174 M 166 152 L 154 202 M 136 174 L 116 204" strokeWidth="4.2" />
                <path d="M 214 118 L 254 152 L 284 174 M 254 152 L 266 202 M 284 174 L 304 204" strokeWidth="4.2" />
                {/* Alveoli Oxygen Glow Dots */}
                {[
                  [116, 206],
                  [136, 224],
                  [156, 212],
                  [304, 206],
                  [284, 224],
                  [264, 212],
                ].map(([ax, ay], i) => (
                  <circle
                    key={i}
                    cx={ax}
                    cy={ay}
                    r={4.5 + breathCycle * 3.5}
                    fill="#38BDF8"
                    fillOpacity={0.35 + breathCycle * 0.55}
                    stroke="none"
                  />
                ))}
              </g>
            </g>

            {/* Diaphragm (Smooth Dome -> Flat Contraction) */}
            <g className="cursor-pointer" onClick={() => setSelectedOrgan('diaphragm')}>
              <path
                d={`M 78 292 Q 210 ${diaphragmPeakY.toFixed(1)} 342 292 L 342 308 Q 210 ${(diaphragmPeakY + 14).toFixed(1)} 78 308 Z`}
                fill="url(#diaphragm3d)"
                stroke={selectedOrgan === 'diaphragm' ? '#FDE047' : '#FDBA74'}
                strokeWidth={selectedOrgan === 'diaphragm' ? 2.5 : 1.2}
              />
              <text
                x={210}
                y={diaphragmPeakY + 26}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#FEF3C7"
              >
                {isHi ? 'डायाफ्राम (Diaphragm)' : 'Diaphragm Muscle'}
              </text>
            </g>

            {/* Clickable Callout Labels */}
            <g fontSize="10" fontWeight="700" className="cursor-pointer">
              <text x="234" y="64" fill="#7DD3FC" onClick={() => setSelectedOrgan('trachea')}>
                ← {isHi ? 'श्वास नली (Trachea)' : 'Trachea (Windpipe)'}
              </text>
              <text x="16" y="132" fill="#BAE6FD" onClick={() => setSelectedOrgan('bronchi')}>
                {isHi ? 'श्वसनी (Bronchi)' : 'Bronchi'} →
              </text>
              <text x="332" y="142" fill="#FDA4AF" onClick={() => setSelectedOrgan('lungs')}>
                ← {isHi ? 'फेफड़े (Lungs)' : 'Lungs & Alveoli'}
              </text>
            </g>
          </svg>
        </div>

        {/* Right Side: Live Lung Volume Graph + Organ Details (6 cols) */}
        <div className="lg:col-span-6 space-y-3.5">
          {/* Live Lung Volume Graph */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#050B16] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-sky-400">
                {isHi ? 'लाइव फेफड़ों का आयतन ग्राफ (Lung Volume)' : 'Live Lung Volume Graph (Spirometry)'}
              </span>
              <span className="font-mono font-bold text-white">{currentVolumeL} L</span>
            </div>

            <svg
              viewBox={`0 0 ${gW} ${gH}`}
              className="w-full h-auto block rounded-lg bg-[#030712] border border-sky-900/50"
              role="img"
              aria-label="Live lung volume spirometry wave showing inhalation and exhalation"
            >
              {[2.0, 2.5, 3.0].map((v) => {
                const y = 132 - ((v - 2.0) / 1.4) * 108;
                return (
                  <g key={v}>
                    <line x1={34} y1={y} x2={gW - 10} y2={y} stroke="#1E3A8A" strokeOpacity="0.5" strokeDasharray="3 3" />
                    <text x={30} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#93C5FD" className="font-mono">
                      {v.toFixed(1)}L
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={spiroPoints}
              />
              <circle
                cx={gW - 14}
                cy={132 - ((Number(currentVolumeL) - 2.0) / 1.4) * 108}
                r="4.5"
                fill="#7DD3FC"
              />

              <text x="40" y="16" fontSize="9.5" fontWeight="600" fill="#7DD3FC">
                {isHi
                  ? `टाइडल वॉल्यूम: ~${tidalMl} mL · मिनट वेंटिलेशन: ${minuteVentL} L/min`
                  : `Tidal Volume: ~${tidalMl} mL · Minute Ventilation: ${minuteVentL} L/min`}
              </text>
            </svg>
          </div>

          {/* Clickable Organ Selector Pills + Explanation Card */}
          <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['trachea', 'bronchi', 'lungs', 'diaphragm'] as RespOrganId[]).map((oid) => (
                <button
                  key={oid}
                  type="button"
                  onClick={() => setSelectedOrgan(oid)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                    selectedOrgan === oid
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-500'
                  }`}
                >
                  {isHi ? RESP_ORGANS[oid].nameHi.split(' (')[0] : RESP_ORGANS[oid].nameEn.split(' (')[0]}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <h4 className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
                {isHi ? organInfo.nameHi : organInfo.nameEn}
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {isHi ? organInfo.roleHi : organInfo.roleEn}
              </p>
              <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800/60 p-2.5 text-xs text-sky-900 dark:text-sky-200">
                {isHi ? organInfo.tipHi : organInfo.tipEn}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. DIGESTIVE SYSTEM & STOMACH PROCESS (INTERACTIVE 5-ORGAN PATHWAY)
 * ============================================================================ */

type DigestiveOrganId = 'mouth' | 'esophagus' | 'stomach' | 'small-intestine' | 'large-intestine';

interface DigestiveStage {
  id: DigestiveOrganId;
  step: number;
  nameEn: string;
  nameHi: string;
  ph: string;
  phValue: number; // 0..14 for visual pH scale
  phLabelEn: string;
  phLabelHi: string;
  enzymesEn: string;
  enzymesHi: string;
  functionEn: string;
  functionHi: string;
  absorptionEn: string;
  absorptionHi: string;
  bolusPos: [number, number];
}

const DIGESTIVE_STAGES: DigestiveStage[] = [
  {
    id: 'mouth',
    step: 1,
    nameEn: 'Mouth & Salivary Glands',
    nameHi: 'मुखगुहा और लार ग्रंथियां',
    ph: '6.8',
    phValue: 6.8,
    phLabelEn: 'Slightly Acidic / Near Neutral',
    phLabelHi: 'हल्का अम्लीय / लगभग उदासीन',
    enzymesEn: 'Salivary Amylase (Ptyalin) & Lysozyme (antibacterial)',
    enzymesHi: 'लार एमाइलेज (टायलिन) और लाइसोजाइम (जीवाणुनाशी)',
    functionEn: 'Teeth chew food mechanically (mastication) while Salivary Amylase breaks ~30% of starch into Maltose.',
    functionHi: 'दांत भोजन को चबाते हैं और लार एमाइलेज लगभग 30% स्टार्च को माल्टोज शर्करा में बदलता है।',
    absorptionEn: 'Minimal (certain sublingual medicines); forms soft Bolus for swallowing.',
    absorptionHi: 'भोजन को मुलायम बोलस (Bolus) के रूप में निगलने योग्य बनाता है।',
    bolusPos: [185, 44],
  },
  {
    id: 'esophagus',
    step: 2,
    nameEn: 'Esophagus (Food Pipe)',
    nameHi: 'ग्रासनली (Esophagus)',
    ph: '7.0',
    phValue: 7.0,
    phLabelEn: 'Neutral (Mucus-lined)',
    phLabelHi: 'उदासीन (श्लेष्मा परत)',
    enzymesEn: 'No digestive enzymes — secretes lubricating Mucus only',
    enzymesHi: 'कोई पाचक एंजाइम नहीं — केवल चिकनाहट हेतु श्लेष्मा (Mucus)',
    functionEn: 'Rhythmic muscular waves called Peristalsis push the food bolus smoothly into the stomach through the gastro-esophageal sphincter.',
    functionHi: 'क्रमाकुंचन गति (Peristalsis) द्वारा भोजन को मुखगुहा से आमाशय (Stomach) तक नीचे धकेलती है।',
    absorptionEn: 'No nutrient absorption occurs here; prevents acid reflux via lower sphincter.',
    absorptionHi: 'यहां कोई अवशोषण नहीं होता; निचला अवरोधिनी कपाट अम्ल को ऊपर आने से रोकता है।',
    bolusPos: [192, 108],
  },
  {
    id: 'stomach',
    step: 3,
    nameEn: 'Stomach (Gastric Chamber)',
    nameHi: 'आमाशय / पेट (Stomach)',
    ph: '1.5 – 2.0',
    phValue: 1.8,
    phLabelEn: 'Strongly Acidic (HCl)',
    phLabelHi: 'अत्यधिक अम्लीय (HCl)',
    enzymesEn: 'Pepsin (Proteins → Peptones), Rennin (infants), HCl & Gastric Lipase',
    enzymesHi: 'पेप्सिन (प्रोटीन पाचन), HCl अम्ल, श्लेष्मा और जठर लाइपेज',
    functionEn: 'Churns food for 4–5 hours into acidic Chyme; HCl kills harmful microbes and activates Pepsinogen → Pepsin while mucus protects stomach walls.',
    functionHi: 'भोजन को 4–5 घंटे मथकर अम्लीय काइम (Chyme) बनाता है। HCl जीवाणु मारता है व पेप्सिन को सक्रिय करता है; श्लेष्मा आमाशय भित्ति की रक्षा करती है।',
    absorptionEn: 'Absorbs water, simple sugars, and alcohol; Intrinsic Factor enables Vitamin B₁₂ uptake.',
    absorptionHi: 'जल, सरल शर्करा का आंशिक अवशोषण तथा विटामिन B₁₂ हेतु इंट्रिंसिक फैक्टर का स्राव।',
    bolusPos: [232, 168],
  },
  {
    id: 'small-intestine',
    step: 4,
    nameEn: 'Small Intestine (Duodenum, Jejunum, Ileum)',
    nameHi: 'छोटी आंत (ग्रहणी, जेजुनम, इलियम)',
    ph: '7.8 – 8.4',
    phValue: 8.0,
    phLabelEn: 'Alkaline (Bile + Bicarbonate)',
    phLabelHi: 'क्षारीय (पित्त व अग्नाशयी रस)',
    enzymesEn: 'Pancreatic Trypsin, Amylase, Lipase + Intestinal Maltase, Lactase, Sucrase + Liver Bile',
    enzymesHi: 'अग्नाशयी ट्रिप्सिन, एमाइलेज, लाइपेज + आंत्रीय रस + यकृत से पित्त रस (Bile)',
    functionEn: 'Primary site of COMPLETE digestion of carbohydrates (→ Glucose), proteins (→ Amino Acids), and emulsified fats (→ Fatty Acids + Glycerol).',
    functionHi: 'कार्बोहाइड्रेट (ग्लूकोज), प्रोटीन (अमीनो अम्ल) और वसा (वसीय अम्ल) का पूर्ण पाचन यहीं होता है।',
    absorptionEn: 'Millions of finger-like Villi & Microvilli absorb ~90% of digested nutrients into blood & lacteals.',
    absorptionHi: 'लाखों उंगली-समान रसांकुर (Villi) पचे हुए पोषक तत्वों को रक्त व लसीका में अवशोषित करते हैं।',
    bolusPos: [195, 244],
  },
  {
    id: 'large-intestine',
    step: 5,
    nameEn: 'Large Intestine (Colon & Rectum)',
    nameHi: 'बड़ी आंत (कोलन और मलाशय)',
    ph: '6.5 – 7.5',
    phValue: 7.0,
    phLabelEn: 'Near Neutral',
    phLabelHi: 'लगभग उदासीन',
    enzymesEn: 'No digestive enzymes; Beneficial Gut Bacteria synthesize Vitamin K & B-complex',
    enzymesHi: 'कोई पाचक एंजाइम नहीं; लाभकारी जीवाणु विटामिन K व B-कॉम्प्लेक्स बनाते हैं',
    functionEn: 'Reclaims remaining water, electrolytes, and minerals from undigested residue and compacts waste for egestion via Rectum.',
    functionHi: 'अपचित भोजन से शेष जल व खनिज लवणों का अवशोषण करती है और अपशिष्ट को मलाशय द्वारा बाहर निकालती है।',
    absorptionEn: 'Water, Na⁺/K⁺ electrolytes, and bacterial Vitamin K absorbed into bloodstream.',
    absorptionHi: 'जल, खनिज आयन और विटामिन K का अंतिम अवशोषण।',
    bolusPos: [130, 268],
  },
];

const DigestiveSystemSimulator: React.FC<{ lang: LabelLang }> = ({ lang }) => {
  const [activeId, setActiveId] = useState<DigestiveOrganId>('stomach');
  const activeIdx = DIGESTIVE_STAGES.findIndex((s) => s.id === activeId);
  const stage = DIGESTIVE_STAGES[activeIdx] ?? DIGESTIVE_STAGES[2];
  const isHi = lang === 'hi';

  const phPct = Math.min(100, Math.max(0, (stage.phValue / 14) * 100));

  return (
    <div className="space-y-4">
      {/* Step-by-Step Pathway Selector */}
      <div className="flex flex-wrap items-center gap-1.5">
        {DIGESTIVE_STAGES.map((s) => {
          const isSelected = s.id === activeId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isSelected
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-[#F8FAFC] dark:bg-[#0B1324] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-500'
              }`}
            >
              {s.step}. {isHi ? s.nameHi.split(' (')[0] : s.nameEn.split(' (')[0]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 3D-Style Interactive Digestive Tract SVG (6 cols) */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5">
          <svg
            viewBox="0 0 380 340"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Interactive 3D-style Human Digestive System pathway"
          >
            <defs>
              <radialGradient id="stomach3d" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FDBA74" />
                <stop offset="55%" stopColor="#EA580C" />
                <stop offset="100%" stopColor="#7C2D12" />
              </radialGradient>
              <linearGradient id="esoph3d" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="50%" stopColor="#FEF3C7" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
              <radialGradient id="smallInt3d" cx="45%" cy="40%" r="65%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="65%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#78350F" />
              </radialGradient>
              <linearGradient id="largeInt3d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="60%" stopColor="#BE123C" />
                <stop offset="100%" stopColor="#4C0519" />
              </linearGradient>
              <radialGradient id="liverBg" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#991B1B" />
                <stop offset="100%" stopColor="#450A0A" />
              </radialGradient>
            </defs>

            {/* Subtle Anatomical Reference: Liver (background right) */}
            <path
              d="M 118 140 C 138 122, 182 126, 198 144 C 184 166, 146 178, 122 174 C 110 166, 110 150, 118 140 Z"
              fill="url(#liverBg)"
              fillOpacity="0.55"
              stroke="#7F1D1D"
              strokeWidth="1"
            />
            <text x="148" y="156" textAnchor="middle" fontSize="8.5" fill="#FCA5A5" opacity="0.75">
              {isHi ? 'यकृत (Liver)' : 'Liver (Bile)'}
            </text>

            {/* 1. Mouth & Salivary Cavity */}
            <g className="cursor-pointer" onClick={() => setActiveId('mouth')}>
              <ellipse
                cx={188}
                cy={44}
                rx={36}
                ry={22}
                fill="#F43F5E"
                fillOpacity={activeId === 'mouth' ? 0.96 : 0.6}
                stroke={activeId === 'mouth' ? '#FDE047' : '#FDA4AF'}
                strokeWidth={activeId === 'mouth' ? 3 : 1.4}
              />
              <text x="234" y="48" fontSize="10" fontWeight="700" fill={activeId === 'mouth' ? '#FDE047' : '#E2E8F0'}>
                1. {isHi ? 'मुखगुहा' : 'Mouth'}
              </text>
            </g>

            {/* 2. Esophagus */}
            <g className="cursor-pointer" onClick={() => setActiveId('esophagus')}>
              <rect
                x={182}
                y={64}
                width={18}
                height={78}
                rx="8"
                fill="url(#esoph3d)"
                fillOpacity={activeId === 'esophagus' ? 1 : 0.65}
                stroke={activeId === 'esophagus' ? '#FDE047' : '#FDBA74'}
                strokeWidth={activeId === 'esophagus' ? 2.6 : 1.2}
              />
              <text x="210" y="108" fontSize="10" fontWeight="700" fill={activeId === 'esophagus' ? '#FDE047' : '#E2E8F0'}>
                2. {isHi ? 'ग्रासनली (Esophagus)' : 'Esophagus'}
              </text>
            </g>

            {/* 3. Stomach (J-Shaped 3D Shaded Organ) */}
            <g className="cursor-pointer" onClick={() => setActiveId('stomach')}>
              <path
                d="M 192 138 C 218 124, 266 138, 266 174 C 266 206, 224 214, 196 196 C 186 190, 186 172, 198 166 C 212 160, 214 148, 192 138 Z"
                fill="url(#stomach3d)"
                fillOpacity={activeId === 'stomach' ? 1 : 0.72}
                stroke={activeId === 'stomach' ? '#FDE047' : '#FDBA74'}
                strokeWidth={activeId === 'stomach' ? 3 : 1.4}
              />
              <text x="274" y="172" fontSize="10" fontWeight="700" fill={activeId === 'stomach' ? '#FDE047' : '#E2E8F0'}>
                3. {isHi ? 'आमाशय (Stomach)' : 'Stomach'}
              </text>
              <text x="274" y="185" fontSize="8.8" fill="#FDBA74">
                pH 1.5–2.0
              </text>
            </g>

            {/* 5. Large Intestine (Outer Colon Frame) */}
            <g className="cursor-pointer" onClick={() => setActiveId('large-intestine')}>
              <path
                d="M 122 296 L 122 218 Q 122 204 138 204 L 246 204 Q 262 204 262 220 L 262 288 Q 262 302 246 302 L 204 302 L 194 326"
                fill="none"
                stroke="url(#largeInt3d)"
                strokeWidth="20"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={activeId === 'large-intestine' ? 1 : 0.65}
              />
              {activeId === 'large-intestine' && (
                <path
                  d="M 122 296 L 122 218 Q 122 204 138 204 L 246 204 Q 262 204 262 220 L 262 288 Q 262 302 246 302 L 204 302 L 194 326"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
              )}
              <text x="16" y="254" fontSize="10" fontWeight="700" fill={activeId === 'large-intestine' ? '#FDE047' : '#E2E8F0'}>
                5. {isHi ? 'बड़ी आंत' : 'Large Intestine'}
              </text>
            </g>

            {/* 4. Small Intestine (Coiled Central Mass) */}
            <g className="cursor-pointer" onClick={() => setActiveId('small-intestine')}>
              <rect
                x={142}
                y={220}
                width={102}
                height={66}
                rx="22"
                fill="url(#smallInt3d)"
                fillOpacity={activeId === 'small-intestine' ? 1 : 0.72}
                stroke={activeId === 'small-intestine' ? '#FDE047' : '#FCD34D'}
                strokeWidth={activeId === 'small-intestine' ? 3 : 1.4}
              />
              {/* Coiled Tube Lines */}
              <path
                d="M 156 236 C 174 228, 212 228, 230 238 C 212 248, 174 248, 156 256 C 174 266, 212 266, 228 272"
                fill="none"
                stroke="#78350F"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <text x="276" y="256" fontSize="10" fontWeight="700" fill={activeId === 'small-intestine' ? '#FDE047' : '#E2E8F0'}>
                4. {isHi ? 'छोटी आंत' : 'Small Intestine'}
              </text>
            </g>

            {/* Active Food Bolus / Chyme Glow Marker */}
            <circle
              cx={stage.bolusPos[0]}
              cy={stage.bolusPos[1]}
              r="8.5"
              fill="#FDE047"
              fillOpacity="0.92"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Selected Organ Enzymes, pH Gauge & Function Panel (6 cols) */}
        <div className="lg:col-span-6 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                {isHi ? `चरण ${stage.step} / 5` : `Stage ${stage.step} of 5`}
              </div>
              <h4 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white mt-0.5">
                {isHi ? stage.nameHi : stage.nameEn}
              </h4>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-mono text-xs font-bold border border-amber-300/60 dark:border-amber-800">
              pH {stage.ph}
            </span>
          </div>

          {/* Visual pH Scale Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>{isHi ? 'pH स्तर (अम्लीय → क्षारीय)' : 'pH Environment Scale'}</span>
              <span>{isHi ? stage.phLabelHi : stage.phLabelEn}</span>
            </div>
            <div className="relative h-2.5 rounded-full bg-gradient-to-r from-rose-500 via-emerald-400 to-indigo-500">
              <span
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-900 shadow-sm"
                style={{ left: `${phPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>pH 0 (Acidic)</span>
              <span>pH 7 (Neutral)</span>
              <span>pH 14 (Alkaline)</span>
            </div>
          </div>

          {/* Digestive Enzymes & Function */}
          <div className="space-y-2.5 text-xs">
            <div className="rounded-lg bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-3">
              <div className="font-bold text-[#102A56] dark:text-white mb-0.5">
                {isHi ? 'प्रमुख पाचक एंजाइम और स्राव' : 'Key Digestive Enzymes & Secretions'}
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                {isHi ? stage.enzymesHi : stage.enzymesEn}
              </p>
            </div>

            <div className="rounded-lg bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-3">
              <div className="font-bold text-[#102A56] dark:text-white mb-0.5">
                {isHi ? 'पाचन प्रक्रिया व कार्य' : 'Digestive Process & Function'}
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                {isHi ? stage.functionHi : stage.functionEn}
              </p>
            </div>

            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 p-3 text-emerald-900 dark:text-emerald-200">
              <strong>{isHi ? 'अवशोषण / मुख्य परिणाम: ' : 'Absorption / Output: '}</strong>
              {isHi ? stage.absorptionHi : stage.absorptionEn}
            </div>
          </div>

          {/* Next Organ Button */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const next = DIGESTIVE_STAGES[(activeIdx + 1) % DIGESTIVE_STAGES.length];
                setActiveId(next.id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
            >
              <span>
                {isHi ? 'अगले अंग पर जाएं' : 'Next Organ in Pathway'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. LIMB JOINTS & MUSCLE MOVEMENT (ARM / LEG ANTAGONISTIC BIOMECHANICS)
 * ============================================================================ */

const LimbBiomechanicsSimulator: React.FC<{ lang: LabelLang }> = ({ lang }) => {
  const [limbMode, setLimbMode] = useState<'arm' | 'leg'>('arm');
  const [flexAngle, setFlexAngle] = useState<number>(65); // 10° extended -> 140° flexed
  const isHi = lang === 'hi';

  // Normalized flexion ratio in [0, 1]
  const flexRatio = (flexAngle - 10) / 130;
  // Arm: Flexing elbow contracts Biceps (agonist) & relaxes Triceps (antagonist)
  // Leg: Flexing knee contracts Hamstrings (agonist) & relaxes Quadriceps (antagonist)
  const flexorPct = Math.round(12 + flexRatio * 84);
  const extensorPct = Math.round(96 - flexRatio * 84);

  // Articulated Limb Coordinates in SVG (Elbow / Knee joint pivot at (220, 210))
  const pivotX = 215;
  const pivotY = 205;
  const upperStartX = 115;
  const upperStartY = 62;
  const lowerLen = 148;

  // Compute forearm / lower-leg endpoint angle
  // At 10° (nearly straight), lower limb extends down-right; at 140° (flexed), curls up toward shoulder/hip
  const baseUpperAngle = Math.atan2(pivotY - upperStartY, pivotX - upperStartX); // ~55°
  const lowerAngle =
    limbMode === 'arm'
      ? baseUpperAngle - (flexAngle * Math.PI) / 180
      : baseUpperAngle + (flexAngle * Math.PI) / 180;

  const wristX = pivotX + Math.cos(lowerAngle) * lowerLen;
  const wristY = pivotY + Math.sin(lowerAngle) * lowerLen;

  // Muscle belly bulge radii & tendon attachment points
  const attachX = pivotX + Math.cos(lowerAngle) * 38;
  const attachY = pivotY + Math.sin(lowerAngle) * 38;

  const flexorBulge = 16 + flexRatio * 14;
  const extensorBulge = 24 - flexRatio * 10;

  const agonistName =
    limbMode === 'arm'
      ? isHi
        ? 'बाइसेप्स (Biceps Brachii)'
        : 'Biceps Brachii (Flexor)'
      : isHi
        ? 'हैमस्ट्रिंग (Hamstrings)'
        : 'Hamstrings (Knee Flexor)';

  const antagonistName =
    limbMode === 'arm'
      ? isHi
        ? 'ट्राइसेप्स (Triceps Brachii)'
        : 'Triceps Brachii (Extensor)'
      : isHi
        ? 'क्वाड्रिसेप्स (Quadriceps)'
        : 'Quadriceps Femoris (Extensor)';

  return (
    <div className="space-y-4">
      {/* Limb Mode + Angle Slider */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLimbMode('arm')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                limbMode === 'arm'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isHi ? 'बांह: कोहनी का जोड़ (Biceps / Triceps)' : 'Arm: Elbow Joint (Biceps / Triceps)'}
            </button>
            <button
              type="button"
              onClick={() => setLimbMode('leg')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                limbMode === 'leg'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isHi ? 'पैर: घुटने का जोड़ (Quadriceps / Hamstrings)' : 'Leg: Knee Joint (Quad / Hamstring)'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { label: isHi ? 'सीधा (15°)' : 'Extended (15°)', val: 15 },
              { label: isHi ? 'मध्य (75°)' : 'Mid (75°)', val: 75 },
              { label: isHi ? 'मुड़ा (135°)' : 'Flexed (135°)', val: 135 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setFlexAngle(p.val)}
                className="px-2 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            <span>{isHi ? 'जोड़ का मोड़ कोण (Flexion Angle Slider)' : 'Joint Flexion Angle Slider'}</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
              {flexAngle}°
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={140}
            step={1}
            value={flexAngle}
            onChange={(e) => setFlexAngle(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </div>
      </div>

      {/* Main 2-Zone Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 3D-Style Skeletal & Muscle SVG (7 cols) */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5">
          <svg
            viewBox="0 0 460 320"
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`Interactive ${limbMode} skeletal joint and antagonistic muscle movement simulator`}
          >
            <defs>
              <linearGradient id="bone3d" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="55%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#64748B" />
              </linearGradient>
              <radialGradient id="muscleActive3d" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="60%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#7F1D1D" />
              </radialGradient>
              <radialGradient id="muscleRelax3d" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FCA5A5" stopOpacity="0.65" />
                <stop offset="70%" stopColor="#991B1B" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#450A0A" stopOpacity="0.7" />
              </radialGradient>
            </defs>

            {/* Upper Anchor Joint (Shoulder / Hip) */}
            <circle cx={upperStartX} cy={upperStartY} r="18" fill="url(#bone3d)" stroke="#94A3B8" strokeWidth="2" />

            {/* Upper Bone (Humerus / Femur) */}
            <line
              x1={upperStartX}
              y1={upperStartY}
              x2={pivotX}
              y2={pivotY}
              stroke="url(#bone3d)"
              strokeWidth="18"
              strokeLinecap="round"
            />

            {/* Lower Bone (Radius-Ulna / Tibia-Fibula) */}
            <line
              x1={pivotX}
              y1={pivotY}
              x2={wristX}
              y2={wristY}
              stroke="url(#bone3d)"
              strokeWidth="15"
              strokeLinecap="round"
            />
            {/* Hand / Foot End Cap */}
            <circle cx={wristX} cy={wristY} r="12" fill="url(#bone3d)" stroke="#94A3B8" strokeWidth="1.5" />

            {/* Hinge Joint Capsule (Elbow / Knee) */}
            <circle cx={pivotX} cy={pivotY} r="16" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
            <circle cx={pivotX} cy={pivotY} r="6" fill="#38BDF8" />

            {/* Anterior Muscle (Biceps in Arm / Quadriceps in Leg) */}
            <path
              d={
                limbMode === 'arm'
                  ? `M ${upperStartX + 12} ${upperStartY - 2} Q ${192 + flexRatio * 14} ${112 - flexorBulge * 0.7} ${attachX} ${attachY} Q ${162} ${138} ${upperStartX + 12} ${upperStartY - 2} Z`
                  : `M ${upperStartX + 12} ${upperStartY - 2} Q ${196 + (1 - flexRatio) * 14} ${112 - extensorBulge * 0.6} ${pivotX + 14} ${pivotY - 10} Q ${166} ${138} ${upperStartX + 12} ${upperStartY - 2} Z`
              }
              fill={
                (limbMode === 'arm' ? flexRatio > 0.45 : flexRatio < 0.55)
                  ? 'url(#muscleActive3d)'
                  : 'url(#muscleRelax3d)'
              }
              stroke="#FECDD3"
              strokeWidth="1.5"
            />

            {/* Posterior Muscle (Triceps in Arm / Hamstrings in Leg) */}
            <path
              d={
                limbMode === 'arm'
                  ? `M ${upperStartX - 10} ${upperStartY + 12} Q ${132 - extensorBulge * 0.6} ${148} ${pivotX - 14} ${pivotY + 6} Q ${162} ${150} ${upperStartX - 10} ${upperStartY + 12} Z`
                  : `M ${upperStartX - 10} ${upperStartY + 12} Q ${132 - flexorBulge * 0.7} ${148} ${attachX} ${attachY} Q ${162} ${150} ${upperStartX - 10} ${upperStartY + 12} Z`
              }
              fill={
                (limbMode === 'arm' ? flexRatio < 0.55 : flexRatio > 0.45)
                  ? 'url(#muscleActive3d)'
                  : 'url(#muscleRelax3d)'
              }
              stroke="#FECDD3"
              strokeWidth="1.5"
            />

            {/* Angle Arc Label */}
            <text x={pivotX + 22} y={pivotY + 26} fontSize="11" fontWeight="700" fill="#38BDF8" className="font-mono">
              {flexAngle}° {isHi ? 'कब्ज़ा जोड़' : 'Hinge Joint'}
            </text>

            {/* Clear Bilingual Labels */}
            <text x="16" y="34" fontSize="10.5" fontWeight="700" fill="#E2E8F0">
              {limbMode === 'arm'
                ? isHi
                  ? 'ह्यूमरस अस्थि (Humerus)'
                  : 'Humerus (Upper Arm Bone)'
                : isHi
                  ? 'फीमर अस्थि (Femur)'
                  : 'Femur (Thigh Bone)'}
            </text>

            <text x="236" y="96" fontSize="10.5" fontWeight="700" fill="#FDA4AF">
              {limbMode === 'arm'
                ? isHi
                  ? `बाइसेप्स (${flexorPct}% संकुचन)`
                  : `Biceps (${flexorPct}% Active)`
                : isHi
                  ? `क्वाड्रिसेप्स (${extensorPct}% संकुचन)`
                  : `Quadriceps (${extensorPct}% Active)`}
            </text>

            <text x="16" y="196" fontSize="10.5" fontWeight="700" fill="#FDBA74">
              {limbMode === 'arm'
                ? isHi
                  ? `ट्राइसेप्स (${extensorPct}%)`
                  : `Triceps (${extensorPct}%)`
                : isHi
                  ? `हैमस्ट्रिंग (${flexorPct}%)`
                  : `Hamstrings (${flexorPct}%)`}
            </text>

            <text x={Math.min(350, Math.max(20, wristX - 24))} y={Math.min(308, wristY + 28)} fontSize="10" fontWeight="700" fill="#CBD5E1">
              {limbMode === 'arm'
                ? isHi
                  ? 'रेडियस व अल्ना'
                  : 'Radius & Ulna'
                : isHi
                  ? 'टिबिया व फिबुला'
                  : 'Tibia & Fibula'}
            </text>
          </svg>
        </div>

        {/* Live Antagonistic Muscle Force Readout (5 cols) */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
            <h4 className="font-display font-bold text-sm text-[#102A56] dark:text-white">
              {isHi ? 'विपरीत पेशी युग्म गतिविधि (Live Tension)' : 'Antagonistic Muscle Pair Tension'}
            </h4>

            {/* Flexor Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-rose-600 dark:text-rose-400">{agonistName}</span>
                <span className="font-mono text-slate-700 dark:text-slate-200">
                  {flexorPct}% · {flexorPct >= 55 ? (isHi ? 'संकुचित (Contracted)' : 'Contracting') : isHi ? 'शिथिल (Relaxed)' : 'Relaxing'}
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-red-600 transition-all duration-150"
                  style={{ width: `${flexorPct}%` }}
                />
              </div>
            </div>

            {/* Extensor Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-amber-600 dark:text-amber-400">{antagonistName}</span>
                <span className="font-mono text-slate-700 dark:text-slate-200">
                  {extensorPct}% · {extensorPct >= 55 ? (isHi ? 'संकुचित (Contracted)' : 'Contracting') : isHi ? 'शिथिल (Relaxed)' : 'Relaxing'}
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-150"
                  style={{ width: `${extensorPct}%` }}
                />
              </div>
            </div>

            {/* Movement Phase Callout */}
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 p-3 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
              <strong>
                {flexAngle > 80
                  ? isHi
                    ? 'अवस्था: फ्लेक्सन (मोड़ना) — '
                    : 'Phase: Flexion (Bending) — '
                  : flexAngle < 40
                    ? isHi
                      ? 'अवस्था: एक्सटेंशन (सीधा करना) — '
                      : 'Phase: Extension (Straightening) — '
                    : isHi
                      ? 'अवस्था: संतुलित मध्य स्थिति — '
                      : 'Phase: Balanced Mid-Range — '}
              </strong>
              {limbMode === 'arm'
                ? flexAngle > 80
                  ? isHi
                    ? 'बाइसेप्स छोटी व मोटी होकर रेडियस अस्थि को ऊपर खींचती है जबकि ट्राइसेप्स शिथिल होती है।'
                    : 'Biceps shortens & bulges to pull the radius upward while Triceps lengthens and relaxes.'
                  : isHi
                    ? 'ट्राइसेप्स संकुचित होकर अल्ना को खींचती है जिससे बांह सीधी होती है, और बाइसेप्स शिथिल हो जाती है।'
                    : 'Triceps contracts to pull the ulna straight while Biceps lengthens and relaxes.'
                : flexAngle > 80
                  ? isHi
                    ? 'हैमस्ट्रिंग संकुचित होकर निचले पैर को पीछे मोड़ती है जबकि क्वाड्रिसेप्स शिथिल होती है।'
                    : 'Hamstrings contract to bend the knee backward while Quadriceps relaxes.'
                  : isHi
                    ? 'क्वाड्रिसेप्स संकुचित होकर टिबिया को सीधा करती है जबकि हैमस्ट्रिंग शिथिल होती है।'
                    : 'Quadriceps contracts to straighten the leg at the knee while Hamstrings relax.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * UNIFIED HUMAN BODY & ORGAN PROCESSES HUB (Reusable in Biology + Charts & Diagrams)
 * ============================================================================ */

interface HumanAnatomyHubProps {
  siteLanguage?: UILanguage;
  initialSimulatorId?: AnatomySimulatorId | null;
  hiddenItemIds?: string[];
  registerStepBack?: (fn: (() => boolean) | null) => void;
}

export const HumanAnatomyHub: React.FC<HumanAnatomyHubProps> = ({
  siteLanguage = 'en',
  initialSimulatorId = null,
  hiddenItemIds = [],
  registerStepBack,
}) => {
  const hiddenSet = new Set(hiddenItemIds);
  const visibleAnatomyCards = HUMAN_ANATOMY_CARDS.filter((card) => !hiddenSet.has(card.id));

  const [selectedSimId, setSelectedSimId] = useState<AnatomySimulatorId | null>(
    () =>
      initialSimulatorId && visibleAnatomyCards.some((c) => c.id === initialSimulatorId)
        ? initialSimulatorId
        : null
  );
  const [labelLang, setLabelLang] = useState<LabelLang>(siteLanguage === 'hi' ? 'hi' : 'en');

  // Keep in sync whenever user switches site-wide language to Hindi or English
  useEffect(() => {
    setLabelLang(siteLanguage === 'hi' ? 'hi' : 'en');
  }, [siteLanguage]);

  // Clear selection if an admin hides the currently open model
  useEffect(() => {
    if (
      selectedSimId &&
      !visibleAnatomyCards.some((card) => card.id === selectedSimId)
    ) {
      setSelectedSimId(null);
    }
  }, [visibleAnatomyCards, selectedSimId]);

  useEffect(() => {
    if (!registerStepBack) return;
    registerStepBack(() => {
      if (selectedSimId) {
        setSelectedSimId(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return true;
      }
      return false;
    });
    return () => registerStepBack(null);
  }, [registerStepBack, selectedSimId]);

  const isHi = labelLang === 'hi';

  if (visibleAnatomyCards.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
        <p className="font-display font-bold text-sm sm:text-base text-[#102A56] dark:text-white">
          {isHi
            ? 'मानव शरीर और अंग सिमुलेटर अभी उपलब्ध नहीं हैं।'
            : 'No anatomy simulators are currently available.'}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isHi
            ? 'कृपया अन्य विज्ञान और डायग्राम श्रेणियाँ देखें।'
            : 'Please explore other science and diagram sections.'}
        </p>
      </div>
    );
  }

  const activeCard = selectedSimId
    ? visibleAnatomyCards.find((c) => c.id === selectedSimId) ?? null
    : null;

  if (!activeCard) {
    return (
      <div className={COMPACT_GRID_2COL}>
        {visibleAnatomyCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setSelectedSimId(card.id);
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              }}
              className={compactCardClass(false)}
            >
              <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                <span className={compactIconBoxClass(false, card.accent)}>
                  <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                </span>
                <span className={compactCountClass(false)}>
                  {isHi ? card.badgeHi : card.badgeEn}
                </span>
              </div>
              <h3 className="font-display font-bold text-[13px] sm:text-sm leading-snug line-clamp-1">
                {isHi ? card.titleHi : card.titleEn}
              </h3>
              <p className={compactSubtitleClass(false)}>
                {isHi ? card.subtitleHi : card.subtitleEn}
              </p>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-5">
      {/* Header + Back to Organ Cards + Hindi / English Label Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="space-y-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              setSelectedSimId(null);
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
            className={COMPACT_BACK_BTN_CLASS}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>{isHi ? 'सभी अंग सिमुलेटर' : 'All Organ Labs'}</span>
          </button>
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
              {isHi ? activeCard.titleHi : activeCard.titleEn}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {isHi ? activeCard.subtitleHi : activeCard.subtitleEn}
            </p>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-700 shrink-0"
          role="group"
          aria-label="Toggle simulator label language"
        >
          <Languages className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] ml-1.5 mr-0.5" />
          <button
            type="button"
            onClick={() => setLabelLang('en')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              labelLang === 'en'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLabelLang('hi')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              labelLang === 'hi'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Active Interactive 3D-Style Organ Simulator */}
      {activeCard.id === 'heart-ecg' && <HeartEcgSimulator lang={labelLang} />}
      {activeCard.id === 'lungs-breathing' && <LungsBreathingSimulator lang={labelLang} />}
      {activeCard.id === 'digestive-stomach' && <DigestiveSystemSimulator lang={labelLang} />}
      {activeCard.id === 'limb-biomechanics' && <LimbBiomechanicsSimulator lang={labelLang} />}

      {/* Clean Study Summary Box (School Class 9–12 & NEET / Competitive Exams) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-[#2563EB] dark:text-[#60A5FA]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {isHi ? 'स्कूल अध्ययन सारांश (कक्षा 9–12 · NCERT)' : 'School Study Summary (Class 9–12 · NCERT)'}
            </span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {isHi ? activeCard.schoolSummaryHi : activeCard.schoolSummaryEn}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-emerald-600 dark:text-emerald-400">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>
              {isHi ? 'NEET व प्रतियोगी परीक्षा नोट्स' : 'NEET & Competitive Exam Key Points'}
            </span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {isHi ? activeCard.neetSummaryHi : activeCard.neetSummaryEn}
          </p>
        </div>
      </div>
    </div>
  );
};
