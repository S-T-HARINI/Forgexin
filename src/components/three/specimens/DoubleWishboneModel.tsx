'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createHelicalSpringGeometry } from '@/lib/geometry/helicalSpring';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function DoubleWishboneModel({ interactive = true }: { interactive?: boolean }) {
  const lowerRef = useRef<THREE.Group>(null);
  const upperRef = useRef<THREE.Group>(null);
  const wheelRef = useRef<THREE.Group>(null);
  const wheelSpinRef = useRef<THREE.Group>(null);
  const coilRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const springGeom = useMemo(
    () => createHelicalSpringGeometry({ meanRadius: 0.28, wireRadius: 0.046, coils: 7, height: 1.5 }),
    []
  );
  useEffect(() => () => springGeom.dispose(), [springGeom]);

  const mats = useMemo(
    () => ({
      subframe: createEngineeringMaterial('castIron'),
      lower: createEngineeringMaterial('machinedSteel'),
      upper: createEngineeringMaterial('anodizedAluminum'),
      coil: createEngineeringMaterial('amberAccent'),
      chrome: createEngineeringMaterial('chrome'),
      tire: createEngineeringMaterial('rubber'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const bump = Math.sin(angleRef.current * 0.7) * 0.48; // vertical travel
    const lowerAngle = bump * 0.3;
    const upperAngle = bump * 0.42; // shorter upper arm -> negative camber gain
    const camber = -bump * 0.14;

    if (lowerRef.current) lowerRef.current.rotation.z = lowerAngle;
    if (upperRef.current) upperRef.current.rotation.z = upperAngle;
    if (wheelRef.current) {
      wheelRef.current.position.y = bump * 0.6;
      wheelRef.current.rotation.z = camber;
    }
    if (wheelSpinRef.current) {
      wheelSpinRef.current.rotation.x += delta * 2.2 * (playing ? 1 : 0);
    }
    if (coilRef.current) {
      const comp = 1 - Math.max(-0.18, bump * 0.32);
      coilRef.current.scale.y = comp;
    }
  });

  return (
    <group position={[-0.2, -0.1, 0]}>
      {/* Chassis Subframe */}
      <MechanicalPart partId="subframe" explodeOffset={[-1.45, 0, 0]} assemblyStep={1} interactive={interactive}>
        <mesh position={[-1.35, 0, 0]} material={mats.subframe} castShadow>
          <boxGeometry args={[0.42, 2.5, 1.55]} />
        </mesh>
        <mesh position={[-1.05, 1.15, 0]} material={mats.subframe} castShadow>
          <boxGeometry args={[0.85, 0.24, 0.78]} />
        </mesh>
      </MechanicalPart>

      {/* Lower Control Wishbone */}
      <MechanicalPart partId="lower-arm" explodeOffset={[0, -1.15, 0]} assemblyStep={2} interactive={interactive}>
        <group ref={lowerRef} position={[-1.15, -0.68, 0]}>
          <mesh position={[1.05, 0, 0.38]} rotation={[0, -0.22, 0]} material={mats.lower} castShadow>
            <boxGeometry args={[2.18, 0.16, 0.18]} />
          </mesh>
          <mesh position={[1.05, 0, -0.38]} rotation={[0, 0.22, 0]} material={mats.lower} castShadow>
            <boxGeometry args={[2.18, 0.16, 0.18]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Upper Short Control Arm */}
      <MechanicalPart partId="upper-arm" explodeOffset={[0, 1.15, 0]} assemblyStep={3} interactive={interactive}>
        <group ref={upperRef} position={[-1.15, 0.56, 0]}>
          <mesh position={[0.92, 0, 0.3]} rotation={[0, -0.2, 0]} material={mats.upper} castShadow>
            <boxGeometry args={[1.86, 0.13, 0.15]} />
          </mesh>
          <mesh position={[0.92, 0, -0.3]} rotation={[0, 0.2, 0]} material={mats.upper} castShadow>
            <boxGeometry args={[1.86, 0.13, 0.15]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Coilover Spring & Damper */}
      <MechanicalPart partId="coilover" explodeOffset={[0, 0.45, 1.25]} assemblyStep={4} heatSensitive interactive={interactive}>
        <group position={[-0.32, 0.22, 0]} rotation={[0, 0, 0.36]}>
          <mesh ref={coilRef} geometry={springGeom} material={mats.coil} castShadow />
          <mesh material={mats.chrome}>
            <cylinderGeometry args={[0.11, 0.11, 1.85, 20]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Wheel Upright, Rotor & Tire */}
      <MechanicalPart partId="wheel-assembly" explodeOffset={[1.55, 0, 0]} assemblyStep={5} interactive={interactive}>
        <group ref={wheelRef} position={[1.18, 0, 0]}>
          {/* Upright Knuckle */}
          <mesh position={[-0.22, -0.04, 0]} material={mats.subframe} castShadow>
            <boxGeometry args={[0.26, 1.38, 0.36]} />
          </mesh>
          {/* Brake Rotor */}
          <mesh position={[0.12, -0.04, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.lower} castShadow>
            <cylinderGeometry args={[0.68, 0.68, 0.12, 32]} />
          </mesh>
          {/* Wheel & Tire */}
          <group ref={wheelSpinRef} position={[0.52, -0.04, 0]}>
            <mesh rotation={[0, Math.PI / 2, 0]} material={mats.tire} castShadow>
              <torusGeometry args={[0.92, 0.28, 18, 40]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={mats.upper}>
              <cylinderGeometry args={[0.72, 0.72, 0.26, 12]} />
            </mesh>
          </group>
        </group>
      </MechanicalPart>
    </group>
  );
}
