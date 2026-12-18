import * as THREE from 'three';

/**
 * Generates a parametric helical compression spring centered along the Y axis.
 */
export function createHelicalSpringGeometry(opts: {
  meanRadius: number;
  wireRadius: number;
  coils: number;
  height: number;
  tubularSegments?: number;
  radialSegments?: number;
}): THREE.TubeGeometry {
  const {
    meanRadius,
    wireRadius,
    coils,
    height,
    tubularSegments = Math.max(120, Math.round(coils * 24)),
    radialSegments = 12,
  } = opts;

  const points: THREE.Vector3[] = [];
  const sampleCount = Math.max(48, Math.round(coils * 16));
  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount;
    const angle = t * coils * Math.PI * 2;
    const y = (t - 0.5) * height;
    points.push(new THREE.Vector3(meanRadius * Math.cos(angle), y, meanRadius * Math.sin(angle)));
  }

  const curve = new THREE.CatmullRomCurve3(points);
  const geom = new THREE.TubeGeometry(curve, tubularSegments, wireRadius, radialSegments, false);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a continuous helical screw flight ribbon (for Archimedes screws or augers).
 */
export function createHelicalScrewRibbonGeometry(opts: {
  innerRadius: number;
  outerRadius: number;
  length: number;
  turns: number;
  segments?: number;
}): THREE.BufferGeometry {
  const { innerRadius, outerRadius, length, turns, segments = 160 } = opts;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const theta = t * turns * Math.PI * 2;
    const y = (t - 0.5) * length;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    // Inner edge vertex
    positions.push(innerRadius * cos, y, innerRadius * sin);
    // Outer edge vertex
    positions.push(outerRadius * cos, y, outerRadius * sin);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}
