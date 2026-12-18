'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

interface VectorArrowProps {
  origin: [number, number, number];
  direction: [number, number, number];
  length?: number;
  color?: string;
}

export function VectorArrow({
  origin,
  direction,
  length = 1.2,
  color = '#06b6d4',
}: VectorArrowProps) {
  const quat = useMemo(() => {
    const dir = new THREE.Vector3(...direction).normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return q;
  }, [direction]);

  const shaftLen = Math.max(0.2, length * 0.78);
  const headLen = Math.max(0.14, length * 0.22);

  return (
    <group position={origin} quaternion={quat}>
      <mesh position={[0, shaftLen / 2, 0]}>
        <cylinderGeometry args={[0.028, 0.028, shaftLen, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[0, shaftLen + headLen / 2, 0]}>
        <coneGeometry args={[0.085, headLen, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.75} />
      </mesh>
    </group>
  );
}

export function TorqueRing({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.85,
  color = '#f59e0b',
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <torusGeometry args={[radius, 0.024, 10, 48, Math.PI * 1.45]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[radius, 0, 0]} rotation={[0, 0, -Math.PI]}>
        <coneGeometry args={[0.075, 0.18, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}
