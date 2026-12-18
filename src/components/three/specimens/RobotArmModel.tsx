'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function RobotArmModel({ interactive = true }: { interactive?: boolean }) {
  const turretRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const jawLeftRef = useRef<THREE.Mesh>(null);
  const jawRightRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const mats = useMemo(
    () => ({
      base: createEngineeringMaterial('castIron'),
      turret: createEngineeringMaterial('darkAnodized'),
      lower: createEngineeringMaterial('anodizedAluminum'),
      upper: createEngineeringMaterial('amberAccent'),
      joint: createEngineeringMaterial('chrome'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const t = angleRef.current * 0.55;
    if (turretRef.current) turretRef.current.rotation.y = Math.sin(t * 0.7) * 1.15;
    if (shoulderRef.current) shoulderRef.current.rotation.z = -0.35 + Math.sin(t) * 0.48;
    if (elbowRef.current) elbowRef.current.rotation.z = -0.65 + Math.cos(t * 1.2) * 0.55;
    const grip = 0.14 + (Math.sin(t * 2.2) + 1) * 0.08;
    if (jawLeftRef.current) jawLeftRef.current.position.z = grip;
    if (jawRightRef.current) jawRightRef.current.position.z = -grip;
  });

  return (
    <group position={[0, -1.75, 0]}>
      {/* Pedestal Base */}
      <MechanicalPart partId="robot-base" explodeOffset={[0, -1.2, 0]} assemblyStep={1} interactive={interactive}>
        <mesh position={[0, 0.25, 0]} material={mats.base} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.22, 0.5, 32]} />
        </mesh>
      </MechanicalPart>

      {/* Joint 1: Rotating Waist Turret */}
      <group ref={turretRef} position={[0, 0.5, 0]}>
        <MechanicalPart partId="turret" explodeOffset={[0, -0.35, -0.75]} assemblyStep={2} interactive={interactive}>
          <mesh position={[0, 0.42, 0]} material={mats.turret} castShadow>
            <cylinderGeometry args={[0.72, 0.82, 0.84, 28]} />
          </mesh>
          <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.joint} castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.95, 24]} />
          </mesh>
        </MechanicalPart>

        {/* Joint 2: Lower Shoulder Arm */}
        <group ref={shoulderRef} position={[0, 0.92, 0]}>
          <MechanicalPart partId="lower-arm" explodeOffset={[-0.9, 0.75, 0]} assemblyStep={3} heatSensitive interactive={interactive}>
            <mesh position={[0, 0.95, 0]} material={mats.lower} castShadow>
              <boxGeometry args={[0.42, 1.9, 0.48]} />
            </mesh>
            <mesh position={[0, 1.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.joint} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.68, 22]} />
            </mesh>
          </MechanicalPart>

          {/* Joint 3: Forearm */}
          <group ref={elbowRef} position={[0, 1.9, 0]}>
            <MechanicalPart partId="forearm" explodeOffset={[1.1, 1.0, 0]} assemblyStep={4} heatSensitive interactive={interactive}>
              <mesh position={[0.88, 0, 0]} material={mats.upper} castShadow>
                <boxGeometry args={[1.76, 0.3, 0.36]} />
              </mesh>
              <mesh position={[1.76, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.joint}>
                <cylinderGeometry args={[0.2, 0.2, 0.32, 20]} />
              </mesh>
            </MechanicalPart>

            {/* Parallel Jaw End-Effector */}
            <MechanicalPart partId="gripper" explodeOffset={[1.7, 0.55, 0.85]} assemblyStep={5} interactive={interactive}>
              <group position={[1.98, 0, 0]}>
                <mesh material={mats.turret} castShadow>
                  <boxGeometry args={[0.22, 0.26, 0.62]} />
                </mesh>
                <mesh ref={jawLeftRef} position={[0.32, 0, 0.18]} material={mats.joint} castShadow>
                  <boxGeometry args={[0.48, 0.1, 0.08]} />
                </mesh>
                <mesh ref={jawRightRef} position={[0.32, 0, -0.18]} material={mats.joint} castShadow>
                  <boxGeometry args={[0.48, 0.1, 0.08]} />
                </mesh>
              </group>
            </MechanicalPart>
          </group>
        </group>
      </group>
    </group>
  );
}
