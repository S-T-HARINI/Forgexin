import { ALL_SPECIMENS, filterSpecimens } from '@/data/specimens';
import type { AssistantAction } from '@/types/learning';

export interface AssistantReply {
  content: string;
  referencedFormula?: string;
  actions: AssistantAction[];
}

const PRINCIPLE_TIPS: { match: string[]; reply: string; formula?: string; actions: AssistantAction[] }[] = [
  {
    match: ['willis', 'epicyclic', 'planetary'],
    reply:
      'A planetary gearbox distributes torque across multiple planet pinions orbiting between a central sun gear and an outer internal ring gear. With the ring held fixed, the Willis equation simplifies to i = 1 + (z_R / z_S), giving high coaxial reduction with zero net radial bearing force on the sun shaft.',
    formula: '(ω_R − ω_C) / (ω_S − ω_C) = −z_S / z_R',
    actions: [
      { label: 'Launch Planetary Gearbox 3D', href: '/specimen/planetary-gearbox', type: 'specimen' },
      { label: 'Open Gear Ratio Lab', href: '/lab?bench=gear', type: 'lab' },
    ],
  },
  {
    match: ['grashof', 'four bar', 'four-bar', 'coupler'],
    reply:
      'Grashof’s criterion (s + l ≤ p + q) tells us whether at least one link in a planar four-bar chain can complete a full 360° revolution. When the shortest link is adjacent to ground, you get a Crank-Rocker — ideal for wipers, pumps, and path-tracing linkages.',
    formula: 's + l ≤ p + q',
    actions: [
      { label: 'Inspect 4-Bar Linkage 3D', href: '/specimen/four-bar-linkage', type: 'specimen' },
      { label: 'Synthesize Curves in Lab', href: '/lab?bench=four-bar', type: 'lab' },
    ],
  },
  {
    match: ['otto', 'four stroke', '4-stroke', 'engine', 'piston', 'crankshaft'],
    reply:
      'The 4-stroke IC engine completes one thermodynamic Otto cycle every 720° (two crankshaft revolutions): Intake pulls fuel-air charge in, Compression raises pressure up to ~15 bar, spark ignition drives the Power stroke (~65 bar), and Exhaust sweeps spent gas out via valves timed at half crankshaft speed.',
    formula: 'x(θ) = r(1 − cos θ) + l(1 − √(1 − λ²sin²θ))',
    actions: [
      { label: 'Explore 4-Stroke Engine 3D', href: '/specimen/four-stroke-ic-engine', type: 'specimen' },
      { label: 'Slider-Crank Curve Lab', href: '/lab?bench=slider-crank', type: 'lab' },
    ],
  },
  {
    match: ['pascal', 'hydraulic', 'cylinder'],
    reply:
      'Hydraulic cylinders exploit Pascal’s Law (F = P × A). Because the piston rod occupies space on the rod side, extension generates higher force at slower speed (full bore area), while retraction generates lower force at higher speed (annular area).',
    formula: 'F_ext = P · A_bore,   F_ret = P · (A_bore − A_rod)',
    actions: [
      { label: 'Inspect Hydraulic Cylinder 3D', href: '/specimen/hydraulic-cylinder', type: 'specimen' },
      { label: 'Browse Fluid Systems', href: '/explore?category=fluid-systems', type: 'explore' },
    ],
  },
  {
    match: ['wahl', 'spring', 'hooke', 'stiffness'],
    reply:
      'Even though you compress a helical coil spring axially, the spring wire actually carries pure torsional shear stress. Stiffness scales with the fourth power of wire diameter (k ∝ d⁴), and inner-coil curvature amplifies stress by the Wahl factor K_w.',
    formula: 'k = (G · d⁴) / (8 · D³ · Nₐ)',
    actions: [
      { label: 'Explore Coil Spring 3D', href: '/specimen/helical-coil-spring', type: 'specimen' },
      { label: 'Open Spring Stress Lab', href: '/lab?bench=spring', type: 'lab' },
    ],
  },
  {
    match: ['watt', 'governor', 'flyball', 'feedback'],
    reply:
      'James Watt’s 1788 centrifugal flyball governor is history’s landmark mechanical negative-feedback loop. Above the critical speed ω_c = √(g/L), centrifugal force lifts the brass balls and raises the sliding collar to close the throttle valve automatically.',
    formula: 'cos(φ) = g / (ω² · L)',
    actions: [
      { label: 'Launch Watt Governor 3D', href: '/specimen/watt-flyball-governor', type: 'specimen' },
      { label: 'Governor Equilibrium Lab', href: '/lab?bench=governor', type: 'lab' },
    ],
  },
];

export function askEngineeringAssistant(input: string): AssistantReply {
  const q = input.trim().toLowerCase();

  if (!q) {
    return {
      content:
        'Ask me how any mechanism works, request a formula, or say something like "Show me how a planetary gearbox works" and I will navigate you directly to the interactive 3D specimen.',
      actions: [
        { label: 'Explore All 20 Specimens', href: '/explore', type: 'explore' },
        { label: 'Open Engineering Lab', href: '/lab', type: 'lab' },
      ],
    };
  }

  // First check direct specimen match by name or slug keywords
  const matchedSpecimen = ALL_SPECIMENS.find((s) => {
    const tokens = [s.name.toLowerCase(), s.slug.replaceAll('-', ' '), s.code.toLowerCase()];
    return tokens.some((t) => q.includes(t) || t.split(' ').some((w) => w.length > 4 && q.includes(w)));
  });

  if (matchedSpecimen && (q.includes('show') || q.includes('open') || q.includes('view') || q.includes('take me'))) {
    return {
      content: `Navigating you to **${matchedSpecimen.name}** (${matchedSpecimen.code}). ${matchedSpecimen.operatingPrinciple}`,
      referencedFormula: matchedSpecimen.equations[0]?.formula,
      actions: [
        {
          label: `Open ${matchedSpecimen.name} 3D`,
          href: `/specimen/${matchedSpecimen.slug}`,
          type: 'specimen',
        },
        ...(matchedSpecimen.hasLabBench && matchedSpecimen.labBenchId
          ? [
              {
                label: 'Open Interactive Lab Bench',
                href: `/lab?bench=${matchedSpecimen.labBenchId}`,
                type: 'lab' as const,
              },
            ]
          : []),
      ],
    };
  }

  // Principle deep-dive responses
  for (const tip of PRINCIPLE_TIPS) {
    if (tip.match.some((m) => q.includes(m))) {
      return {
        content: tip.reply,
        referencedFormula: tip.formula,
        actions: tip.actions,
      };
    }
  }

  // Fallback catalogue search
  const hits = filterSpecimens({ query: q }).slice(0, 3);
  if (hits.length > 0) {
    const primary = hits[0];
    return {
      content: `I found **${primary.name}** — ${primary.summary} Click below to inspect its live 3D assembly, exploded view, and digital twin telemetry.`,
      referencedFormula: primary.equations[0]?.formula,
      actions: hits.map((h) => ({
        label: `Inspect ${h.name}`,
        href: `/specimen/${h.slug}`,
        type: 'specimen',
      })),
    };
  }

  if (q.includes('quiz') || q.includes('learn') || q.includes('lesson')) {
    return {
      content:
        'You can master engineering fundamentals through interactive lessons, formula calculators, component identification challenges, and graded quizzes in Learning Mode.',
      actions: [{ label: 'Go to Learning Mode', href: '/learn', type: 'learn' }],
    };
  }

  if (q.includes('graph') || q.includes('related') || q.includes('discover')) {
    return {
      content:
        'The FORGEXIN Mechanical Knowledge Graph maps how all 20 specimens connect through shared components and engineering principles like torque multiplication and feedback control.',
      actions: [{ label: 'Open Knowledge Graph', href: '/discover', type: 'discover' }],
    };
  }

  return {
    content:
      'I couldn’t find an exact match for that phrase yet, but I can explain gears, planetary gearboxes, 4-stroke engines, four-bar linkages, springs, hydraulic cylinders, Watt governors, bearings, turbines, or watch escapements. Try asking: "Show me how a planetary gearbox works".',
    actions: [
      { label: 'Explore Full Catalogue', href: '/explore', type: 'explore' },
      { label: 'View Knowledge Graph', href: '/discover', type: 'discover' },
    ],
  };
}
