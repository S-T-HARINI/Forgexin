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

export function CncBallscrewModel({ interactive = true }: { interactive?: boolean }) {
  const screwRef = useRef<THREE.Group>(null);
  const carriageRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const threadGeom = useMemo(
    () =>
      createHelicalSpringGeometry({
        meanRadius: 0.145,
        wireRadius: 0.032,
        coils: 18,
        height: 4.3,
        tubularSegments: 240,
        radialSegments: 8,
      }),
    []
  );

  useEffect(() => {
    return () => threadGeom.dispose();
  }, [threadGeom]);

  const mats = useMemo(
    () => ({
      bed: createEngineeringMaterial('castIron'),
      rail: createEngineeringMaterial('chrome'),
      screw: createEngineeringMaterial('machinedSteel'),
      motor: createEngineeringMaterial('darkAnodized'),
      carriage: createEngineeringMaterial('amberAccent'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const travel = Math.sin(angleRef.current * 0.45) * 1.45;
    if (screwRef.current) screwRef.current.rotation.x = travel * 7.5;
    if (carriageRef.current) carriageRef.current.position.x = travel;
  });

  return (
    <group>
      {/* Ground Steel Base Bed */}
      <MechanicalPart partId="axis-bed" explodeOffset={[0, -1.1, 0]} assemblyStep={1} interactive={interactive}>
        <mesh position={[0, -0.58, 0]} material={mats.bed} castShadow receiveShadow>
          <boxGeometry args={[5.2, 0.34, 1.85]} />
        </mesh>
        {/* Pillow Blocks */}
        <mesh position={[-2.28, -0.1, 0]} material={mats.bed} castShadow>
          <boxGeometry args={[0.32, 0.72, 1.1]} />
        </mesh>
        <mesh position={[2.28, -0.1, 0]} material={mats.bed} castShadow>
          <boxGeometry args={[0.32, 0.72, 1.1]} />
        </mesh>
      </MechanicalPart>

      {/* Dual Linear Guide Rails */}
      <MechanicalPart partId="guide-rails" explodeOffset={[0, -0.45, 0]} assemblyStep={2} interactive={interactive}>
        <mesh position={[0, -0.34, 0.62]} rotation={[0, 0, Math.PI / 2]} material={mats.rail} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 4.65, 20]} />
        </mesh>
        <mesh position={[0, -0.34, -0.62]} rotation={[0, 0, Math.PI / 2]} material={mats.rail} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 4.65, 20]} />
        </mesh>
      </MechanicalPart>

      {/* Helical Ballscrew Shaft */}
      <MechanicalPart partId="ballscrew-shaft" explodeOffset={[0, 0.25, 1.35]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={screwRef} position={[0, -0.05, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.screw} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 4.6, 24]} />
          </mesh>
          <mesh geometry={threadGeom} rotation={[0, 0, Math.PI / 2]} material={mats.rail} />
        </group>
      </MechanicalPart>

      {/* AC Servo Drive Motor */}
      <MechanicalPart partId="servo-motor" explodeOffset={[-1.4, 0, 0]} assemblyStep={4} interactive={interactive}>
        <mesh position={[-2.95, -0.05, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.motor} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.92, 24]} />
        </mesh>
        <mesh position={[-2.48, -0.05, 0]} material={mats.screw}>
          <boxGeometry args={[0.14, 0.9, 0.9]} />
        </mesh>
      </MechanicalPart>

      {/* Translating Work Carriage Table */}
      <group ref={carriageRef}>
        <MechanicalPart partId="carriage-table" explodeOffset={[0, 1.25, 0]} assemblyStep={5} heatSensitive interactive={interactive}>
          <mesh position={[0, 0.25, 0]} material={mats.carriage} castShadow receiveShadow>
            <boxGeometry args={[1.25, 0.24, 1.78]} />
          </mesh>
          <mesh position={[0, -0.05, 0]} material={mats.motor} castShadow>
            <boxGeometry args={[0.68, 0.42, 0.54]} />
          </mesh>
          <mesh position={[0, -0.22, 0.62]} material={mats.bed}>
            <boxGeometry args={[0.92, 0.3, 0.36]} />
          </mesh>
          <mesh position={[0, -0.22, -0.62]} material={mats.bed}>
            <boxGeometry args={[0.92, 0.3, 0.36]} />
          </mesh>
        </MechanicalPart>
      </group>

      {showVectors && interactive && (
        <VectorArrow origin={[0, 0.85, 0]} direction={[1, 0, 0]} length={1.35} color="#06b6d4" />
      )}
    </group>
  );
}
