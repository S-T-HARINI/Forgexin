import { describe, expect, it } from 'vitest';
import { solveSpurGearMesh, lewisFormFactor } from '../gearKinematics';
import { solvePlanetaryGear } from '../planetaryKinematics';
import { solveSliderCrank, sampleSliderCrankCycle } from '../sliderCrank';

describe('Spur Gear Kinematics', () => {
  it('computes accurate gear ratio, center distance, and opposite output rotation', () => {
    const res = solveSpurGearMesh({
      z1: 16,
      z2: 32,
      moduleMm: 3,
      inputRpm: 1200,
      inputTorqueNm: 40,
      pressureAngleDeg: 20,
      faceWidthMm: 20,
    });
    expect(res.ratio).toBeCloseTo(2, 5);
    expect(res.pitchDiameter1Mm).toBeCloseTo(48, 5);
    expect(res.pitchDiameter2Mm).toBeCloseTo(96, 5);
    expect(res.centerDistanceMm).toBeCloseTo(72, 5);
    expect(res.outputRpm).toBeCloseTo(-600, 4);
    expect(res.outputTorqueNm).toBeGreaterThan(75);
    expect(res.contactRatio).toBeGreaterThan(1.2);
  });

  it('increases Lewis form factor with tooth count', () => {
    expect(lewisFormFactor(40)).toBeGreaterThan(lewisFormFactor(12));
  });
});

describe('Planetary Gear Willis Solver', () => {
  it('solves ring-fixed epicyclic reduction accurately', () => {
    const res = solvePlanetaryGear({
      zSun: 18,
      zPlanet: 12,
      zRing: 42,
      planetCount: 3,
      sunRpm: 1000,
      inputTorqueNm: 50,
      mode: 'ring-fixed',
    });
    expect(res.geometryValid).toBe(true);
    expect(res.assemblyValid).toBe(true);
    // ratio = 1 + 42/18 = 3.3333
    expect(res.ratio).toBeCloseTo(1 + 42 / 18, 4);
    expect(res.carrierRpm).toBeCloseTo(1000 / (1 + 42 / 18), 3);
    expect(res.ringRpm).toBe(0);
  });

  it('reverses direction in carrier-fixed mode', () => {
    const res = solvePlanetaryGear({
      zSun: 18,
      zPlanet: 12,
      zRing: 42,
      planetCount: 3,
      sunRpm: 600,
      inputTorqueNm: 30,
      mode: 'carrier-fixed',
    });
    expect(res.ringRpm).toBeLessThan(0);
    expect(res.ratio).toBeCloseTo(-42 / 18, 4);
  });
});

describe('Slider-Crank & 4-Stroke Otto Cycle Solver', () => {
  it('hits exact TDC (0) and BDC (2r) displacements', () => {
    const r = 0.04;
    const l = 0.14;
    const tdc = solveSliderCrank({ crankAngleRad: 0, crankRadiusM: r, rodLengthM: l, rpm: 1000 });
    const bdc = solveSliderCrank({
      crankAngleRad: Math.PI,
      crankRadiusM: r,
      rodLengthM: l,
      rpm: 1000,
    });
    expect(tdc.displacementM).toBeCloseTo(0, 6);
    expect(bdc.displacementM).toBeCloseTo(2 * r, 6);
    expect(tdc.velocityMs).toBeCloseTo(0, 4);
  });

  it('cycles through Intake, Compression, Power, and Exhaust over 720 degrees', () => {
    const sIntake = solveSliderCrank({ crankAngleRad: Math.PI / 2, crankRadiusM: 0.04, rodLengthM: 0.14, rpm: 1200 });
    const sComp = solveSliderCrank({ crankAngleRad: 1.5 * Math.PI, crankRadiusM: 0.04, rodLengthM: 0.14, rpm: 1200 });
    const sPower = solveSliderCrank({ crankAngleRad: 2.2 * Math.PI, crankRadiusM: 0.04, rodLengthM: 0.14, rpm: 1200 });
    const sExhaust = solveSliderCrank({ crankAngleRad: 3.5 * Math.PI, crankRadiusM: 0.04, rodLengthM: 0.14, rpm: 1200 });
    expect(sIntake.strokePhase).toBe('Intake');
    expect(sComp.strokePhase).toBe('Compression');
    expect(sPower.strokePhase).toBe('Power');
    expect(sExhaust.strokePhase).toBe('Exhaust');
    expect(sampleSliderCrankCycle({ crankRadiusM: 0.04, rodLengthM: 0.14, rpm: 1200, samples: 36 }).length).toBe(37);
  });
});
