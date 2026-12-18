import { degToRad, nmToPowerKw, rpmToRadS } from '@/lib/utils/engineering';
import type { GearConfig } from '@/types/simulation';

export interface GearMeshResult {
  ratio: number;
  pitchDiameter1Mm: number;
  pitchDiameter2Mm: number;
  outerDiameter1Mm: number;
  outerDiameter2Mm: number;
  rootDiameter1Mm: number;
  rootDiameter2Mm: number;
  centerDistanceMm: number;
  outputRpm: number;
  outputTorqueNm: number;
  pitchLineVelocityMs: number;
  tangentialForceN: number;
  radialForceN: number;
  transmittedPowerKw: number;
  lewisBendingStressMpa: number;
  contactRatio: number;
}

/**
 * Computes Lewis form factor approximation for standard 20-deg full-depth involute teeth.
 */
export function lewisFormFactor(teeth: number): number {
  const z = Math.max(8, teeth);
  return 0.484 - 2.87 / z;
}

/**
 * Solves external involute spur gear mesh kinematics, forces, and bending stress.
 */
export function solveSpurGearMesh(config: GearConfig): GearMeshResult {
  const { z1, z2, moduleMm, inputRpm, inputTorqueNm, pressureAngleDeg, faceWidthMm } = config;
  const alpha = degToRad(pressureAngleDeg);
  const ratio = z2 / z1;

  const pitchDiameter1Mm = moduleMm * z1;
  const pitchDiameter2Mm = moduleMm * z2;
  const addendum = moduleMm;
  const dedendum = 1.25 * moduleMm;

  const outerDiameter1Mm = pitchDiameter1Mm + 2 * addendum;
  const outerDiameter2Mm = pitchDiameter2Mm + 2 * addendum;
  const rootDiameter1Mm = pitchDiameter1Mm - 2 * dedendum;
  const rootDiameter2Mm = pitchDiameter2Mm - 2 * dedendum;
  const centerDistanceMm = (pitchDiameter1Mm + pitchDiameter2Mm) / 2;

  const outputRpm = -inputRpm / ratio;
  const efficiency = 0.98;
  const outputTorqueNm = inputTorqueNm * ratio * efficiency;

  const omega1 = rpmToRadS(Math.abs(inputRpm));
  const pitchRadius1M = pitchDiameter1Mm / 2000;
  const pitchLineVelocityMs = omega1 * pitchRadius1M;

  const tangentialForceN =
    pitchRadius1M > 0 ? Math.abs(inputTorqueNm) / pitchRadius1M : 0;
  const radialForceN = tangentialForceN * Math.tan(alpha);

  const transmittedPowerKw = nmToPowerKw(Math.abs(inputTorqueNm), Math.abs(inputRpm)) * efficiency;

  // Lewis bending stress: sigma = Wt / (b * m * Y)
  const y1 = lewisFormFactor(z1);
  const lewisBendingStressMpa =
    faceWidthMm * moduleMm * y1 > 0 ? tangentialForceN / (faceWidthMm * moduleMm * y1) : 0;

  // Transverse contact ratio
  const r1 = pitchDiameter1Mm / 2;
  const r2 = pitchDiameter2Mm / 2;
  const ra1 = outerDiameter1Mm / 2;
  const ra2 = outerDiameter2Mm / 2;
  const rb1 = r1 * Math.cos(alpha);
  const rb2 = r2 * Math.cos(alpha);
  const basePitch = Math.PI * moduleMm * Math.cos(alpha);
  const term1 = Math.sqrt(Math.max(0, ra1 * ra1 - rb1 * rb1));
  const term2 = Math.sqrt(Math.max(0, ra2 * ra2 - rb2 * rb2));
  const contactRatio =
    basePitch > 0 ? (term1 + term2 - centerDistanceMm * Math.sin(alpha)) / basePitch : 0;

  return {
    ratio,
    pitchDiameter1Mm,
    pitchDiameter2Mm,
    outerDiameter1Mm,
    outerDiameter2Mm,
    rootDiameter1Mm,
    rootDiameter2Mm,
    centerDistanceMm,
    outputRpm,
    outputTorqueNm,
    pitchLineVelocityMs,
    tangentialForceN,
    radialForceN,
    transmittedPowerKw,
    lewisBendingStressMpa,
    contactRatio,
  };
}
