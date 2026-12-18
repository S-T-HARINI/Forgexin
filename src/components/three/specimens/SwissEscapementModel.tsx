'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createSpurGearGeometry } from '@/lib/geometry/involuteGear';
import { createHelicalSpringGeometry } from '@/lib/geometry/helicalSpring';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function SwissEscapementModel({
  interactive = true,
  rpmOverride,
}: {
  interactive?: boolean;
  rpmOverride?: number;
}) {
  const escapeRef = useRef<THREE.Group>(null);
  const forkRef = useRef<THREE.Group>(null);
  const balanceRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const storeRpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const rpm = rpmOverride ?? storeRpm;

  const escapeGeom = useMemo(
    () =>
      createSpurGearGeometry({
        teeth: 15,
        module: 0.145,
        thickness: 0.18,
        boreRadius: 0.24,
        spokes: 5,
      }),
    []
  );
  const hairspringGeom = useMemo(
    () =>
      createHelicalSpringGeometry({
        meanRadius: 0.42,
        wireRadius: 0.022,
        coils: 3.5,
        height: 0.06,
      }),
    []
  );

  useEffect(() => {
    return () => {
      escapeGeom.dispose();
      hairspringGeom.dispose();
    };
  }, [escapeGeom, hairspringGeom]);

  const mats = useMemo(
    () => ({
      escape: createEngineeringMaterial('brass'),
      fork: createEngineeringMaterial('chrome'),
      ruby: createEngineeringMaterial('crimsonFluid'),
      balance: createEngineeringMaterial('amberAccent'),
      plate: createEngineeringMaterial('darkAnodized'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const t = angleRef.current * 1.4;
    // Discrete step-wise horological escapement tick
    const beatIndex = Math.floor(t / Math.PI);
    const beatFrac = (t % Math.PI) / Math.PI;
    const smoothStep = beatFrac < 0.25 ? beatFrac / 0.25 : 1;
    const wheelAngle = -((beatIndex + smoothStep) * (Math.PI * 2)) / 30;
    const forkAngle = Math.sin(t) * 0.26;
    const balanceAngle = Math.sin(t) * 1.65;

    if (escapeRef.current) escapeRef.current.rotation.z = wheelAngle;
    if (forkRef.current) forkRef.current.rotation.z = forkAngle;
    if (balanceRef.current) balanceRef.current.rotation.z = balanceAngle;
  });

  return (
    <group>
      {/* Skeletonized Main Plate */}
      <MechanicalPart partId="movement-plate" explodeOffset={[0, -0.4, -1.25]} assemblyStep={4} interactive={interactive}>
        <mesh position={[0, -0.1, -0.42]} material={mats.plate} castShadow receiveShadow>
          <boxGeometry args={[4.95, 2.8, 0.2]} />
        </mesh>
      </MechanicalPart>

      {/* 15-Tooth Escape Wheel */}
      <MechanicalPart partId="escape-wheel" explodeOffset={[-1.25, 0, 0.85]} assemblyStep={1} heatSensitive interactive={interactive}>
        <group ref={escapeRef} position={[-1.32, 0, 0]}>
          <mesh geometry={escapeGeom} material={mats.escape} castShadow />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.fork}>
            <cylinderGeometry args={[0.14, 0.14, 0.56, 18]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Anchor Pallet Fork with Ruby Stones */}
      <MechanicalPart partId="pallet-fork" explodeOffset={[0, 0.4, 1.35]} assemblyStep={2} interactive={interactive}>
        <group ref={forkRef} position={[0, 0, 0.12]}>
          <mesh material={mats.fork} castShadow>
            <boxGeometry args={[1.38, 0.14, 0.14]} />
          </mesh>
          <mesh position={[-0.45, 0.34, 0]} rotation={[0, 0, 0.45]} material={mats.fork}>
            <boxGeometry args={[0.14, 0.72, 0.14]} />
          </mesh>
          <mesh position={[-0.45, -0.34, 0]} rotation={[0, 0, -0.45]} material={mats.fork}>
            <boxGeometry args={[0.14, 0.72, 0.14]} />
          </mesh>
          {/* Ruby Pallet Jewels */}
          <mesh position={[-0.64, 0.54, 0]} material={mats.ruby}>
            <boxGeometry args={[0.16, 0.22, 0.18]} />
          </mesh>
          <mesh position={[-0.64, -0.54, 0]} material={mats.ruby}>
            <boxGeometry args={[0.16, 0.22, 0.18]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Oscillating Balance Wheel & Hairspring */}
      <MechanicalPart partId="balance-wheel" explodeOffset={[1.3, 0, 0.85]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={balanceRef} position={[1.48, 0, 0.12]}>
          <mesh material={mats.balance} castShadow>
            <torusGeometry args={[1.08, 0.12, 16, 48]} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]} material={mats.balance}>
              <boxGeometry args={[0.09, 2.08, 0.09]} />
            </mesh>
          ))}
          <mesh geometry={hairspringGeom} rotation={[Math.PI / 2, 0, 0]} material={mats.fork} position={[0, 0, 0.22]} />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.ruby}>
            <cylinderGeometry args={[0.15, 0.15, 0.34, 18]} />
          </mesh>
        </group>
      </MechanicalPart>
    </group>
  );
}
