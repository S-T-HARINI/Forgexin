'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { VectorArrow } from '../VectorOverlay';
import { createHelicalSpringGeometry } from '@/lib/geometry/helicalSpring';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export interface HelicalSpringModelProps {
  coils?: number;
  wireRadius?: number;
  compressionRatio?: number; // optional fixed compression override for Lab
  interactive?: boolean;
}

export function HelicalSpringModel({
  coils = 8,
  wireRadius = 0.085,
  compressionRatio,
  interactive = true,
}: HelicalSpringModelProps) {
  const springRef = useRef<THREE.Mesh>(null);
  const topCapRef = useRef<THREE.Group>(null);
  const rodRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const freeHeight = 2.85;
  const springGeom = useMemo(
    () =>
      createHelicalSpringGeometry({
        meanRadius: 0.72,
        wireRadius,
        coils,
        height: freeHeight,
      }),
    [coils, wireRadius]
  );

  useEffect(() => {
    return () => springGeom.dispose();
  }, [springGeom]);

  const mats = useMemo(
    () => ({
      perch: createEngineeringMaterial('darkAnodized'),
      damper: createEngineeringMaterial('castIron'),
      spring: createEngineeringMaterial('amberAccent'),
      chrome: createEngineeringMaterial('chrome'),
      steel: createEngineeringMaterial('machinedSteel'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }

    const comp =
      compressionRatio !== undefined
        ? Math.min(0.62, Math.max(0.0, compressionRatio))
        : 0.25 + 0.22 * Math.sin(angleRef.current);

    const scaleY = 1 - comp;
    const baseY = -1.35;
    const curHeight = freeHeight * scaleY;
    if (springRef.current) {
      springRef.current.scale.y = scaleY;
      springRef.current.position.y = baseY + curHeight / 2;
    }
    if (topCapRef.current) topCapRef.current.position.y = baseY + curHeight;
    if (rodRef.current) rodRef.current.position.y = baseY + curHeight - 0.7;
  });

  return (
    <group>
      {/* Lower Perch */}
      <MechanicalPart partId="lower-perch" explodeOffset={[0, -1.25, 0]} assemblyStep={1} interactive={interactive}>
        <mesh position={[0, -1.46, 0]} material={mats.perch} castShadow receiveShadow>
          <cylinderGeometry args={[1.08, 1.15, 0.24, 36]} />
        </mesh>
        <mesh position={[0, -1.7, 0]} material={mats.steel}>
          <cylinderGeometry args={[0.28, 0.28, 0.3, 24]} />
        </mesh>
      </MechanicalPart>

      {/* Damper Body */}
      <MechanicalPart partId="damper-body" explodeOffset={[0, -0.5, -1.1]} assemblyStep={2} interactive={interactive}>
        <mesh position={[0, -0.58, 0]} material={mats.damper} castShadow>
          <cylinderGeometry args={[0.36, 0.36, 1.65, 28]} />
        </mesh>
        <mesh position={[0, 0.26, 0]} material={mats.steel}>
          <cylinderGeometry args={[0.42, 0.38, 0.16, 28]} />
        </mesh>
      </MechanicalPart>

      {/* Helical Spring Coil */}
      <MechanicalPart partId="coil-spring" explodeOffset={[1.35, 0, 0]} assemblyStep={3} heatSensitive interactive={interactive}>
        <mesh ref={springRef} geometry={springGeom} material={mats.spring} castShadow receiveShadow />
      </MechanicalPart>

      {/* Damper Piston Rod */}
      <MechanicalPart partId="damper-rod" explodeOffset={[0, 0.85, 0]} assemblyStep={4} interactive={interactive}>
        <mesh ref={rodRef} position={[0, 0.55, 0]} material={mats.chrome} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 1.85, 24]} />
        </mesh>
      </MechanicalPart>

      {/* Upper Load Plate */}
      <group ref={topCapRef} position={[0, 1.5, 0]}>
        <MechanicalPart partId="upper-cap" explodeOffset={[0, 1.55, 0]} assemblyStep={5} interactive={interactive}>
          <mesh position={[0, 0.12, 0]} material={mats.steel} castShadow>
            <cylinderGeometry args={[1.08, 1.02, 0.24, 36]} />
          </mesh>
          <mesh position={[0, 0.36, 0]} material={mats.perch}>
            <cylinderGeometry args={[0.26, 0.26, 0.26, 24]} />
          </mesh>
        </MechanicalPart>
      </group>

      {showVectors && interactive && (
        <group>
          <VectorArrow origin={[0, 2.55, 0]} direction={[0, -1, 0]} length={0.95} color="#ef4444" />
          <VectorArrow origin={[0, -2.55, 0]} direction={[0, 1, 0]} length={0.95} color="#10b981" />
        </group>
      )}
    </group>
  );
}
