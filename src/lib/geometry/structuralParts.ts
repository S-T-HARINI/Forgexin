import * as THREE from 'three';

/**
 * Creates a rounded-end machined linkage bar from x=0 to x=length with pin bores.
 */
export function createLinkBarGeometry(opts: {
  length: number;
  width: number;
  thickness: number;
  pinHoleRadius?: number;
}): THREE.ExtrudeGeometry {
  const { length, width, thickness, pinHoleRadius = width * 0.24 } = opts;
  const r = width / 2;
  const shape = new THREE.Shape();

  shape.absarc(0, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  shape.lineTo(length, -r);
  shape.absarc(length, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(0, r);
  shape.closePath();

  if (pinHoleRadius > 0.005 && pinHoleRadius < r * 0.78) {
    const h1 = new THREE.Path();
    h1.absarc(0, 0, pinHoleRadius, 0, Math.PI * 2, true);
    shape.holes.push(h1);

    const h2 = new THREE.Path();
    h2.absarc(length, 0, pinHoleRadius, 0, Math.PI * 2, true);
    shape.holes.push(h2);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.018, thickness * 0.14),
    bevelSize: Math.min(0.015, width * 0.06),
    bevelSegments: 2,
    curveSegments: 20,
  });
  geom.translate(0, 0, -thickness / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a flanged annular ring with evenly spaced bolt holes.
 */
export function createFlangeGeometry(opts: {
  outerRadius: number;
  innerRadius: number;
  thickness: number;
  boltCount?: number;
  boltRadius?: number;
}): THREE.ExtrudeGeometry {
  const { outerRadius, innerRadius, thickness, boltCount = 6, boltRadius = 0.06 } = opts;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const bore = new THREE.Path();
  bore.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const pcd = (outerRadius + innerRadius) / 2;
  for (let i = 0; i < boltCount; i++) {
    const a = (i * Math.PI * 2) / boltCount;
    const h = new THREE.Path();
    h.absarc(pcd * Math.cos(a), pcd * Math.sin(a), boltRadius, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a hollow cutaway cylinder shell spanning thetaLength radians.
 */
export function createCutawayCylinderGeometry(opts: {
  outerRadius: number;
  innerRadius: number;
  height: number;
  arcAngle?: number;
  segments?: number;
}): THREE.ExtrudeGeometry {
  const {
    outerRadius,
    innerRadius,
    height,
    arcAngle = Math.PI * 1.45,
    segments = 40,
  } = opts;
  const shape = new THREE.Shape();

  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * arcAngle;
    const x = outerRadius * Math.cos(a);
    const y = outerRadius * Math.sin(a);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segments; i >= 0; i--) {
    const a = (i / segments) * arcAngle;
    shape.lineTo(innerRadius * Math.cos(a), innerRadius * Math.sin(a));
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, -height / 2, 0);
  geom.computeVertexNormals();
  return geom;
}
