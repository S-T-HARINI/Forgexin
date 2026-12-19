import type { FormulaDefinition, GlossaryEntry, LessonModule, QuizQuestion } from '@/types/learning';

export const LESSONS: LessonModule[] = [
  {
    id: 'lesson-involute-gears',
    title: 'Involute Gearing & Conjugate Action',
    category: 'mechanical-components',
    difficulty: 'beginner',
    durationMin: 8,
    summary:
      'Discover why modern machine gears use the mathematical involute curve to transmit steady velocity and torque without slipping.',
    objectives: [
      'Define module, pitch diameter, and pressure angle',
      'Calculate speed ratio and torque multiplication',
      'Explain why center distance tolerance does not break involute meshing',
    ],
    linkedSpecimenSlug: 'spur-gear-train',
    keyFormula: 'i = z₂ / z₁ = ω₁ / ω₂ = T₂ / (η · T₁)',
    contentSections: [
      {
        heading: 'The Fundamental Law of Gearing',
        body: 'For two meshing teeth to maintain a constant speed ratio throughout engagement, the common normal at every point of contact must pass through a single stationary pitch point along the line of centers.',
      },
      {
        heading: 'Why the Involute Wins',
        body: 'An involute profile is traced by unwinding a taut string from a base circle. When two involute teeth touch, their contact point travels strictly along a straight line inclined at the pressure angle (typically 20°), making the ratio immune to small shaft center shifts.',
      },
    ],
    takeaway: 'Every tooth pair trades rotational speed inversely for output torque while obeying a = m · (z₁ + z₂) / 2.',
  },
  {
    id: 'lesson-planetary-willis',
    title: 'Epicyclic Planetary Trains & Willis Equation',
    category: 'transmission-systems',
    difficulty: 'intermediate',
    durationMin: 12,
    summary:
      'Master coaxial torque multiplication by solving the universal Willis equation for ring-fixed, carrier-fixed, and sun-fixed modes.',
    objectives: [
      'Identify sun, planet, carrier, and internal ring roles',
      'Verify geometric and assembly tooth conditions',
      'Compute reduction ratios from tooth counts alone',
    ],
    linkedSpecimenSlug: 'planetary-gearbox',
    keyFormula: '(ω_R − ω_C) / (ω_S − ω_C) = −z_S / z_R',
    contentSections: [
      {
        heading: 'Three-Element Power Density',
        body: 'Planetary sets transmit power across multiple simultaneous tooth contacts around the central sun shaft. Because the planets are spaced symmetrically (120° apart for 3 planets), radial tooth forces cancel completely.',
      },
      {
        heading: 'Applying the Willis Equation',
        body: 'Freeze any one of the three coaxial members to change transmission behavior instantaneously: hold the ring fixed for high reduction in the same direction, or hold the carrier fixed for reversal.',
      },
    ],
    takeaway: 'Check both z_R = z_S + 2·z_P (geometry) and (z_S + z_R) mod N_P = 0 (equal planet spacing) before cutting steel.',
  },
  {
    id: 'lesson-four-stroke',
    title: 'Slider-Crank & The 720° Otto Cycle',
    category: 'engines',
    difficulty: 'intermediate',
    durationMin: 10,
    summary:
      'Trace how reciprocating gas pressure converts into continuous crankshaft rotation across four timed strokes.',
    objectives: [
      'Compute exact piston displacement using rod obliquity λ = r / l',
      'Synchronize camshaft rotation at half crankshaft speed',
      'Relate peak cylinder pressure to instantaneous crank torque',
    ],
    linkedSpecimenSlug: 'four-stroke-ic-engine',
    keyFormula: 'x(θ) = r(1 − cos θ) + l(1 − √(1 − λ²sin²θ))',
    contentSections: [
      {
        heading: 'Four Strokes, Two Revolutions',
        body: 'The intake valve opens during the first downward stroke, seals for compression and spark-ignited expansion, and finally the exhaust valve purges spent gases. Because each valve fires once per 720°, the overhead camshaft turns at half crankshaft speed.',
      },
      {
        heading: 'Why Rod Length Matters',
        body: 'A shorter connecting rod increases obliquity angle β, driving higher piston side-thrust against the cylinder wall and amplifying second-harmonic inertial vibration.',
      },
    ],
    takeaway: 'A heavy flywheel carries angular momentum across three non-firing strokes to deliver smooth shaft power.',
  },
  {
    id: 'lesson-feedback-governor',
    title: 'Mechanical Feedback: Watt’s Flyball Governor',
    category: 'historical-engineering',
    difficulty: 'beginner',
    durationMin: 7,
    summary:
      'Understand the birth of closed-loop control theory using James Watt’s 1788 self-regulating steam governor.',
    objectives: [
      'Derive equilibrium angle cos(φ) = g / (ω² · L)',
      'Calculate critical activation speed for any arm length',
      'Recognize steady-state droop in proportional-only control',
    ],
    linkedSpecimenSlug: 'watt-flyball-governor',
    keyFormula: 'cos(φ) = g / (ω² · L)',
    contentSections: [
      {
        heading: 'Closing the Loop Without Electronics',
        body: 'The governor senses output speed directly with spinning brass masses. When load drops and the engine speeds up, centrifugal force lifts the sleeve to close the steam throttle automatically.',
      },
    ],
    takeaway: 'Notice that equilibrium cone angle is independent of ball mass — only heavier balls exert greater actuating force on a sticky valve.',
  },
];

export const FORMULAS: FormulaDefinition[] = [
  {
    id: 'f-power',
    name: 'Shaft Mechanical Power',
    expression: 'P = (T · 2π · N) / 60,000',
    description: 'Fundamental relation linking rotary torque, angular speed, and transmitted power in kilowatts.',
    unitResult: 'kW',
    category: 'transmission-systems',
    relatedSlug: 'planetary-gearbox',
    inputs: [
      { key: 'T', label: 'Torque (T)', unit: 'N·m', min: 1, max: 500, step: 5, defaultValue: 120 },
      { key: 'N', label: 'Speed (N)', unit: 'RPM', min: 50, max: 6000, step: 50, defaultValue: 1200 },
    ],
    compute: ({ T, N }) => {
      const value = (T * 2 * Math.PI * N) / 60000;
      return {
        value,
        interpretation: `Equivalent to ${(value * 1.341).toFixed(1)} mechanical horsepower (HP).`,
      };
    },
  },
  {
    id: 'f-pascal',
    name: 'Hydraulic Force (Pascal’s Law)',
    expression: 'F = P × π × (d / 2)²',
    description: 'Extension thrust generated by pressurized hydraulic fluid acting across full cylinder bore.',
    unitResult: 'kN',
    category: 'fluid-systems',
    relatedSlug: 'hydraulic-cylinder',
    inputs: [
      { key: 'P', label: 'Pressure (P)', unit: 'bar', min: 10, max: 300, step: 10, defaultValue: 160 },
      { key: 'd', label: 'Bore Dia (d)', unit: 'mm', min: 25, max: 200, step: 5, defaultValue: 80 },
    ],
    compute: ({ P, d }) => {
      const area = Math.PI * Math.pow(d / 2000, 2);
      const value = (P * 1e5 * area) / 1000;
      return {
        value,
        interpretation: `Capable of lifting approximately ${(value / 9.81).toFixed(2)} metric tons vertically.`,
      };
    },
  },
  {
    id: 'f-spring-k',
    name: 'Helical Spring Stiffness',
    expression: 'k = (G · d⁴) / (8 · D³ · Nₐ)',
    description: 'Linear axial rate of a cylindrical compression coil spring in steel.',
    unitResult: 'N/mm',
    category: 'mechanical-components',
    relatedSlug: 'helical-coil-spring',
    inputs: [
      { key: 'd', label: 'Wire Dia (d)', unit: 'mm', min: 2, max: 14, step: 0.5, defaultValue: 6 },
      { key: 'D', label: 'Mean Dia (D)', unit: 'mm', min: 16, max: 80, step: 2, defaultValue: 42 },
      { key: 'N', label: 'Active Coils', unit: 'turns', min: 3, max: 16, step: 1, defaultValue: 8 },
    ],
    compute: ({ d, D, N }) => {
      const value = (79000 * Math.pow(d, 4)) / (8 * Math.pow(D, 3) * N);
      return {
        value,
        interpretation: `A 500 N load compresses this spring by ${(500 / value).toFixed(1)} mm.`,
      };
    },
  },
  {
    id: 'f-bearing-l10',
    name: 'Bearing ISO 281 L₁₀ Life',
    expression: 'L₁₀ = (C / P)³ × 10⁶ / (60 · N)',
    description: 'Service hours survived by 90% of identical ball bearings under radial load P.',
    unitResult: 'hours',
    category: 'mechanical-components',
    relatedSlug: 'deep-groove-bearing',
    inputs: [
      { key: 'C', label: 'Dynamic Rating (C)', unit: 'kN', min: 5, max: 60, step: 1, defaultValue: 29 },
      { key: 'P', label: 'Applied Load (P)', unit: 'kN', min: 1, max: 20, step: 0.5, defaultValue: 5 },
      { key: 'N', label: 'Shaft Speed (N)', unit: 'RPM', min: 100, max: 5000, step: 100, defaultValue: 1500 },
    ],
    compute: ({ C, P, N }) => {
      const revs = Math.pow(C / P, 3) * 1e6;
      const value = revs / (60 * N);
      return {
        value,
        interpretation: `Halving load P multiplies ball bearing fatigue life by 8×!`,
      };
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'In a ring-fixed planetary gearbox with z_S = 18 and z_R = 42, what is the reduction ratio?',
    options: ['2.33 : 1', '3.33 : 1', '1.33 : 1', '4.00 : 1'],
    correctIndex: 1,
    explanation: 'Using Willis equation for a fixed ring: i = 1 + (z_R / z_S) = 1 + 42/18 = 3.33 : 1.',
    category: 'transmission-systems',
    difficulty: 'intermediate',
    relatedSlug: 'planetary-gearbox',
  },
  {
    id: 'q2',
    question: 'Which stress dominates inside the wire of an axially loaded helical compression coil spring?',
    options: ['Pure tension', 'Bending stress', 'Torsional shear stress', 'Hydrostatic compression'],
    correctIndex: 2,
    explanation: 'Axial force applies a twisting moment F·(D/2) along the coil wire, producing predominantly torsional shear stress.',
    category: 'mechanical-components',
    difficulty: 'beginner',
    relatedSlug: 'helical-coil-spring',
  },
  {
    id: 'q3',
    question: 'How fast does the overhead camshaft rotate relative to the crankshaft in a 4-stroke IC engine?',
    options: ['Same speed (1:1)', 'Twice as fast (2:1)', 'Half speed (1:2)', 'Quarter speed (1:4)'],
    correctIndex: 2,
    explanation: 'One full Otto cycle takes 720° (2 crank revs), so each valve opens once per 2 revolutions → camshaft runs at 1:2 speed.',
    category: 'engines',
    difficulty: 'beginner',
    relatedSlug: 'four-stroke-ic-engine',
  },
  {
    id: 'q4',
    question: 'Why does a double-acting hydraulic cylinder retract faster than it extends at constant pump flow?',
    options: [
      'Oil viscosity drops during retraction',
      'Annular rod-side area is smaller than full bore area',
      'Gravity assists every retraction stroke',
      'Pump pressure doubles on return',
    ],
    correctIndex: 1,
    explanation: 'Since Q = A · v and A_annular = A_bore − A_rod < A_bore, velocity v rises proportionally on the return stroke.',
    category: 'fluid-systems',
    difficulty: 'beginner',
    relatedSlug: 'hydraulic-cylinder',
  },
  {
    id: 'q5',
    question: 'In a Grashof four-bar linkage where s + l < p + q and the shortest link is adjacent to ground, what mechanism forms?',
    options: ['Double-Rocker', 'Triple-Rocker', 'Crank-Rocker', 'Slider-Crank'],
    correctIndex: 2,
    explanation: 'When the shortest link s is grounded as an input crank adjacent to the frame, it spins 360° while driving an oscillating rocker.',
    category: 'structural-mechanisms',
    difficulty: 'intermediate',
    relatedSlug: 'four-bar-linkage',
  },
  {
    id: 'q6',
    question: 'What is the defining advantage of a Strain-Wave Harmonic Drive in robotics?',
    options: [
      'Lowest manufacturing cost',
      'High-ratio zero-backlash single stage',
      'Unlimited speed with no flexing',
      'Purely hydraulic damping',
    ],
    correctIndex: 1,
    explanation: 'Dual-lobe elliptical tooth engagement produces ultra-compact 50:1–160:1 reduction with virtually zero backlash.',
    category: 'robotics',
    difficulty: 'advanced',
    relatedSlug: 'harmonic-drive',
  },
];

export const GLOSSARY: GlossaryEntry[] = [
  { term: 'Module', symbol: 'm', definition: 'Pitch diameter divided by tooth count (mm); determines gear tooth physical size.', category: 'mechanical-components', relatedSlug: 'spur-gear-train' },
  { term: 'Pressure Angle', symbol: 'α', definition: 'Inclination of the involute line of action relative to common tangent at pitch point (standard 20°).', category: 'mechanical-components', relatedSlug: 'spur-gear-train' },
  { term: 'Wahl Factor', symbol: 'K_w', definition: 'Stress concentration multiplier combining direct shear and inner wire curvature in coil springs.', category: 'mechanical-components', relatedSlug: 'helical-coil-spring' },
  { term: 'Grashof Criterion', symbol: 's+l ≤ p+q', definition: 'Inequality guaranteeing at least one link in a planar 4-bar chain can revolve completely.', category: 'structural-mechanisms', relatedSlug: 'four-bar-linkage' },
  { term: 'Isochronism', definition: 'Property of an oscillator (balance wheel + hairspring) whose period remains constant regardless of amplitude.', category: 'advanced-systems', relatedSlug: 'swiss-escapement' },
  { term: 'Cyclic Pitch', symbol: 'θ(ψ)', definition: 'Sinusoidal once-per-revolution helicopter blade angle variation controlled by a tilted swashplate.', category: 'advanced-systems', relatedSlug: 'aerospace-swashplate' },
  { term: 'Backlash', definition: 'Lost motion / angular clearance between mating gear teeth when direction reverses.', category: 'robotics', relatedSlug: 'harmonic-drive' },
  { term: 'L₁₀ Fatigue Life', symbol: 'L₁₀', definition: 'Rating life exceeded by 90% of identical rolling bearings operating under identical load.', category: 'mechanical-components', relatedSlug: 'deep-groove-bearing' },
];
