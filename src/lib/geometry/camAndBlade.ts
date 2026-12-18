import * as THREE from 'three';
import { solveCamFollower, type CamMotionLaw } from '@/lib/kinematics/camKinematics';

/**
 * Generates an exact radial plate cam profile matched to solveCamFollower.
 */
export function createPlateCamGeometry(opts: {
  baseRadius: number;
  maxLift: number;
  thickness: number;
  boreRadius?: number;
  law?: CamMotionLaw;
  segments?: number;
}): THREE.ExtrudeGeometry {
  const { baseRadius, maxLift, thickness, boreRadius = 0.22, law = 'shm', segments = 128 } = opts;
  const shape = new THREE.Shape();

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const { lift } = solveCamFollower({ camAngleRad: theta, baseRadius, maxLift, law });
    // Mirror theta so clockwise rotation matches upward follower motion
    const r = baseRadius + lift;
    const x = r * Math.cos(-theta + Math.PI / 2);
    const y = r * Math.sin(-theta + Math.PI / 2);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  if (boreRadius > 0.01) {
    const bore = new THREE.Path();
    bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
    shape.holes.push(bore);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a stylized NACA-like cambered airfoil blade for axial gas turbines.
 */
export function createAirfoilBladeGeometry(opts: {
  chord: number;
  thicknessRatio?: number;
  length: number;
  twistDeg?: number;
}): THREE.ExtrudeGeometry {
  const { chord, thicknessRatio = 0.16, length, twistDeg = 28 } = opts;
  const shape = new THREE.Shape();
  const steps = 16;

  // Upper cambered surface
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = (u - 0.5) * chord;
    const yt = 5 * thicknessRatio * chord * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * Math.pow(u, 3) - 0.1015 * Math.pow(u, 4));
    const yc = 0.08 * chord * Math.sin(Math.PI * u);
    if (i === 0) shape.moveTo(x, yc + yt);
    else shape.lineTo(x, yc + yt);
  }
  // Lower surface
  for (let i = steps; i >= 0; i--) {
    const u = i / steps;
    const x = (u - 0.5) * chord;
    const yt = 5 * thicknessRatio * chord * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * Math.pow(u, 3) - 0.1015 * Math.pow(u, 4));
    const yc = 0.08 * chord * Math.sin(Math.PI * u);
    shape.lineTo(x, yc - yt * 0.65);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps: 6,
    bevelEnabled: false,
  });

  // Apply realistic radial twist along blade span (Z axis)
  const pos = geom.attributes.position;
  const twistRad = (twistDeg * Math.PI) / 180;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = z / Math.max(0.01, length);
    const a = t * twistRad;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    pos.setX(i, x * cos - y * sin);
    pos.setY(i, x * sin + y * cos);
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a curved backward-swept centrifugal impeller vane.
 */
export function createCurvedVaneGeometry(opts: {
  innerR: number;
  outerR: number;
  height: number;
  sweepRad?: number;
  thickness?: number;
}): THREE.ExtrudeGeometry {
  const { innerR, outerR, height, sweepRad = 0.72, thickness = 0.06 } = opts;
  const steps = 14;
  const shape = new THREE.Shape();

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = innerR + (outerR - innerR) * t;
    const a = sweepRad * t * t;
    const x = r * Math.cos(a);
    const y = r * Math.sin(a);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const r = innerR + (outerR - innerR) * t;
    const a = sweepRad * t * t + thickness / Math.max(0.2, r);
    shape.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  geom.translate(0, 0, -height / 2);
  geom.computeVertexNormals();
  return geom;
}
