import { normalizeAngle, radToDeg } from '@/lib/utils/engineering';

export type CamMotionLaw = 'shm' | 'cycloidal';

export interface CamFollowerState {
  camAngleRad: number;
  lift: number; // 0..maxLift
  velocityPerRad: number;
  accelerationPerRad2: number;
  pressureAngleDeg: number;
  phaseLabel: 'Dwell (Low)' | 'Rise' | 'Dwell (High)' | 'Return';
}

/**
 * Evaluates a standard 360-deg Dwell-Rise-Dwell-Return radial plate cam:
 *   0..60°   Low dwell
 *   60..160° Rise (100°)
 *   160..210° High dwell
 *   210..330° Return (120°)
 *   330..360° Low dwell
 */
export function solveCamFollower(opts: {
  camAngleRad: number;
  baseRadius: number;
  maxLift: number;
  law?: CamMotionLaw;
}): CamFollowerState {
  const { baseRadius, maxLift: h, law = 'shm' } = opts;
  const angle = normalizeAngle(opts.camAngleRad);
  const deg = radToDeg(angle);

  let lift = 0;
  let vel = 0;
  let acc = 0;
  let phaseLabel: CamFollowerState['phaseLabel'] = 'Dwell (Low)';

  const evalLaw = (u: number, betaRad: number, sign: 1 | -1) => {
    if (law === 'cycloidal') {
      const s = h * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
      const v = (h / betaRad) * (1 - Math.cos(2 * Math.PI * u));
      const a = ((2 * Math.PI * h) / (betaRad * betaRad)) * Math.sin(2 * Math.PI * u);
      return sign === 1
        ? { lift: s, vel: v, acc: a }
        : { lift: h - s, vel: -v, acc: -a };
    }
    // Simple Harmonic Motion (SHM)
    const s = (h / 2) * (1 - Math.cos(Math.PI * u));
    const v = ((Math.PI * h) / (2 * betaRad)) * Math.sin(Math.PI * u);
    const a = ((Math.PI * Math.PI * h) / (2 * betaRad * betaRad)) * Math.cos(Math.PI * u);
    return sign === 1
      ? { lift: s, vel: v, acc: a }
      : { lift: h - s, vel: -v, acc: -a };
  };

  if (deg >= 60 && deg < 160) {
    phaseLabel = 'Rise';
    const beta = (100 * Math.PI) / 180;
    const u = (deg - 60) / 100;
    ({ lift, vel, acc } = evalLaw(u, beta, 1));
  } else if (deg >= 160 && deg < 210) {
    phaseLabel = 'Dwell (High)';
    lift = h;
  } else if (deg >= 210 && deg < 330) {
    phaseLabel = 'Return';
    const beta = (120 * Math.PI) / 180;
    const u = (deg - 210) / 120;
    ({ lift, vel, acc } = evalLaw(u, beta, -1));
  }

  const pitchRadius = baseRadius + lift;
  const pressureAngleRad = Math.atan2(vel, Math.max(0.01, pitchRadius));

  return {
    camAngleRad: angle,
    lift,
    velocityPerRad: vel,
    accelerationPerRad2: acc,
    pressureAngleDeg: radToDeg(pressureAngleRad),
    phaseLabel,
  };
}
