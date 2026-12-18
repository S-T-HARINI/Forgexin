export type PlanetaryMode = 'ring-fixed' | 'carrier-fixed' | 'sun-fixed';

export interface PlanetaryInput {
  zSun: number;
  zPlanet: number;
  zRing: number;
  planetCount: number;
  sunRpm: number;
  ringRpm?: number;
  carrierRpm?: number;
  inputTorqueNm: number;
  mode: PlanetaryMode;
}

export interface PlanetaryResult {
  sunRpm: number;
  planetSpinRpm: number;
  carrierRpm: number;
  ringRpm: number;
  ratio: number;
  outputTorqueNm: number;
  geometryValid: boolean; // zR == zS + 2 * zP
  assemblyValid: boolean; // (zS + zR) % planetCount == 0
  centerDistanceTeeth: number;
}

/**
 * Solves Willis epicyclic planetary gear kinematics:
 *   (omega_R - omega_C) / (omega_S - omega_C) = -zS / zR
 */
export function solvePlanetaryGear(input: PlanetaryInput): PlanetaryResult {
  const { zSun, zPlanet, zRing, planetCount, inputTorqueNm, mode } = input;
  const k = zRing / zSun;

  let sunRpm = input.sunRpm;
  let carrierRpm = input.carrierRpm ?? 0;
  let ringRpm = input.ringRpm ?? 0;
  let ratio = 1;

  if (mode === 'ring-fixed') {
    ringRpm = 0;
    carrierRpm = sunRpm / (1 + k);
    ratio = 1 + k;
  } else if (mode === 'carrier-fixed') {
    carrierRpm = 0;
    ringRpm = -sunRpm / k;
    ratio = -k;
  } else {
    // sun-fixed, driven by ring or default input on ring
    sunRpm = 0;
    ringRpm = input.ringRpm ?? input.sunRpm;
    carrierRpm = ringRpm * (k / (1 + k));
    ratio = (1 + k) / k;
  }

  // Relative planet spin speed about its own axis (in carrier frame)
  const planetSpinRpm = -((sunRpm - carrierRpm) * zSun) / zPlanet;
  const efficiency = 0.97;
  const outputTorqueNm = Math.abs(inputTorqueNm * ratio) * efficiency;

  const geometryValid = zRing === zSun + 2 * zPlanet;
  const assemblyValid = planetCount > 0 && (zSun + zRing) % planetCount === 0;

  return {
    sunRpm,
    planetSpinRpm,
    carrierRpm,
    ringRpm,
    ratio,
    outputTorqueNm,
    geometryValid,
    assemblyValid,
    centerDistanceTeeth: (zSun + zPlanet) / 2,
  };
}
