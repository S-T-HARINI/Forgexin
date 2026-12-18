import { describe, expect, it } from 'vitest';
import { classifyGrashof, solveFourBar, traceCouplerCurve } from '../fourBar';
import { solveCamFollower } from '../camKinematics';
import { solveWattGovernor } from '../governorPhysics';
import { solveHelicalSpring, solveHydraulicCylinder, solveBallBearing } from '../springFluidPhysics';
import { computeDigitalTwinTelemetry } from '../digitalTwinEngine';

describe('Four-Bar Linkage Solver', () => {
  it('correctly classifies Grashof crank-rocker linkages', () => {
    expect(classifyGrashof(4.0, 1.4, 3.6, 2.8)).toBe('Crank-Rocker');
    expect(classifyGrashof(1.2, 3.0, 3.2, 3.5)).toBe('Double-Crank');
    expect(classifyGrashof(1.0, 1.0, 1.0, 10.0)).toBe('Invalid Geometry');
  });

  it('maintains constant link lengths throughout rotation', () => {
    const pose = solveFourBar(4.0, 1.2, 3.6, 2.8, 0.9);
    expect(pose.valid).toBe(true);
    const lenAB = Math.hypot(pose.pB[0] - pose.pA[0], pose.pB[1] - pose.pA[1]);
    const lenO4B = Math.hypot(pose.pB[0] - pose.pO4[0], pose.pB[1] - pose.pO4[1]);
    expect(lenAB).toBeCloseTo(3.6, 4);
    expect(lenO4B).toBeCloseTo(2.8, 4);
    expect(traceCouplerCurve(4.0, 1.2, 3.6, 2.8, 24).length).toBeGreaterThan(20);
  });
});

describe('Cam-Follower Solver', () => {
  it('hits dwell zero lift and peak dwell full lift', () => {
    const low = solveCamFollower({ camAngleRad: 0.2, baseRadius: 1, maxLift: 0.6, law: 'shm' });
    const high = solveCamFollower({ camAngleRad: Math.PI, baseRadius: 1, maxLift: 0.6, law: 'shm' });
    expect(low.phaseLabel).toBe('Dwell (Low)');
    expect(low.lift).toBeCloseTo(0, 5);
    expect(high.phaseLabel).toBe('Dwell (High)');
    expect(high.lift).toBeCloseTo(0.6, 5);
  });
});

describe('Watt Governor Physics', () => {
  it('increases equilibrium cone angle with RPM above critical speed', () => {
    const slow = solveWattGovernor({ rpm: 20, armLengthM: 0.35 });
    const med = solveWattGovernor({ rpm: 80, armLengthM: 0.35 });
    const fast = solveWattGovernor({ rpm: 140, armLengthM: 0.35 });
    expect(slow.governorActive).toBe(false);
    expect(med.governorActive).toBe(true);
    expect(fast.coneAngleDeg).toBeGreaterThan(med.coneAngleDeg);
    expect(fast.sleeveLiftM).toBeGreaterThan(med.sleeveLiftM);
  });
});

describe('Spring, Hydraulic & Bearing Physics', () => {
  it('computes helical spring deflection and Wahl factor > 1', () => {
    const res = solveHelicalSpring({
      wireDiameterMm: 6,
      meanDiameterMm: 42,
      activeCoils: 8,
      shearModulusGpa: 79,
      appliedLoadN: 500,
    });
    expect(res.wahlFactor).toBeGreaterThan(1.1);
    expect(res.deflectionMm).toBeGreaterThan(0);
    expect(res.maxShearStressMpa).toBeGreaterThan(0);
  });

  it('produces greater extend force than retract force in differential hydraulic cylinder', () => {
    const res = solveHydraulicCylinder({ boreMm: 80, rodMm: 40, pressureBar: 160, flowLpm: 25 });
    expect(res.extendForceKn).toBeGreaterThan(res.retractForceKn);
    expect(res.retractSpeedMmS).toBeGreaterThan(res.extendSpeedMmS);
  });

  it('computes slower cage speed than inner ring in ball bearing', () => {
    const res = solveBallBearing({
      innerRpm: 1800,
      pitchDiameterMm: 60,
      ballDiameterMm: 10,
      dynamicRatingKn: 25,
      equivalentLoadKn: 5,
    });
    expect(res.cageRpm).toBeGreaterThan(0);
    expect(res.cageRpm).toBeLessThan(900);
    expect(res.l10MillionsRevs).toBeCloseTo(125, 2);
  });
});

describe('Digital Twin Telemetry Engine', () => {
  const defaults = {
    nominalRpm: 600,
    maxSafeRpm: 1200,
    nominalTorqueNm: 120,
    nominalTempC: 58,
    nominalEfficiencyPct: 95,
    nominalVibrationMmS: 1.2,
    ratedPowerKw: 7.5,
    safetyFactorNominal: 2.8,
  };

  it('reports nominal health in baseline and critical health in overload/overheat', () => {
    const nom = computeDigitalTwinTelemetry(defaults, {
      rpm: 600,
      loadTorquePct: 60,
      frictionCoeff: 0.05,
      pressureBar: 45,
      failureMode: 'nominal',
    });
    const over = computeDigitalTwinTelemetry(defaults, {
      rpm: 900,
      loadTorquePct: 160,
      frictionCoeff: 0.14,
      pressureBar: 90,
      failureMode: 'overheat',
    });
    expect(nom.healthStatus).toBe('nominal');
    expect(over.healthStatus).toBe('critical');
    expect(over.temperatureC).toBeGreaterThan(nom.temperatureC + 50);
  });
});
