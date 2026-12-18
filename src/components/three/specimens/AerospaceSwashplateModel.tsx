'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function AerospaceSwashplateModel({ interactive = true }: { interactive?: boolean }) {
  const mastRef = useRef<THREE.Group>(null);
  const lowerPlateRef = useRef<THREE.Group>(null);
  const upperPlateRef = useRef<THREE.Group>(null);
  const pitchLinkRefs = useRef<(THREE.Mesh | null)[]>([]);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const mats = useMemo(
    () => ({
      mast: createEngineeringMaterial('machinedSteel'),
      lower: createEngineeringMaterial('darkAnodized'),
      upper: createEngineeringMaterial('amberAccent'),
      chrome: createEngineeringMaterial('chrome'),
      blade: createEngineeringMaterial('anodizedAluminum'),
    }),
    []
  );

  const bladeAngles = useMemo(() => [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3], []);

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const spin = angleRef.current;
    const tiltX = Math.sin(spin * 0.25) * 0.22;
    const tiltZ = Math.cos(spin * 0.25) * 0.22;
    const collectiveY = Math.sin(spin * 0.18) * 0.28;

    if (mastRef.current) mastRef.current.rotation.y = spin;
    if (lowerPlateRef.current) {
      lowerPlateRef.current.position.y = -0.35 + collectiveY;
      lowerPlateRef.current.rotation.set(tiltX, 0, tiltZ);
    }
    if (upperPlateRef.current) {
      upperPlateRef.current.position.y = -0.14 + collectiveY;
      upperPlateRef.current.rotation.set(tiltX, spin, tiltZ);
    }
    pitchLinkRefs.current.forEach((link, i) => {
      if (!link) return;
      const a = bladeAngles[i] + spin;
      const localLift = Math.sin(a) * 0.22 * (tiltZ * 4) + collectiveY;
      link.position.y = 0.65 + localLift * 0.5;
      link.scale.y = Math.max(0.55, 1.4 - localLift * 0.65);
    });
  });

  return (
    <group>
      {/* Central Rotor Mast */}
      <MechanicalPart partId="rotor-mast" explodeOffset={[0, -1.25, 0]} assemblyStep={1} interactive={interactive}>
        <mesh material={mats.mast} castShadow>
          <cylinderGeometry args={[0.26, 0.28, 3.4, 28]} />
        </mesh>
        <mesh position={[0, -1.65, 0]} material={mats.lower}>
          <cylinderGeometry args={[0.72, 0.85, 0.35, 28]} />
        </mesh>
      </MechanicalPart>

      {/* Stationary Lower Swashplate */}
      <MechanicalPart partId="lower-plate" explodeOffset={[0, -0.65, -1.35]} assemblyStep={2} interactive={interactive}>
        <group ref={lowerPlateRef} position={[0, -0.35, 0]}>
          <mesh material={mats.lower} castShadow>
            <cylinderGeometry args={[1.28, 1.28, 0.16, 40]} />
          </mesh>
          <mesh position={[0, -0.62, 1.0]} material={mats.chrome}>
            <cylinderGeometry args={[0.075, 0.075, 1.25, 14]} />
          </mesh>
          <mesh position={[0, -0.62, -1.0]} material={mats.chrome}>
            <cylinderGeometry args={[0.075, 0.075, 1.25, 14]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Rotating Upper Swashplate */}
      <MechanicalPart partId="upper-plate" explodeOffset={[0, 0.35, 1.35]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={upperPlateRef} position={[0, -0.14, 0]}>
          <mesh material={mats.upper} castShadow>
            <cylinderGeometry args={[1.22, 1.22, 0.16, 40]} />
          </mesh>
          <mesh material={mats.chrome}>
            <torusGeometry args={[1.0, 0.09, 12, 36]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Rotor Hub & Pitch Links */}
      <MechanicalPart partId="rotor-hub" explodeOffset={[0, 1.45, 0]} assemblyStep={4} interactive={interactive}>
        <group ref={mastRef} position={[0, 0, 0]}>
          <mesh position={[0, 1.45, 0]} material={mats.lower} castShadow>
            <cylinderGeometry args={[0.58, 0.58, 0.34, 24]} />
          </mesh>
          {bladeAngles.map((a, i) => (
            <group key={i} rotation={[0, a, 0]}>
              <mesh
                ref={(el) => {
                  pitchLinkRefs.current[i] = el;
                }}
                position={[0.92, 0.65, 0]}
                material={mats.chrome}
              >
                <cylinderGeometry args={[0.06, 0.06, 1.15, 14]} />
              </mesh>
              <mesh position={[1.38, 1.45, 0]} rotation={[0.18, 0, 0]} material={mats.blade} castShadow>
                <boxGeometry args={[2.1, 0.08, 0.42]} />
              </mesh>
            </group>
          ))}
        </group>
      </MechanicalPart>
    </group>
  );
}
