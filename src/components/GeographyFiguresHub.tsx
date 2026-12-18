import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CloudRain,
  Download,
  ExternalLink,
  Globe2,
  Info,
  Layers,
  Map as MapIcon,
  Mountain,
  Users,
} from 'lucide-react';
import {
  GraphPlotterTemplateId,
  InteractiveGraphItem,
  MaterialSection,
  StudyMaterial,
  StudyMotiveId,
} from '../types';
import { downloadBrandedChapterPdf } from '../utils/pdfExport';
import { isSafeHttpUrl } from '../utils/urlHelpers';
import { Model3dViewer } from './Model3dViewer';

export const GEOGRAPHY_PLOTTER_TEMPLATES: {
  id: GraphPlotterTemplateId;
  label: string;
  kind: 'interactive-graph' | 'figure-diagram';
}[] = [
  {
    id: 'custom-figure',
    label: 'Custom Map / Figure / Diagram (Web Viewer + Branded PDF)',
    kind: 'figure-diagram',
  },
  {
    id: 'climograph',
    label: 'Climograph (Monthly Temperature & Rainfall Graph)',
    kind: 'interactive-graph',
  },
  {
    id: 'population-pyramid',
    label: 'Population Pyramid (Age-Sex Structure Simulator)',
    kind: 'interactive-graph',
  },
  {
    id: 'atmosphere-layers',
    label: 'Layers of the Atmosphere (Altitude & Temp Profile)',
    kind: 'figure-diagram',
  },
  {
    id: 'earth-interior',
    label: 'Interior Structure of the Earth (Crust to Inner Core)',
    kind: 'figure-diagram',
  },
  {
    id: 'rock-cycle-tectonics',
    label: 'The Rock Cycle & Plate Tectonics Diagram',
    kind: 'figure-diagram',
  },
];

export const BUILTIN_GEOGRAPHY_ITEMS: InteractiveGraphItem[] = [
  {
    id: 'geo-climograph',
    title: 'Climograph (Temperature & Rainfall Graph)',
    subtitle: 'Compare Tropical Monsoon, Desert, Tundra & Temperate monthly climate curves',
    destination: 'geography-charts',
    studyMotive: 'all',
    figureKind: 'interactive-graph',
    plotterPreset: 'climograph',
    formulaLabel: 'Temp (°C Line) + Rainfall (mm Bars)',
    keyPoints: [
      'Dual-axis chart: Blue vertical bars represent monthly precipitation (mm); Red line represents mean monthly temperature (°C)',
      'Tropical Monsoon (Am/Aw): Sharp June–September rainfall peak with high annual temperature',
      'Hot Desert (BWh): Negligible rainfall (<250 mm/yr) and wide diurnal/annual temperature range',
      'Arctic Tundra (ET): Sub-zero winters, short cool summers (<10°C), low precipitation',
      'Temperate Maritime (Cfb): Even year-round rainfall with mild winters and cool summers',
    ],
    generalNote:
      'A climograph combines monthly precipitation bars and a monthly mean temperature line on a single 12-month chart, allowing rapid identification of Köppen climate zones, hemisphere seasonality, and monsoon intensity.',
    schoolNote:
      'NCERT Class 9 & 11 Geography: Look for the July peak in rainfall for Indian Monsoon (Northern Hemisphere summer). A flat high-temperature line with a dramatic June–September rainfall surge indicates Tropical Monsoon climate.',
    collegeNote:
      'BA/B.Sc Climatology: Use Köppen-Geiger thresholds directly from the climograph — e.g., every month ≥ 18°C defines Group A (Tropical), warmest month < 10°C defines Group E (Polar/Tundra), and precipitation vs potential evapotranspiration defines Group B (Arid).',
    competitiveNote:
      'UPSC Prelims & SSC High-Yield: Identify hemisphere by temperature curve (peak in June–July = Northern Hemisphere; peak in Dec–Jan = Southern Hemisphere). Mediterranean climate shows a distinctive inverse pattern: dry hot summer and wet mild winter.',
  },
  {
    id: 'geo-population-pyramid',
    title: 'Population Pyramid (Age-Sex Structure)',
    subtitle: 'Compare Expanding, Stationary & Contracting demographic structures interactively',
    destination: 'geography-charts',
    studyMotive: 'all',
    figureKind: 'interactive-graph',
    plotterPreset: 'population-pyramid',
    formulaLabel: 'Male (%) ◀ Age Cohorts ▶ Female (%)',
    keyPoints: [
      'Horizontal bars plot Male share (left) and Female share (right) across 10-year age cohorts',
      'Expanding (Triangular) Pyramid: High birth rate, broad young base, rapid population growth',
      'Stationary (Bell/Column) Pyramid: Falling fertility, large working-age bulge (Demographic Dividend)',
      'Contracting (Urn/Inverted) Pyramid: Sub-replacement fertility (<2.1 TFR), aging population & rising old-age dependency',
      'Dependency Ratio = [(Pop 0–19 + Pop 60+) / Working Age 20–59] × 100',
    ],
    generalNote:
      'An age-sex pyramid visualizes a country’s demographic history, fertility trends, life expectancy, and future labor-force trajectory across the Demographic Transition Model (DTM).',
    schoolNote:
      'NCERT Class 12 Human Geography (Ch. 3 Population Composition): Learn the three classic shapes — Expanding (Nigeria/Kenya), Constant/Stationary (Australia/Transitioning India), and Declining/Contracting (Japan).',
    collegeNote:
      'Demography & Population Geography: Analyze Total Fertility Rate (TFR), cohort momentum, and the window of Demographic Dividend when the 20–59 working-age cohort exceeds 60% of total population.',
    competitiveNote:
      'UPSC GS-1 & Prelims Favorite: India currently exhibits a narrowing base (TFR ~2.0 as per NFHS-5) and a wide working-age bulge — maximizing its demographic dividend window up to ~2045–2050, whereas Japan faces acute shrinking workforce pressure.',
  },
  {
    id: 'geo-atmosphere-layers',
    title: 'Layers of the Atmosphere',
    subtitle: 'Troposphere to Exosphere with altitude bands, pauses & temperature zig-zag profile',
    destination: 'geography-charts',
    studyMotive: 'all',
    figureKind: 'figure-diagram',
    plotterPreset: 'atmosphere-layers',
    formulaLabel: '0 km → 1000+ km · 5 Thermal Layers',
    keyPoints: [
      'Troposphere (0–12 km): Contains ~75% atmospheric mass & all weather; temperature drops at Normal Lapse Rate (6.5°C/km)',
      'Stratosphere (12–50 km): Houses the Ozone Layer (O₃, ~20–35 km) absorbing UV rays; temperature rises with height',
      'Mesosphere (50–80 km): Coldest atmospheric layer (down to -90°C at Mesopause); meteors burn up here',
      'Thermosphere / Ionosphere (80–700 km): Reflects radio waves, hosts Auroras & International Space Station (ISS)',
      'Exosphere (700–10,000 km): Ultra-thin Hydrogen/Helium layer merging gradually into interplanetary space',
    ],
    generalNote:
      'Earth’s atmosphere is stratified into five main thermal layers separated by boundary zones (Tropopause, Stratopause, Mesopause) where temperature inversion reverses the vertical temperature gradient.',
    schoolNote:
      'NCERT Class 11 Fundamentals of Physical Geography (Ch. 8): Note that Troposphere height is greater at the Equator (~18 km due to strong convection currents) and lower at the Poles (~8 km).',
    collegeNote:
      'Atmospheric Science: Differentiate Homosphere (uniform gas mixing up to ~80–90 km: N₂ 78%, O₂ 21%, Ar 0.93%, CO₂ 0.04%) from Heterosphere (gravitationally layered molecular & atomic strata above 90 km).',
    competitiveNote:
      'UPSC / SSC Repeated MCQ Facts: Commercial jet aircraft cruise in the lower Stratosphere to avoid tropospheric turbulence; Radio communication uses the Ionosphere (D, E, F layers within Thermosphere); Ozone depletion occurs primarily in the polar Stratosphere.',
  },
  {
    id: 'geo-earth-interior',
    title: 'Interior Structure of the Earth',
    subtitle: 'Crust, Mantle, Outer Core & Inner Core with seismic discontinuities & depths',
    destination: 'geography-charts',
    studyMotive: 'all',
    figureKind: 'figure-diagram',
    plotterPreset: 'earth-interior',
    formulaLabel: 'Radius: 6,371 km · Moho & Gutenberg Boundaries',
    keyPoints: [
      'Crust (0–35 km): Thin brittle outermost shell — Continental (SiAl, granitic, ~35 km) & Oceanic (SiMa, basaltic, ~5–10 km)',
      'Mohorovičić (Moho) Discontinuity separates Crust from Mantle; Gutenberg separates Mantle from Outer Core',
      'Mantle (35–2,900 km): ~84% of Earth’s volume; Upper Mantle contains semi-molten Asthenosphere driving plate motion',
      'Outer Core (2,900–5,150 km): Liquid Iron–Nickel alloy; S-waves cannot pass through it, generating Earth’s magnetic field',
      'Inner Core (5,150–6,371 km): Solid Iron–Nickel sphere despite ~5,500°C heat due to immense overburden pressure',
    ],
    generalNote:
      'Seismic wave velocity changes (P-waves and S-waves) reveal Earth’s layered internal architecture, density jump from ~2.7 g/cm³ at the crust to ~13 g/cm³ at the inner core, and major thermal-compositional boundaries.',
    schoolNote:
      'NCERT Class 11 (Ch. 3 Interior of the Earth): Remember Lithosphere = Crust + uppermost solid Mantle (10–200 km thick). The Asthenosphere below it is the primary source of volcanic magma.',
    collegeNote:
      'Geophysics & Structural Geology: Memorize all five seismic discontinuities in order from surface downward — Conrad (Upper/Lower Crust), Moho (Crust/Mantle), Repetti (Upper/Lower Mantle), Gutenberg (Mantle/Outer Core), and Lehmann (Outer/Inner Core).',
    competitiveNote:
      'UPSC Prelims Classic Trap: S-waves disappear completely beyond 105° epicentral distance (proving Outer Core is liquid), whereas P-waves refract creating a P-wave shadow zone between 105° and 145°.',
  },
  {
    id: 'geo-rock-cycle-tectonics',
    title: 'The Rock Cycle & Plate Tectonics',
    subtitle: 'Igneous–Sedimentary–Metamorphic transformations & Convergent/Divergent/Transform plates',
    destination: 'geography-charts',
    studyMotive: 'all',
    figureKind: 'figure-diagram',
    plotterPreset: 'rock-cycle-tectonics',
    formulaLabel: '3 Rock Families · 3 Plate Boundary Types',
    keyPoints: [
      'Igneous (Primary) Rocks form from cooling Magma/Lava — Intrusive (Granite) & Extrusive (Basalt, e.g., Deccan Traps)',
      'Sedimentary Rocks form via Weathering, Deposition & Lithification — contain fossils & coal/petroleum (Sandstone, Limestone, Shale)',
      'Metamorphic Rocks form under intense Heat & Pressure without complete melting (Limestone → Marble, Shale → Slate, Granite → Gneiss)',
      'Convergent Boundaries destroy crust via subduction/collision (Himalayas, Andes, Mariana Trench)',
      'Divergent Boundaries create new oceanic crust (Mid-Atlantic Ridge, East African Rift); Transform Boundaries slide laterally (San Andreas Fault)',
    ],
    generalNote:
      'Earth’s lithosphere continuously recycles crustal materials through the Rock Cycle while convection currents in the asthenosphere drive tectonic plates along convergent, divergent, and transform margins.',
    schoolNote:
      'NCERT Class 7 & Class 11 Geography: Only Sedimentary rocks normally preserve fossils because intense magma heat (Igneous) or recrystallization pressure (Metamorphic) destroys organic remains.',
    collegeNote:
      'Geomorphology & Petrology: Link plate margins to rock genesis — Basaltic volcanism dominates Divergent mid-ocean ridges, Andesitic/Granitic batholiths & regional metamorphism dominate Convergent arcs.',
    competitiveNote:
      'UPSC GS-1 & CDS/CAPF Core: The Himalayas are a Continent–Continent Convergent collision (Indian Plate vs Eurasian Plate) with NO active volcanism, unlike Ocean–Continent subduction in the Andes or Ocean–Ocean island arcs in Japan.',
  },
];

// Detailed structured sections for Branded StudyGrid PDF export per built-in Geography item
const BUILTIN_GEO_PDF_SECTIONS: Record<string, MaterialSection[]> = {
  'geo-climograph': [
    {
      heading: '1. How to Read a Climograph',
      body: 'A climograph plots 12 months (January to December) along the horizontal X-axis. Vertical blue bars measured against the left Y-axis indicate monthly rainfall in millimetres (mm), while the continuous red curve measured against the right Y-axis plots mean monthly temperature in degrees Celsius (°C).',
      formula: 'Annual Temp Range = T(warmest month) − T(coldest month) | Annual Rainfall = Σ Monthly Rainfall',
    },
    {
      heading: '2. Four Major Global Climate Signatures',
      body: 'Tropical Monsoon (e.g., Mumbai): High year-round warmth (24–30°C) with >75% annual rainfall concentrated in June–September.\nHot Desert (e.g., Thar/Sahara): Annual rainfall under 250 mm with high summer peaks (>35°C) and steep annual range.\nArctic Tundra (e.g., Barrow): Sub-zero temperatures for 8–9 months, warmest month below 10°C, very low precipitation.\nTemperate Maritime (e.g., London): Mild winters (4–5°C), cool summers (17–18°C), and steady rainfall in every month.',
    },
    {
      heading: '3. Exam Interpretation Checklist',
      body: 'Q1: How do you identify Northern vs Southern Hemisphere from a climograph?\nA1: If the temperature line peaks in June–August, the station lies in the Northern Hemisphere; if it dips in June–August and peaks in December–January, it lies in the Southern Hemisphere.\nQ2: Which climate shows winter rainfall and dry summers?\nA2: Mediterranean Climate (Cs) — caused by shifting subtropical high-pressure belts in summer and westerly cyclones in winter.',
    },
  ],
  'geo-population-pyramid': [
    {
      heading: '1. Structure of an Age-Sex Pyramid',
      body: 'Population pyramids divide a population into 5-year or 10-year age cohorts stacked vertically from youngest (0–9 at base) to oldest (80+ at apex). Males are shown on the left side and females on the right side as percentages of total population.',
      formula: 'Dependency Ratio = [(Youth 0–19 + Elderly 60+) / Working Age 20–59] × 100',
    },
    {
      heading: '2. Comparing the Three Demographic Shapes',
      body: 'Expanding (Triangular): Very wide base reflecting high birth rates and rapid growth; narrow apex reflecting lower life expectancy (DTM Stage 2).\nStationary (Column/Bell): Moderate base and broad working-age middle; indicates stabilizing fertility near replacement level (TFR ~2.1) and high demographic dividend.\nContracting (Urn/Inverted): Narrower youth base than middle cohorts; reflects low fertility (<1.5 TFR), high life expectancy, and rising elderly care demand (e.g., Japan, Germany).',
    },
    {
      heading: '3. India & Competitive Exam Perspective',
      body: 'With India’s Total Fertility Rate stabilizing near 2.0 (NFHS-5), India’s pyramid is transitioning from triangular to bell-shaped. This creates a multi-decade Demographic Dividend window where the working-age share peaks — provided education, healthcare, and skilling keep pace.',
    },
  ],
  'geo-atmosphere-layers': [
    {
      heading: '1. Five Thermal Layers of Earth’s Atmosphere',
      body: 'Troposphere (0–12 km; 18 km at Equator, 8 km at Poles): All weather, clouds, and storms occur here; temperature falls with height at ~6.5°C/km (Normal Lapse Rate).\nStratosphere (12–50 km): Temperature rises with height due to UV absorption by the Ozone Layer (O₃); calm flying corridor for jetliners.\nMesosphere (50–80 km): Temperature drops steeply to -90°C (coldest atmospheric zone); incoming meteors burn up here.\nThermosphere / Ionosphere (80–700 km): Temperature rises sharply due to solar X-ray/UV ionization; reflects AM/shortwave radio signals and hosts Auroras & ISS.\nExosphere (700–10,000 km): Rarefied Hydrogen and Helium gases gradually fading into space.',
      formula: 'Normal Lapse Rate (Troposphere) ≈ −6.5°C per 1,000 m ascent',
    },
    {
      heading: '2. Atmospheric Pauses (Inversion Boundaries)',
      body: 'Tropopause (~12 km): Marks the lid on vertical convection and weather clouds.\nStratopause (~50 km): Temperature reaches ~0°C before cooling resumes in the Mesosphere.\nMesopause (~80–85 km): Coldest thermal boundary in Earth’s atmosphere (~−90°C).',
    },
  ],
  'geo-earth-interior': [
    {
      heading: '1. Compositional & Mechanical Layers',
      body: 'Crust (0–35 km, ~2.7–3.0 g/cm³): Continental crust is thick (~35–70 km under mountains) and granitic (SiAl); Oceanic crust is thin (~5–10 km) and basaltic (SiMa).\nMantle (35–2,900 km, ~3.4–5.5 g/cm³): Comprises ~84% of Earth’s volume; contains the plastic, partially molten Asthenosphere (100–400 km) over which rigid lithospheric plates glide.\nOuter Core (2,900–5,150 km, ~10–12 g/cm³): Liquid Iron–Nickel alloy; convective currents generate Earth’s protective geomagnetic field.\nInner Core (5,150–6,371 km, ~13 g/cm³): Solid Iron–Nickel core kept solid despite ~5,500°C heat by immense pressure.',
      formula: 'Earth Mean Radius = 6,371 km | Mean Density = 5.51 g/cm³',
    },
    {
      heading: '2. Five Seismic Discontinuities (Surface → Center)',
      body: '1) Conrad Discontinuity: Upper Crust / Lower Crust\n2) Mohorovičić (Moho) Discontinuity: Crust / Mantle\n3) Repetti Discontinuity: Upper Mantle / Lower Mantle\n4) Gutenberg Discontinuity: Lower Mantle / Outer Core (S-waves vanish here)\n5) Lehmann Discontinuity: Liquid Outer Core / Solid Inner Core',
    },
  ],
  'geo-rock-cycle-tectonics': [
    {
      heading: '1. The Three Rock Families & Transformations',
      body: 'Igneous Rocks (Primary): Solidified from magma/lava. Plutonic/Intrusive (Granite, Gabbro — coarse crystals) vs Volcanic/Extrusive (Basalt, Obsidian — fine crystals).\nSedimentary Rocks (Stratified): Weathering → Erosion → Deposition → Lithification. Often contain fossils, coal, and petroleum (Sandstone, Limestone, Shale).\nMetamorphic Rocks: Recrystallized by intense heat and pressure without melting (Limestone → Marble, Sandstone → Quartzite, Shale → Slate, Granite → Gneiss).',
    },
    {
      heading: '2. Plate Tectonics Boundary Types',
      body: 'Convergent (Destructive): Plates collide — Ocean-Continent forms trenches & volcanic arcs (Andes); Continent-Continent builds towering fold mountains (Himalayas).\nDivergent (Constructive): Plates pull apart as basaltic magma upwells — Mid-Atlantic Ridge, East African Rift Valley.\nTransform (Conservative): Plates slide horizontally past each other without creating or destroying crust — San Andreas Fault (frequent shallow earthquakes).',
    },
  ],
};

export function exportGeographyItemToBrandedPdf(
  item: InteractiveGraphItem,
  motiveLens: 'school' | 'college' | 'competitive'
): void {
  const builtinSections = BUILTIN_GEO_PDF_SECTIONS[item.id] ?? [];
  const motiveTitle =
    motiveLens === 'school'
      ? 'School Education Focus (Class 9–12 · NCERT & Boards)'
      : motiveLens === 'college'
        ? 'College & University Focus (BA / B.Sc Geography)'
        : 'Competitive Exam Focus (UPSC / SSC / State PCS)';

  const tailoredBody =
    motiveLens === 'school'
      ? item.schoolNote || item.generalNote || item.subtitle
      : motiveLens === 'college'
        ? item.collegeNote || item.generalNote || item.subtitle
        : item.competitiveNote || item.generalNote || item.subtitle;

  const sections: MaterialSection[] = [
    ...builtinSections,
    ...(builtinSections.length === 0 && item.generalNote
      ? [
          {
            heading: 'Concept Overview & Explanation',
            body: item.generalNote,
            formula: item.formulaLabel,
          },
        ]
      : []),
    {
      heading: motiveTitle,
      body: tailoredBody,
    },
  ];

  // Include other motive lenses as concise comparative reference if present
  const otherNotes: string[] = [];
  if (motiveLens !== 'school' && item.schoolNote) {
    otherNotes.push(`School / NCERT: ${item.schoolNote}`);
  }
  if (motiveLens !== 'college' && item.collegeNote) {
    otherNotes.push(`College & University: ${item.collegeNote}`);
  }
  if (motiveLens !== 'competitive' && item.competitiveNote) {
    otherNotes.push(`Competitive (UPSC / SSC): ${item.competitiveNote}`);
  }
  if (otherNotes.length > 0) {
    sections.push({
      heading: 'Multi-Level Revision Notes',
      body: otherNotes.join('\n\n'),
    });
  }

  const material: StudyMaterial = {
    id: `geo-pdf-${item.id}`,
    title: item.title,
    bookTitle: 'StudyGrid Geography Figures & Graphs',
    chapterTitle: item.title,
    category:
      motiveLens === 'college'
        ? 'College'
        : motiveLens === 'competitive'
          ? 'Govt Jobs'
          : 'School',
    scope: 'National',
    boardOrExam:
      motiveLens === 'school'
        ? 'NCERT / School Geography'
        : motiveLens === 'college'
          ? 'University Geography (BA / B.Sc)'
          : 'UPSC / SSC Geography',
    classLevel: 'N/A',
    medium: 'English',
    subject: 'Geography',
    resourceType: 'Notes',
    summary: item.subtitle,
    keyTopics: item.keyPoints && item.keyPoints.length > 0 ? item.keyPoints : [item.title],
    sections,
    diagramUrls:
      item.diagramImageUrl && isSafeHttpUrl(item.diagramImageUrl)
        ? [item.diagramImageUrl]
        : undefined,
    year: '2026',
    verifiedLabel: 'StudyGrid Geography Visual Guide',
    estimatedReadMin: 6,
  };

  downloadBrandedChapterPdf(material);
}

/* ============================================================================
 * 1. INTERACTIVE CLIMOGRAPH SIMULATOR (Temperature Line + Rainfall Bars)
 * ============================================================================ */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface ClimatePreset {
  id: 'monsoon' | 'desert' | 'tundra' | 'temperate';
  label: string;
  station: string;
  koppen: string;
  temps: number[]; // °C
  rain: number[]; // mm
  insight: string;
}

const CLIMATE_PRESETS: ClimatePreset[] = [
  {
    id: 'monsoon',
    label: 'Tropical Monsoon',
    station: 'Mumbai, India (19°N)',
    koppen: 'Am (Monsoon)',
    temps: [24, 25, 27, 29, 30.5, 29.5, 27.5, 27, 27.5, 28.5, 27.5, 25.5],
    rain: [3, 2, 1, 2, 18, 495, 760, 480, 315, 75, 16, 4],
    insight:
      'Strong Southwest Monsoon winds bring >85% of annual rainfall between June and September, while coastal proximity keeps temperatures warm (24–30.5°C) year-round.',
  },
  {
    id: 'desert',
    label: 'Hot Desert',
    station: 'Jaisalmer / Thar (27°N)',
    koppen: 'BWh (Arid Hot)',
    temps: [15.5, 18.5, 24.5, 30.5, 34.5, 35.5, 33, 31.5, 30.5, 27.5, 22, 16.5],
    rain: [4, 5, 4, 3, 9, 22, 62, 58, 24, 5, 2, 2],
    insight:
      'Subtropical high-pressure subsidence suppresses cloud cover, producing scorching summer highs, sparse annual rain (~200 mm), and a large annual temperature range (~20°C).',
  },
  {
    id: 'tundra',
    label: 'Arctic Tundra',
    station: 'Utqiaġvik / Barrow (71°N)',
    koppen: 'ET (Polar Tundra)',
    temps: [-25, -26, -24, -17, -6, 1.5, 4.5, 3.5, -0.5, -9, -18, -23],
    rain: [4, 4, 3, 4, 4, 9, 23, 26, 16, 11, 6, 4],
    insight:
      'High latitude causes polar night winters below −20°C and a brief summer barely above 0°C. Cold air holds very little moisture, keeping total precipitation desert-low (~114 mm).',
  },
  {
    id: 'temperate',
    label: 'Temperate Maritime',
    station: 'London, UK (51°N)',
    koppen: 'Cfb (Oceanic)',
    temps: [4.5, 5, 7.5, 10, 13.5, 16.5, 18.5, 18, 15.5, 11.5, 7.5, 5],
    rain: [55, 41, 42, 44, 49, 45, 45, 50, 49, 69, 59, 55],
    insight:
      'Westerlies and the warm North Atlantic Drift moderate winter cold and summer heat while delivering steady cyclonic rainfall across all 12 months (~603 mm/yr).',
  },
];

const ClimographSim: React.FC = () => {
  const [presetId, setPresetId] = useState<ClimatePreset['id']>('monsoon');
  const [tempShift, setTempShift] = useState<number>(0);
  const [rainScalePct, setRainScalePct] = useState<number>(100);
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(6); // July default

  const preset = CLIMATE_PRESETS.find((p) => p.id === presetId) ?? CLIMATE_PRESETS[0];

  const adjustedTemps = useMemo(
    () => preset.temps.map((t) => Number((t + tempShift).toFixed(1))),
    [preset, tempShift]
  );
  const adjustedRain = useMemo(
    () => preset.rain.map((r) => Math.round((r * rainScalePct) / 100)),
    [preset, rainScalePct]
  );

  const stats = useMemo(() => {
    const totalRain = adjustedRain.reduce((s, v) => s + v, 0);
    const meanTemp = adjustedTemps.reduce((s, v) => s + v, 0) / 12;
    const maxTemp = Math.max(...adjustedTemps);
    const minTemp = Math.min(...adjustedTemps);
    let wetIdx = 0;
    adjustedRain.forEach((v, i) => {
      if (v > adjustedRain[wetIdx]) wetIdx = i;
    });
    return {
      totalRain,
      meanTemp: meanTemp.toFixed(1),
      tempRange: (maxTemp - minTemp).toFixed(1),
      wettestMonth: `${MONTHS[wetIdx]} (${adjustedRain[wetIdx]} mm)`,
    };
  }, [adjustedRain, adjustedTemps]);

  // SVG Coordinate Setup
  const W = 560;
  const H = 290;
  const padL = 48;
  const padR = 46;
  const padT = 26;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxRainAxis = useMemo(() => {
    const peak = Math.max(...adjustedRain, 100);
    if (peak <= 120) return 120;
    if (peak <= 250) return 250;
    if (peak <= 500) return 500;
    return Math.ceil(peak / 200) * 200;
  }, [adjustedRain]);

  const tempMinAxis = -30;
  const tempMaxAxis = 45;

  const xForMonth = (idx: number) => padL + ((idx + 0.5) / 12) * plotW;
  const yForRain = (mm: number) => padT + plotH - (Math.min(mm, maxRainAxis) / maxRainAxis) * plotH;
  const yForTemp = (deg: number) =>
    padT + plotH - ((Math.max(tempMinAxis, Math.min(tempMaxAxis, deg)) - tempMinAxis) / (tempMaxAxis - tempMinAxis)) * plotH;

  const tempPolyline = adjustedTemps
    .map((t, idx) => `${xForMonth(idx).toFixed(1)},${yForTemp(t).toFixed(1)}`)
    .join(' ');

  const barW = (plotW / 12) * 0.54;

  return (
    <div className="space-y-4">
      {/* Climate Selector Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {CLIMATE_PRESETS.map((c) => {
            const active = c.id === presetId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setPresetId(c.id);
                  setTempShift(0);
                  setRainScalePct(100);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-white dark:bg-[#0B1324] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {preset.station} · Köppen {preset.koppen}
        </span>
      </div>

      {/* Interactive Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3.5">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            <span>Temperature Shift (Altitude / Warming)</span>
            <span className="font-mono text-rose-600 dark:text-rose-400">
              {tempShift >= 0 ? `+${tempShift}°C` : `${tempShift}°C`}
            </span>
          </div>
          <input
            type="range"
            min={-5}
            max={5}
            step={0.5}
            value={tempShift}
            onChange={(e) => setTempShift(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            <span>Rainfall Intensity Multiplier</span>
            <span className="font-mono text-sky-600 dark:text-sky-400">{rainScalePct}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={150}
            step={10}
            value={rainScalePct}
            onChange={(e) => setRainScalePct(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
      </div>

      {/* Dual-Axis Climograph SVG */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-semibold">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400">
              <span className="w-3 h-3 rounded-xs bg-sky-500/80 inline-block" /> Rainfall (mm · Left Axis)
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <span className="w-3 h-0.5 bg-rose-500 inline-block" /> Temperature (°C · Right Axis)
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
            {MONTHS[activeMonthIdx]}: <strong>{adjustedTemps[activeMonthIdx]}°C</strong> ·{' '}
            <strong>{adjustedRain[activeMonthIdx]} mm</strong>
          </span>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Climograph for ${preset.label} showing monthly temperature and rainfall`}
        >
          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = padT + plotH * (1 - frac);
            const rainTick = Math.round(maxRainAxis * frac);
            const tempTick = Math.round(tempMinAxis + (tempMaxAxis - tempMinAxis) * frac);
            return (
              <g key={frac}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padL - 6}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  className="fill-sky-700 dark:fill-sky-400 font-mono"
                >
                  {rainTick}
                </text>
                <text
                  x={W - padR + 6}
                  y={y + 3.5}
                  textAnchor="start"
                  fontSize="10"
                  className="fill-rose-600 dark:fill-rose-400 font-mono"
                >
                  {tempTick}°
                </text>
              </g>
            );
          })}

          {/* 0°C Reference Line */}
          <line
            x1={padL}
            y1={yForTemp(0)}
            x2={W - padR}
            y2={yForTemp(0)}
            stroke="#F43F5E"
            strokeOpacity="0.45"
            strokeDasharray="4 4"
            strokeWidth="1.2"
          />

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#0284C7" strokeWidth="1.5" />
          <line x1={W - padR} y1={padT} x2={W - padR} y2={padT + plotH} stroke="#E11D48" strokeWidth="1.5" />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={W - padR}
            y2={padT + plotH}
            stroke="currentColor"
            className="text-slate-400 dark:text-slate-600"
            strokeWidth="1.5"
          />

          {/* Rainfall Bars */}
          {adjustedRain.map((mm, idx) => {
            const cx = xForMonth(idx);
            const yTop = yForRain(mm);
            const barH = Math.max(2, padT + plotH - yTop);
            const isSelected = idx === activeMonthIdx;
            return (
              <g
                key={MONTHS[idx]}
                className="cursor-pointer"
                onClick={() => setActiveMonthIdx(idx)}
              >
                <rect
                  x={cx - barW / 2}
                  y={yTop}
                  width={barW}
                  height={barH}
                  rx="3"
                  fill={isSelected ? '#0284C7' : '#38BDF8'}
                  fillOpacity={isSelected ? 0.92 : 0.7}
                />
                <text
                  x={cx}
                  y={padT + plotH + 17}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isSelected ? '700' : '500'}
                  className={
                    isSelected
                      ? 'fill-[#2563EB] dark:fill-[#60A5FA]'
                      : 'fill-slate-600 dark:fill-slate-400'
                  }
                >
                  {MONTHS[idx]}
                </text>
              </g>
            );
          })}

          {/* Temperature Curve */}
          <polyline
            fill="none"
            stroke="#EF4444"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={tempPolyline}
          />
          {adjustedTemps.map((deg, idx) => {
            const cx = xForMonth(idx);
            const cy = yForTemp(deg);
            const isSelected = idx === activeMonthIdx;
            return (
              <circle
                key={`t-${idx}`}
                cx={cx}
                cy={cy}
                r={isSelected ? 5.5 : 3.6}
                fill={isSelected ? '#DC2626' : '#FFFFFF'}
                stroke="#DC2626"
                strokeWidth="2"
                className="cursor-pointer"
                onClick={() => setActiveMonthIdx(idx)}
              />
            );
          })}

          {/* Axis Labels */}
          <text x={padL} y={14} fontSize="10" fontWeight="700" className="fill-sky-700 dark:fill-sky-400">
            Rain (mm)
          </text>
          <text
            x={W - padR}
            y={14}
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            className="fill-rose-600 dark:fill-rose-400"
          >
            Temp (°C)
          </text>
        </svg>
      </div>

      {/* Live Metrics & Insight */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Mean Annual Temp</div>
          <div className="font-mono font-bold text-sm text-[#102A56] dark:text-white mt-0.5">
            {stats.meanTemp}°C
          </div>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Annual Rainfall</div>
          <div className="font-mono font-bold text-sm text-sky-600 dark:text-sky-400 mt-0.5">
            {stats.totalRain} mm
          </div>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Annual Temp Range</div>
          <div className="font-mono font-bold text-sm text-rose-600 dark:text-rose-400 mt-0.5">
            {stats.tempRange}°C
          </div>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Wettest Month</div>
          <div className="font-mono font-bold text-sm text-[#0D9488] dark:text-[#2DD4BF] mt-0.5">
            {stats.wettestMonth}
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-900/50 rounded-xl px-3.5 py-2.5">
        <strong className="text-sky-800 dark:text-sky-300">{preset.label} Pattern:</strong> {preset.insight}
      </p>
    </div>
  );
};

/* ============================================================================
 * 2. INTERACTIVE POPULATION PYRAMID SIMULATOR (Age-Sex Structure)
 * ============================================================================ */

const AGE_COHORTS = ['0–9', '10–19', '20–29', '30–39', '40–49', '50–59', '60–69', '70–79', '80+'];

interface PyramidStage {
  id: 'expanding' | 'stationary' | 'contracting';
  label: string;
  dtmTag: string;
  examples: string;
  male: number[]; // relative weights from 0–9 up to 80+
  female: number[];
  summary: string;
}

const PYRAMID_STAGES: PyramidStage[] = [
  {
    id: 'expanding',
    label: 'Expanding (Developing)',
    dtmTag: 'DTM Stage 2 · Rapid Growth',
    examples: 'Sub-Saharan Africa · Early Developing Economies',
    male: [15.2, 12.6, 9.6, 6.8, 4.6, 2.9, 1.6, 0.8, 0.3],
    female: [14.8, 12.2, 9.5, 6.7, 4.7, 3.1, 1.8, 1.0, 0.4],
    summary:
      'Wide triangular base shows high birth rates and a young population; concave sides reflect high youth dependency and rapid future labor-force growth.',
  },
  {
    id: 'stationary',
    label: 'Stationary (Stabilizing)',
    dtmTag: 'DTM Stage 3–4 · Demographic Dividend',
    examples: 'India (Transitioning) · Brazil · USA',
    male: [7.6, 8.2, 8.9, 8.4, 7.2, 5.8, 4.0, 2.2, 0.9],
    female: [7.1, 7.6, 8.3, 8.1, 7.1, 5.9, 4.4, 2.7, 1.4],
    summary:
      'Declining fertility narrows the base while a thick 20–59 working-age waist creates a powerful Demographic Dividend with lower dependency ratios.',
  },
  {
    id: 'contracting',
    label: 'Contracting (Developed)',
    dtmTag: 'DTM Stage 5 · Aging Population',
    examples: 'Japan · Germany · South Korea',
    male: [3.6, 4.2, 5.1, 6.0, 7.4, 7.8, 6.9, 5.4, 3.1],
    female: [3.4, 4.0, 4.9, 5.8, 7.2, 7.7, 7.3, 6.4, 5.0],
    summary:
      'Urn-shaped pyramid with a narrow youth base (sub-replacement fertility < 2.1) and a broad elderly apex — driving workforce shortages and higher pension/healthcare costs.',
  },
];

const PopulationPyramidSim: React.FC = () => {
  const [stageId, setStageId] = useState<PyramidStage['id']>('expanding');
  const [fertilityFactor, setFertilityFactor] = useState<number>(1.0);

  const stage = PYRAMID_STAGES.find((s) => s.id === stageId) ?? PYRAMID_STAGES[0];

  const normalized = useMemo(() => {
    // Apply fertility shift primarily to younger cohorts (0–9, 10–19, 20–29)
    const weightForIdx = (idx: number) => {
      if (idx === 0) return fertilityFactor;
      if (idx === 1) return 1 + (fertilityFactor - 1) * 0.65;
      if (idx === 2) return 1 + (fertilityFactor - 1) * 0.25;
      return 1;
    };
    const rawM = stage.male.map((v, i) => v * weightForIdx(i));
    const rawF = stage.female.map((v, i) => v * weightForIdx(i));
    const total = rawM.reduce((a, b) => a + b, 0) + rawF.reduce((a, b) => a + b, 0);

    const malePct = rawM.map((v) => Number(((v / total) * 100).toFixed(1)));
    const femalePct = rawF.map((v) => Number(((v / total) * 100).toFixed(1)));

    const youngPct = malePct[0] + malePct[1] + femalePct[0] + femalePct[1];
    const workingPct =
      malePct[2] +
      malePct[3] +
      malePct[4] +
      malePct[5] +
      femalePct[2] +
      femalePct[3] +
      femalePct[4] +
      femalePct[5];
    const elderlyPct =
      malePct[6] + malePct[7] + malePct[8] + femalePct[6] + femalePct[7] + femalePct[8];
    const depRatio = workingPct > 0 ? ((youngPct + elderlyPct) / workingPct) * 100 : 0;

    return {
      malePct,
      femalePct,
      maxSide: Math.max(...malePct, ...femalePct, 12),
      youngPct: youngPct.toFixed(1),
      workingPct: workingPct.toFixed(1),
      elderlyPct: elderlyPct.toFixed(1),
      depRatio: depRatio.toFixed(0),
    };
  }, [stage, fertilityFactor]);

  const W = 560;
  const H = 290;
  const centerW = 54;
  const sideMaxW = (W - centerW - 60) / 2;
  const centerX = W / 2;
  const rowH = 24;
  const topY = 28;

  return (
    <div className="space-y-4">
      {/* Stage Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {PYRAMID_STAGES.map((s) => {
            const active = s.id === stageId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStageId(s.id);
                  setFertilityFactor(1.0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-white dark:bg-[#0B1324] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {stage.dtmTag}
        </span>
      </div>

      {/* Birth Rate / Fertility Slider */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
          <span>Fertility / Youth Base Adjustment (Watch Pyramid Shape Shift)</span>
          <span className="font-mono text-[#2563EB] dark:text-[#60A5FA]">
            {fertilityFactor.toFixed(2)}×
          </span>
        </div>
        <input
          type="range"
          min={0.65}
          max={1.35}
          step={0.05}
          value={fertilityFactor}
          onChange={(e) => setFertilityFactor(Number(e.target.value))}
          className="w-full accent-[#2563EB]"
        />
      </div>

      {/* SVG Population Pyramid */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Population Pyramid for ${stage.label}`}
        >
          {/* Headers */}
          <text x={centerX - centerW / 2 - 8} y={16} textAnchor="end" fontSize="11" fontWeight="700" className="fill-sky-700 dark:fill-sky-400">
            ◀ Male (% of Total)
          </text>
          <text x={centerX} y={16} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
            Age
          </text>
          <text x={centerX + centerW / 2 + 8} y={16} textAnchor="start" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
            Female (% of Total) ▶
          </text>

          {/* Cohorts rendered top (80+) to bottom (0–9) */}
          {[...AGE_COHORTS].reverse().map((label, revIdx) => {
            const cohortIdx = AGE_COHORTS.length - 1 - revIdx;
            const y = topY + revIdx * rowH;
            const mVal = normalized.malePct[cohortIdx];
            const fVal = normalized.femalePct[cohortIdx];
            const mWidth = (mVal / normalized.maxSide) * sideMaxW;
            const fWidth = (fVal / normalized.maxSide) * sideMaxW;
            const isWorking = cohortIdx >= 2 && cohortIdx <= 5;

            return (
              <g key={label}>
                {/* Male Bar (left) */}
                <rect
                  x={centerX - centerW / 2 - mWidth}
                  y={y + 2}
                  width={Math.max(2, mWidth)}
                  height={rowH - 6}
                  rx="3"
                  fill={isWorking ? '#2563EB' : '#38BDF8'}
                  fillOpacity={isWorking ? 0.88 : 0.72}
                />
                <text
                  x={centerX - centerW / 2 - mWidth - 5}
                  y={y + rowH / 2 + 2.5}
                  textAnchor="end"
                  fontSize="9.5"
                  className="fill-slate-600 dark:fill-slate-400 font-mono"
                >
                  {mVal}%
                </text>

                {/* Center Age Cohort Label */}
                <text
                  x={centerX}
                  y={y + rowH / 2 + 2.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isWorking ? '700' : '500'}
                  className={
                    isWorking
                      ? 'fill-[#102A56] dark:fill-white'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }
                >
                  {label}
                </text>

                {/* Female Bar (right) */}
                <rect
                  x={centerX + centerW / 2}
                  y={y + 2}
                  width={Math.max(2, fWidth)}
                  height={rowH - 6}
                  rx="3"
                  fill={isWorking ? '#E11D48' : '#FB7185'}
                  fillOpacity={isWorking ? 0.85 : 0.7}
                />
                <text
                  x={centerX + centerW / 2 + fWidth + 5}
                  y={y + rowH / 2 + 2.5}
                  textAnchor="start"
                  fontSize="9.5"
                  className="fill-slate-600 dark:fill-slate-400 font-mono"
                >
                  {fVal}%
                </text>
              </g>
            );
          })}

          {/* Legend footnote */}
          <text
            x={centerX}
            y={H - 10}
            textAnchor="middle"
            fontSize="10"
            className="fill-slate-500 dark:fill-slate-400"
          >
            Darker central bars highlight Working-Age Cohort (20–59 yrs) · Examples: {stage.examples}
          </text>
        </svg>
      </div>

      {/* Live Demographic Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Young (0–19 yrs)</div>
          <div className="font-mono font-bold text-sm text-sky-600 dark:text-sky-400 mt-0.5">
            {normalized.youngPct}%
          </div>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Working Age (20–59)</div>
          <div className="font-mono font-bold text-sm text-[#2563EB] dark:text-[#60A5FA] mt-0.5">
            {normalized.workingPct}%
          </div>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Elderly (60+ yrs)</div>
          <div className="font-mono font-bold text-sm text-rose-600 dark:text-rose-400 mt-0.5">
            {normalized.elderlyPct}%
          </div>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Dependency Ratio</div>
          <div className="font-mono font-bold text-sm text-[#0D9488] dark:text-[#2DD4BF] mt-0.5">
            {normalized.depRatio} / 100
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/50 rounded-xl px-3.5 py-2.5">
        <strong className="text-indigo-800 dark:text-indigo-300">{stage.label}:</strong> {stage.summary}
      </p>
    </div>
  );
};

/* ============================================================================
 * 3. STRUCTURED FIGURE: LAYERS OF THE ATMOSPHERE
 * ============================================================================ */

interface AtmosphereLayer {
  id: string;
  name: string;
  altitude: string;
  tempTrend: string;
  fill: string;
  y: number;
  h: number;
  phenomena: string;
  examFact: string;
}

const ATMOSPHERE_LAYERS: AtmosphereLayer[] = [
  {
    id: 'exosphere',
    name: 'Exosphere',
    altitude: '700 – 10,000 km',
    tempTrend: 'Ultra-thin gases merging into space',
    fill: '#0F172A',
    y: 16,
    h: 48,
    phenomena: 'Lightest gases (Hydrogen & Helium); polar-orbiting weather & communications satellites.',
    examFact: 'No sharp upper boundary — gradually fades into interplanetary vacuum.',
  },
  {
    id: 'thermosphere',
    name: 'Thermosphere (Ionosphere)',
    altitude: '80 – 700 km',
    tempTrend: 'Rises steeply (+500°C to +1500°C)',
    fill: '#1E3A8A',
    y: 64,
    h: 58,
    phenomena: 'Aurora Borealis/Australis, International Space Station (~400 km), and Ionosphere layers reflecting radio waves.',
    examFact: 'Contains electrically charged ions (D, E, F layers) essential for long-distance radio broadcasting.',
  },
  {
    id: 'mesosphere',
    name: 'Mesosphere',
    altitude: '50 – 80 km',
    tempTrend: 'Drops rapidly to −90°C (Coldest)',
    fill: '#1D4ED8',
    y: 122,
    h: 50,
    phenomena: 'Meteors (shooting stars) burn up due to atmospheric friction; noctilucent clouds form near Mesopause.',
    examFact: 'Mesopause (~80 km) is the coldest thermal boundary in Earth’s entire atmosphere.',
  },
  {
    id: 'stratosphere',
    name: 'Stratosphere (Ozone Layer)',
    altitude: '12 – 50 km',
    tempTrend: 'Rises from −56°C to ~0°C (UV Absorption)',
    fill: '#0284C7',
    y: 172,
    h: 56,
    phenomena: 'Houses the protective Ozone Layer (O₃, 20–35 km); virtually cloud-free ideal cruise altitude for commercial jets.',
    examFact: 'Temperature increases with altitude because Ozone absorbs harmful solar UV-B & UV-C radiation.',
  },
  {
    id: 'troposphere',
    name: 'Troposphere',
    altitude: '0 – 12 km (18 km Eq / 8 km Poles)',
    tempTrend: 'Drops at −6.5°C per km (Lapse Rate)',
    fill: '#38BDF8',
    y: 228,
    h: 56,
    phenomena: 'Contains ~75% of atmospheric mass and 99% of water vapor — clouds, rain, cyclones, and all weather occur here.',
    examFact: 'Thicker at the Equator (~18 km) than at the Poles (~8 km) due to intense tropical thermal convection.',
  },
];

const AtmosphereLayersFigure: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('stratosphere');
  const active = ATMOSPHERE_LAYERS.find((l) => l.id === selectedId) ?? ATMOSPHERE_LAYERS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5">
        <svg
          viewBox="0 0 500 305"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Interactive Layers of the Atmosphere diagram with temperature zig-zag curve"
        >
          {/* Layer Bands */}
          {ATMOSPHERE_LAYERS.map((layer) => {
            const isSelected = layer.id === selectedId;
            return (
              <g
                key={layer.id}
                className="cursor-pointer"
                onClick={() => setSelectedId(layer.id)}
              >
                <rect
                  x={14}
                  y={layer.y}
                  width={472}
                  height={layer.h}
                  fill={layer.fill}
                  fillOpacity={isSelected ? 0.98 : 0.72}
                  stroke={isSelected ? '#FBBF24' : '#334155'}
                  strokeWidth={isSelected ? 2.2 : 0.8}
                />
                {/* Ozone highlight strip inside Stratosphere */}
                {layer.id === 'stratosphere' && (
                  <rect
                    x={15}
                    y={layer.y + 18}
                    width={470}
                    height={16}
                    fill="#14B8A6"
                    fillOpacity="0.28"
                  />
                )}
                <text
                  x={28}
                  y={layer.y + 22}
                  fontSize="12"
                  fontWeight="700"
                  fill="#FFFFFF"
                >
                  {layer.name}
                </text>
                <text
                  x={28}
                  y={layer.y + 38}
                  fontSize="10"
                  fill="#E2E8F0"
                >
                  {layer.altitude}
                </text>
              </g>
            );
          })}

          {/* Earth Surface Strip */}
          <rect x={14} y={284} width={472} height={14} rx="3" fill="#15803D" />
          <text x={250} y={294} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DCFCE7">
            Earth’s Surface (Sea Level · 0 km · ~15°C)
          </text>

          {/* Pause Dashed Labels */}
          <text x={248} y={224} fontSize="9" fontWeight="600" fill="#FEF08A">
            — Tropopause (~12 km)
          </text>
          <text x={248} y={168} fontSize="9" fontWeight="600" fill="#FEF08A">
            — Stratopause (~50 km)
          </text>
          <text x={248} y={118} fontSize="9" fontWeight="600" fill="#FEF08A">
            — Mesopause (~80 km · −90°C)
          </text>

          {/* Temperature Profile Zig-Zag Overlay (right panel) */}
          <rect
            x={355}
            y={22}
            width={122}
            height={256}
            rx="6"
            fill="#020617"
            fillOpacity="0.45"
            stroke="#475569"
            strokeWidth="0.9"
          />
          <text x={416} y={36} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FDE047">
            Temp Profile (°C)
          </text>
          {/* Zig-zag curve: Surface 15°C -> Tropopause -56°C -> Stratopause 0°C -> Mesopause -90°C -> Thermosphere +1000°C */}
          <polyline
            fill="none"
            stroke="#F97316"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="434,274 392,226 424,172 372,122 462,64 468,44"
          />
          {[
            { x: 434, y: 274, lbl: '+15°' },
            { x: 392, y: 226, lbl: '−56°' },
            { x: 424, y: 172, lbl: '0°' },
            { x: 372, y: 122, lbl: '−90°' },
            { x: 462, y: 64, lbl: '+500°' },
          ].map((pt) => (
            <g key={pt.lbl}>
              <circle cx={pt.x} cy={pt.y} r="3.4" fill="#FDE047" stroke="#EA580C" strokeWidth="1.4" />
              <text
                x={pt.x > 420 ? pt.x - 6 : pt.x + 6}
                y={pt.y + 3}
                textAnchor={pt.x > 420 ? 'end' : 'start'}
                fontSize="8.5"
                fontWeight="700"
                fill="#FED7AA"
              >
                {pt.lbl}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Layer Details Panel */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {ATMOSPHERE_LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => setSelectedId(layer.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                layer.id === selectedId
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F8FAFC] dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
              }`}
            >
              {layer.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
            Selected Atmospheric Layer
          </div>
          <h4 className="font-display font-bold text-base text-[#102A56] dark:text-white">
            {active.name}
          </h4>
          <div className="grid grid-cols-1 gap-1.5 text-xs">
            <div className="text-slate-700 dark:text-slate-200">
              <strong>Altitude:</strong> {active.altitude}
            </div>
            <div className="text-slate-700 dark:text-slate-200">
              <strong>Temperature Trend:</strong> {active.tempTrend}
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {active.phenomena}
          </p>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-2.5 text-xs text-amber-900 dark:text-amber-200">
            <strong>Exam Note:</strong> {active.examFact}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. STRUCTURED FIGURE: INTERIOR STRUCTURE OF THE EARTH
 * ============================================================================ */

interface EarthLayerInfo {
  id: 'crust' | 'mantle' | 'outer-core' | 'inner-core';
  name: string;
  depth: string;
  composition: string;
  density: string;
  state: string;
  discontinuity: string;
  seismicNote: string;
}

const EARTH_LAYERS: EarthLayerInfo[] = [
  {
    id: 'crust',
    name: 'Crust (Lithospheric Shell)',
    depth: '0 – 35 km (5–10 km Oceanic · up to 70 km Himalayas)',
    composition: 'Continental: SiAl (Silica + Aluminium, Granite) · Oceanic: SiMa (Silica + Magnesium, Basalt)',
    density: '2.7 – 3.0 g/cm³',
    state: 'Rigid Solid (~1% of Earth’s Volume)',
    discontinuity: 'Lower boundary: Mohorovičić (Moho) Discontinuity',
    seismicNote: 'Both P-waves and S-waves travel readily; Conrad Discontinuity separates upper and lower continental crust.',
  },
  {
    id: 'mantle',
    name: 'Mantle (Asthenosphere & Mesosphere)',
    depth: '35 – 2,900 km',
    composition: 'Silicate minerals rich in Iron & Magnesium (Olivine, Peridotite)',
    density: '3.4 – 5.5 g/cm³',
    state: 'Mostly Solid; Semi-molten plastic Asthenosphere (100–400 km)',
    discontinuity: 'Lower boundary: Gutenberg Discontinuity (2,900 km)',
    seismicNote: 'Makes up ~84% of Earth’s volume and ~67% of its mass; convection currents here drive plate tectonics.',
  },
  {
    id: 'outer-core',
    name: 'Outer Core (Liquid NiFe)',
    depth: '2,900 – 5,150 km',
    composition: 'Molten Iron (Fe) & Nickel (Ni) alloy with light elements',
    density: '9.9 – 12.2 g/cm³',
    state: 'Liquid (~4,000 – 5,000°C)',
    discontinuity: 'Lower boundary: Lehmann Discontinuity (5,150 km)',
    seismicNote: 'S-waves CANNOT travel through liquids — proving the Outer Core is molten! Convection here generates Earth’s magnetic field.',
  },
  {
    id: 'inner-core',
    name: 'Inner Core (Solid NiFe)',
    depth: '5,150 – 6,371 km (Earth’s Center)',
    composition: 'Dense crystalline Iron (Fe) & Nickel (Ni)',
    density: '12.8 – 13.1 g/cm³',
    state: 'Solid (~5,500°C — solid due to ~3.6 million atm pressure)',
    discontinuity: 'Center of the Earth (Radius = 6,371 km)',
    seismicNote: 'P-waves accelerate again upon entering the solid Inner Core at the Lehmann Discontinuity.',
  },
];

const EarthInteriorFigure: React.FC = () => {
  const [selectedId, setSelectedId] = useState<EarthLayerInfo['id']>('mantle');
  const active = EARTH_LAYERS.find((l) => l.id === selectedId) ?? EARTH_LAYERS[0];

  const cx = 190;
  const cy = 155;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5">
        <svg
          viewBox="0 0 480 310"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Interactive Interior Structure of the Earth cross-section"
        >
          {/* Outer Crust Ring */}
          <circle
            cx={cx}
            cy={cy}
            r={134}
            fill="#0EA5E9"
            stroke={selectedId === 'crust' ? '#FDE047' : '#38BDF8'}
            strokeWidth={selectedId === 'crust' ? 4 : 2}
            className="cursor-pointer"
            onClick={() => setSelectedId('crust')}
          />
          {/* Mantle */}
          <circle
            cx={cx}
            cy={cy}
            r={122}
            fill="#C2410C"
            fillOpacity={selectedId === 'mantle' ? 1 : 0.85}
            stroke={selectedId === 'mantle' ? '#FDE047' : '#EA580C'}
            strokeWidth={selectedId === 'mantle' ? 3 : 1.5}
            className="cursor-pointer"
            onClick={() => setSelectedId('mantle')}
          />
          {/* Outer Core */}
          <circle
            cx={cx}
            cy={cy}
            r={72}
            fill="#F59E0B"
            fillOpacity={selectedId === 'outer-core' ? 1 : 0.88}
            stroke={selectedId === 'outer-core' ? '#FFFFFF' : '#FBBF24'}
            strokeWidth={selectedId === 'outer-core' ? 3 : 1.5}
            className="cursor-pointer"
            onClick={() => setSelectedId('outer-core')}
          />
          {/* Inner Core */}
          <circle
            cx={cx}
            cy={cy}
            r={34}
            fill="#FEF08A"
            stroke={selectedId === 'inner-core' ? '#2563EB' : '#FDE047'}
            strokeWidth={selectedId === 'inner-core' ? 3 : 1.5}
            className="cursor-pointer"
            onClick={() => setSelectedId('inner-core')}
          />

          {/* Center label */}
          <text x={cx} y={cy + 3} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#78350F">
            Inner Core
          </text>

          {/* Pointer Callouts on Right */}
          {[
            { id: 'crust' as const, y: 42, lineX: cx + 82, lineY: cy - 102, title: '1. Crust (0–35 km)', sub: 'Moho Discontinuity' },
            { id: 'mantle' as const, y: 112, lineX: cx + 96, lineY: cy - 28, title: '2. Mantle (35–2,900 km)', sub: 'Asthenosphere · 84% Vol' },
            { id: 'outer-core' as const, y: 186, lineX: cx + 52, lineY: cy + 28, title: '3. Outer Core (2,900–5,150 km)', sub: 'Liquid Fe–Ni · Gutenberg' },
            { id: 'inner-core' as const, y: 256, lineX: cx + 18, lineY: cy + 16, title: '4. Inner Core (5,150–6,371 km)', sub: 'Solid Fe–Ni · Lehmann' },
          ].map((c) => {
            const isSel = selectedId === c.id;
            return (
              <g
                key={c.id}
                className="cursor-pointer"
                onClick={() => setSelectedId(c.id)}
              >
                <line
                  x1={c.lineX}
                  y1={c.lineY}
                  x2={326}
                  y2={c.y + 10}
                  stroke={isSel ? '#FDE047' : '#64748B'}
                  strokeWidth={isSel ? 1.8 : 1}
                  strokeDasharray={isSel ? undefined : '3 3'}
                />
                <rect
                  x={328}
                  y={c.y - 8}
                  width={142}
                  height={38}
                  rx="7"
                  fill={isSel ? '#1E3A8A' : '#111C33'}
                  stroke={isSel ? '#60A5FA' : '#334155'}
                  strokeWidth="1.2"
                />
                <text x={336} y={c.y + 8} fontSize="9.8" fontWeight="700" fill="#FFFFFF">
                  {c.title}
                </text>
                <text x={336} y={c.y + 22} fontSize="8.8" fill="#CBD5E1">
                  {c.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Layer Specs */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {EARTH_LAYERS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setSelectedId(l.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                l.id === selectedId
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F8FAFC] dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
              }`}
            >
              {l.name.split(' (')[0]}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            Selected Internal Zone
          </div>
          <h4 className="font-display font-bold text-base text-[#102A56] dark:text-white">
            {active.name}
          </h4>
          <p className="text-slate-700 dark:text-slate-200">
            <strong>Depth:</strong> {active.depth}
          </p>
          <p className="text-slate-700 dark:text-slate-200">
            <strong>Composition:</strong> {active.composition}
          </p>
          <p className="text-slate-700 dark:text-slate-200">
            <strong>Density &amp; State:</strong> {active.density} · {active.state}
          </p>
          <p className="text-slate-700 dark:text-slate-200">
            <strong>Boundary:</strong> {active.discontinuity}
          </p>
          <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800/60 p-2.5 text-sky-900 dark:text-sky-200">
            <strong>Seismic Evidence:</strong> {active.seismicNote}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. STRUCTURED FIGURE: THE ROCK CYCLE & PLATE TECTONICS
 * ============================================================================ */

const ROCK_NODES = {
  igneous: {
    name: 'Igneous Rocks (Primary)',
    process: 'Formed by cooling & crystallization of molten Magma (intrusive) or Lava (extrusive).',
    examples: 'Granite, Gabbro (Intrusive) · Basalt, Pumice, Obsidian (Extrusive)',
    indianNote: 'Deccan Traps of Maharashtra & MP consist of thick basaltic lava flows from Cretaceous fissure eruptions.',
  },
  sedimentary: {
    name: 'Sedimentary Rocks (Stratified)',
    process: 'Formed by weathering, erosion, transport, deposition, compaction & cementation (lithification).',
    examples: 'Sandstone, Limestone, Shale, Conglomerate, Coal',
    indianNote: 'Vindhyan & Gondwana basins hold vast sedimentary deposits, fossils, and ~98% of India’s coal reserves.',
  },
  metamorphic: {
    name: 'Metamorphic Rocks (Transformed)',
    process: 'Formed when pre-existing rocks recrystallize under intense heat & pressure without complete melting.',
    examples: 'Marble (from Limestone), Slate (from Shale), Quartzite (from Sandstone), Gneiss (from Granite)',
    indianNote: 'Makrana Marble (Rajasthan) and Aravalli quartzites are classic Indian metamorphic formations.',
  },
};

const PLATE_BOUNDARIES = {
  convergent: {
    title: 'Convergent Boundary (Destructive)',
    motion: 'Plates collide head-on (→ ←)',
    landforms: 'Fold Mountains (Himalayas, Andes), Deep Ocean Trenches (Mariana), Volcanic Island Arcs (Japan)',
    detail:
      'Denser oceanic lithosphere subducts beneath lighter crust into the mantle, or two continental plates crumple upward into towering fold mountains.',
  },
  divergent: {
    title: 'Divergent Boundary (Constructive)',
    motion: 'Plates move apart (← →)',
    landforms: 'Mid-Oceanic Ridges (Mid-Atlantic Ridge), Rift Valleys (East African Rift), New Oceanic Crust',
    detail:
      'Tensional force pulls plates apart, allowing basaltic magma to upwell from the asthenosphere and solidify into fresh seafloor.',
  },
  transform: {
    title: 'Transform Boundary (Conservative)',
    motion: 'Plates slide laterally past each other (⇅)',
    landforms: 'Major Strike-Slip Faults (San Andreas Fault, Alpine Fault in NZ)',
    detail:
      'Crust is neither created nor destroyed, but built-up frictional stress releases frequent shallow-focus earthquakes without volcanism.',
  },
};

const RockCycleTectonicsFigure: React.FC = () => {
  const [subView, setSubView] = useState<'rock-cycle' | 'plate-tectonics'>('rock-cycle');
  const [selectedRock, setSelectedRock] = useState<'igneous' | 'sedimentary' | 'metamorphic'>('igneous');
  const [selectedPlate, setSelectedPlate] = useState<'convergent' | 'divergent' | 'transform'>('convergent');

  const rockInfo = ROCK_NODES[selectedRock];
  const plateInfo = PLATE_BOUNDARIES[selectedPlate];

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubView('rock-cycle')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            subView === 'rock-cycle'
              ? 'bg-[#2563EB] text-white border-[#2563EB]'
              : 'bg-white dark:bg-[#0B1324] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
          }`}
        >
          1. The Rock Cycle
        </button>
        <button
          type="button"
          onClick={() => setSubView('plate-tectonics')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            subView === 'plate-tectonics'
              ? 'bg-[#2563EB] text-white border-[#2563EB]'
              : 'bg-white dark:bg-[#0B1324] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#2563EB]'
          }`}
        >
          2. Plate Tectonics Boundaries
        </button>
      </div>

      {subView === 'rock-cycle' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5">
            <svg
              viewBox="0 0 500 290"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Interactive Rock Cycle diagram"
            >
              <defs>
                <marker id="geo-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
                </marker>
              </defs>

              {/* Connecting Process Arrows */}
              {/* Magma -> Igneous */}
              <path d="M 105 142 Q 115 78 182 62" fill="none" stroke="#FB923C" strokeWidth="2.2" markerEnd="url(#geo-arrow)" />
              <text x={82} y={84} fontSize="9.5" fontWeight="600" fill="#FDBA74">Cooling &amp; Crystallization</text>

              {/* Igneous -> Sedimentary */}
              <path d="M 318 62 Q 392 84 402 152" fill="none" stroke="#38BDF8" strokeWidth="2.2" markerEnd="url(#geo-arrow)" />
              <text x={358} y={84} fontSize="9.5" fontWeight="600" fill="#7DD3FC">Weathering &amp; Lithification</text>

              {/* Sedimentary -> Metamorphic */}
              <path d="M 358 214 Q 290 250 222 238" fill="none" stroke="#C084FC" strokeWidth="2.2" markerEnd="url(#geo-arrow)" />
              <text x={288} y={258} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#D8B4FE">Heat &amp; Pressure</text>

              {/* Igneous -> Metamorphic (cross) */}
              <path d="M 244 88 L 195 194" fill="none" stroke="#A78BFA" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#geo-arrow)" />
              <text x={242} y={145} fontSize="8.8" fill="#C4B5FD">Heat &amp; Pressure</text>

              {/* Metamorphic -> Magma */}
              <path d="M 132 212 Q 96 196 92 174" fill="none" stroke="#F87171" strokeWidth="2.2" markerEnd="url(#geo-arrow)" />
              <text x={54} y={214} fontSize="9.5" fontWeight="600" fill="#FCA5A5">Melting</text>

              {/* Magma Oval */}
              <rect x={44} y={138} width={92} height={36} rx="18" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.5" />
              <text x={90} y={160} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">MAGMA</text>

              {/* Igneous Node */}
              <g className="cursor-pointer" onClick={() => setSelectedRock('igneous')}>
                <rect
                  x={186}
                  y={36}
                  width={132}
                  height={50}
                  rx="12"
                  fill="#EA580C"
                  stroke={selectedRock === 'igneous' ? '#FDE047' : '#FDBA74'}
                  strokeWidth={selectedRock === 'igneous' ? 3 : 1.4}
                />
                <text x={252} y={58} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">IGNEOUS ROCKS</text>
                <text x={252} y={73} textAnchor="middle" fontSize="9" fill="#FFEDD5">Granite · Basalt</text>
              </g>

              {/* Sedimentary Node */}
              <g className="cursor-pointer" onClick={() => setSelectedRock('sedimentary')}>
                <rect
                  x={344}
                  y={156}
                  width={138}
                  height={52}
                  rx="12"
                  fill="#0284C7"
                  stroke={selectedRock === 'sedimentary' ? '#FDE047' : '#7DD3FC'}
                  strokeWidth={selectedRock === 'sedimentary' ? 3 : 1.4}
                />
                <text x={413} y={178} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">SEDIMENTARY</text>
                <text x={413} y={193} textAnchor="middle" fontSize="9" fill="#E0F2FE">Sandstone · Limestone</text>
              </g>

              {/* Metamorphic Node */}
              <g className="cursor-pointer" onClick={() => setSelectedRock('metamorphic')}>
                <rect
                  x={128}
                  y={196}
                  width={134}
                  height={50}
                  rx="12"
                  fill="#7C3AED"
                  stroke={selectedRock === 'metamorphic' ? '#FDE047' : '#C4B5FD'}
                  strokeWidth={selectedRock === 'metamorphic' ? 3 : 1.4}
                />
                <text x={195} y={218} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">METAMORPHIC</text>
                <text x={195} y={233} textAnchor="middle" fontSize="9" fill="#EDE9FE">Marble · Slate · Gneiss</text>
              </g>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['igneous', 'sedimentary', 'metamorphic'] as const).map((rk) => (
                <button
                  key={rk}
                  type="button"
                  onClick={() => setSelectedRock(rk)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize border transition-colors ${
                    selectedRock === rk
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-[#F8FAFC] dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {rk}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
              <h4 className="font-display font-bold text-base text-[#102A56] dark:text-white">
                {rockInfo.name}
              </h4>
              <p className="text-slate-700 dark:text-slate-200">
                <strong>Formation:</strong> {rockInfo.process}
              </p>
              <p className="text-slate-700 dark:text-slate-200">
                <strong>Key Examples:</strong> {rockInfo.examples}
              </p>
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 p-2.5 text-emerald-900 dark:text-emerald-200">
                <strong>Indian Geography Link:</strong> {rockInfo.indianNote}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['convergent', 'divergent', 'transform'] as const).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => setSelectedPlate(pt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-colors ${
                    selectedPlate === pt
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-[#F8FAFC] dark:bg-[#0B1324] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {pt} Margin
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0B1324] p-3.5">
              <svg
                viewBox="0 0 480 230"
                className="w-full h-auto block select-none"
                role="img"
                aria-label={`${plateInfo.title} cross section`}
              >
                {/* Asthenosphere Background */}
                <rect x={12} y={132} width={456} height={86} rx="8" fill="#7C2D12" />
                <text x={240} y={204} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FDBA74">
                  Hot Semi-Molten Asthenosphere (Convection Currents)
                </text>

                {selectedPlate === 'convergent' && (
                  <>
                    {/* Subducting Oceanic Plate */}
                    <path d="M 16 105 L 220 105 L 285 178 L 252 190 L 200 134 L 16 134 Z" fill="#0284C7" stroke="#7DD3FC" strokeWidth="1.5" />
                    {/* Overriding Continental Plate + Fold Mountains */}
                    <path d="M 222 105 L 270 64 L 302 88 L 336 52 L 374 96 L 464 96 L 464 136 L 238 136 Z" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.5" />
                    <text x={115} y={124} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">Oceanic Plate →</text>
                    <text x={392} y={120} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">← Continental Plate</text>
                    <text x={326} y={42} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FDE047">Fold Mountains / Volcanoes</text>
                    <text x={208} y={96} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#38BDF8">Trench</text>
                  </>
                )}

                {selectedPlate === 'divergent' && (
                  <>
                    {/* Magma Upwelling */}
                    <path d="M 212 195 L 228 96 L 252 96 L 268 195 Z" fill="#EF4444" />
                    {/* Left Plate */}
                    <rect x={16} y={98} width={206} height={36} rx="4" fill="#0369A1" stroke="#7DD3FC" strokeWidth="1.5" />
                    {/* Right Plate */}
                    <rect x={258} y={98} width={206} height={36} rx="4" fill="#0369A1" stroke="#7DD3FC" strokeWidth="1.5" />
                    <text x={115} y={120} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">← Plate Moves Left</text>
                    <text x={365} y={120} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">Plate Moves Right →</text>
                    <text x={240} y={76} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FDE047">Mid-Ocean Ridge / Rift Valley</text>
                    <text x={240} y={162} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FEE2E2">Upwelling Magma</text>
                  </>
                )}

                {selectedPlate === 'transform' && (
                  <>
                    {/* Top-down lateral blocks */}
                    <rect x={24} y={44} width={208} height={90} rx="6" fill="#475569" stroke="#CBD5E1" strokeWidth="1.5" />
                    <rect x={248} y={64} width={208} height={90} rx="6" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
                    <line x1={240} y1={32} x2={240} y2={166} stroke="#FACC15" strokeWidth="2.8" strokeDasharray="6 4" />
                    <text x={128} y={92} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Plate A (Slides North ↑)</text>
                    <text x={352} y={114} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Plate B (Slides South ↓)</text>
                    <text x={240} y={24} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FDE047">Transform Fault Line (Earthquake Zone)</text>
                  </>
                )}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {plateInfo.motion}
            </div>
            <h4 className="font-display font-bold text-base text-[#102A56] dark:text-white">
              {plateInfo.title}
            </h4>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{plateInfo.detail}</p>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/60 p-2.5 text-amber-900 dark:text-amber-200">
              <strong>Classic Landforms:</strong> {plateInfo.landforms}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * UNIFIED GEOGRAPHY VISUAL VIEWER (Web Viewer + Branded StudyGrid PDF Download)
 * ============================================================================ */

interface GeographyVisualViewerProps {
  item: InteractiveGraphItem;
  selectedMotive: StudyMotiveId;
  allNoteLens: 'school' | 'college' | 'competitive';
  onChangeAllNoteLens: (lens: 'school' | 'college' | 'competitive') => void;
}

export const GeographyVisualViewer: React.FC<GeographyVisualViewerProps> = ({
  item,
  selectedMotive,
  allNoteLens,
  onChangeAllNoteLens,
}) => {
  const activeLens: 'school' | 'college' | 'competitive' =
    selectedMotive !== 'all' ? selectedMotive : allNoteLens;

  const activeTailoredNote =
    activeLens === 'school'
      ? item.schoolNote || item.generalNote || item.subtitle
      : activeLens === 'college'
        ? item.collegeNote || item.generalNote || item.subtitle
        : item.competitiveNote || item.generalNote || item.subtitle;

  const hasSafeImage = Boolean(item.diagramImageUrl && isSafeHttpUrl(item.diagramImageUrl));

  const renderFallbackDiagram = () =>
    hasSafeImage ? (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 flex flex-col items-center">
        <img
          src={item.diagramImageUrl}
          alt={item.title}
          className="max-h-[420px] w-auto rounded-lg object-contain border border-slate-200 dark:border-slate-700 bg-white"
          loading="lazy"
        />
      </div>
    ) : (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-6 text-center space-y-2">
        <MapIcon className="w-8 h-8 text-[#0D9488] dark:text-[#2DD4BF] mx-auto" />
        <p className="text-sm font-semibold text-[#102A56] dark:text-white">
          Structured Geography Reference Note
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Read the key concepts and level-specific study notes below, or export this figure as a Branded StudyGrid PDF.
        </p>
      </div>
    );

  const renderPresetOrFallback = () => {
    switch (item.plotterPreset) {
      case 'climograph':
        return <ClimographSim />;
      case 'population-pyramid':
        return <PopulationPyramidSim />;
      case 'atmosphere-layers':
        return <AtmosphereLayersFigure />;
      case 'earth-interior':
        return <EarthInteriorFigure />;
      case 'rock-cycle-tectonics':
        return <RockCycleTectonicsFigure />;
      default:
        return renderFallbackDiagram();
    }
  };

  const renderVisualBody = () => {
    if (item.figureKind === '3d-model') {
      return (
        <div className="space-y-4">
          <Model3dViewer
            url={item.model3dUrl}
            title={item.title}
            posterUrl={item.diagramImageUrl}
            fallback={renderPresetOrFallback()}
          />

          {item.generalNote && (
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {item.generalNote}
            </div>
          )}
        </div>
      );
    }

    switch (item.plotterPreset) {
      case 'climograph':
        return <ClimographSim />;
      case 'population-pyramid':
        return <PopulationPyramidSim />;
      case 'atmosphere-layers':
        return <AtmosphereLayersFigure />;
      case 'earth-interior':
        return <EarthInteriorFigure />;
      case 'rock-cycle-tectonics':
        return <RockCycleTectonicsFigure />;
      default:
        return (
          <div className="space-y-4">
            {renderFallbackDiagram()}

            {item.generalNote && (
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {item.generalNote}
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-5">
      {/* Header Bar with Branded PDF Download */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
              {item.figureKind === 'interactive-graph' ? (
                <>
                  <CloudRain className="w-3 h-3" /> Interactive Geography Graph
                </>
              ) : item.figureKind === '3d-model' ? (
                <>
                  <Globe2 className="w-3 h-3" /> 3D Interactive Model
                </>
              ) : (
                <>
                  <Globe2 className="w-3 h-3" /> Structured Geography Figure
                </>
              )}
            </span>
            {item.formulaLabel && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300">
                {item.formulaLabel}
              </span>
            )}
          </div>
          <h3 className="font-display font-bold text-base sm:text-lg text-[#102A56] dark:text-white">
            {item.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {item.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {item.externalUrl && isSafeHttpUrl(item.externalUrl) && (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:border-[#2563EB]"
            >
              <span>Reference Map / Link</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => exportGeographyItemToBrandedPdf(item, activeLens)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Branded PDF</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Graph / Structured Figure Canvas */}
      {renderVisualBody()}

      {/* Key Points Box */}
      {item.keyPoints && item.keyPoints.length > 0 && (
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
          <div className="text-xs font-display font-bold uppercase tracking-wider text-[#102A56] dark:text-white">
            Key Concepts &amp; Diagram Takeaways
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {item.keyPoints.map((pt, i) => (
              <li
                key={`${item.id}-kp-${i}`}
                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tailored Study Motive Explanation Box */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-display font-bold text-[#102A56] dark:text-white">
            <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            <span>
              {activeLens === 'school'
                ? 'School Education Note (Class 9–12 · NCERT & Boards)'
                : activeLens === 'college'
                  ? 'College & University Note (BA / B.Sc Geography)'
                  : 'Competitive Exam Takeaway (UPSC / SSC / State PCS)'}
            </span>
          </div>

          {selectedMotive === 'all' && (
            <div className="inline-flex p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-[11px] font-semibold">
              {(
                [
                  { id: 'school', label: 'School' },
                  { id: 'college', label: 'College' },
                  { id: 'competitive', label: 'Competitive' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeAllNoteLens(tab.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    allNoteLens === tab.id
                      ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {activeTailoredNote}
        </p>
      </div>
    </div>
  );
};

export const GEOGRAPHY_CARD_ICONS = {
  climograph: CloudRain,
  'population-pyramid': Users,
  'atmosphere-layers': Layers,
  'earth-interior': Globe2,
  'rock-cycle-tectonics': Mountain,
  'custom-figure': MapIcon,
};
