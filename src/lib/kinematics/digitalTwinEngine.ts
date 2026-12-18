import { clamp, nmToPowerKw } from '@/lib/utils/engineering';
import type {
  DigitalTwinParams,
  FailureModeId,
  FailureModeMeta,
  HealthStatus,
  TelemetrySnapshot,
} from '@/types/simulation';
import type { TwinDefaults } from '@/types/specimen';

export const FAILURE_MODES: FailureModeMeta[] = [
  {
    id: 'nominal',
    label: 'Nominal Operation',
    shortLabel: 'Nominal',
    description: 'Balanced lubrication, aligned axes, and loads within rated design envelope.',
    visualEffect: 'Standard metallic finish and smooth steady kinematics.',
    color: '#10b981',
  },
  {
    id: 'wear',
    label: 'Surface Wear & Backlash',
    shortLabel: 'Wear',
    description: 'Degraded contact flanks causing elevated friction losses, micro-chatter, and backlash.',
    visualEffect: 'Subtle high-frequency axial jitter and amber wear highlighting.',
    color: '#f59e0b',
  },
  {
    id: 'overheat',
    label: 'Thermal Overheating',
    shortLabel: 'Overheat',
    description: 'Insufficient cooling or high viscosity loss pushing component temperatures past safe limits.',
    visualEffect: 'Emissive crimson thermal glow radiating from high-friction components.',
    color: '#ef4444',
  },
  {
    id: 'resonance',
    label: 'Harmonic Resonance',
    shortLabel: 'Resonance',
    description: 'Operating speed coincides with structural natural frequency amplifying cyclic vibration.',
    visualEffect: 'Visible harmonic oscillation envelope applied to moving assemblies.',
    color: '#06b6d4',
  },
  {
    id: 'overload',
    label: 'Excessive Torque Overload',
    shortLabel: 'Overload',
    description: 'Applied load exceeds yield design safety factor inducing elevated bending/shear stress.',
    visualEffect: 'High-stress alert pulsing with strained mechanical oscillation.',
    color: '#dc2626',
  },
];

export function getFailureModeMeta(id: FailureModeId): FailureModeMeta {
  return FAILURE_MODES.find((m) => m.id === id) ?? FAILURE_MODES[0];
}

export function computeDigitalTwinTelemetry(
  defaults: TwinDefaults,
  params: DigitalTwinParams
): TelemetrySnapshot {
  const rpmRatio = params.rpm / Math.max(1, defaults.nominalRpm);
  const loadFactor = params.loadTorquePct / 100;
  const frictionPenalty = (params.frictionCoeff - 0.05) * 140; // % impact

  let modeTempAdd = 0;
  let modeVibMult = 1;
  let modeStressMult = 1;
  let modeEffDrop = 0;
  let modeWearMult = 1;

  switch (params.failureMode) {
    case 'wear':
      modeTempAdd = 22;
      modeVibMult = 2.1;
      modeStressMult = 1.25;
      modeEffDrop = 6.5;
      modeWearMult = 4.2;
      break;
    case 'overheat':
      modeTempAdd = 78;
      modeVibMult = 1.5;
      modeStressMult = 1.35;
      modeEffDrop = 9.0;
      modeWearMult = 3.5;
      break;
    case 'resonance':
      modeTempAdd = 16;
      modeVibMult = 4.4;
      modeStressMult = 1.75;
      modeEffDrop = 4.5;
      modeWearMult = 3.8;
      break;
    case 'overload':
      modeTempAdd = 42;
      modeVibMult = 2.5;
      modeStressMult = 2.35;
      modeEffDrop = 5.5;
      modeWearMult = 5.0;
      break;
    default:
      break;
  }

  const effectiveLoad =
    params.failureMode === 'overload' ? Math.max(1.55, loadFactor * 1.4) : loadFactor;

  const torqueNm = defaults.nominalTorqueNm * effectiveLoad * (0.9 + 0.1 * params.pressureBar / 45);
  const rawPowerKw = nmToPowerKw(torqueNm, Math.abs(params.rpm));
  const efficiencyPct = clamp(
    defaults.nominalEfficiencyPct - frictionPenalty - modeEffDrop - Math.abs(rpmRatio - 1) * 2.5,
    48,
    99.2
  );

  const temperatureC = clamp(
    defaults.nominalTempC +
      (rpmRatio - 0.5) * 18 +
      effectiveLoad * 24 +
      params.frictionCoeff * 180 +
      modeTempAdd,
    22,
    240
  );

  const baseStressMpa = 240 / Math.max(1, defaults.safetyFactorNominal);
  const peakStressMpa =
    baseStressMpa * effectiveLoad * (0.85 + 0.15 * rpmRatio) * modeStressMult +
    params.pressureBar * 0.18;

  const yieldStrengthMpa = 240 * 1.35; // representative alloy steel threshold
  const safetyFactor = clamp(yieldStrengthMpa / Math.max(1, peakStressMpa), 0.35, 9.9);

  const vibrationMmS = clamp(
    defaults.nominalVibrationMmS * (0.5 + 0.65 * Math.abs(rpmRatio)) * modeVibMult +
      effectiveLoad * 0.4,
    0.1,
    18.5
  );

  const wearRateIndex = clamp(
    (effectiveLoad * Math.max(0.2, params.rpm / 60) * params.frictionCoeff * 12) * modeWearMult,
    0.1,
    10
  );

  let healthStatus: HealthStatus = 'nominal';
  let statusMessage = 'All subsystems operating inside nominal engineering envelope.';
  let recommendedAction = 'Maintain baseline lubrication and periodic harmonic monitoring.';

  if (
    safetyFactor < 1.1 ||
    temperatureC > 135 ||
    vibrationMmS > 6.5 ||
    params.failureMode === 'overload' ||
    params.failureMode === 'overheat'
  ) {
    healthStatus = 'critical';
    if (params.failureMode === 'overheat' || temperatureC > 135) {
      statusMessage = 'CRITICAL: Thermal runaway threshold exceeded in contact zone.';
      recommendedAction = 'Reduce RPM & friction load immediately; engage auxiliary cooling.';
    } else if (safetyFactor < 1.1 || params.failureMode === 'overload') {
      statusMessage = 'CRITICAL: Stress approaching material yield limit (SF < 1.1).';
      recommendedAction = 'Step down input torque below 80% rated capacity and inspect fasteners.';
    } else {
      statusMessage = 'CRITICAL: Severe vibration amplitude detected (resonance risk).';
      recommendedAction = 'Shift operating RPM away from natural frequency band.';
    }
  } else if (
    safetyFactor < 1.75 ||
    temperatureC > 95 ||
    vibrationMmS > 3.5 ||
    params.failureMode === 'wear' ||
    params.failureMode === 'resonance'
  ) {
    healthStatus = 'caution';
    statusMessage = 'CAUTION: Elevated wear, heat, or vibration telemetry observed.';
    recommendedAction = 'Schedule tribology inspection and verify shaft alignment tolerances.';
  }

  return {
    rpm: params.rpm,
    torqueNm,
    powerKw: rawPowerKw * (efficiencyPct / 100),
    efficiencyPct,
    temperatureC,
    peakStressMpa,
    safetyFactor,
    vibrationMmS,
    healthStatus,
    statusMessage,
    recommendedAction,
    wearRateIndex,
  };
}
