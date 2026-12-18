import { clamp, radToDeg, rpmToRadS } from '@/lib/utils/engineering';

export interface GovernorState {
  omegaRadS: number;
  coneAngleRad: number;
  coneAngleDeg: number;
  criticalRpm: number;
  radiusM: number;
  heightM: number;
  sleeveLiftM: number;
  centrifugalForceN: number;
  armTensionN: number;
  governorActive: boolean;
}

const GRAVITY = 9.80665;

/**
 * Solves Watt centrifugal flyball governor equilibrium:
 *   cos(phi) = g / (omega^2 * L)
 */
export function solveWattGovernor(opts: {
  rpm: number;
  armLengthM: number;
  ballMassKg?: number;
  minAngleDeg?: number;
  maxAngleDeg?: number;
}): GovernorState {
  const { rpm, armLengthM: L, ballMassKg = 1.8, minAngleDeg = 16, maxAngleDeg = 68 } = opts;
  const omega = rpmToRadS(Math.abs(rpm));
  const criticalOmega = Math.sqrt(GRAVITY / Math.max(0.05, L));
  const criticalRpm = (criticalOmega * 60) / (2 * Math.PI);

  const minRad = (minAngleDeg * Math.PI) / 180;
  const maxRad = (maxAngleDeg * Math.PI) / 180;

  let coneAngleRad = minRad;
  let governorActive = false;

  if (omega * omega * L > GRAVITY) {
    const rawCos = GRAVITY / (omega * omega * L);
    coneAngleRad = clamp(Math.acos(clamp(rawCos, -1, 1)), minRad, maxRad);
    governorActive = true;
  }

  const radiusM = L * Math.sin(coneAngleRad);
  const heightM = L * Math.cos(coneAngleRad);
  const minHeightM = L * Math.cos(minRad);
  const sleeveLiftM = Math.max(0, 2 * (minHeightM - heightM));

  const centrifugalForceN = ballMassKg * omega * omega * radiusM;
  const armTensionN = ballMassKg * omega * omega * L;

  return {
    omegaRadS: omega,
    coneAngleRad,
    coneAngleDeg: radToDeg(coneAngleRad),
    criticalRpm,
    radiusM,
    heightM,
    sleeveLiftM,
    centrifugalForceN,
    armTensionN,
    governorActive,
  };
}
