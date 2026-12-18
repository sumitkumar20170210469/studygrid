import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  GraphPlotterTemplateId,
  GraphSubjectId,
  InteractiveGraphItem,
  ScienceBranchId,
} from '../types';

export interface PlotterTemplateMeta {
  id: GraphPlotterTemplateId;
  label: string;
  group: 'Mathematics' | 'Economics' | 'Physics' | 'Chemistry' | 'Biology';
  defaultFormula: string;
}

export const GRAPH_PLOTTER_TEMPLATES: PlotterTemplateMeta[] = [
  { id: 'linear', label: 'Linear Equation (y = mx + c)', group: 'Mathematics', defaultFormula: 'y = mx + c' },
  { id: 'quadratic', label: 'Quadratic Parabola (y = ax² + bx + c)', group: 'Mathematics', defaultFormula: 'y = ax² + bx + c' },
  { id: 'trig', label: 'Trigonometric Waves (sin, cos)', group: 'Mathematics', defaultFormula: 'y = A·sin(fx), A·cos(fx)' },
  { id: 'math-conics', label: 'Conic Sections & Functions (Ellipse / Parabola / Hyperbola)', group: 'Mathematics', defaultFormula: 'x²/a² ± y²/b² = 1' },
  { id: 'math-calculus', label: 'Calculus: Derivative Tangent & Definite Integral', group: 'Mathematics', defaultFormula: "f'(x₀) & ∫f(x)dx" },
  { id: 'econ-sectors-poverty', label: 'Economic Sectors & Poverty Data Charts', group: 'Economics', defaultFormula: 'Primary · Secondary · Tertiary' },
  { id: 'econ-money-gdp', label: 'Money, Credit & GDP Sector Graphs', group: 'Economics', defaultFormula: 'GDP Share & Formal Credit %' },
  { id: 'demand-supply', label: 'Demand & Supply Equilibrium (P*, Q*)', group: 'Economics', defaultFormula: 'Qd(P) = Qs(P)' },
  { id: 'ppc', label: 'Production Possibility Curve (PPC)', group: 'Economics', defaultFormula: 'X²/a² + Y²/b² = 1' },
  { id: 'cost-curves', label: 'Cost Curves (MC & AC Intersection)', group: 'Economics', defaultFormula: 'MC = d(TC)/dQ, AC = TC/Q' },
  { id: 'indifference', label: 'Indifference Curve & Budget Line', group: 'Economics', defaultFormula: 'MRSxy = Px / Py' },
  { id: 'econ-ad-as', label: 'AD–AS Equilibrium & Money Supply', group: 'Economics', defaultFormula: 'AD = C + I + G + NX' },
  { id: 'econ-lorenz', label: 'Lorenz Curve & Gini Coefficient', group: 'Economics', defaultFormula: 'L(p) = p^k · Gini' },
  { id: 'velocity-time', label: 'Velocity–Time Graph (v = u + at)', group: 'Physics', defaultFormula: 'v = u + at · s = Area' },
  { id: 'ohms-law', label: "Ohm's Law Simulator (V = IR)", group: 'Physics', defaultFormula: 'V = I × R' },
  { id: 'boyles-law', label: "Boyle's Law (P ∝ 1/V)", group: 'Chemistry', defaultFormula: 'P₁V₁ = P₂V₂ = k' },
  { id: 'titration-ph', label: 'Titration pH Curve (Acid–Base)', group: 'Chemistry', defaultFormula: 'pH = −log[H⁺]' },
  { id: 'enzyme-activity', label: 'Enzyme Activity Curve (Temp & pH)', group: 'Biology', defaultFormula: 'Rate vs T / pH' },
  { id: 'population-growth', label: 'Population Growth Curve (J vs S)', group: 'Biology', defaultFormula: 'dN/dt = rN(1 − N/K)' },
];

export const BUILTIN_INTERACTIVE_GRAPHS: InteractiveGraphItem[] = [
  // === MATHEMATICS (CLASS 9–12 & COLLEGE YEAR-WISE) ===
  {
    id: 'builtin-math-linear',
    title: 'Linear Equations & Coordinate Geometry',
    subtitle: 'Interactive slope m, y-intercept c & coordinate axis intercepts',
    destination: 'interactive-graphs',
    graphSubject: 'mathematics',
    studyMotive: 'all',
    schoolClasses: ['Class 9'],
    collegeYears: ['1st Year'],
    plotterPreset: 'linear',
    formulaLabel: 'y = mx + c',
    schoolNote:
      'Class 9 NCERT Coordinate Geometry & Linear Equations in Two Variables: Every solution (x, y) of ax + by + c = 0 lies on a straight line. The constant c marks the y-axis intercept (0, c), while slope m = (y₂ − y₁)/(x₂ − x₁) controls line steepness.',
    collegeNote:
      'Linear Algebra & Calculus Foundation (1st Year): Represents an affine transformation in ℝ¹ with constant first derivative dy/dx = m and zero curvature d²y/dx² = 0. Parallel lines share identical slope m, whereas perpendicular lines satisfy m₁·m₂ = −1.',
    competitiveNote:
      'JEE / SSC / CUET Shortcut: Immediately find the x-intercept as (−c/m, 0) and area of the triangle formed with coordinate axes as ½ × |c| × |c/m| = c² / (2|m|). Frequently tested in SSC CGL Tier-II and JEE Main straight-line questions.',
  },
  {
    id: 'builtin-math-quadratic',
    title: 'Quadratic Parabola (y = ax² + bx + c)',
    subtitle: 'Live sliders for a, b, c with vertex, discriminant Δ & real roots',
    destination: 'interactive-graphs',
    graphSubject: 'mathematics',
    studyMotive: 'all',
    schoolClasses: ['Class 10'],
    collegeYears: ['1st Year'],
    plotterPreset: 'quadratic',
    formulaLabel: 'y = ax² + bx + c',
    schoolNote:
      'Class 10 NCERT Polynomials & Quadratic Equations: The parabola opens upward when a > 0 and downward when a < 0. The number of x-axis intersections equals the number of real roots: Δ = b² − 4ac > 0 gives 2 distinct roots, Δ = 0 touches the x-axis once, and Δ < 0 has no real roots.',
    collegeNote:
      'Calculus Optimization Model (1st Year): Setting f′(x) = 2ax + b = 0 locates the unique extremum at vertex x = −b/(2a), y = −Δ/(4a). Second derivative f″(x) = 2a classifies it directly as a global minimum (a > 0) or global maximum (a < 0).',
    competitiveNote:
      'JEE Main / NDA High-Yield Takeaway: For ax² + bx + c > 0 for ALL real x, you need BOTH a > 0 AND Δ < 0. Use sum of roots (α + β = −b/a) and axis of symmetry x = (α + β)/2 to solve range & sign-of-roots MCQs in seconds.',
  },
  {
    id: 'builtin-math-trig',
    title: 'Trigonometric Waves (sin, cos)',
    subtitle: 'Explore Amplitude A, Frequency f & π/2 phase shift',
    destination: 'interactive-graphs',
    graphSubject: 'mathematics',
    studyMotive: 'all',
    schoolClasses: ['Class 10', 'Class 11'],
    collegeYears: ['1st Year', '2nd Year'],
    plotterPreset: 'trig',
    formulaLabel: 'y = A·sin(fx) & A·cos(fx)',
    schoolNote:
      'Class 10–11 NCERT Trigonometry & Trigonometric Functions: Amplitude A stretches the wave vertically between −A and +A. Frequency f compresses the wave horizontally so one full cycle completes in Period T = 2π / f. Notice cos(x) leads sin(x) by π/2 (90°).',
    collegeNote:
      'Harmonic Analysis & Differential Equations (2nd Year): Both A·sin(fx) and A·cos(fx) form the fundamental solution basis of the Simple Harmonic Oscillator equation y″ + f²y = 0, and are orthogonal under inner product integration over [0, 2π/f].',
    competitiveNote:
      'JEE / NDA / Engineering Exams: Memorize Range = [−|A|, |A|] and Period = 2π / |f|. For combined waves like a·sin(fx) + b·cos(fx), the maximum value is √(a² + b²), while the period stays unchanged at 2π / |f|.',
  },
  {
    id: 'builtin-math-conics',
    title: 'Sets, Functions & Conic Sections',
    subtitle: 'Interactive Ellipse, Parabola & Hyperbola foci and eccentricity',
    destination: 'interactive-graphs',
    graphSubject: 'mathematics',
    studyMotive: 'all',
    schoolClasses: ['Class 11'],
    collegeYears: ['1st Year', '2nd Year'],
    plotterPreset: 'math-conics',
    formulaLabel: 'x²/a² ± y²/b² = 1',
    schoolNote:
      'Class 11 NCERT Conic Sections & Relations/Functions: Compare eccentricity e across curves—Circle (e = 0), Ellipse (0 < e < 1), Parabola (e = 1, y² = 4px), and Hyperbola (e > 1). Notice vertical-line test shows why a full ellipse is a relation composed of two functions ±y(x).',
    collegeNote:
      'Analytical Geometry & Vector Calculus (B.Sc 1st–2nd Year): Conics are level sets of quadratic forms in ℝ². Eccentricity governs planetary orbits (Kepler’s First Law), focal reflection properties, and polar equation r = l / (1 + e·cos θ).',
    competitiveNote:
      'JEE Main & Advanced Must-Know: For an ellipse x²/a² + y²/b² = 1 (a > b), focus distance c = √(a² − b²) and latus rectum = 2b²/a. For a hyperbola, c = √(a² + b²) and asymptotes are y = ±(b/a)x.',
  },
  {
    id: 'builtin-math-calculus',
    title: 'Calculus: Derivatives & Definite Integrals',
    subtitle: "Interactive tangent slope f'(x₀) & shaded Riemann area ∫f(x)dx",
    destination: 'interactive-graphs',
    graphSubject: 'mathematics',
    studyMotive: 'all',
    schoolClasses: ['Class 12'],
    collegeYears: ['2nd Year', '3rd Year / Honours'],
    plotterPreset: 'math-calculus',
    formulaLabel: "f'(x₀) & ∫f(x)dx",
    schoolNote:
      'Class 12 NCERT Continuity, Differentiability & Applications of Integrals: The first derivative f′(x₀) gives the exact slope of the tangent line at x₀ (zero at turning points). The definite integral ∫[a,b] f(x)dx equals the net signed area bounded by the curve and x-axis.',
    collegeNote:
      'Real Analysis & Multivariable Calculus (2nd–3rd Year Honours): Demonstrates the Fundamental Theorem of Calculus—linking local rate of change (differentiation) to global accumulation (Riemann integration) via F(b) − F(a).',
    competitiveNote:
      'JEE / GATE / NDA Calculus Shortcut: Check sign changes of f(x) inside [a, b]! When a question asks for geometric AREA (not just integral value), split the integral at every x-intercept and sum |∫ f(x) dx|.',
  },

  // === ECONOMICS (CLASS 9–12 & COLLEGE YEAR-WISE) ===
  {
    id: 'builtin-econ-sectors-poverty',
    title: 'Basic Sectors & Poverty Data Charts',
    subtitle: 'Interactive Primary/Secondary/Tertiary sector share & poverty trend',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 9'],
    collegeYears: ['1st Year'],
    plotterPreset: 'econ-sectors-poverty',
    formulaLabel: 'Sectors & Poverty %',
    schoolNote:
      'Class 9 NCERT Economics (People as Resource & Poverty as a Challenge): Investing in education, healthcare, and skill training converts population into human capital, shifting workers from disguised agricultural unemployment into manufacturing & services while reducing the poverty headcount ratio.',
    collegeNote:
      'Development Economics (BA 1st Year): Illustrates structural transformation (Lewis Dual-Sector transition) and multidimensional poverty reduction elasticities across rural and urban India.',
    competitiveNote:
      'UPSC Prelims / SSC GK Focus: Remember NITI Aayog Multidimensional Poverty Index (MPI) tracks 3 equally weighted dimensions—Health, Education, and Standard of Living—and disguised unemployment is highest in the Primary (Agriculture) sector.',
  },
  {
    id: 'builtin-econ-money-gdp',
    title: 'Money, Credit & GDP Sector Graphs',
    subtitle: 'Compare GDP sectoral composition & Formal vs Informal credit share',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 10'],
    collegeYears: ['1st Year'],
    plotterPreset: 'econ-money-gdp',
    formulaLabel: 'GDP % & Credit Mix',
    schoolNote:
      'Class 10 NCERT Economics (Sectors of the Indian Economy & Money and Credit): While the Tertiary (Services) sector contributes the largest share to India’s GDP (>53%), expanding RBI-supervised Formal Credit (Banks & Cooperatives) lowers interest costs and prevents rural debt traps.',
    collegeNote:
      'Indian Economy & Financial Inclusion (BA / B.Com 1st Year): Tracks the divergence between Sectoral GDP Share vs Employment Share alongside institutional credit deepening through Jan Dhan, SHG–Bank Linkage, and RBI priority-sector lending.',
    competitiveNote:
      'UPSC / Banking / RBI Grade B Takeaway: Formal sector credit is regulated by RBI (maintaining CRR/SLR and fair rates), whereas Informal lenders (moneylenders, traders) operate outside RBI supervision with high effective interest rates.',
  },
  {
    id: 'builtin-econ-demand-supply',
    title: 'Demand & Supply Equilibrium',
    subtitle: 'Shift D & S curves to observe new equilibrium P*, Q*',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 11'],
    collegeYears: ['1st Year', '2nd Year'],
    plotterPreset: 'demand-supply',
    formulaLabel: 'Qd(P*) = Qs(P*)',
    schoolNote:
      'Class 11 NCERT Microeconomics (Market Equilibrium): Market clears where downward-sloping Demand intersects upward-sloping Supply (P*, Q*). Rightward demand shift raises BOTH P* and Q*; rightward supply shift lowers P* while raising Q*.',
    collegeNote:
      'BA / B.Com Comparative Statics: At any price P > P*, excess supply (surplus) exerts downward pressure; at P < P*, excess demand (shortage) bids price upward. Total economic welfare equals Consumer Surplus + Producer Surplus, maximized at competitive equilibrium.',
    competitiveNote:
      'UPSC Prelims / UGC-NET / SSC Economics: Watch out for simultaneous shifts! When Demand rises AND Supply falls, equilibrium price P* definitely increases, while the change in quantity Q* is indeterminate without knowing relative magnitudes.',
  },
  {
    id: 'builtin-econ-ppc',
    title: 'Production Possibility Curve (PPC)',
    subtitle: 'Resource growth shift & opportunity cost (MRT)',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 11'],
    collegeYears: ['1st Year'],
    plotterPreset: 'ppc',
    formulaLabel: 'MRT = ΔY / ΔX',
    schoolNote:
      'Class 11 NCERT Introduction to Microeconomics: The PPC is concave to the origin because of Increasing Marginal Opportunity Cost (MRT). Points ON the curve show full employment of resources; points INSIDE show underutilization; points OUTSIDE are unattainable without growth.',
    collegeNote:
      'BA Economics Production Theory: Outward parallel shift reflects neutral technological progress or factor endowment growth (labour/capital). Biased innovation in one sector rotates the PPC along that good’s axis, altering comparative advantage in trade models.',
    competitiveNote:
      'UPSC CSE / CUET Economics Tip: Remember the 3 core curve shapes—Concave PPC (increasing opportunity cost, real-world case), Straight-line PPC (constant opportunity cost), and Convex PPC (decreasing opportunity cost).',
  },
  {
    id: 'builtin-econ-cost-curves',
    title: 'Cost Curves (MC & AC)',
    subtitle: 'Output Q slider showing MC intersecting AC minimum',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 11'],
    collegeYears: ['2nd Year', '3rd Year / Honours'],
    plotterPreset: 'cost-curves',
    formulaLabel: 'At min AC: MC = AC',
    schoolNote:
      'Class 11 NCERT Producer Behaviour & Cost: Both AC and MC are U-shaped due to the Law of Variable Proportions. As long as MC lies BELOW AC, AC falls; when MC equals AC, AC is at its exact minimum; once MC rises ABOVE AC, AC starts rising.',
    collegeNote:
      'Mathematical Proof (BA / B.Sc Economics): Since AC = TC/Q, differentiating gives d(AC)/dQ = [Q·(dTC/dQ) − TC]/Q² = (MC − AC)/Q. Setting d(AC)/dQ = 0 proves analytically that Marginal Cost MUST cut Average Cost strictly from below at its minimum.',
    competitiveNote:
      'UPSC / UGC-NET / IES Trap Alert: Notice that MC reaches its own minimum BEFORE AC reaches its minimum! Between MC’s minimum and AC’s minimum, MC is already rising while AC is still falling.',
  },
  {
    id: 'builtin-econ-indifference',
    title: 'Indifference Curve & Budget Line',
    subtitle: 'Income & price sliders for Consumer Equilibrium E*',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 11'],
    collegeYears: ['2nd Year', '3rd Year / Honours'],
    plotterPreset: 'indifference',
    formulaLabel: 'MRSxy = Px / Py',
    schoolNote:
      'Class 11 NCERT Consumer’s Equilibrium (Ordinal Utility): A rational consumer maximizes satisfaction where the Budget Line (Px·X + Py·Y = M) is tangent to the highest attainable convex Indifference Curve. At tangency E*, slope of IC (MRS) equals slope of Budget Line (Px/Py).',
    collegeNote:
      'Microeconomic Optimization (Lagrangian): Maximizing U(X, Y) = X^α·Y^(1−α) subject to Px·X + Py·Y = M yields Marshallian demands X* = αM/Px and Y* = (1−α)M/Py. Increasing Income M causes a parallel outward shift; changing Px pivots the budget line around the Y-intercept.',
    competitiveNote:
      'UGC-NET / UPSC Economics Optional: Tangency MRSxy = Px/Py is only the first-order condition—the second-order condition requires the Indifference Curve to be strictly CONVEX to the origin (diminishing MRS) at the equilibrium point.',
  },
  {
    id: 'builtin-econ-ad-as',
    title: 'AD–AS Equilibrium & Money Supply',
    subtitle: 'Shift Aggregate Demand (Money/Fiscal) & SRAS to inspect GDP & Inflation',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 12'],
    collegeYears: ['2nd Year', '3rd Year / Honours'],
    plotterPreset: 'econ-ad-as',
    formulaLabel: 'AD = C + I + G + NX',
    schoolNote:
      'Class 12 NCERT Macroeconomics (Income Determination & Money/Banking): Expansionary Monetary Policy (lower Repo Rate / higher Money Supply) or Fiscal Stimulus shifts AD right, increasing Real Output Y* and Price Level P*. An output above Full Employment (Yf) creates an Inflationary Gap.',
    collegeNote:
      'Intermediate Macroeconomics (BA 2nd–3rd Year): Connects IS–LM monetary expansion directly to Aggregate Demand shifts against an upward-sloping Short-Run AS and vertical Long-Run AS (Potential GDP Yf), illustrating demand-pull inflation vs stagflation (leftward SRAS shock).',
    competitiveNote:
      'UPSC CSE / RBI Grade B / UGC-NET Key Concept: Stagflation occurs when SRAS shifts LEFT (e.g., oil price shock), causing BOTH Price Level P* to rise (inflation) and Real GDP Y* to fall (unemployment)—a policy dilemma for central banks.',
  },
  {
    id: 'builtin-econ-lorenz',
    title: 'Lorenz Curve & Gini Coefficient',
    subtitle: 'Interactive income distribution curve & equality gap simulator',
    destination: 'interactive-graphs',
    graphSubject: 'economics',
    studyMotive: 'all',
    schoolClasses: ['Class 12'],
    collegeYears: ['2nd Year', '3rd Year / Honours'],
    plotterPreset: 'econ-lorenz',
    formulaLabel: 'Gini = A / (A + B)',
    schoolNote:
      'Class 12 Macroeconomics & Indian Economic Development: The 45° diagonal represents Perfect Equality (50% of people earn 50% of income). The further the Lorenz Curve bows away from the 45° line, the higher the income inequality and the closer the Gini Coefficient approaches 1.',
    collegeNote:
      'Welfare & Public Economics (BA Honours 3rd Year): For power-law Lorenz curve L(p) = p^k (k ≥ 1), the Gini Index integrates cleanly to G = (k − 1)/(k + 1). Progressive taxation and targeted transfers pull L(p) inward toward the line of equality.',
    competitiveNote:
      'UPSC Prelims / SSC / UGC-NET High-Frequency Fact: Gini Coefficient ranges from 0 (Perfect Equality — everyone earns the same) to 1 (or 100% — Perfect Inequality where one person holds all income).',
  },
];

export const BUILTIN_SCIENCE_SIMULATORS: InteractiveGraphItem[] = [
  // === PHYSICS (2 BUILT-IN DEMOS) ===
  {
    id: 'builtin-sci-velocity-time',
    title: 'Velocity–Time Graph (v = u + at)',
    subtitle: 'Adjust initial velocity u, acceleration a & time t',
    destination: 'science',
    scienceBranch: 'physics',
    plotterPreset: 'velocity-time',
    formulaLabel: 'v = u + at · s = Area',
    generalNote:
      'Kinematics Core Law: The SLOPE of a Velocity–Time graph equals Acceleration (a = dv/dt), and the shaded AREA enclosed between the graph and the time axis equals total Displacement (s = ut + ½at²). Zero slope means uniform velocity; negative slope means retardation.',
  },
  {
    id: 'builtin-sci-ohms-law',
    title: "Ohm's Law Simulator (V = IR)",
    subtitle: 'Interactive Voltage V, Resistance R & V–I linearity',
    destination: 'science',
    scienceBranch: 'physics',
    plotterPreset: 'ohms-law',
    formulaLabel: 'V = I × R · P = VI',
    generalNote:
      'Electricity Core Law: For an Ohmic conductor at constant temperature, Potential Difference (V) is directly proportional to Current (I). On a V–I graph (V on y-axis, I on x-axis), the straight line passes through the origin with slope equal to Resistance R = V/I.',
  },

  // === CHEMISTRY (2 BUILT-IN DEMOS) ===
  {
    id: 'builtin-sci-boyles-law',
    title: "Boyle's Law (P ∝ 1/V)",
    subtitle: 'Isothermal gas compression & rectangular hyperbola',
    destination: 'science',
    scienceBranch: 'chemistry',
    plotterPreset: 'boyles-law',
    formulaLabel: 'P₁V₁ = P₂V₂ = k',
    generalNote:
      'States of Matter (Gaseous State): At constant temperature (T) and fixed moles (n), gas pressure varies inversely with volume (P = k/V). Halving the volume doubles the pressure, tracing an isothermal rectangular hyperbola; higher temperature shifts the curve upward-right.',
  },
  {
    id: 'builtin-sci-titration-ph',
    title: 'Titration pH Curve (Acid–Base)',
    subtitle: 'Strong Acid (HCl) titrated with Strong Base (NaOH)',
    destination: 'science',
    scienceBranch: 'chemistry',
    plotterPreset: 'titration-ph',
    formulaLabel: 'Equivalence pH = 7.0',
    generalNote:
      'Ionic Equilibrium & Volumetric Analysis: Initially pH stays strongly acidic (1–2) until just before neutralization, where a single drop of NaOH triggers a steep vertical jump from pH ~3 to pH ~11 across the exact Equivalence Point (pH = 7.0 for strong acid–strong base).',
  },

  // === BIOLOGY (2 BUILT-IN DEMOS) ===
  {
    id: 'builtin-sci-enzyme-activity',
    title: 'Enzyme Activity Curve (Temp & pH)',
    subtitle: 'Optimum peak & thermal denaturation curve',
    destination: 'science',
    scienceBranch: 'biology',
    plotterPreset: 'enzyme-activity',
    formulaLabel: 'Optimum T ≈ 37°C',
    generalNote:
      'Biomolecules & Human Physiology: Enzyme-catalyzed reaction rate rises with temperature as molecular collisions increase, peaks sharply at the Optimum Temperature (~37°C for human enzymes), and plummets abruptly above ~45–50°C as heat breaks H-bonds and irreversibly denatures the active site.',
  },
  {
    id: 'builtin-sci-population-growth',
    title: 'Population Growth Curve (J vs S)',
    subtitle: 'Exponential J-curve vs Verhulst-Pearl Logistic S-curve',
    destination: 'science',
    scienceBranch: 'biology',
    plotterPreset: 'population-growth',
    formulaLabel: 'dN/dt = rN(1 − N/K)',
    generalNote:
      'Ecology (Organisms & Populations, NCERT Class 12): Unlimited resources produce a J-shaped exponential curve (dN/dt = rN). Realistic limited habitats enforce Carrying Capacity (K), creating the S-shaped Logistic (Sigmoid) curve with Lag, Log (Exponential), Deceleration, and Asymptote phases.',
  },
];

// =========================================================================
// 1. LINEAR EQUATION SIMULATOR (y = mx + c)
// =========================================================================
const LinearGraphSim: React.FC = () => {
  const [m, setM] = useState(1.5);
  const [c, setC] = useState(-1.5);
  const W = 540;
  const H = 360;
  const X_MIN = -10;
  const X_MAX = 10;
  const Y_MIN = -8;
  const Y_MAX = 8;
  const toX = (x: number) => ((x - X_MIN) / (X_MAX - X_MIN)) * W;
  const toY = (y: number) => ((Y_MAX - y) / (Y_MAX - Y_MIN)) * H;

  const xInt = Math.abs(m) > 0.01 ? -c / m : null;
  const angleDeg = (Math.atan(m) * 180) / Math.PI;
  const eq = `y = ${m.toFixed(1)}x ${c >= 0 ? '+' : '−'} ${Math.abs(c).toFixed(1)}`;

  const linePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = X_MIN + (i / 100) * (X_MAX - X_MIN);
      const y = m * x + c;
      if (y >= Y_MIN - 4 && y <= Y_MAX + 4) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [m, c]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-base sm:text-lg font-bold text-[#102A56] dark:text-white tabular-nums">
            {eq}
          </span>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            θ = {angleDeg.toFixed(1)}°
          </span>
        </div>
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {Array.from({ length: 21 }, (_, i) => i - 10).map((gx) => (
              <g key={`lx-${gx}`}>
                <line
                  x1={toX(gx)}
                  y1={0}
                  x2={toX(gx)}
                  y2={H}
                  stroke={gx === 0 ? '#64748B' : '#CBD5E1'}
                  strokeOpacity={gx === 0 ? 0.85 : 0.3}
                  strokeWidth={gx === 0 ? 1.6 : 1}
                />
                {gx !== 0 && gx % 2 === 0 && (
                  <text x={toX(gx)} y={toY(0) + 14} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">
                    {gx}
                  </text>
                )}
              </g>
            ))}
            {Array.from({ length: 17 }, (_, i) => i - 8).map((gy) => (
              <g key={`ly-${gy}`}>
                <line
                  x1={0}
                  y1={toY(gy)}
                  x2={W}
                  y2={toY(gy)}
                  stroke={gy === 0 ? '#64748B' : '#CBD5E1'}
                  strokeOpacity={gy === 0 ? 0.85 : 0.3}
                  strokeWidth={gy === 0 ? 1.6 : 1}
                />
                {gy !== 0 && gy % 2 === 0 && (
                  <text x={toX(0) - 8} y={toY(gy) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">
                    {gy}
                  </text>
                )}
              </g>
            ))}
            <text x={W - 14} y={toY(0) - 8} fontSize="11" fontWeight="700" className="fill-slate-500 font-mono">x</text>
            <text x={toX(0) + 10} y={16} fontSize="11" fontWeight="700" className="fill-slate-500 font-mono">y</text>

            <path d={linePath} fill="none" stroke="#2563EB" strokeWidth={3} strokeLinecap="round" />

            {c >= Y_MIN && c <= Y_MAX && (
              <circle cx={toX(0)} cy={toY(c)} r={5.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
            )}
            {xInt !== null && xInt >= X_MIN && xInt <= X_MAX && (
              <circle cx={toX(xInt)} cy={toY(0)} r={5.5} fill="#14B8A6" stroke="#FFFFFF" strokeWidth={2} />
            )}
          </svg>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#2563EB] inline-block" /> Line y = mx + c</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] inline-block" /> y-intercept (0, c)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#14B8A6] inline-block" /> x-intercept (−c/m, 0)</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Adjust Parameters
          </span>
          <button
            type="button"
            onClick={() => { setM(1.5); setC(-1.5); }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="lin-m" className="font-semibold text-[#102A56] dark:text-white">Slope (m)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">m = {m.toFixed(1)}</span>
            </div>
            <input id="lin-m" type="range" min={-5} max={5} step={0.1} value={m} onChange={(e) => setM(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="lin-c" className="font-semibold text-[#102A56] dark:text-white">y-Intercept (c)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">c = {c.toFixed(1)}</span>
            </div>
            <input id="lin-c" type="range" min={-6} max={6} step={0.2} value={c} onChange={(e) => setC(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">y-Intercept</span>
            <span className="font-mono font-semibold text-[#DC2626] dark:text-rose-400">(0, {c.toFixed(1)})</span>
          </div>
          <div className="flex justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">x-Intercept</span>
            <span className="font-mono font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
              {xInt !== null ? `(${xInt.toFixed(2)}, 0)` : 'None (Horizontal)'}
            </span>
          </div>
          <div className="flex justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Line Behavior</span>
            <span className="font-semibold text-[#102A56] dark:text-white">
              {m > 0.05 ? 'Strictly Increasing' : m < -0.05 ? 'Strictly Decreasing' : 'Constant Horizontal'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. QUADRATIC PARABOLA SIMULATOR (y = ax² + bx + c)
// =========================================================================
const QuadraticGraphSim: React.FC = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const W = 540;
  const H = 360;
  const X_MIN = -10;
  const X_MAX = 10;
  const Y_MIN = -8;
  const Y_MAX = 8;
  const toX = (x: number) => ((x - X_MIN) / (X_MAX - X_MIN)) * W;
  const toY = (y: number) => ((Y_MAX - y) / (Y_MAX - Y_MIN)) * H;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const x = X_MIN + (i / 200) * (X_MAX - X_MIN);
      const y = a * x * x + b * x + c;
      if (y >= Y_MIN - 6 && y <= Y_MAX + 6) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [a, b, c]);

  const analysis = useMemo(() => {
    const eq = `y = ${a.toFixed(1)}x² ${b >= 0 ? '+' : '−'} ${Math.abs(b).toFixed(1)}x ${c >= 0 ? '+' : '−'} ${Math.abs(c).toFixed(1)}`;
    if (Math.abs(a) < 0.01) {
      return { eq, D: null as number | null, vertex: null as { h: number; k: number } | null, roots: [] as number[], status: 'Degenerates to linear (a = 0)' };
    }
    const D = b * b - 4 * a * c;
    const h = -b / (2 * a);
    const k = a * h * h + b * h + c;
    let roots: number[] = [];
    let status = '';
    if (D > 0.001) {
      const s = Math.sqrt(D);
      roots = [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((p, q) => p - q);
      status = '2 Distinct Real Roots (Δ > 0)';
    } else if (Math.abs(D) <= 0.001) {
      roots = [h];
      status = 'Equal Roots Tangent (Δ = 0)';
    } else {
      status = 'No Real Roots (Δ < 0)';
    }
    return { eq, D, vertex: { h, k }, roots, status };
  }, [a, b, c]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="font-mono text-base sm:text-lg font-bold text-[#102A56] dark:text-white tabular-nums">
          {analysis.eq}
        </div>
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {Array.from({ length: 21 }, (_, i) => i - 10).map((gx) => (
              <g key={`qx-${gx}`}>
                <line x1={toX(gx)} y1={0} x2={toX(gx)} y2={H} stroke={gx === 0 ? '#64748B' : '#CBD5E1'} strokeOpacity={gx === 0 ? 0.85 : 0.3} strokeWidth={gx === 0 ? 1.6 : 1} />
                {gx !== 0 && gx % 2 === 0 && (
                  <text x={toX(gx)} y={toY(0) + 14} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{gx}</text>
                )}
              </g>
            ))}
            {Array.from({ length: 17 }, (_, i) => i - 8).map((gy) => (
              <g key={`qy-${gy}`}>
                <line x1={0} y1={toY(gy)} x2={W} y2={toY(gy)} stroke={gy === 0 ? '#64748B' : '#CBD5E1'} strokeOpacity={gy === 0 ? 0.85 : 0.3} strokeWidth={gy === 0 ? 1.6 : 1} />
                {gy !== 0 && gy % 2 === 0 && (
                  <text x={toX(0) - 8} y={toY(gy) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{gy}</text>
                )}
              </g>
            ))}
            {analysis.vertex && analysis.vertex.h >= X_MIN && analysis.vertex.h <= X_MAX && (
              <line x1={toX(analysis.vertex.h)} y1={0} x2={toX(analysis.vertex.h)} y2={H} stroke="#14B8A6" strokeWidth={1.3} strokeDasharray="5 5" />
            )}
            <path d={curvePath} fill="none" stroke="#2563EB" strokeWidth={3} strokeLinecap="round" />
            {analysis.roots.map((r, i) =>
              r >= X_MIN && r <= X_MAX ? (
                <circle key={i} cx={toX(r)} cy={toY(0)} r={5.5} fill="#14B8A6" stroke="#FFFFFF" strokeWidth={1.8} />
              ) : null
            )}
            {analysis.vertex && analysis.vertex.h >= X_MIN && analysis.vertex.h <= X_MAX && analysis.vertex.k >= Y_MIN && analysis.vertex.k <= Y_MAX && (
              <circle cx={toX(analysis.vertex.h)} cy={toY(analysis.vertex.k)} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
            )}
          </svg>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#2563EB] inline-block" /> Parabola</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] inline-block" /> Vertex (h, k)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#14B8A6] inline-block" /> Real Roots</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Adjust Coefficients
          </span>
          <button
            type="button"
            onClick={() => { setA(1); setB(-2); setC(-3); }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3.5">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="quad-a" className="font-semibold text-[#102A56] dark:text-white">Coefficient a (Curvature)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">a = {a.toFixed(1)}</span>
            </div>
            <input id="quad-a" type="range" min={-3} max={3} step={0.1} value={a} onChange={(e) => setA(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="quad-b" className="font-semibold text-[#102A56] dark:text-white">Coefficient b (Shift)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">b = {b.toFixed(1)}</span>
            </div>
            <input id="quad-b" type="range" min={-6} max={6} step={0.2} value={b} onChange={(e) => setB(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="quad-c" className="font-semibold text-[#102A56] dark:text-white">Constant c (y-intercept)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">c = {c.toFixed(1)}</span>
            </div>
            <input id="quad-c" type="range" min={-6} max={6} step={0.2} value={c} onChange={(e) => setC(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Roots Status</span>
            <span className="font-semibold text-[#102A56] dark:text-white inline-flex items-center gap-1">
              {analysis.roots.length > 0 ? <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
              {analysis.status}
            </span>
          </div>
          {analysis.D !== null && (
            <div className="flex justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Discriminant (Δ)</span>
              <span className="font-mono font-semibold text-[#102A56] dark:text-white">{analysis.D.toFixed(2)}</span>
            </div>
          )}
          {analysis.vertex && (
            <div className="flex justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Vertex (h, k)</span>
              <span className="font-mono font-semibold text-[#DC2626] dark:text-rose-400">
                ({analysis.vertex.h.toFixed(2)}, {analysis.vertex.k.toFixed(2)})
              </span>
            </div>
          )}
          <div className="flex justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Real Roots</span>
            <span className="font-mono font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
              {analysis.roots.length > 0 ? analysis.roots.map((r) => r.toFixed(2)).join(', ') : 'Complex'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 3. TRIGONOMETRIC WAVES SIMULATOR (sin & cos)
// =========================================================================
const TrigWaveSim: React.FC = () => {
  const [amp, setAmp] = useState(2);
  const [freq, setFreq] = useState(1);
  const [waveMode, setWaveMode] = useState<'both' | 'sin' | 'cos'>('both');

  const W = 540;
  const H = 340;
  const X_MIN = -2 * Math.PI;
  const X_MAX = 2 * Math.PI;
  const Y_MIN = -4.5;
  const Y_MAX = 4.5;
  const toX = (x: number) => ((x - X_MIN) / (X_MAX - X_MIN)) * W;
  const toY = (y: number) => ((Y_MAX - y) / (Y_MAX - Y_MIN)) * H;

  const { sinPath, cosPath } = useMemo(() => {
    const sPts: string[] = [];
    const cPts: string[] = [];
    for (let i = 0; i <= 240; i++) {
      const x = X_MIN + (i / 240) * (X_MAX - X_MIN);
      const sy = amp * Math.sin(freq * x);
      const cy = amp * Math.cos(freq * x);
      sPts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(sy).toFixed(1)}`);
      cPts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(cy).toFixed(1)}`);
    }
    return { sinPath: sPts.join(' '), cosPath: cPts.join(' ') };
  }, [amp, freq]);

  const piTicks = [
    { val: -2 * Math.PI, label: '−2π' },
    { val: -Math.PI, label: '−π' },
    { val: -Math.PI / 2, label: '−π/2' },
    { val: Math.PI / 2, label: 'π/2' },
    { val: Math.PI, label: 'π' },
    { val: 2 * Math.PI, label: '2π' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            y = {amp.toFixed(1)}·sin({freq.toFixed(1)}x) &nbsp;|&nbsp; y = {amp.toFixed(1)}·cos({freq.toFixed(1)}x)
          </span>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            Period T = {(2 / freq).toFixed(2)}π
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {piTicks.map((t) => (
              <g key={t.label}>
                <line x1={toX(t.val)} y1={0} x2={toX(t.val)} y2={H} stroke="#CBD5E1" strokeOpacity={0.35} strokeDasharray="3 3" />
                <text x={toX(t.val)} y={toY(0) + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">
                  {t.label}
                </text>
              </g>
            ))}
            {[-4, -2, 0, 2, 4].map((gy) => (
              <g key={gy}>
                <line x1={0} y1={toY(gy)} x2={W} y2={toY(gy)} stroke={gy === 0 ? '#64748B' : '#CBD5E1'} strokeOpacity={gy === 0 ? 0.85 : 0.3} strokeWidth={gy === 0 ? 1.6 : 1} />
                {gy !== 0 && (
                  <text x={toX(0) - 8} y={toY(gy) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{gy}</text>
                )}
              </g>
            ))}
            <line x1={toX(0)} y1={0} x2={toX(0)} y2={H} stroke="#64748B" strokeOpacity={0.85} strokeWidth={1.6} />

            {(waveMode === 'both' || waveMode === 'sin') && (
              <path d={sinPath} fill="none" stroke="#2563EB" strokeWidth={2.8} strokeLinecap="round" />
            )}
            {(waveMode === 'both' || waveMode === 'cos') && (
              <path d={cosPath} fill="none" stroke="#14B8A6" strokeWidth={2.6} strokeDasharray={waveMode === 'both' ? '6 4' : undefined} strokeLinecap="round" />
            )}
          </svg>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#2563EB] inline-block" /> sin wave</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#14B8A6] inline-block" /> cos wave (90° lead)</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
            {(['both', 'sin', 'cos'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWaveMode(mode)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  waveMode === mode ? 'bg-white dark:bg-[#111C33] text-[#2563EB] dark:text-[#60A5FA] shadow-xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {mode === 'both' ? 'sin & cos' : mode}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => { setAmp(2); setFreq(1); setWaveMode('both'); }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="trig-a" className="font-semibold text-[#102A56] dark:text-white">Amplitude (A)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">A = {amp.toFixed(1)}</span>
            </div>
            <input id="trig-a" type="range" min={0.5} max={4} step={0.1} value={amp} onChange={(e) => setAmp(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="trig-f" className="font-semibold text-[#102A56] dark:text-white">Frequency (f)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">f = {freq.toFixed(1)}</span>
            </div>
            <input id="trig-f" type="range" min={0.5} max={3} step={0.1} value={freq} onChange={(e) => setFreq(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Range [Min, Max]</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">[−{amp.toFixed(1)}, +{amp.toFixed(1)}]</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Time Period (T = 2π/f)</span>
            <span className="font-mono font-semibold text-[#0D9488] dark:text-[#2DD4BF]">{((2 * Math.PI) / freq).toFixed(2)} rad</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Phase Difference</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">π/2 rad (90°)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. ECONOMICS: DEMAND & SUPPLY EQUILIBRIUM (P*, Q*)
// =========================================================================
const DemandSupplySim: React.FC = () => {
  const [demandShift, setDemandShift] = useState(0); // -25 to +25
  const [supplyShift, setSupplyShift] = useState(0); // -25 to +25

  // Model: Demand: P = (100 + demandShift) - 0.8 * Q  | Supply: P = (20 - supplyShift) + 0.8 * Q
  const W = 540;
  const H = 360;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const toX = (q: number) => PAD.l + (q / 100) * (W - PAD.l - PAD.r);
  const toY = (p: number) => H - PAD.b - (p / 120) * (H - PAD.t - PAD.b);

  const eq0Q = 50;
  const eq0P = 60;
  const qStar = Math.max(5, Math.min(95, (80 + demandShift + supplyShift) / 1.6));
  const pStar = Math.max(5, Math.min(115, 100 + demandShift - 0.8 * qStar));

  const d0Path = `M ${toX(5)} ${toY(96)} L ${toX(95)} ${toY(24)}`;
  const s0Path = `M ${toX(5)} ${toY(24)} L ${toX(95)} ${toY(96)}`;

  const clampLine = (fn: (q: number) => number) => {
    const pts: string[] = [];
    for (let q = 0; q <= 100; q += 2) {
      const p = fn(q);
      if (p >= 2 && p <= 118) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(q).toFixed(1)} ${toY(p).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  const d1Path = clampLine((q) => 100 + demandShift - 0.8 * q);
  const s1Path = clampLine((q) => 20 - supplyShift + 0.8 * q);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Equilibrium: P* = ₹{pStar.toFixed(1)} · Q* = {qStar.toFixed(1)} units
          </span>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {pStar > eq0P + 0.5 ? 'Price ↑' : pStar < eq0P - 0.5 ? 'Price ↓' : 'Baseline Price'} ·{' '}
            {qStar > eq0Q + 0.5 ? 'Qty ↑' : qStar < eq0Q - 0.5 ? 'Qty ↓' : 'Baseline Qty'}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[20, 40, 60, 80, 100].map((val) => (
              <g key={val}>
                <line x1={PAD.l} y1={toY(val)} x2={W - PAD.r} y2={toY(val)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(val) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{val}</text>
                <line x1={toX(val)} y1={PAD.t} x2={toX(val)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={toX(val)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{val}</text>
              </g>
            ))}
            {/* Axes */}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={18} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Price (P)</text>
            <text x={W - PAD.r - 45} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Quantity (Q)</text>

            {/* Original Baseline Curves */}
            <path d={d0Path} fill="none" stroke="#93C5FD" strokeWidth={1.8} strokeDasharray="5 4" />
            <path d={s0Path} fill="none" stroke="#5EEAD4" strokeWidth={1.8} strokeDasharray="5 4" />

            {/* Shifted Active Curves */}
            <path d={d1Path} fill="none" stroke="#2563EB" strokeWidth={3} strokeLinecap="round" />
            <path d={s1Path} fill="none" stroke="#0D9488" strokeWidth={3} strokeLinecap="round" />

            {/* Drop lines to P* and Q* */}
            <line x1={PAD.l} y1={toY(pStar)} x2={toX(qStar)} y2={toY(pStar)} stroke="#DC2626" strokeWidth={1.5} strokeDasharray="4 4" />
            <line x1={toX(qStar)} y1={toY(pStar)} x2={toX(qStar)} y2={H - PAD.b} stroke="#DC2626" strokeWidth={1.5} strokeDasharray="4 4" />

            {/* Equilibrium Marker E* */}
            <circle cx={toX(qStar)} cy={toY(pStar)} r={6.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
            <text x={toX(qStar) + 10} y={toY(pStar) - 8} fontSize="12" fontWeight="700" className="fill-rose-600 dark:fill-rose-400 font-mono">
              E* ({qStar.toFixed(0)}, {pStar.toFixed(0)})
            </text>
          </svg>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#2563EB] inline-block" /> Demand (D)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#0D9488] inline-block" /> Supply (S)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] inline-block" /> Market Equilibrium E* (Q*, P*)</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Shift Market Curves</span>
          <button type="button" onClick={() => { setDemandShift(0); setSupplyShift(0); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="econ-d" className="font-semibold text-[#102A56] dark:text-white">Demand Shift (Income / Tastes)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{demandShift >= 0 ? `+${demandShift}` : demandShift}</span>
            </div>
            <input id="econ-d" type="range" min={-25} max={25} step={1} value={demandShift} onChange={(e) => setDemandShift(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="econ-s" className="font-semibold text-[#102A56] dark:text-white">Supply Shift (Tech / Input Cost)</label>
              <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{supplyShift >= 0 ? `+${supplyShift}` : supplyShift}</span>
            </div>
            <input id="econ-s" type="range" min={-25} max={25} step={1} value={supplyShift} onChange={(e) => setSupplyShift(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Equilibrium Price (P*)</span>
            <span className="font-mono font-bold text-[#DC2626] dark:text-rose-400">₹{pStar.toFixed(1)} (vs ₹60.0)</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Equilibrium Quantity (Q*)</span>
            <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{qStar.toFixed(1)} units (vs 50.0)</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Total Market Revenue</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">₹{(pStar * qStar).toFixed(0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 5. ECONOMICS: PRODUCTION POSSIBILITY CURVE (PPC)
// =========================================================================
const PpcSim: React.FC = () => {
  const [resourceScale, setResourceScale] = useState(1.0); // 0.7 to 1.35
  const [allocAngle, setAllocAngle] = useState(45); // 10 to 80 deg

  const W = 540;
  const H = 360;
  const PAD = { l: 58, r: 24, t: 24, b: 44 };
  const MAX_VAL = 120;
  const toX = (x: number) => PAD.l + (x / MAX_VAL) * (W - PAD.l - PAD.r);
  const toY = (y: number) => H - PAD.b - (y / MAX_VAL) * (H - PAD.t - PAD.b);

  const buildArc = (scale: number) => {
    const a = 80 * scale;
    const b = 80 * scale;
    const pts: string[] = [];
    for (let deg = 0; deg <= 90; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const x = a * Math.cos(rad);
      const y = b * Math.sin(rad);
      pts.push(`${deg === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const rad = (allocAngle * Math.PI) / 180;
  const maxAxis = 80 * resourceScale;
  const curX = maxAxis * Math.cos(rad);
  const curY = maxAxis * Math.sin(rad);
  const mrt = curX / Math.max(1, curY); // |dy/dx| for circle x^2 + y^2 = r^2

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Active Mix: Good X = {curX.toFixed(1)} · Good Y = {curY.toFixed(1)}
          </span>
          <span className="text-xs font-mono text-[#0D9488] dark:text-[#2DD4BF]">
            MRT = {mrt.toFixed(2)} Y/X
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[20, 40, 60, 80, 100].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{v}</text>
                <line x1={toX(v)} y1={PAD.t} x2={toX(v)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={toX(v)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{v}</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={14} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Capital Goods (Y)</text>
            <text x={W - PAD.r - 110} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Consumer Goods (X)</text>

            {/* Baseline PPC */}
            <path d={buildArc(1.0)} fill="none" stroke="#94A3B8" strokeWidth={1.8} strokeDasharray="5 4" />
            {/* Shifted PPC */}
            <path d={buildArc(resourceScale)} fill="none" stroke="#2563EB" strokeWidth={3.2} strokeLinecap="round" />

            {/* Region Markers */}
            <circle cx={toX(25)} cy={toY(25)} r={4.5} fill="#F59E0B" />
            <text x={toX(25) + 8} y={toY(25) + 3} fontSize="10" fontWeight="600" className="fill-amber-600 dark:fill-amber-400">Inefficient (Inside)</text>

            <circle cx={toX(102)} cy={toY(96)} r={4.5} fill="#64748B" />
            <text x={toX(102) - 8} y={toY(96) - 8} textAnchor="end" fontSize="10" fontWeight="600" className="fill-slate-500 dark:fill-slate-400">Unattainable (Outside)</text>

            {/* Active Efficient Point */}
            <line x1={PAD.l} y1={toY(curY)} x2={toX(curX)} y2={toY(curY)} stroke="#14B8A6" strokeDasharray="4 4" />
            <line x1={toX(curX)} y1={toY(curY)} x2={toX(curX)} y2={H - PAD.b} stroke="#14B8A6" strokeDasharray="4 4" />
            <circle cx={toX(curX)} cy={toY(curY)} r={6.5} fill="#14B8A6" stroke="#FFFFFF" strokeWidth={2} />
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Economy Controls</span>
          <button type="button" onClick={() => { setResourceScale(1.0); setAllocAngle(45); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="ppc-res" className="font-semibold text-[#102A56] dark:text-white">Resource / Tech Growth</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{Math.round(resourceScale * 100)}%</span>
            </div>
            <input id="ppc-res" type="range" min={0.7} max={1.35} step={0.05} value={resourceScale} onChange={(e) => setResourceScale(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="ppc-alloc" className="font-semibold text-[#102A56] dark:text-white">Allocation Along Frontier</label>
              <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">X: {curX.toFixed(0)} · Y: {curY.toFixed(0)}</span>
            </div>
            <input id="ppc-alloc" type="range" min={10} max={80} step={1} value={allocAngle} onChange={(e) => setAllocAngle(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Frontier Shift</span>
            <span className="font-semibold text-[#102A56] dark:text-white">
              {resourceScale > 1.02 ? 'Economic Growth (Outward)' : resourceScale < 0.98 ? 'Resource Contraction (Inward)' : 'Baseline Capacity'}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Opportunity Cost (MRT)</span>
            <span className="font-mono font-semibold text-[#0D9488] dark:text-[#2DD4BF]">{mrt.toFixed(2)} units of Y per X</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 6. ECONOMICS: COST CURVES (MC & AC INTERSECTION AT MIN AC)
// =========================================================================
const CostCurvesSim: React.FC = () => {
  const [qVal, setQVal] = useState(5); // 1 to 10
  // Classic cubic TC(Q) = Q^3 - 10Q^2 + 45Q + 50 => AC(Q) = Q^2 - 10Q + 45 + 50/Q; MC(Q) = 3Q^2 - 20Q + 45
  // Better exact analytical minimum at Q = 5: Let TC(Q) = Q^3 - 9Q^2 + 35Q + 25 =>
  // AC(Q) = Q^2 - 9Q + 35 + 25/Q, dAC/dQ = 2Q - 9 - 25/Q^2 = 0 at Q = 5 (2*5 - 9 - 25/25 = 0!)
  // At Q=5: AC = 25 - 45 + 35 + 5 = 20; MC = 3(25) - 18(5) + 35 = 75 - 90 + 35 = 20! Exact intersection!
  const calcAC = (q: number) => q * q - 9 * q + 35 + 25 / q;
  const calcMC = (q: number) => 3 * q * q - 18 * q + 35;

  const W = 540;
  const H = 360;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const toX = (q: number) => PAD.l + (q / 10) * (W - PAD.l - PAD.r);
  const toY = (cost: number) => H - PAD.b - (cost / 100) * (H - PAD.t - PAD.b);

  const { acPath, mcPath } = useMemo(() => {
    const acPts: string[] = [];
    const mcPts: string[] = [];
    for (let i = 10; i <= 98; i++) {
      const q = i / 10;
      const ac = calcAC(q);
      const mc = calcMC(q);
      if (ac <= 100) acPts.push(`${acPts.length === 0 ? 'M' : 'L'} ${toX(q).toFixed(1)} ${toY(ac).toFixed(1)}`);
      if (mc <= 100) mcPts.push(`${mcPts.length === 0 ? 'M' : 'L'} ${toX(q).toFixed(1)} ${toY(mc).toFixed(1)}`);
    }
    return { acPath: acPts.join(' '), mcPath: mcPts.join(' ') };
  }, []);

  const curAC = calcAC(qVal);
  const curMC = calcMC(qVal);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Output Q = {qVal.toFixed(1)} · AC = ₹{curAC.toFixed(1)} · MC = ₹{curMC.toFixed(1)}
          </span>
          <span className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
            Min AC at Q = 5.0 (MC = AC = ₹20)
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[20, 40, 60, 80].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{v}</text>
              </g>
            ))}
            {[2, 4, 5, 6, 8, 10].map((q) => (
              <g key={q}>
                <line x1={toX(q)} y1={PAD.t} x2={toX(q)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.25} />
                <text x={toX(q)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{q}</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={14} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Cost (₹)</text>
            <text x={W - PAD.r - 65} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Output (Q)</text>

            {/* Curves */}
            <path d={acPath} fill="none" stroke="#2563EB" strokeWidth={3} strokeLinecap="round" />
            <path d={mcPath} fill="none" stroke="#DC2626" strokeWidth={3} strokeLinecap="round" />

            {/* Exact Min AC Intersection Highlight (5, 20) */}
            <circle cx={toX(5)} cy={toY(20)} r={6} fill="#14B8A6" stroke="#FFFFFF" strokeWidth={2} />
            <text x={toX(5) + 8} y={toY(20) + 14} fontSize="10" fontWeight="700" className="fill-teal-600 dark:fill-teal-400 font-mono">
              Min AC (Q=5, MC=AC=20)
            </text>

            {/* Current Output Vertical Guide */}
            <line x1={toX(qVal)} y1={PAD.t} x2={toX(qVal)} y2={H - PAD.b} stroke="#F59E0B" strokeWidth={1.5} strokeDasharray="4 4" />
            {curAC <= 100 && <circle cx={toX(qVal)} cy={toY(curAC)} r={5} fill="#2563EB" stroke="#FFFFFF" strokeWidth={1.8} />}
            {curMC <= 100 && <circle cx={toX(qVal)} cy={toY(curMC)} r={5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={1.8} />}
          </svg>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#2563EB] inline-block" /> Average Cost (AC)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#DC2626] inline-block" /> Marginal Cost (MC)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#14B8A6] inline-block" /> Min AC (MC = AC)</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Explore Output Level</span>
          <button type="button" onClick={() => setQVal(5)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Snap to Min AC
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4">
          <div className="flex justify-between text-xs sm:text-sm mb-1.5">
            <label htmlFor="cost-q" className="font-semibold text-[#102A56] dark:text-white">Output Quantity (Q)</label>
            <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">Q = {qVal.toFixed(1)} units</span>
          </div>
          <input id="cost-q" type="range" min={1.2} max={8.2} step={0.1} value={qVal} onChange={(e) => setQVal(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Average Cost (AC)</span>
            <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">₹{curAC.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Marginal Cost (MC)</span>
            <span className="font-mono font-bold text-[#DC2626] dark:text-rose-400">₹{curMC.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Relationship</span>
            <span className="font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
              {Math.abs(curMC - curAC) < 0.6
                ? 'MC = AC (AC at Minimum!)'
                : curMC < curAC
                  ? 'MC < AC → AC is Falling'
                  : 'MC > AC → AC is Rising'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 7. ECONOMICS: INDIFFERENCE CURVE & BUDGET LINE (CONSUMER EQUILIBRIUM)
// =========================================================================
const IndifferenceCurveSim: React.FC = () => {
  const [income, setIncome] = useState(120); // 60 to 200
  const [priceX, setPriceX] = useState(10); // 5 to 25
  const priceY = 10;

  // Cobb-Douglas U(X,Y) = sqrt(X * Y) => Optimal X* = M/(2Px), Y* = M/(2Py), U* = sqrt(X* Y*)
  const xStar = income / (2 * priceX);
  const yStar = income / (2 * priceY);
  const uStar = Math.sqrt(xStar * yStar);

  const W = 540;
  const H = 360;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const MAX_X = 25;
  const MAX_Y = 25;
  const toX = (x: number) => PAD.l + (x / MAX_X) * (W - PAD.l - PAD.r);
  const toY = (y: number) => H - PAD.b - (y / MAX_Y) * (H - PAD.t - PAD.b);

  const buildIC = (u: number) => {
    const k = u * u;
    const pts: string[] = [];
    for (let i = 4; i <= 250; i++) {
      const x = i / 10;
      const y = k / x;
      if (y >= 0.4 && y <= MAX_Y) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  const maxBudgetX = Math.min(MAX_X, income / priceX);
  const maxBudgetY = Math.min(MAX_Y, income / priceY);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Equilibrium E*: X* = {xStar.toFixed(1)}, Y* = {yStar.toFixed(1)}
          </span>
          <span className="font-mono text-xs text-[#0D9488] dark:text-[#2DD4BF]">
            MRS = Px/Py = {(priceX / priceY).toFixed(2)}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[5, 10, 15, 20].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{v}</text>
                <line x1={toX(v)} y1={PAD.t} x2={toX(v)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={toX(v)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{v}</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={14} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Good Y</text>
            <text x={W - PAD.r - 48} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Good X</text>

            {/* Reference Indifference Map (lower & higher IC) */}
            <path d={buildIC(uStar * 0.72)} fill="none" stroke="#CBD5E1" strokeWidth={1.6} strokeDasharray="4 4" />
            <path d={buildIC(uStar * 1.28)} fill="none" stroke="#CBD5E1" strokeWidth={1.6} strokeDasharray="4 4" />

            {/* Optimal Indifference Curve */}
            <path d={buildIC(uStar)} fill="none" stroke="#14B8A6" strokeWidth={3} strokeLinecap="round" />

            {/* Budget Line */}
            <line
              x1={toX(0)}
              y1={toY(maxBudgetY)}
              x2={toX(maxBudgetX)}
              y2={toY(Math.max(0, (income - priceX * maxBudgetX) / priceY))}
              stroke="#2563EB"
              strokeWidth={2.8}
            />

            {/* Tangency Point E* */}
            {xStar <= MAX_X && yStar <= MAX_Y && (
              <>
                <line x1={PAD.l} y1={toY(yStar)} x2={toX(xStar)} y2={toY(yStar)} stroke="#DC2626" strokeDasharray="4 4" />
                <line x1={toX(xStar)} y1={toY(yStar)} x2={toX(xStar)} y2={H - PAD.b} stroke="#DC2626" strokeDasharray="4 4" />
                <circle cx={toX(xStar)} cy={toY(yStar)} r={6.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
                <text x={toX(xStar) + 10} y={toY(yStar) - 8} fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400 font-mono">
                  E* ({xStar.toFixed(1)}, {yStar.toFixed(1)})
                </text>
              </>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#2563EB] inline-block" /> Budget Line</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#14B8A6] inline-block" /> Indifference Curve (IC)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] inline-block" /> Consumer Equilibrium E*</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Consumer Budget</span>
          <button type="button" onClick={() => { setIncome(120); setPriceX(10); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="ic-m" className="font-semibold text-[#102A56] dark:text-white">Consumer Income (M)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">₹{income}</span>
            </div>
            <input id="ic-m" type="range" min={60} max={200} step={5} value={income} onChange={(e) => setIncome(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="ic-px" className="font-semibold text-[#102A56] dark:text-white">Price of Good X (Px)</label>
              <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">₹{priceX} (Py = ₹10)</span>
            </div>
            <input id="ic-px" type="range" min={5} max={25} step={1} value={priceX} onChange={(e) => setPriceX(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Optimal Bundle (X*, Y*)</span>
            <span className="font-mono font-bold text-[#DC2626] dark:text-rose-400">({xStar.toFixed(1)}, {yStar.toFixed(1)})</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Max Utility Level (U*)</span>
            <span className="font-mono font-semibold text-[#0D9488] dark:text-[#2DD4BF]">{uStar.toFixed(2)} utils</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Slope Condition</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">MRS = {(priceX / priceY).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 8. PHYSICS: VELOCITY–TIME GRAPH (v = u + at & DISPLACEMENT AREA)
// =========================================================================
const VelocityTimeSim: React.FC = () => {
  const [u, setU] = useState(6);
  const [acc, setAcc] = useState(2.5);
  const [timeMax, setTimeMax] = useState(8);

  const W = 540;
  const H = 340;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const toX = (t: number) => PAD.l + (t / 10) * (W - PAD.l - PAD.r);
  const toY = (v: number) => H - PAD.b - ((v + 10) / 50) * (H - PAD.t - PAD.b); // v from -10 to 40

  const vFinal = u + acc * timeMax;
  const displacement = u * timeMax + 0.5 * acc * timeMax * timeMax;
  const clampedV = Math.max(-10, Math.min(40, vFinal));
  const areaPolygon = `${toX(0)},${toY(0)} ${toX(0)},${toY(u)} ${toX(timeMax)},${toY(clampedV)} ${toX(timeMax)},${toY(0)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            v = {u} + ({acc.toFixed(1)})t → v({timeMax}s) = {vFinal.toFixed(1)} m/s
          </span>
          <span className="font-mono text-xs text-[#0D9488] dark:text-[#2DD4BF]">
            Area (s) = {displacement.toFixed(1)} m
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[-10, 0, 10, 20, 30, 40].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke={v === 0 ? '#64748B' : '#CBD5E1'} strokeOpacity={v === 0 ? 0.9 : 0.3} strokeWidth={v === 0 ? 1.8 : 1} />
                <text x={PAD.l - 8} y={toY(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{v}</text>
              </g>
            ))}
            {[2, 4, 6, 8, 10].map((t) => (
              <g key={t}>
                <line x1={toX(t)} y1={PAD.t} x2={toX(t)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={toX(t)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{t}s</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={12} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">v (m/s)</text>
            <text x={W - PAD.r - 55} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Time (s)</text>

            {/* Shaded Displacement Area */}
            <polygon points={areaPolygon} fill="#2563EB" fillOpacity={0.16} />
            <line x1={toX(0)} y1={toY(u)} x2={toX(timeMax)} y2={toY(clampedV)} stroke="#2563EB" strokeWidth={3.2} strokeLinecap="round" />
            <circle cx={toX(0)} cy={toY(u)} r={5} fill="#0D9488" stroke="#FFFFFF" strokeWidth={1.8} />
            <circle cx={toX(timeMax)} cy={toY(clampedV)} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Kinematics Sliders</span>
          <button type="button" onClick={() => { setU(6); setAcc(2.5); setTimeMax(8); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3.5">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="vt-u" className="font-semibold text-[#102A56] dark:text-white">Initial Velocity (u)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{u} m/s</span>
            </div>
            <input id="vt-u" type="range" min={0} max={20} step={1} value={u} onChange={(e) => setU(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="vt-a" className="font-semibold text-[#102A56] dark:text-white">Acceleration (a = slope)</label>
              <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{acc.toFixed(1)} m/s²</span>
            </div>
            <input id="vt-a" type="range" min={-3} max={4} step={0.5} value={acc} onChange={(e) => setAcc(parseFloat(e.target.value))} className="w-full accent-[#0D9488]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="vt-t" className="font-semibold text-[#102A56] dark:text-white">Time Interval (t)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{timeMax} s</span>
            </div>
            <input id="vt-t" type="range" min={1} max={10} step={1} value={timeMax} onChange={(e) => setTimeMax(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Final Velocity (v = u + at)</span>
            <span className="font-mono font-bold text-[#DC2626] dark:text-rose-400">{vFinal.toFixed(1)} m/s</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Displacement (Shaded Area)</span>
            <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{displacement.toFixed(1)} m</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 9. PHYSICS: OHM'S LAW SIMULATOR (V = IR)
// =========================================================================
const OhmsLawSim: React.FC = () => {
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);
  const current = voltage / resistance;
  const power = voltage * current;

  const W = 540;
  const H = 340;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const MAX_I = 12;
  const MAX_V = 24;
  const toX = (i: number) => PAD.l + (i / MAX_I) * (W - PAD.l - PAD.r);
  const toY = (v: number) => H - PAD.b - (v / MAX_V) * (H - PAD.t - PAD.b);

  const lineEndI = Math.min(MAX_I, MAX_V / resistance);
  const lineEndV = lineEndI * resistance;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            I = V / R = {voltage}V / {resistance}Ω = {current.toFixed(2)} A
          </span>
          <span className="font-mono text-xs text-amber-600 dark:text-amber-400">
            Power P = {power.toFixed(1)} W
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[6, 12, 18, 24].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{v}V</text>
              </g>
            ))}
            {[2, 4, 6, 8, 10, 12].map((i) => (
              <g key={i}>
                <line x1={toX(i)} y1={PAD.t} x2={toX(i)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={toX(i)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{i}A</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={12} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Voltage (V)</text>
            <text x={W - PAD.r - 68} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Current I (A)</text>

            <line x1={toX(0)} y1={toY(0)} x2={toX(lineEndI)} y2={toY(lineEndV)} stroke="#2563EB" strokeWidth={3.2} strokeLinecap="round" />

            {current <= MAX_I && (
              <>
                <line x1={PAD.l} y1={toY(voltage)} x2={toX(current)} y2={toY(voltage)} stroke="#DC2626" strokeDasharray="4 4" />
                <line x1={toX(current)} y1={toY(voltage)} x2={toX(current)} y2={H - PAD.b} stroke="#DC2626" strokeDasharray="4 4" />
                <circle cx={toX(current)} cy={toY(voltage)} r={6.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
                <text x={toX(current) + 10} y={toY(voltage) - 8} fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400 font-mono">
                  ({current.toFixed(1)}A, {voltage}V)
                </text>
              </>
            )}
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Circuit Controls</span>
          <button type="button" onClick={() => { setVoltage(12); setResistance(4); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="ohm-v" className="font-semibold text-[#102A56] dark:text-white">Voltage (V)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{voltage} V</span>
            </div>
            <input id="ohm-v" type="range" min={2} max={24} step={1} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="ohm-r" className="font-semibold text-[#102A56] dark:text-white">Resistance (R = Slope)</label>
              <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{resistance} Ω</span>
            </div>
            <input id="ohm-r" type="range" min={2} max={16} step={0.5} value={resistance} onChange={(e) => setResistance(parseFloat(e.target.value))} className="w-full accent-[#0D9488]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Electric Current (I = V/R)</span>
            <span className="font-mono font-bold text-[#DC2626] dark:text-rose-400">{current.toFixed(2)} A</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Power Dissipated (P = VI)</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{power.toFixed(2)} W</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 10. CHEMISTRY: BOYLE'S LAW SIMULATOR (P = k / V)
// =========================================================================
const BoylesLawSim: React.FC = () => {
  const [volume, setVolume] = useState(4); // 1 to 10 L
  const [kConst, setKConst] = useState(24); // 12 to 40 atm·L
  const pressure = kConst / volume;

  const W = 540;
  const H = 340;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const toX = (v: number) => PAD.l + (v / 10) * (W - PAD.l - PAD.r);
  const toY = (p: number) => H - PAD.b - (p / 25) * (H - PAD.t - PAD.b);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 10; i <= 100; i++) {
      const v = i / 10;
      const p = kConst / v;
      if (p <= 25) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(v).toFixed(1)} ${toY(p).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [kConst]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            P × V = {kConst} atm·L → P = {pressure.toFixed(2)} atm at V = {volume.toFixed(1)} L
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[5, 10, 15, 20, 25].map((p) => (
              <g key={p}>
                <line x1={PAD.l} y1={toY(p)} x2={W - PAD.r} y2={toY(p)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(p) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{p}</text>
              </g>
            ))}
            {[2, 4, 6, 8, 10].map((v) => (
              <g key={v}>
                <line x1={toX(v)} y1={PAD.t} x2={toX(v)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={toX(v)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{v}L</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={12} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">P (atm)</text>
            <text x={W - PAD.r - 68} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Volume (L)</text>

            <path d={curvePath} fill="none" stroke="#0D9488" strokeWidth={3.2} strokeLinecap="round" />

            {pressure <= 25 && (
              <>
                <line x1={PAD.l} y1={toY(pressure)} x2={toX(volume)} y2={toY(pressure)} stroke="#2563EB" strokeDasharray="4 4" />
                <line x1={toX(volume)} y1={toY(pressure)} x2={toX(volume)} y2={H - PAD.b} stroke="#2563EB" strokeDasharray="4 4" />
                <circle cx={toX(volume)} cy={toY(pressure)} r={6.5} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
              </>
            )}
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Gas Piston Controls</span>
          <button type="button" onClick={() => { setVolume(4); setKConst(24); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="boyle-v" className="font-semibold text-[#102A56] dark:text-white">Cylinder Volume (V)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{volume.toFixed(1)} L</span>
            </div>
            <input id="boyle-v" type="range" min={1.2} max={10} step={0.2} value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="boyle-k" className="font-semibold text-[#102A56] dark:text-white">Isotherm Constant (nRT)</label>
              <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{kConst} atm·L</span>
            </div>
            <input id="boyle-k" type="range" min={12} max={40} step={2} value={kConst} onChange={(e) => setKConst(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Gas Pressure (P = k/V)</span>
            <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{pressure.toFixed(2)} atm</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">PV Product Check</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">{(pressure * volume).toFixed(1)} atm·L (Constant)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 11. CHEMISTRY: TITRATION pH CURVE (STRONG ACID + STRONG BASE)
// =========================================================================
const TitrationPhSim: React.FC = () => {
  const [naohVol, setNaohVol] = useState(25); // 0 to 50 mL added to 25 mL of 0.1M HCl
  const acidVol = 25;
  const molarity = 0.1;

  const calcPh = (vb: number) => {
    const totalVol = acidVol + vb;
    if (Math.abs(vb - acidVol) < 0.05) return 7.0;
    if (vb < acidVol) {
      const hConc = ((acidVol - vb) * molarity) / totalVol;
      return Math.max(0.5, Math.min(6.9, -Math.log10(hConc)));
    }
    const ohConc = ((vb - acidVol) * molarity) / totalVol;
    return Math.min(13.5, Math.max(7.1, 14 + Math.log10(ohConc)));
  };

  const W = 540;
  const H = 340;
  const PAD = { l: 50, r: 24, t: 24, b: 44 };
  const toX = (v: number) => PAD.l + (v / 50) * (W - PAD.l - PAD.r);
  const toY = (ph: number) => H - PAD.b - (ph / 14) * (H - PAD.t - PAD.b);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const v = (i / 200) * 50;
      const ph = calcPh(v);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(v).toFixed(1)} ${toY(ph).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const curPh = calcPh(naohVol);
  const indicatorStatus =
    curPh < 6.5 ? 'Acidic (Phenolphthalein: Colorless)' : curPh <= 7.5 ? 'Equivalence Point (Neutral pH 7.0)' : 'Basic (Phenolphthalein: Pink)';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            NaOH Added: {naohVol.toFixed(1)} mL → pH = {curPh.toFixed(2)}
          </span>
          <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">
            {indicatorStatus}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[2, 4, 7, 10, 12, 14].map((p) => (
              <g key={p}>
                <line x1={PAD.l} y1={toY(p)} x2={W - PAD.r} y2={toY(p)} stroke={p === 7 ? '#14B8A6' : '#CBD5E1'} strokeOpacity={p === 7 ? 0.7 : 0.3} strokeDasharray={p === 7 ? '4 4' : undefined} />
                <text x={PAD.l - 8} y={toY(p) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{p}</text>
              </g>
            ))}
            {[10, 20, 25, 30, 40, 50].map((v) => (
              <g key={v}>
                <line x1={toX(v)} y1={PAD.t} x2={toX(v)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.25} />
                <text x={toX(v)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{v}</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={14} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">pH</text>
            <text x={W - PAD.r - 115} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Vol. of 0.1M NaOH (mL)</text>

            <path d={curvePath} fill="none" stroke="#7C3AED" strokeWidth={3.2} strokeLinecap="round" />

            {/* Equivalence Marker */}
            <circle cx={toX(25)} cy={toY(7)} r={5.5} fill="#14B8A6" stroke="#FFFFFF" strokeWidth={1.8} />
            {/* Live Cursor */}
            <circle cx={toX(naohVol)} cy={toY(curPh)} r={6.5} fill="#EC4899" stroke="#FFFFFF" strokeWidth={2} />
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Burette Titration</span>
          <button type="button" onClick={() => setNaohVol(25)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Equivalence (25 mL)
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4">
          <div className="flex justify-between text-xs sm:text-sm mb-1.5">
            <label htmlFor="titr-v" className="font-semibold text-[#102A56] dark:text-white">Volume of NaOH Added</label>
            <span className="font-mono font-bold text-violet-600 dark:text-violet-400">{naohVol.toFixed(1)} mL</span>
          </div>
          <input id="titr-v" type="range" min={0} max={50} step={0.5} value={naohVol} onChange={(e) => setNaohVol(parseFloat(e.target.value))} className="w-full accent-violet-600" />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Analyte Sample</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">25.0 mL of 0.1M HCl</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Current Solution pH</span>
            <span className="font-mono font-bold text-pink-600 dark:text-pink-400">{curPh.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Region</span>
            <span className="font-semibold text-[#102A56] dark:text-white">
              {naohVol < 24.5 ? 'Excess H⁺ (Acidic)' : naohVol > 25.5 ? 'Excess OH⁻ (Basic)' : 'Neutralization Point'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 12. BIOLOGY: ENZYME ACTIVITY CURVE (TEMPERATURE & pH)
// =========================================================================
const EnzymeActivitySim: React.FC = () => {
  const [mode, setMode] = useState<'temp' | 'ph'>('temp');
  const [temp, setTemp] = useState(37); // 0 to 70 C
  const [phVal, setPhVal] = useState(7.4); // 1 to 14

  const evalTempRate = (t: number) => {
    if (t <= 37) return 100 * Math.exp(-Math.pow((t - 37) / 16, 2));
    return 100 * Math.exp(-Math.pow((t - 37) / 8.5, 2)); // sharper thermal denaturation drop
  };
  const evalPhRate = (p: number) => 100 * Math.exp(-Math.pow((p - 7.4) / 2.2, 2));

  const W = 540;
  const H = 340;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const maxX = mode === 'temp' ? 70 : 14;
  const toX = (x: number) => PAD.l + (x / maxX) * (W - PAD.l - PAD.r);
  const toY = (r: number) => H - PAD.b - (r / 110) * (H - PAD.t - PAD.b);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = (i / 140) * maxX;
      const r = mode === 'temp' ? evalTempRate(x) : evalPhRate(x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(r).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [mode, maxX]);

  const curX = mode === 'temp' ? temp : phVal;
  const curRate = mode === 'temp' ? evalTempRate(temp) : evalPhRate(phVal);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            {mode === 'temp' ? `Temp = ${temp}°C` : `pH = ${phVal.toFixed(1)}`} → Activity = {curRate.toFixed(0)}%
          </span>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {mode === 'temp'
              ? temp > 52
                ? 'Denatured (Active Site Lost)'
                : Math.abs(temp - 37) <= 4
                  ? 'Optimum Peak (~37°C)'
                  : 'Sub-Optimal Kinetic Rate'
              : Math.abs(phVal - 7.4) <= 0.8
                ? 'Optimum Physiological pH'
                : 'Altered Ionic Active Site'}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{v}%</text>
              </g>
            ))}
            {(mode === 'temp' ? [10, 20, 37, 50, 60, 70] : [2, 4, 7.4, 10, 12, 14]).map((x) => (
              <g key={x}>
                <line x1={toX(x)} y1={PAD.t} x2={toX(x)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.25} />
                <text x={toX(x)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">
                  {mode === 'temp' ? `${x}°C` : x}
                </text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={10} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Rate (%)</text>
            <text x={W - PAD.r - 90} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
              {mode === 'temp' ? 'Temperature (°C)' : 'Solution pH'}
            </text>

            <path d={curvePath} fill="none" stroke="#059669" strokeWidth={3.2} strokeLinecap="round" />
            <line x1={toX(curX)} y1={toY(curRate)} x2={toX(curX)} y2={H - PAD.b} stroke="#DC2626" strokeDasharray="4 4" />
            <circle cx={toX(curX)} cy={toY(curRate)} r={6.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
            <button type="button" onClick={() => setMode('temp')} className={`px-3 py-1 rounded-md ${mode === 'temp' ? 'bg-white dark:bg-[#111C33] text-emerald-600 dark:text-emerald-400 shadow-xs' : 'text-slate-600 dark:text-slate-300'}`}>
              Temperature
            </button>
            <button type="button" onClick={() => setMode('ph')} className={`px-3 py-1 rounded-md ${mode === 'ph' ? 'bg-white dark:bg-[#111C33] text-emerald-600 dark:text-emerald-400 shadow-xs' : 'text-slate-600 dark:text-slate-300'}`}>
              pH Scale
            </button>
          </div>
          <button type="button" onClick={() => { setTemp(37); setPhVal(7.4); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Optimum
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4">
          {mode === 'temp' ? (
            <>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label htmlFor="enz-t" className="font-semibold text-[#102A56] dark:text-white">Temperature (°C)</label>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{temp}°C</span>
              </div>
              <input id="enz-t" type="range" min={0} max={70} step={1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-full accent-emerald-600" />
            </>
          ) : (
            <>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label htmlFor="enz-p" className="font-semibold text-[#102A56] dark:text-white">pH Value</label>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">pH {phVal.toFixed(1)}</span>
              </div>
              <input id="enz-p" type="range" min={1} max={14} step={0.2} value={phVal} onChange={(e) => setPhVal(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
            </>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Reaction Velocity</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{curRate.toFixed(1)}% of Vmax</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Optimum Point</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">{mode === 'temp' ? '37°C (Human Enzymes)' : 'pH 7.4 (Neutral)'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 13. BIOLOGY: POPULATION GROWTH CURVE (J-SHAPED VS S-SHAPED LOGISTIC)
// =========================================================================
const PopulationGrowthSim: React.FC = () => {
  const [r, setR] = useState(0.45); // intrinsic growth rate 0.15 to 0.8
  const [K, setK] = useState(750); // carrying capacity 300 to 1000
  const N0 = 30;

  const W = 540;
  const H = 340;
  const PAD = { l: 56, r: 24, t: 24, b: 44 };
  const MAX_T = 20;
  const MAX_N = 1100;
  const toX = (t: number) => PAD.l + (t / MAX_T) * (W - PAD.l - PAD.r);
  const toY = (n: number) => H - PAD.b - (n / MAX_N) * (H - PAD.t - PAD.b);

  const { logisticPath, expPath } = useMemo(() => {
    const lPts: string[] = [];
    const ePts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const t = (i / 140) * MAX_T;
      const nLog = K / (1 + ((K - N0) / N0) * Math.exp(-r * t));
      const nExp = N0 * Math.exp(r * t);
      lPts.push(`${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(nLog).toFixed(1)}`);
      if (nExp <= MAX_N) {
        ePts.push(`${ePts.length === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(nExp).toFixed(1)}`);
      }
    }
    return { logisticPath: lPts.join(' '), expPath: ePts.join(' ') };
  }, [r, K]);

  const inflectionT = Math.log((K - N0) / N0) / r;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Carrying Capacity K = {K} · Rate r = {r.toFixed(2)}
          </span>
          <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
            Max Growth Rate at N = K/2 ({K / 2})
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[200, 400, 600, 800, 1000].map((n) => (
              <g key={n}>
                <line x1={PAD.l} y1={toY(n)} x2={W - PAD.r} y2={toY(n)} stroke="#CBD5E1" strokeOpacity={0.3} />
                <text x={PAD.l - 8} y={toY(n) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{n}</text>
              </g>
            ))}
            {[4, 8, 12, 16, 20].map((t) => (
              <g key={t}>
                <line x1={toX(t)} y1={PAD.t} x2={toX(t)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.25} />
                <text x={toX(t)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">t={t}</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={8} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Pop. (N)</text>
            <text x={W - PAD.r - 55} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Time (t)</text>

            {/* Carrying Capacity K Line */}
            <line x1={PAD.l} y1={toY(K)} x2={W - PAD.r} y2={toY(K)} stroke="#DC2626" strokeWidth={1.6} strokeDasharray="6 4" />
            <text x={W - PAD.r - 4} y={toY(K) - 6} textAnchor="end" fontSize="10" fontWeight="700" className="fill-rose-600 dark:fill-rose-400 font-mono">
              Carrying Capacity K = {K}
            </text>

            {/* Exponential J-Curve */}
            <path d={expPath} fill="none" stroke="#F59E0B" strokeWidth={2.4} strokeDasharray="5 4" strokeLinecap="round" />
            {/* Logistic S-Curve */}
            <path d={logisticPath} fill="none" stroke="#059669" strokeWidth={3.2} strokeLinecap="round" />

            {inflectionT > 0 && inflectionT < MAX_T && (
              <circle cx={toX(inflectionT)} cy={toY(K / 2)} r={5.5} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
            )}
          </svg>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#059669] inline-block" /> Logistic S-Curve</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#F59E0B] inline-block" /> Exponential J-Curve</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] inline-block" /> Inflection (N = K/2)</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Ecology Sliders</span>
          <button type="button" onClick={() => { setR(0.45); setK(750); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="pop-r" className="font-semibold text-[#102A56] dark:text-white">Intrinsic Growth Rate (r)</label>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{r.toFixed(2)}</span>
            </div>
            <input id="pop-r" type="range" min={0.15} max={0.8} step={0.05} value={r} onChange={(e) => setR(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="pop-k" className="font-semibold text-[#102A56] dark:text-white">Carrying Capacity (K)</label>
              <span className="font-mono font-bold text-[#DC2626] dark:text-rose-400">{K}</span>
            </div>
            <input id="pop-k" type="range" min={300} max={1000} step={50} value={K} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-[#DC2626]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Peak Growth Point (K/2)</span>
            <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">N = {K / 2} at t ≈ {inflectionT.toFixed(1)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Max Growth Rate (rK/4)</span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{((r * K) / 4).toFixed(1)} / unit time</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 14. MATHS (CLASS 11): CONIC SECTIONS (ELLIPSE, PARABOLA, HYPERBOLA)
// =========================================================================
const MathConicsSim: React.FC = () => {
  const [conicType, setConicType] = useState<'ellipse' | 'parabola' | 'hyperbola'>('ellipse');
  const [a, setA] = useState(5);
  const [b, setB] = useState(3);
  const [p, setP] = useState(1.8);

  const W = 540;
  const H = 340;
  const CX = W / 2;
  const CY = H / 2;
  const SCALE = 24;
  const toX = (x: number) => CX + x * SCALE;
  const toY = (y: number) => CY - y * SCALE;

  const { paths, foci, eccentricity, equationText } = useMemo(() => {
    if (conicType === 'ellipse') {
      const major = Math.max(a, b);
      const minor = Math.min(a, b);
      const c = Math.sqrt(Math.max(0, major * major - minor * minor));
      const e = c / major;
      const pts: string[] = [];
      for (let i = 0; i <= 120; i++) {
        const t = (i / 120) * Math.PI * 2;
        pts.push(`${i === 0 ? 'M' : 'L'} ${toX(a * Math.cos(t)).toFixed(1)} ${toY(b * Math.sin(t)).toFixed(1)}`);
      }
      const fList =
        a >= b
          ? [
              { x: c, y: 0 },
              { x: -c, y: 0 },
            ]
          : [
              { x: 0, y: c },
              { x: 0, y: -c },
            ];
      return {
        paths: [pts.join(' ') + ' Z'],
        foci: fList,
        eccentricity: e,
        equationText:
          a === b
            ? `x² + y² = ${(a * a).toFixed(1)} (Circle)`
            : `x²/${(a * a).toFixed(1)} + y²/${(b * b).toFixed(1)} = 1`,
      };
    }

    if (conicType === 'parabola') {
      const pts: string[] = [];
      for (let i = -80; i <= 80; i++) {
        const y = (i / 80) * 6.2;
        const x = (y * y) / (4 * p);
        if (x <= 10.5) {
          pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
        }
      }
      return {
        paths: [pts.join(' ')],
        foci: [{ x: p, y: 0 }],
        eccentricity: 1,
        equationText: `y² = ${(4 * p).toFixed(1)}x  (Focus at (${p.toFixed(1)}, 0))`,
      };
    }

    const c = Math.sqrt(a * a + b * b);
    const e = c / a;
    const rightBranch: string[] = [];
    const leftBranch: string[] = [];
    for (let i = -70; i <= 70; i++) {
      const t = (i / 70) * 1.45;
      const x = a * Math.cosh(t);
      const y = b * Math.sinh(t);
      if (Math.abs(x) <= 10.5 && Math.abs(y) <= 6.8) {
        rightBranch.push(`${rightBranch.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
        leftBranch.push(`${leftBranch.length === 0 ? 'M' : 'L'} ${toX(-x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return {
      paths: [rightBranch.join(' '), leftBranch.join(' ')],
      foci: [
        { x: c, y: 0 },
        { x: -c, y: 0 },
      ],
      eccentricity: e,
      equationText: `x²/${(a * a).toFixed(1)} − y²/${(b * b).toFixed(1)} = 1`,
    };
  }, [conicType, a, b, p]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            {equationText}
          </span>
          <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
            Eccentricity e = {eccentricity.toFixed(2)}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[-8, -6, -4, -2, 2, 4, 6, 8].map((gx) => (
              <line key={`gx-${gx}`} x1={toX(gx)} y1={10} x2={toX(gx)} y2={H - 10} stroke="#CBD5E1" strokeOpacity={0.25} />
            ))}
            {[-6, -4, -2, 2, 4, 6].map((gy) => (
              <line key={`gy-${gy}`} x1={12} y1={toY(gy)} x2={W - 12} y2={toY(gy)} stroke="#CBD5E1" strokeOpacity={0.25} />
            ))}
            <line x1={12} y1={CY} x2={W - 12} y2={CY} stroke="#64748B" strokeWidth={1.6} />
            <line x1={CX} y1={10} x2={CX} y2={H - 10} stroke="#64748B" strokeWidth={1.6} />
            {conicType === 'parabola' && (
              <line x1={toX(-p)} y1={16} x2={toX(-p)} y2={H - 16} stroke="#F59E0B" strokeWidth={1.6} strokeDasharray="5 4" />
            )}
            {conicType === 'hyperbola' && (
              <>
                <line x1={toX(-9)} y1={toY((-9 * b) / a)} x2={toX(9)} y2={toY((9 * b) / a)} stroke="#94A3B8" strokeWidth={1.2} strokeDasharray="4 4" />
                <line x1={toX(-9)} y1={toY((9 * b) / a)} x2={toX(9)} y2={toY((-9 * b) / a)} stroke="#94A3B8" strokeWidth={1.2} strokeDasharray="4 4" />
              </>
            )}
            {paths.map((d, idx) => (
              <path key={idx} d={d} fill={conicType === 'ellipse' ? 'rgba(37, 99, 235, 0.08)' : 'none'} stroke="#2563EB" strokeWidth={3} strokeLinecap="round" />
            ))}
            {foci.map((f, idx) => (
              <g key={`f-${idx}`}>
                <circle cx={toX(f.x)} cy={toY(f.y)} r={5} fill="#E11D48" stroke="#FFFFFF" strokeWidth={1.8} />
                <text x={toX(f.x) + 7} y={toY(f.y) - 6} fontSize="10" fontWeight="700" className="fill-rose-600 dark:fill-rose-400 font-mono">
                  F{idx + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Conic Curve Selector</span>
          <button
            type="button"
            onClick={() => {
              setConicType('ellipse');
              setA(5);
              setB(3);
              setP(1.8);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'ellipse', label: 'Circle / Ellipse' },
              { id: 'parabola', label: 'Parabola' },
              { id: 'hyperbola', label: 'Hyperbola' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setConicType(opt.id)}
              className={`px-2.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                conicType === opt.id
                  ? 'bg-[#2563EB] border-[#2563EB] text-white'
                  : 'bg-[#F8FAFC] dark:bg-[#0B1324] border-slate-200 dark:border-slate-700 text-[#102A56] dark:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          {conicType === 'parabola' ? (
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label htmlFor="conic-p" className="font-semibold text-[#102A56] dark:text-white">Focal Distance (p)</label>
                <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{p.toFixed(1)}</span>
              </div>
              <input id="conic-p" type="range" min={0.6} max={4} step={0.2} value={p} onChange={(e) => setP(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
            </div>
          ) : (
            <>
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                  <label htmlFor="conic-a" className="font-semibold text-[#102A56] dark:text-white">Horizontal Semi-Axis (a)</label>
                  <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{a.toFixed(1)}</span>
                </div>
                <input id="conic-a" type="range" min={1.5} max={7.5} step={0.5} value={a} onChange={(e) => setA(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
              </div>
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                  <label htmlFor="conic-b" className="font-semibold text-[#102A56] dark:text-white">Vertical Semi-Axis (b)</label>
                  <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{b.toFixed(1)}</span>
                </div>
                <input id="conic-b" type="range" min={1.5} max={5.5} step={0.5} value={b} onChange={(e) => setB(parseFloat(e.target.value))} className="w-full accent-[#0D9488]" />
              </div>
            </>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Eccentricity (e)</span>
            <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{eccentricity.toFixed(3)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Latus Rectum Length</span>
            <span className="font-mono font-semibold text-[#102A56] dark:text-white">
              {conicType === 'parabola' ? (4 * p).toFixed(2) : ((2 * b * b) / a).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 15. MATHS (CLASS 12): CALCULUS DERIVATIVES & DEFINITE INTEGRALS
// =========================================================================
const MathCalculusSim: React.FC = () => {
  const [x0, setX0] = useState(1.5);
  const [lowerA, setLowerA] = useState(-1.5);
  const [upperB, setUpperB] = useState(2.5);
  const [coeffA, setCoeffA] = useState(0.4);

  const fn = (x: number) => coeffA * x * x + 0.5 * x + 1;
  const deriv = (x: number) => 2 * coeffA * x + 0.5;
  const antideriv = (x: number) => (coeffA / 3) * x * x * x + 0.25 * x * x + x;

  const W = 540;
  const H = 340;
  const PAD = { l: 48, r: 22, t: 22, b: 36 };
  const X_MIN = -4;
  const X_MAX = 4;
  const Y_MIN = -2;
  const Y_MAX = 8;
  const toX = (x: number) => PAD.l + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - PAD.l - PAD.r);
  const toY = (y: number) => H - PAD.b - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - PAD.t - PAD.b);

  const aBound = Math.min(lowerA, upperB);
  const bBound = Math.max(lowerA, upperB);
  const slope = deriv(x0);
  const y0 = fn(x0);
  const definiteArea = antideriv(bBound) - antideriv(aBound);

  const { curvePath, areaPath } = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = X_MIN + (i / 120) * (X_MAX - X_MIN);
      const y = Math.max(Y_MIN, Math.min(Y_MAX, fn(x)));
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    const aPts: string[] = [`M ${toX(aBound).toFixed(1)} ${toY(0).toFixed(1)}`];
    for (let i = 0; i <= 60; i++) {
      const x = aBound + (i / 60) * (bBound - aBound);
      const y = Math.max(Y_MIN, Math.min(Y_MAX, fn(x)));
      aPts.push(`L ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    aPts.push(`L ${toX(bBound).toFixed(1)} ${toY(0).toFixed(1)} Z`);
    return { curvePath: pts.join(' '), areaPath: aPts.join(' ') };
  }, [coeffA, aBound, bBound]);

  const tanX1 = Math.max(X_MIN, x0 - 1.8);
  const tanX2 = Math.min(X_MAX, x0 + 1.8);
  const tanY1 = y0 + slope * (tanX1 - x0);
  const tanY2 = y0 + slope * (tanX2 - x0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            f(x) = {coeffA.toFixed(1)}x² + 0.5x + 1
          </span>
          <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
            ∫[{aBound.toFixed(1)}, {bBound.toFixed(1)}] f(x)dx = {definiteArea.toFixed(2)}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[-3, -2, -1, 0, 1, 2, 3].map((gx) => (
              <g key={gx}>
                <line x1={toX(gx)} y1={PAD.t} x2={toX(gx)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.25} />
                <text x={toX(gx)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{gx}</text>
              </g>
            ))}
            {[0, 2, 4, 6].map((gy) => (
              <g key={gy}>
                <line x1={PAD.l} y1={toY(gy)} x2={W - PAD.r} y2={toY(gy)} stroke="#CBD5E1" strokeOpacity={0.25} />
                <text x={PAD.l - 8} y={toY(gy) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{gy}</text>
              </g>
            ))}
            <line x1={PAD.l} y1={toY(0)} x2={W - PAD.r} y2={toY(0)} stroke="#64748B" strokeWidth={1.6} />
            <line x1={toX(0)} y1={PAD.t} x2={toX(0)} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.6} />

            {/* Definite Integral Shaded Area */}
            <path d={areaPath} fill="rgba(20, 184, 166, 0.24)" stroke="#0D9488" strokeWidth={1.2} />
            {/* Main Curve */}
            <path d={curvePath} fill="none" stroke="#2563EB" strokeWidth={3} strokeLinecap="round" />
            {/* Derivative Tangent Line */}
            <line x1={toX(tanX1)} y1={toY(tanY1)} x2={toX(tanX2)} y2={toY(tanY2)} stroke="#E11D48" strokeWidth={2.4} strokeDasharray="5 3" />
            <circle cx={toX(x0)} cy={toY(y0)} r={5.5} fill="#E11D48" stroke="#FFFFFF" strokeWidth={2} />
          </svg>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#2563EB] inline-block" /> Curve f(x)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-[#E11D48] inline-block" /> Tangent Slope f&apos;(x₀)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-xs bg-teal-500/35 border border-teal-600 inline-block" /> Definite Integral Area</span>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Calculus Controls</span>
          <button
            type="button"
            onClick={() => {
              setX0(1.5);
              setLowerA(-1.5);
              setUpperB(2.5);
              setCoeffA(0.4);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3.5">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="calc-x0" className="font-semibold text-[#102A56] dark:text-white">Tangent Point (x₀)</label>
              <span className="font-mono font-bold text-rose-600 dark:text-rose-400">x₀ = {x0.toFixed(1)}</span>
            </div>
            <input id="calc-x0" type="range" min={-3} max={3} step={0.25} value={x0} onChange={(e) => setX0(parseFloat(e.target.value))} className="w-full accent-rose-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="calc-a" className="font-semibold text-[#102A56] dark:text-white">Lower Limit (a)</label>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{lowerA.toFixed(1)}</span>
            </div>
            <input id="calc-a" type="range" min={-3.5} max={2} step={0.25} value={lowerA} onChange={(e) => setLowerA(parseFloat(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="calc-b" className="font-semibold text-[#102A56] dark:text-white">Upper Limit (b)</label>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{upperB.toFixed(1)}</span>
            </div>
            <input id="calc-b" type="range" min={-2} max={3.5} step={0.25} value={upperB} onChange={(e) => setUpperB(parseFloat(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <label htmlFor="calc-c" className="font-semibold text-[#102A56] dark:text-white">Curvature Coeff (a)</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{coeffA.toFixed(1)}</span>
            </div>
            <input id="calc-c" type="range" min={-0.3} max={0.8} step={0.1} value={coeffA} onChange={(e) => setCoeffA(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Derivative Slope f&apos;(x₀)</span>
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">{slope.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Definite Integral Value</span>
            <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{definiteArea.toFixed(2)} sq. units</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 16. ECONOMICS (CLASS 9): BASIC SECTORS & POVERTY DATA CHARTS
// =========================================================================
const EconSectorsPovertySim: React.FC = () => {
  const [humanCapitalIndex, setHumanCapitalIndex] = useState(65); // 20..100

  const primaryEmp = Math.round(68 - (humanCapitalIndex - 20) * 0.38);
  const secondaryEmp = Math.round(14 + (humanCapitalIndex - 20) * 0.16);
  const tertiaryEmp = Math.max(10, 100 - primaryEmp - secondaryEmp);
  const povertyPct = Math.max(4, +(46 - (humanCapitalIndex - 20) * 0.45).toFixed(1));

  const W = 540;
  const H = 310;
  const bars = [
    { label: 'Primary (Agri)', val: primaryEmp, color: '#10B981' },
    { label: 'Secondary (Mfg)', val: secondaryEmp, color: '#F59E0B' },
    { label: 'Tertiary (Services)', val: tertiaryEmp, color: '#2563EB' },
    { label: 'Poverty Ratio %', val: povertyPct, color: '#E11D48' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Human Capital Index: {humanCapitalIndex}/100
          </span>
          <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
            Est. Poverty Headcount: {povertyPct}%
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[20, 40, 60, 80].map((v) => {
              const y = 250 - (v / 80) * 200;
              return (
                <g key={v}>
                  <line x1={48} y1={y} x2={W - 20} y2={y} stroke="#CBD5E1" strokeOpacity={0.3} />
                  <text x={40} y={y + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{v}%</text>
                </g>
              );
            })}
            <line x1={48} y1={250} x2={W - 20} y2={250} stroke="#64748B" strokeWidth={1.6} />
            {bars.map((bar, idx) => {
              const x = 76 + idx * 112;
              const barH = Math.max(8, (bar.val / 80) * 200);
              const y = 250 - barH;
              return (
                <g key={bar.label}>
                  <rect x={x} y={y} width={64} height={barH} rx={6} fill={bar.color} opacity={0.9} />
                  <text x={x + 32} y={y - 7} textAnchor="middle" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-white font-mono">
                    {bar.val}%
                  </text>
                  <text x={x + 32} y={272} textAnchor="middle" fontSize="10" fontWeight="600" className="fill-slate-600 dark:fill-slate-300">
                    {bar.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Policy Simulation Slider</span>
          <button type="button" onClick={() => setHumanCapitalIndex(65)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
          <div className="flex justify-between text-xs sm:text-sm">
            <label htmlFor="econ-hc" className="font-semibold text-[#102A56] dark:text-white">Education, Health &amp; Skill Index</label>
            <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{humanCapitalIndex}%</span>
          </div>
          <input id="econ-hc" type="range" min={20} max={100} step={5} value={humanCapitalIndex} onChange={(e) => setHumanCapitalIndex(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Slide right to simulate higher literacy, healthcare &amp; vocational skilling: observe workforce shifting from agriculture to services and poverty falling sharply.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Non-Farm Workforce</span>
            <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{secondaryEmp + tertiaryEmp}%</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Poverty Headcount</span>
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">{povertyPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 17. ECONOMICS (CLASS 10): MONEY, CREDIT & GDP SECTOR GRAPHS
// =========================================================================
const EconMoneyGdpSim: React.FC = () => {
  const [formalCreditPct, setFormalCreditPct] = useState(66); // 25..95
  const [serviceGdpPct, setServiceGdpPct] = useState(54); // 30..70

  const informalCreditPct = 100 - formalCreditPct;
  const primaryGdpPct = Math.max(8, Math.round((100 - serviceGdpPct) * 0.4));
  const secondaryGdpPct = Math.max(10, 100 - serviceGdpPct - primaryGdpPct);
  const avgInterestRate = +(formalCreditPct * 0.095 + informalCreditPct * 0.32).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        {/* GDP Sector Share Visual */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#102A56] dark:text-white">
            <span>GDP Sectoral Contribution (%)</span>
            <span className="font-mono text-[#2563EB] dark:text-[#60A5FA]">Total = 100%</span>
          </div>
          <div className="h-8 w-full rounded-lg overflow-hidden flex font-mono text-[11px] font-bold text-white">
            <div style={{ width: `${primaryGdpPct}%` }} className="bg-emerald-500 flex items-center justify-center transition-all">
              {primaryGdpPct}%
            </div>
            <div style={{ width: `${secondaryGdpPct}%` }} className="bg-amber-500 flex items-center justify-center transition-all">
              {secondaryGdpPct}%
            </div>
            <div style={{ width: `${serviceGdpPct}%` }} className="bg-[#2563EB] flex items-center justify-center transition-all">
              {serviceGdpPct}%
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Primary ({primaryGdpPct}%)</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> Secondary ({secondaryGdpPct}%)</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" /> Tertiary / Services ({serviceGdpPct}%)</span>
          </div>
        </div>

        {/* Money & Credit Share Visual */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#102A56] dark:text-white">
            <span>Household Credit Sources (RBI Formal vs Informal)</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">Avg Rate: {avgInterestRate}% p.a.</span>
          </div>
          <div className="h-8 w-full rounded-lg overflow-hidden flex font-mono text-[11px] font-bold text-white">
            <div style={{ width: `${formalCreditPct}%` }} className="bg-teal-600 flex items-center justify-center transition-all">
              Formal {formalCreditPct}%
            </div>
            <div style={{ width: `${informalCreditPct}%` }} className="bg-rose-500 flex items-center justify-center transition-all">
              Informal {informalCreditPct}%
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Formal: Commercial Banks &amp; Cooperatives (~9.5% avg) · Informal: Moneylenders &amp; Traders (~32% avg)
          </p>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Economy &amp; Credit Sliders</span>
          <button
            type="button"
            onClick={() => {
              setFormalCreditPct(66);
              setServiceGdpPct(54);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="gdp-serv" className="font-semibold text-[#102A56] dark:text-white">Tertiary (Services) GDP Share</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{serviceGdpPct}%</span>
            </div>
            <input id="gdp-serv" type="range" min={30} max={70} step={2} value={serviceGdpPct} onChange={(e) => setServiceGdpPct(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="credit-formal" className="font-semibold text-[#102A56] dark:text-white">Formal Banking Credit Share</label>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{formalCreditPct}%</span>
            </div>
            <input id="credit-formal" type="range" min={25} max={95} step={5} value={formalCreditPct} onChange={(e) => setFormalCreditPct(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Weighted Avg Borrowing Rate</span>
            <span className="font-mono font-bold text-[#102A56] dark:text-white">{avgInterestRate}% / yr</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Debt-Trap Risk</span>
            <span className={`font-semibold ${formalCreditPct >= 65 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {formalCreditPct >= 65 ? 'Low (RBI Regulated Majority)' : 'High (Informal Dependence)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 18. ECONOMICS (CLASS 12): AD–AS EQUILIBRIUM & MONEY SUPPLY
// =========================================================================
const EconAdAsSim: React.FC = () => {
  const [adShift, setAdShift] = useState(0); // -30 to +30 (Money Supply / Fiscal stimulus)
  const [asShift, setAsShift] = useState(0); // -25 to +25 (Supply Shock / Productivity)

  const W = 540;
  const H = 340;
  const PAD = { l: 54, r: 24, t: 24, b: 44 };
  const MAX_Y = 120;
  const MAX_P = 120;
  const toX = (y: number) => PAD.l + (y / MAX_Y) * (W - PAD.l - PAD.r);
  const toY = (p: number) => H - PAD.b - (p / MAX_P) * (H - PAD.t - PAD.b);

  // AD: P = 110 + adShift - 0.85*Y
  // SRAS: P = 15 - asShift + 0.85*Y
  const eqY = Math.max(15, Math.min(105, (95 + adShift + asShift) / 1.7));
  const eqP = Math.max(15, Math.min(108, 110 + adShift - 0.85 * eqY));
  const potentialY = 56;
  const gap = eqY - potentialY;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Equilibrium GDP Y* = {eqY.toFixed(1)} · Price Index P* = {eqP.toFixed(1)}
          </span>
          <span
            className={`font-mono text-xs font-bold ${
              Math.abs(gap) < 3
                ? 'text-emerald-600 dark:text-emerald-400'
                : gap > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {Math.abs(gap) < 3
              ? 'Full Employment Equilibrium'
              : gap > 0
                ? `Inflationary Gap (+${gap.toFixed(1)})`
                : `Recessionary Gap (${gap.toFixed(1)})`}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[20, 40, 60, 80, 100].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke="#CBD5E1" strokeOpacity={0.25} />
                <line x1={toX(v)} y1={PAD.t} x2={toX(v)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.25} />
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={10} y={PAD.t + 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Price (P)</text>
            <text x={W - PAD.r - 78} y={H - 10} fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Real GDP (Y)</text>

            {/* LRAS Potential GDP */}
            <line x1={toX(potentialY)} y1={PAD.t} x2={toX(potentialY)} y2={H - PAD.b} stroke="#6366F1" strokeWidth={2} strokeDasharray="6 4" />
            <text x={toX(potentialY) + 5} y={PAD.t + 14} fontSize="10" fontWeight="700" className="fill-indigo-600 dark:fill-indigo-400 font-mono">LRAS (Yf)</text>

            {/* AD Curve */}
            <line
              x1={toX(10)}
              y1={toY(Math.min(115, 110 + adShift - 8.5))}
              x2={toX(105)}
              y2={toY(Math.max(5, 110 + adShift - 89.25))}
              stroke="#2563EB"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <text x={toX(96)} y={toY(Math.max(12, 110 + adShift - 81.6)) - 8} fontSize="11" fontWeight="700" className="fill-[#2563EB] dark:fill-[#60A5FA] font-mono">AD</text>

            {/* SRAS Curve */}
            <line
              x1={toX(10)}
              y1={toY(Math.max(5, 15 - asShift + 8.5))}
              x2={toX(105)}
              y2={toY(Math.min(115, 15 - asShift + 89.25))}
              stroke="#0D9488"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <text x={toX(96)} y={toY(Math.min(110, 15 - asShift + 81.6)) - 8} fontSize="11" fontWeight="700" className="fill-[#0D9488] dark:fill-[#2DD4BF] font-mono">SRAS</text>

            {/* Equilibrium Marker */}
            <line x1={PAD.l} y1={toY(eqP)} x2={toX(eqY)} y2={toY(eqP)} stroke="#E11D48" strokeWidth={1.4} strokeDasharray="4 3" />
            <line x1={toX(eqY)} y1={toY(eqP)} x2={toX(eqY)} y2={H - PAD.b} stroke="#E11D48" strokeWidth={1.4} strokeDasharray="4 3" />
            <circle cx={toX(eqY)} cy={toY(eqP)} r={6} fill="#E11D48" stroke="#FFFFFF" strokeWidth={2} />
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Macro Policy Controls</span>
          <button
            type="button"
            onClick={() => {
              setAdShift(0);
              setAsShift(0);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="adas-ad" className="font-semibold text-[#102A56] dark:text-white">Money Supply / AD Shift</label>
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{adShift >= 0 ? `+${adShift}` : adShift}</span>
            </div>
            <input id="adas-ad" type="range" min={-25} max={25} step={5} value={adShift} onChange={(e) => setAdShift(Number(e.target.value))} className="w-full accent-[#2563EB]" />
          </div>
          <div>
            <div className="flex justify-between text-xs sm:text-sm mb-1.5">
              <label htmlFor="adas-as" className="font-semibold text-[#102A56] dark:text-white">Productivity / SRAS Shift</label>
              <span className="font-mono font-bold text-[#0D9488] dark:text-[#2DD4BF]">{asShift >= 0 ? `+${asShift}` : asShift}</span>
            </div>
            <input id="adas-as" type="range" min={-20} max={20} step={5} value={asShift} onChange={(e) => setAsShift(Number(e.target.value))} className="w-full accent-[#0D9488]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Real Output (Y*)</span>
            <span className="font-mono font-bold text-[#102A56] dark:text-white">{eqY.toFixed(1)} (Yf = {potentialY})</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Price Level (P*)</span>
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">{eqP.toFixed(1)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 19. ECONOMICS (CLASS 12): LORENZ CURVE & GINI COEFFICIENT
// =========================================================================
const EconLorenzSim: React.FC = () => {
  const [k, setK] = useState(2.2); // 1.0 (perfect equality) to 5.0 (high inequality)

  const W = 540;
  const H = 340;
  const PAD = { l: 58, r: 28, t: 24, b: 44 };
  const toX = (p: number) => PAD.l + p * (W - PAD.l - PAD.r);
  const toY = (l: number) => H - PAD.b - l * (H - PAD.t - PAD.b);

  const gini = (k - 1) / (k + 1);
  const bottom40Share = Math.pow(0.4, k) * 100;
  const top20Share = (1 - Math.pow(0.8, k)) * 100;

  const { lorenzPath, giniAreaPath } = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const p = i / 80;
      const yVal = Math.pow(p, k);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(p).toFixed(1)} ${toY(yVal).toFixed(1)}`);
    }
    const area = `${pts.join(' ')} L ${toX(1).toFixed(1)} ${toY(1).toFixed(1)} L ${toX(0).toFixed(1)} ${toY(0).toFixed(1)} Z`;
    return { lorenzPath: pts.join(' '), giniAreaPath: area };
  }, [k]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm sm:text-base font-bold text-[#102A56] dark:text-white">
            Gini Coefficient = {gini.toFixed(2)} ({(gini * 100).toFixed(0)}%)
          </span>
          <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
            Top 20% Hold {top20Share.toFixed(1)}% Income
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            {[0.2, 0.4, 0.6, 0.8, 1.0].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)} stroke="#CBD5E1" strokeOpacity={0.25} />
                <line x1={toX(v)} y1={PAD.t} x2={toX(v)} y2={H - PAD.b} stroke="#CBD5E1" strokeOpacity={0.25} />
                <text x={PAD.l - 8} y={toY(v) + 3} textAnchor="end" fontSize="10" className="fill-slate-500 font-mono">{Math.round(v * 100)}%</text>
                <text x={toX(v)} y={H - PAD.b + 15} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">{Math.round(v * 100)}%</text>
              </g>
            ))}
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#64748B" strokeWidth={1.8} />
            <text x={8} y={PAD.t + 10} fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Cum. Income %</text>
            <text x={W - PAD.r - 108} y={H - 8} fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Cum. Population %</text>

            {/* Shaded Inequality Area A */}
            <path d={giniAreaPath} fill="rgba(245, 158, 11, 0.22)" />
            {/* 45° Line of Perfect Equality */}
            <line x1={toX(0)} y1={toY(0)} x2={toX(1)} y2={toY(1)} stroke="#10B981" strokeWidth={2.2} strokeDasharray="6 4" />
            {/* Lorenz Curve */}
            <path d={lorenzPath} fill="none" stroke="#2563EB" strokeWidth={3.2} strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Inequality Control</span>
          <button type="button" onClick={() => setK(2.2)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
          <div className="flex justify-between text-xs sm:text-sm">
            <label htmlFor="lorenz-k" className="font-semibold text-[#102A56] dark:text-white">Income Concentration (k)</label>
            <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{k.toFixed(1)}</span>
          </div>
          <input id="lorenz-k" type="range" min={1.0} max={5.0} step={0.2} value={k} onChange={(e) => setK(parseFloat(e.target.value))} className="w-full accent-[#2563EB]" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            k = 1.0 matches the 45° Line of Perfect Equality (Gini = 0). Higher k bows the Lorenz curve outward.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Bottom 40% Income Share</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{bottom40Share.toFixed(1)}%</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Top 20% Income Share</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{top20Share.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// UNIFIED SIMULATOR DISPATCHER
// =========================================================================
export const GraphSimulatorCanvas: React.FC<{ templateId: GraphPlotterTemplateId }> = ({
  templateId,
}) => {
  switch (templateId) {
    case 'linear':
      return <LinearGraphSim />;
    case 'quadratic':
      return <QuadraticGraphSim />;
    case 'trig':
      return <TrigWaveSim />;
    case 'math-conics':
      return <MathConicsSim />;
    case 'math-calculus':
      return <MathCalculusSim />;
    case 'econ-sectors-poverty':
      return <EconSectorsPovertySim />;
    case 'econ-money-gdp':
      return <EconMoneyGdpSim />;
    case 'demand-supply':
      return <DemandSupplySim />;
    case 'ppc':
      return <PpcSim />;
    case 'cost-curves':
      return <CostCurvesSim />;
    case 'indifference':
      return <IndifferenceCurveSim />;
    case 'econ-ad-as':
      return <EconAdAsSim />;
    case 'econ-lorenz':
      return <EconLorenzSim />;
    case 'velocity-time':
      return <VelocityTimeSim />;
    case 'ohms-law':
      return <OhmsLawSim />;
    case 'boyles-law':
      return <BoylesLawSim />;
    case 'titration-ph':
      return <TitrationPhSim />;
    case 'enzyme-activity':
      return <EnzymeActivitySim />;
    case 'population-growth':
      return <PopulationGrowthSim />;
    default:
      return <QuadraticGraphSim />;
  }
};

export function getGraphSubjectLabel(subject: GraphSubjectId): string {
  return subject === 'mathematics' ? 'Mathematics Graphs' : 'Economics Graphs';
}

export function getScienceBranchLabel(branch: ScienceBranchId): string {
  switch (branch) {
    case 'physics':
      return 'Physics';
    case 'chemistry':
      return 'Chemistry';
    case 'biology':
      return 'Biology';
    default:
      return 'General Science & Tech';
  }
}
