'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createInternalRingGearGeometry } from '@/lib/geometry/bevelAndRingGear';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function HarmonicDriveModel({ interactive = true }: { interactive?: boolean }) {
  const waveRef = useRef<THREE.Group>(null);
  const flexRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const circularGeom = useMemo(
    () =>
      createInternalRingGearGeometry({
        teeth: 42,
        module: 0.082,
        thickness: 0.72,
        rimThickness: 0.34,
      }),
    []
  );

  useEffect(() => {
    return () => circularGeom.dispose();
  }, [circularGeom]);

  const mats = useMemo(
    () => ({
      circular: createEngineeringMaterial('castIron'),
      flex: createEngineeringMaterial('amberAccent'),
      wave: createEngineeringMaterial('chrome'),
      ball: createEngineeringMaterial('machinedSteel'),
    }),
    []
  );

  const bearingBalls = useMemo(
    () => Array.from({ length: 18 }, (_, i) => (i * Math.PI * 2) / 18),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const inputA = angleRef.current;
    // Rotate elliptical deformation wave at input speed
    if (waveRef.current) waveRef.current.rotation.z = inputA;
    // Deform flexspline ellipse to match wave generator while indexing slowly backward
    if (flexRef.current) {
      flexRef.current.rotation.z = inputA;
    }
  });

  return (
    <group>
      {/* Rigid Outer Circular Spline */}
      <MechanicalPart partId="circular-spline" explodeOffset={[0, 0, -1.5]} assemblyStep={1} interactive={interactive}>
        <mesh geometry={circularGeom} material={mats.circular} castShadow receiveShadow />
      </MechanicalPart>

      {/* Deforming Elliptical Flexspline */}
      <MechanicalPart partId="flexspline" explodeOffset={[0, 0, 0.3]} assemblyStep={2} heatSensitive interactive={interactive}>
        <group ref={flexRef} scale={[1.07, 0.92, 1]}>
          <mesh material={mats.flex} castShadow>
            <torusGeometry args={[1.48, 0.095, 16, 48]} />
          </mesh>
          <mesh position={[0, 0, -0.28]} material={mats.flex}>
            <torusGeometry args={[1.44, 0.075, 12, 48]} />
          </mesh>
          <mesh position={[0, 0, 0.28]} material={mats.flex}>
            <torusGeometry args={[1.44, 0.075, 12, 48]} />
          </mesh>
          {/* Visual index marker on flexspline */}
          <mesh position={[1.5, 0, 0.34]} material={mats.wave}>
            <sphereGeometry args={[0.08, 12, 12]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Elliptical Wave Generator Plug */}
      <MechanicalPart partId="wave-generator" explodeOffset={[0, 0, 1.55]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={waveRef} scale={[1.08, 0.88, 1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.wave} castShadow>
            <cylinderGeometry args={[1.18, 1.18, 0.56, 36]} />
          </mesh>
          {bearingBalls.map((a, i) => (
            <mesh
              key={i}
              position={[Math.cos(a) * 1.29, Math.sin(a) * 1.29, 0]}
              material={mats.ball}
            >
              <sphereGeometry args={[0.09, 12, 12]} />
            </mesh>
          ))}
        </group>
      </MechanicalPart>
    </group>
  );
}
