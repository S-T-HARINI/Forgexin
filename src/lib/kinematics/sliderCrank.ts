import { degToRad, normalizeAngle, radToDeg, rpmToRadS } from '@/lib/utils/engineering';

export type StrokePhase = 'Intake' | 'Compression' | 'Power' | 'Exhaust';

export interface SliderCrankState {
  crankAngleRad: number;
  displacementM: number; // measured from TDC (0) toward BDC (2*r)
  velocityMs: number;
  accelerationMs2: number;
  rodAngleRad: number;
  rodAngleDeg: number;
  pistonSideThrustN: number;
  cylinderPressureBar: number;
  instantTorqueNm: number;
  strokePhase: StrokePhase;
  intakeValveLift: number; // 0..1
  exhaustValveLift: number; // 0..1
  sparkActive: boolean;
}

/**
 * Exact slider-crank kinematic solver with optional 720-degree 4-stroke Otto cycle model.
 */
export function solveSliderCrank(opts: {
  crankAngleRad: number;
  crankRadiusM: number;
  rodLengthM: number;
  rpm: number;
  boreM?: number;
  peakPressureBar?: number;
}): SliderCrankState {
  const {
    crankAngleRad,
    crankRadiusM: r,
    rodLengthM: l,
    rpm,
    boreM = 0.086,
    peakPressureBar = 65,
  } = opts;

  const omega = rpmToRadS(rpm);
  const theta = crankAngleRad;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const lambda = r / l;
  const sqrtTerm = Math.sqrt(Math.max(1e-6, 1 - lambda * lambda * sinT * sinT));

  // Displacement from TDC: x = r*(1 - cosT) + l*(1 - sqrt(1 - (lambda*sinT)^2))
  const displacementM = r * (1 - cosT) + l * (1 - sqrtTerm);

  // First derivative wrt theta
  const dxdTheta = r * sinT + (r * lambda * sinT * cosT) / sqrtTerm;
  const velocityMs = dxdTheta * omega;

  // Accurate acceleration approximation (exact up to second harmonic + lambda term)
  const d2xdTheta2 =
    r * cosT +
    (r * lambda * (cosT * cosT - sinT * sinT)) / sqrtTerm +
    (r * Math.pow(lambda, 3) * sinT * sinT * cosT * cosT) / Math.pow(sqrtTerm, 3);
  const accelerationMs2 = d2xdTheta2 * omega * omega;

  // Connecting rod obliquity angle beta
  const rodAngleRad = Math.asin(Math.max(-0.99, Math.min(0.99, lambda * sinT)));
  const rodAngleDeg = radToDeg(rodAngleRad);

  // 720-degree 4-stroke Otto cycle
  const cycleAngle = ((theta % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI);
  const cycleDeg = radToDeg(cycleAngle);

  let strokePhase: StrokePhase = 'Intake';
  let cylinderPressureBar = 1.01;
  let intakeValveLift = 0;
  let exhaustValveLift = 0;
  let sparkActive = false;

  if (cycleDeg < 180) {
    strokePhase = 'Intake';
    cylinderPressureBar = 0.85;
    intakeValveLift = Math.sin(degToRad(cycleDeg));
  } else if (cycleDeg < 360) {
    strokePhase = 'Compression';
    const progress = (cycleDeg - 180) / 180;
    cylinderPressureBar = 1.01 + 14.5 * Math.pow(progress, 2.2);
    if (cycleDeg >= 348) sparkActive = true;
  } else if (cycleDeg < 540) {
    strokePhase = 'Power';
    const progress = (cycleDeg - 360) / 180;
    cylinderPressureBar = peakPressureBar * Math.exp(-3.4 * progress) + 2.2;
    if (cycleDeg <= 378) sparkActive = true;
  } else {
    strokePhase = 'Exhaust';
    const progress = (cycleDeg - 540) / 180;
    cylinderPressureBar = 2.8 - 1.7 * progress;
    exhaustValveLift = Math.sin(degToRad(cycleDeg - 540));
  }

  const pistonAreaM2 = Math.PI * Math.pow(boreM / 2, 2);
  const gasForceN = (cylinderPressureBar - 1.01) * 1e5 * pistonAreaM2;
  const pistonSideThrustN = gasForceN * Math.tan(rodAngleRad);
  const instantTorqueNm =
    gasForceN * r * (sinT + (lambda * Math.sin(2 * theta)) / (2 * sqrtTerm));

  return {
    crankAngleRad: normalizeAngle(theta),
    displacementM,
    velocityMs,
    accelerationMs2,
    rodAngleRad,
    rodAngleDeg,
    pistonSideThrustN,
    cylinderPressureBar,
    instantTorqueNm,
    strokePhase,
    intakeValveLift,
    exhaustValveLift,
    sparkActive,
  };
}

export function sampleSliderCrankCycle(opts: {
  crankRadiusM: number;
  rodLengthM: number;
  rpm: number;
  boreM?: number;
  peakPressureBar?: number;
  samples?: number;
}): {
  angleDeg: number;
  displacementMm: number;
  velocityMs: number;
  pressureBar: number;
  torqueNm: number;
}[] {
  const n = opts.samples ?? 72;
  const out = [];
  for (let i = 0; i <= n; i++) {
    const angleDeg = (i / n) * 720;
    const st = solveSliderCrank({
      ...opts,
      crankAngleRad: degToRad(angleDeg),
    });
    out.push({
      angleDeg,
      displacementMm: st.displacementM * 1000,
      velocityMs: st.velocityMs,
      pressureBar: st.cylinderPressureBar,
      torqueNm: st.instantTorqueNm,
    });
  }
  return out;
}
