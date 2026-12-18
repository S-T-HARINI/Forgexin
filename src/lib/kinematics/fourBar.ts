import { radToDeg } from '@/lib/utils/engineering';

export type GrashofType =
  | 'Crank-Rocker'
  | 'Double-Crank'
  | 'Double-Rocker'
  | 'Change-Point'
  | 'Non-Grashof Triple-Rocker'
  | 'Invalid Geometry';

export interface FourBarPose {
  theta2: number;
  theta3: number;
  theta4: number;
  transmissionAngleDeg: number;
  pA: [number, number]; // crank-coupler joint
  pB: [number, number]; // coupler-rocker joint
  pO2: [number, number]; // ground input pivot
  pO4: [number, number]; // ground output pivot
  pCoupler: [number, number]; // midpoint/tracer point on coupler
  valid: boolean;
}

export function classifyGrashof(
  ground: number,
  crank: number,
  coupler: number,
  rocker: number
): GrashofType {
  const links = [ground, crank, coupler, rocker].sort((a, b) => a - b);
  const [s, p, q, l] = links;
  if (s <= 0 || s + p + q <= l) return 'Invalid Geometry';
  if (Math.abs(s + l - (p + q)) < 1e-4) return 'Change-Point';
  if (s + l < p + q) {
    if (crank === s || rocker === s) return 'Crank-Rocker';
    if (ground === s) return 'Double-Crank';
    return 'Double-Rocker';
  }
  return 'Non-Grashof Triple-Rocker';
}

/**
 * Analytical closed-form Freudenstein / law-of-cosines solver for planar 4-bar linkage.
 * Ground is along +X from (0,0) to (d,0).
 */
export function solveFourBar(
  ground: number,
  crank: number,
  coupler: number,
  rocker: number,
  theta2: number,
  tracerRatio = 0.5,
  tracerOffset = 0.35
): FourBarPose {
  const d = ground;
  const a = crank;
  const b = coupler;
  const c = rocker;

  const pO2: [number, number] = [0, 0];
  const pO4: [number, number] = [d, 0];
  const pA: [number, number] = [a * Math.cos(theta2), a * Math.sin(theta2)];

  const dx = d - pA[0];
  const dy = -pA[1];
  const distSq = dx * dx + dy * dy;
  const dist = Math.sqrt(Math.max(1e-8, distSq));

  const cosGamma = (b * b + c * c - distSq) / (2 * b * c);
  const reachable = Math.abs(cosGamma) <= 1;

  const clampedGamma = Math.max(-1, Math.min(1, cosGamma));
  const transmissionAngleRad = Math.acos(clampedGamma);
  const transmissionAngleDeg = radToDeg(transmissionAngleRad);

  const cosAlpha = Math.max(
    -1,
    Math.min(1, (b * b + distSq - c * c) / (2 * b * dist))
  );
  const phi = Math.atan2(dy, dx);
  const theta3 = phi + Math.acos(cosAlpha);

  const pB: [number, number] = [pA[0] + b * Math.cos(theta3), pA[1] + b * Math.sin(theta3)];
  const theta4 = Math.atan2(pB[1] - pO4[1], pB[0] - pO4[0]);

  // Offset coupler tracer point perpendicular to AB
  const nx = -Math.sin(theta3);
  const ny = Math.cos(theta3);
  const pCoupler: [number, number] = [
    pA[0] + tracerRatio * (pB[0] - pA[0]) + tracerOffset * b * nx,
    pA[1] + tracerRatio * (pB[1] - pA[1]) + tracerOffset * b * ny,
  ];

  return {
    theta2,
    theta3,
    theta4,
    transmissionAngleDeg,
    pA,
    pB,
    pO2,
    pO4,
    pCoupler,
    valid: reachable,
  };
}

export function traceCouplerCurve(
  ground: number,
  crank: number,
  coupler: number,
  rocker: number,
  steps = 96,
  tracerRatio = 0.5,
  tracerOffset = 0.35
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const theta2 = (i / steps) * Math.PI * 2;
    const pose = solveFourBar(ground, crank, coupler, rocker, theta2, tracerRatio, tracerOffset);
    if (pose.valid) pts.push(pose.pCoupler);
  }
  return pts;
}
