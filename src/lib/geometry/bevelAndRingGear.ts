import * as THREE from 'three';

/**
 * Generates an internal ring gear geometry for planetary/epicyclic systems.
 * Teeth point radially inward toward the Z axis.
 */
export function createInternalRingGearGeometry(opts: {
  teeth: number;
  module: number;
  thickness: number;
  rimThickness?: number;
  pressureAngleDeg?: number;
}): THREE.ExtrudeGeometry {
  const { teeth, module: m, thickness, rimThickness = m * 3.2, pressureAngleDeg = 20 } = opts;
  const alpha = (pressureAngleDeg * Math.PI) / 180;
  const pitchR = (m * teeth) / 2;
  const outerR = pitchR + 1.25 * m + rimThickness;
  const tipR = pitchR - m * 0.92;
  const rootR = pitchR + 1.22 * m;

  // Outer cylindrical boundary
  const outer = new THREE.Shape();
  outer.absarc(0, 0, outerR, 0, Math.PI * 2, false);

  // Inner toothed hole
  const hole = new THREE.Path();
  const pitchAngle = (2 * Math.PI) / teeth;
  const toothHalf = pitchAngle * 0.24;
  const tipHalf = Math.max(pitchAngle * 0.11, toothHalf - Math.tan(alpha) * (m / pitchR));

  for (let i = 0; i < teeth; i++) {
    const c = i * pitchAngle;
    const a0 = c - toothHalf;
    const a1 = c - tipHalf;
    const a2 = c + tipHalf;
    const a3 = c + toothHalf;

    if (i === 0) hole.moveTo(rootR * Math.cos(a0), rootR * Math.sin(a0));
    else hole.lineTo(rootR * Math.cos(a0), rootR * Math.sin(a0));
    hole.lineTo(tipR * Math.cos(a1), tipR * Math.sin(a1));
    hole.lineTo(tipR * Math.cos(a2), tipR * Math.sin(a2));
    hole.lineTo(rootR * Math.cos(a3), rootR * Math.sin(a3));
  }
  hole.closePath();
  outer.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(outer, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.02, thickness * 0.08),
    bevelSize: Math.min(0.018, m * 0.15),
    bevelSegments: 2,
    curveSegments: 32,
  });
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a simplified tapered bevel gear using tooth extrusions around a truncated cone.
 */
export function createBevelGearGeometry(opts: {
  teeth: number;
  outerRadius: number;
  innerRadius: number;
  height: number;
  boreRadius?: number;
}): THREE.ExtrudeGeometry {
  const { teeth, outerRadius, innerRadius, height, boreRadius = outerRadius * 0.28 } = opts;
  const shape = new THREE.Shape();
  const step = (2 * Math.PI) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const p0 = a - step * 0.28;
    const p1 = a - step * 0.13;
    const p2 = a + step * 0.13;
    const p3 = a + step * 0.28;
    const rootR = outerRadius * 0.84;

    if (i === 0) shape.moveTo(rootR * Math.cos(p0), rootR * Math.sin(p0));
    else shape.lineTo(rootR * Math.cos(p0), rootR * Math.sin(p0));
    shape.lineTo(outerRadius * Math.cos(p1), outerRadius * Math.sin(p1));
    shape.lineTo(outerRadius * Math.cos(p2), outerRadius * Math.sin(p2));
    shape.lineTo(rootR * Math.cos(p3), rootR * Math.sin(p3));
  }
  shape.closePath();

  if (boreRadius > 0.01) {
    const bore = new THREE.Path();
    bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
    shape.holes.push(bore);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: height * 0.12,
    bevelSize: Math.min(0.03, (outerRadius - innerRadius) * 0.2),
    bevelSegments: 2,
  });

  // Taper vertices along Z to create authentic bevel cone angle
  const pos = geom.attributes.position;
  const scaleTop = innerRadius / Math.max(0.01, outerRadius);
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, z / Math.max(0.01, height)));
    const s = 1 - t * (1 - scaleTop);
    pos.setX(i, pos.getX(i) * s);
    pos.setY(i, pos.getY(i) * s);
  }
  geom.center();
  geom.computeVertexNormals();
  return geom;
}
