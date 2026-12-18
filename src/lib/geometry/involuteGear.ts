import * as THREE from 'three';

export interface SpurGearGeometryOptions {
  teeth: number;
  module: number;
  thickness: number;
  pressureAngleDeg?: number;
  boreRadius?: number;
  keywayWidth?: number;
  keywayDepth?: number;
  spokes?: number;
  bevel?: boolean;
}

/**
 * Generates mathematically defined external involute spur gear geometry
 * using THREE.Shape + ExtrudeGeometry centered on the Z axis.
 */
export function createSpurGearGeometry(opts: SpurGearGeometryOptions): THREE.ExtrudeGeometry {
  const {
    teeth,
    module: m,
    thickness,
    pressureAngleDeg = 20,
    boreRadius = 0,
    keywayWidth = 0,
    keywayDepth = 0,
    spokes = 0,
    bevel = true,
  } = opts;

  const alpha = (pressureAngleDeg * Math.PI) / 180;
  const pitchR = (m * teeth) / 2;
  const baseR = pitchR * Math.cos(alpha);
  const outerR = pitchR + m;
  const rootR = Math.max(0.05, pitchR - 1.25 * m);

  const pitchAngle = (2 * Math.PI) / teeth;
  const involuteAt = (r: number) => {
    if (r <= baseR) return 0;
    const t = Math.sqrt((r / baseR) ** 2 - 1);
    return t - Math.atan(t);
  };
  const invAlpha = involuteAt(pitchR);
  const halfToothAngle = pitchAngle / 4 + invAlpha;

  const shape = new THREE.Shape();
  const flankSteps = 4;

  for (let i = 0; i < teeth; i++) {
    const center = i * pitchAngle;
    const aRootStart = center - halfToothAngle - 0.045 * pitchAngle;
    const aRootEnd = center + halfToothAngle + 0.045 * pitchAngle;

    const rStart = Math.min(rootR, baseR);
    const px0 = rStart * Math.cos(aRootStart);
    const py0 = rStart * Math.sin(aRootStart);
    if (i === 0) shape.moveTo(px0, py0);
    else shape.lineTo(px0, py0);

    // Rising involute flank
    for (let s = 1; s <= flankSteps; s++) {
      const r = Math.max(rootR, baseR) + ((outerR - Math.max(rootR, baseR)) * s) / flankSteps;
      const phi = involuteAt(r);
      const ang = center - halfToothAngle + phi;
      shape.lineTo(r * Math.cos(ang), r * Math.sin(ang));
    }

    // Tip arc segment
    const tipHalf = Math.max(0.008, halfToothAngle - involuteAt(outerR));
    shape.lineTo(outerR * Math.cos(center + tipHalf), outerR * Math.sin(center + tipHalf));

    // Falling involute flank
    for (let s = flankSteps - 1; s >= 1; s--) {
      const r = Math.max(rootR, baseR) + ((outerR - Math.max(rootR, baseR)) * s) / flankSteps;
      const phi = involuteAt(r);
      const ang = center + halfToothAngle - phi;
      shape.lineTo(r * Math.cos(ang), r * Math.sin(ang));
    }

    shape.lineTo(rStart * Math.cos(aRootEnd), rStart * Math.sin(aRootEnd));
  }
  shape.closePath();

  // Center bore with optional keyway
  if (boreRadius > 0.01 && boreRadius < rootR * 0.88) {
    const bore = new THREE.Path();
    if (keywayWidth > 0 && keywayDepth > 0) {
      const halfK = Math.min(boreRadius * 0.6, keywayWidth / 2);
      const startAng = Math.asin(halfK / boreRadius);
      bore.absarc(0, 0, boreRadius, Math.PI / 2 + startAng, Math.PI * 2.5 - startAng, false);
      bore.lineTo(halfK, boreRadius + keywayDepth);
      bore.lineTo(-halfK, boreRadius + keywayDepth);
      bore.closePath();
    } else {
      bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
    }
    shape.holes.push(bore);
  }

  // Optional lightening holes / spokes
  if (spokes >= 3 && rootR > boreRadius * 2.15 + 0.14) {
    const innerBound = Math.max(boreRadius + 0.12, rootR * 0.34);
    const outerBound = rootR * 0.78;
    const midR = (innerBound + outerBound) / 2;
    const holeR = Math.min((outerBound - innerBound) * 0.44, (Math.PI * midR) / (spokes * 1.45));
    if (holeR > 0.05) {
      for (let i = 0; i < spokes; i++) {
        const ang = (i * 2 * Math.PI) / spokes;
        const hole = new THREE.Path();
        hole.absarc(midR * Math.cos(ang), midR * Math.sin(ang), holeR, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
    }
  }

  const bevelSize = bevel ? Math.min(0.025, m * 0.16, thickness * 0.08) : 0;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, thickness - bevelSize * 2),
    bevelEnabled: bevel && bevelSize > 0.002,
    bevelThickness: bevelSize,
    bevelSize: bevelSize * 0.7,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geom.center();
  geom.computeVertexNormals();
  return geom;
}
