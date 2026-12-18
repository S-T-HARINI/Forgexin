'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { TorqueRing, VectorArrow } from '../VectorOverlay';
import { createSpurGearGeometry } from '@/lib/geometry/involuteGear';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export interface SpurGearPairModelProps {
  z1?: number;
  z2?: number;
  gearModule?: number;
  rpmOverride?: number;
  interactive?: boolean;
}

export function SpurGearPairModel({
  z1 = 16,
  z2 = 28,
  gearModule = 0.09,
  rpmOverride,
  interactive = true,
}: SpurGearPairModelProps) {
  const pinionRef = useRef<THREE.Group>(null);
  const wheelRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const storeRpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const rpm = rpmOverride ?? storeRpm;
  const r1 = (gearModule * z1) / 2;
  const r2 = (gearModule * z2) / 2;
  const centerDist = r1 + r2;
  const x1 = -centerDist / 2 + (r2 - r1) * 0.25;
  const x2 = x1 + centerDist;

  const { pinionGeom, wheelGeom } = useMemo(() => {
    const p = createSpurGearGeometry({
      teeth: z1,
      module: gearModule,
      thickness: 0.42,
      boreRadius: Math.max(0.12, r1 * 0.26),
      keywayWidth: 0.07,
      keywayDepth: 0.04,
      spokes: 0,
    });
    const w = createSpurGearGeometry({
      teeth: z2,
      module: gearModule,
      thickness: 0.42,
      boreRadius: Math.max(0.15, r2 * 0.18),
      keywayWidth: 0.08,
      keywayDepth: 0.045,
      spokes: 6,
    });
    return { pinionGeom: p, wheelGeom: w };
  }, [z1, z2, gearModule, r1, r2]);

  useEffect(() => {
    return () => {
      pinionGeom.dispose();
      wheelGeom.dispose();
    };
  }, [pinionGeom, wheelGeom]);

  const mats = useMemo(
    () => ({
      pinion: createEngineeringMaterial('amberAccent'),
      wheel: createEngineeringMaterial('hardenedGearSteel'),
      shaft1: createEngineeringMaterial('chrome'),
      shaft2: createEngineeringMaterial('machinedSteel'),
      frame: createEngineeringMaterial('castIron'),
    }),
    []
  );

  // Align tooth space with tooth tip at mesh point
  const toothPhaseOffset = Math.PI / z2;

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const a1 = angleRef.current;
    const a2 = -a1 * (z1 / z2) + toothPhaseOffset;
    if (pinionRef.current) pinionRef.current.rotation.z = a1;
    if (wheelRef.current) wheelRef.current.rotation.z = a2;
  });

  return (
    <group>
      {/* Mounting Frame */}
      <MechanicalPart
        partId="base-frame"
        explodeOffset={[0, -1.25, -0.7]}
        assemblyStep={1}
        interactive={interactive}
      >
        <mesh position={[0, -Math.max(r1, r2) - 0.55, -0.25]} material={mats.frame} castShadow receiveShadow>
          <boxGeometry args={[centerDist + Math.max(r1, r2) + 1.4, 0.28, 1.35]} />
        </mesh>
        <mesh position={[x1, 0, -0.68]} material={mats.frame} castShadow>
          <boxGeometry args={[0.56, r2 + 1.35, 0.26]} />
        </mesh>
        <mesh position={[x2, 0, -0.68]} material={mats.frame} castShadow>
          <boxGeometry args={[0.56, r2 + 1.35, 0.26]} />
        </mesh>
      </MechanicalPart>

      {/* Input Shaft */}
      <MechanicalPart
        partId="pinion-shaft"
        explodeOffset={[-1.1, 0, -1.5]}
        assemblyStep={2}
        interactive={interactive}
      >
        <mesh position={[x1, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]} material={mats.shaft1} castShadow>
          <cylinderGeometry args={[Math.max(0.11, r1 * 0.25), Math.max(0.11, r1 * 0.25), 1.65, 24]} />
        </mesh>
      </MechanicalPart>

      {/* Output Shaft */}
      <MechanicalPart
        partId="output-shaft"
        explodeOffset={[1.3, 0, -1.5]}
        assemblyStep={2}
        interactive={interactive}
      >
        <mesh position={[x2, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]} material={mats.shaft2} castShadow>
          <cylinderGeometry args={[Math.max(0.14, r2 * 0.17), Math.max(0.14, r2 * 0.17), 1.65, 24]} />
        </mesh>
      </MechanicalPart>

      {/* Drive Pinion */}
      <MechanicalPart
        partId="drive-pinion"
        explodeOffset={[-1.1, 0, 1.15]}
        assemblyStep={3}
        heatSensitive
        interactive={interactive}
      >
        <group ref={pinionRef} position={[x1, 0, 0.06]}>
          <mesh geometry={pinionGeom} material={mats.pinion} castShadow receiveShadow />
          <mesh position={[0, r1 * 0.55, 0.23]} material={mats.shaft1}>
            <sphereGeometry args={[0.055, 12, 12]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Driven Wheel */}
      <MechanicalPart
        partId="driven-wheel"
        explodeOffset={[1.3, 0, 1.15]}
        assemblyStep={4}
        heatSensitive
        interactive={interactive}
      >
        <group ref={wheelRef} position={[x2, 0, 0.06]}>
          <mesh geometry={wheelGeom} material={mats.wheel} castShadow receiveShadow />
          <mesh position={[0, r2 * 0.6, 0.23]} material={mats.pinion}>
            <sphereGeometry args={[0.065, 12, 12]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Force / Torque Vectors */}
      {showVectors && interactive && (
        <group>
          <TorqueRing position={[x1, 0, 0.55]} radius={r1 * 0.8} color="#f59e0b" />
          <TorqueRing position={[x2, 0, 0.55]} radius={r2 * 0.62} rotation={[0, Math.PI, 0]} color="#06b6d4" />
          <VectorArrow
            origin={[x1 + r1, 0, 0.35]}
            direction={[0, 1, 0]}
            length={1.15}
            color="#10b981"
          />
          <VectorArrow
            origin={[x1 + r1, 0, 0.35]}
            direction={[-0.94, 0.34, 0]}
            length={0.95}
            color="#ef4444"
          />
        </group>
      )}
    </group>
  );
}
