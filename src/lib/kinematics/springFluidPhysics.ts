import type { SpringConfig } from '@/types/simulation';

export interface SpringResult {
  springIndex: number;
  wahlFactor: number;
  stiffnessNPerMm: number;
  deflectionMm: number;
  maxShearStressMpa: number;
  naturalFrequencyHz: number;
  storedEnergyJ: number;
}

/**
 * Solves helical compression spring stiffness, Wahl stress factor, and deflection.
 */
export function solveHelicalSpring(config: SpringConfig): SpringResult {
  const { wireDiameterMm: d, meanDiameterMm: D, activeCoils: Na, shearModulusGpa, appliedLoadN: F } =
    config;
  const G_mpa = shearModulusGpa * 1000;
  const C = D / Math.max(0.5, d);
  const wahlFactor = (4 * C - 1) / (4 * C - 4) + 0.615 / C;

  // k = G * d^4 / (8 * D^3 * Na) [N/mm]
  const stiffnessNPerMm = (G_mpa * Math.pow(d, 4)) / (8 * Math.pow(D, 3) * Math.max(1, Na));
  const deflectionMm = stiffnessNPerMm > 0 ? F / stiffnessNPerMm : 0;

  // tau = Kw * 8 * F * D / (pi * d^3) [MPa]
  const maxShearStressMpa =
    (wahlFactor * 8 * F * D) / (Math.PI * Math.pow(Math.max(0.5, d), 3));

  // Approximate coil mass (steel rho = 7850 kg/m^3) for natural frequency
  const wireLenM = Math.PI * (D / 1000) * Na;
  const wireAreaM2 = Math.PI * Math.pow(d / 2000, 2);
  const coilMassKg = wireLenM * wireAreaM2 * 7850;
  const kNM = stiffnessNPerMm * 1000;
  const naturalFrequencyHz = coilMassKg > 0 ? (1 / 2) * Math.sqrt(kNM / coilMassKg) : 0;

  const storedEnergyJ = 0.5 * kNM * Math.pow(deflectionMm / 1000, 2);

  return {
    springIndex: C,
    wahlFactor,
    stiffnessNPerMm,
    deflectionMm,
    maxShearStressMpa,
    naturalFrequencyHz,
    storedEnergyJ,
  };
}

export interface HydraulicResult {
  boreAreaCm2: number;
  annularAreaCm2: number;
  extendForceKn: number;
  retractForceKn: number;
  extendSpeedMmS: number;
  retractSpeedMmS: number;
  areaRatio: number;
}

export function solveHydraulicCylinder(opts: {
  boreMm: number;
  rodMm: number;
  pressureBar: number;
  flowLpm: number;
}): HydraulicResult {
  const { boreMm, rodMm, pressureBar, flowLpm } = opts;
  const boreAreaM2 = Math.PI * Math.pow(boreMm / 2000, 2);
  const rodAreaM2 = Math.PI * Math.pow(rodMm / 2000, 2);
  const annularAreaM2 = Math.max(1e-6, boreAreaM2 - rodAreaM2);
  const pressurePa = pressureBar * 1e5;
  const flowM3S = flowLpm / 60000;

  return {
    boreAreaCm2: boreAreaM2 * 1e4,
    annularAreaCm2: annularAreaM2 * 1e4,
    extendForceKn: (pressurePa * boreAreaM2) / 1000,
    retractForceKn: (pressurePa * annularAreaM2) / 1000,
    extendSpeedMmS: (flowM3S / boreAreaM2) * 1000,
    retractSpeedMmS: (flowM3S / annularAreaM2) * 1000,
    areaRatio: boreAreaM2 / annularAreaM2,
  };
}

export interface BearingLifeResult {
  cageRpm: number;
  ballSpinRpm: number;
  l10MillionsRevs: number;
  l10Hours: number;
}

/**
 * Computes deep-groove ball bearing epicyclic cage speed and ISO 281 L10 fatigue life.
 */
export function solveBallBearing(opts: {
  innerRpm: number;
  pitchDiameterMm: number;
  ballDiameterMm: number;
  dynamicRatingKn: number;
  equivalentLoadKn: number;
}): BearingLifeResult {
  const { innerRpm, pitchDiameterMm, ballDiameterMm, dynamicRatingKn, equivalentLoadKn } = opts;
  const ratio = ballDiameterMm / pitchDiameterMm;
  const cageRpm = 0.5 * innerRpm * (1 - ratio);
  const ballSpinRpm =
    0.5 * innerRpm * (pitchDiameterMm / ballDiameterMm) * (1 - ratio * ratio);
  const load = Math.max(0.1, equivalentLoadKn);
  const l10MillionsRevs = Math.pow(dynamicRatingKn / load, 3); // p=3 for ball bearings
  const l10Hours =
    Math.abs(innerRpm) > 0 ? (l10MillionsRevs * 1e6) / (60 * Math.abs(innerRpm)) : Infinity;

  return {
    cageRpm,
    ballSpinRpm,
    l10MillionsRevs,
    l10Hours,
  };
}
