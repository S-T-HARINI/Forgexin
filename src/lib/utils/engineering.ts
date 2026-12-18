export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function rpmToRadS(rpm: number): number {
  return (rpm * 2 * Math.PI) / 60;
}

export function radSToRpm(radS: number): number {
  return (radS * 60) / (2 * Math.PI);
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function normalizeAngle(rad: number): number {
  const twoPi = 2 * Math.PI;
  return ((rad % twoPi) + twoPi) % twoPi;
}

export function formatMetric(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 10000) return value.toExponential(2);
  return value.toFixed(decimals);
}

export function kwToHp(kw: number): number {
  return kw * 1.34102209;
}

export function barToMpa(bar: number): number {
  return bar * 0.1;
}

export function nmToPowerKw(torqueNm: number, rpm: number): number {
  return (torqueNm * rpmToRadS(rpm)) / 1000;
}

export function powerKwToTorqueNm(powerKw: number, rpm: number): number {
  const omega = rpmToRadS(rpm);
  if (Math.abs(omega) < 1e-6) return 0;
  return (powerKw * 1000) / omega;
}
