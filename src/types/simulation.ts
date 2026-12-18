export type FailureModeId = 'nominal' | 'wear' | 'overheat' | 'resonance' | 'overload';

export type HealthStatus = 'nominal' | 'caution' | 'critical';

export interface DigitalTwinParams {
  rpm: number;
  loadTorquePct: number; // 10..200%
  frictionCoeff: number; // 0.01..0.35
  pressureBar: number; // 1..250
  failureMode: FailureModeId;
}

export interface TelemetrySnapshot {
  rpm: number;
  torqueNm: number;
  powerKw: number;
  efficiencyPct: number;
  temperatureC: number;
  peakStressMpa: number;
  safetyFactor: number;
  vibrationMmS: number;
  healthStatus: HealthStatus;
  statusMessage: string;
  recommendedAction: string;
  wearRateIndex: number;
}

export interface FailureModeMeta {
  id: FailureModeId;
  label: string;
  shortLabel: string;
  description: string;
  visualEffect: string;
  color: string;
}

export type LabBenchId = 'gear' | 'slider-crank' | 'four-bar' | 'spring' | 'governor';

export interface LabPlotPoint {
  x: number;
  y: number;
}

export interface LabPlotSeries {
  id: string;
  label: string;
  color: string;
  unit?: string;
  points: LabPlotPoint[];
}

export interface GearConfig {
  z1: number;
  z2: number;
  moduleMm: number;
  inputRpm: number;
  inputTorqueNm: number;
  pressureAngleDeg: number;
  faceWidthMm: number;
}

export interface SliderCrankConfig {
  crankRadiusMm: number;
  rodLengthMm: number;
  boreMm: number;
  rpm: number;
  peakPressureBar: number;
}

export interface FourBarConfig {
  ground: number;
  crank: number;
  coupler: number;
  rocker: number;
  rpm: number;
}

export interface SpringConfig {
  wireDiameterMm: number;
  meanDiameterMm: number;
  activeCoils: number;
  shearModulusGpa: number;
  appliedLoadN: number;
}

export interface GovernorConfig {
  armLengthMm: number;
  ballMassKg: number;
  rpm: number;
}

export interface ComparisonMetric {
  label: string;
  unit: string;
  valueA: number;
  valueB: number;
  higherIsBetter: boolean;
}
