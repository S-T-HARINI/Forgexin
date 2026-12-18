'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { TorqueRing, VectorArrow } from '../VectorOverlay';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { solveWattGovernor } from '@/lib/kinematics/governorPhysics';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export interface WattGovernorModelProps {
  armLengthM?: number;
  rpmOverride?: number;
  interactive?: boolean;
}

export function WattGovernorModel({
  armLengthM = 0.35,
  rpmOverride,
  interactive = true,
}: WattGovernorModelProps) {
  const rotorRef = useRef<THREE.Group>(null);
  const armLeftRef = useRef<THREE.Group>(null);
  const armRightRef = useRef<THREE.Group>(null);
  const sleeveRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const storeRpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const rpm = rpmOverride ?? storeRpm;
  const visualArm = 1.95 * (armLengthM / 0.35);

  const mats = useMemo(
    () => ({
      pedestal: createEngineeringMaterial('castIron'),
      spindle: createEngineeringMaterial('machinedSteel'),
      brass: createEngineeringMaterial('brass'),
      sleeve: createEngineeringMaterial('amberAccent'),
      chrome: createEngineeringMaterial('chrome'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const gov = solveWattGovernor({ rpm, armLengthM });
    const phi = gov.coneAngleRad;

    if (rotorRef.current) rotorRef.current.rotation.y = angleRef.current;
    if (armLeftRef.current) armLeftRef.current.rotation.z = -phi;
    if (armRightRef.current) armRightRef.current.rotation.z = phi;

    const topPivotY = 1.55;
    const ballY = topPivotY - visualArm * Math.cos(phi);
    const sleeveY = Math.max(-1.05, ballY - 0.65);
    if (sleeveRef.current) sleeveRef.current.position.y = sleeveY;
  });

  return (
    <group>
      {/* Cast-Iron Pedestal Base */}
      <MechanicalPart partId="pedestal" explodeOffset={[0, -1.25, 0]} assemblyStep={1} interactive={interactive}>
        <mesh position={[0, -1.78, 0]} material={mats.pedestal} castShadow receiveShadow>
          <cylinderGeometry args={[1.1, 1.38, 0.42, 32]} />
        </mesh>
        <mesh position={[0, -1.42, 0]} material={mats.pedestal} castShadow>
          <cylinderGeometry args={[0.45, 0.72, 0.36, 24]} />
        </mesh>
      </MechanicalPart>

      {/* Rotating Spindle */}
      <group ref={rotorRef}>
        <MechanicalPart partId="spindle" explodeOffset={[0, 0, -1.1]} assemblyStep={2} interactive={interactive}>
          <mesh position={[0, 0.05, 0]} material={mats.spindle} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 3.3, 24]} />
          </mesh>
          <mesh position={[0, 1.58, 0]} material={mats.chrome}>
            <sphereGeometry args={[0.24, 20, 20]} />
          </mesh>
        </MechanicalPart>

        {/* Twin Brass Flyballs & Pendulum Arms */}
        <MechanicalPart partId="flyballs" explodeOffset={[0, 0.9, 0.9]} assemblyStep={3} heatSensitive interactive={interactive}>
          <group ref={armLeftRef} position={[0, 1.55, 0]}>
            <mesh position={[0, -visualArm / 2, 0]} material={mats.chrome} castShadow>
              <cylinderGeometry args={[0.055, 0.055, visualArm, 14]} />
            </mesh>
            <mesh position={[0, -visualArm, 0]} material={mats.brass} castShadow>
              <sphereGeometry args={[0.38, 28, 28]} />
            </mesh>
          </group>

          <group ref={armRightRef} position={[0, 1.55, 0]}>
            <mesh position={[0, -visualArm / 2, 0]} material={mats.chrome} castShadow>
              <cylinderGeometry args={[0.055, 0.055, visualArm, 14]} />
            </mesh>
            <mesh position={[0, -visualArm, 0]} material={mats.brass} castShadow>
              <sphereGeometry args={[0.38, 28, 28]} />
            </mesh>
          </group>
        </MechanicalPart>

        {/* Sliding Control Sleeve */}
        <group ref={sleeveRef} position={[0, -0.5, 0]}>
          <MechanicalPart partId="control-sleeve" explodeOffset={[0, -0.55, 1.35]} assemblyStep={4} interactive={interactive}>
            <mesh material={mats.sleeve} castShadow>
              <cylinderGeometry args={[0.36, 0.36, 0.42, 24]} />
            </mesh>
            <mesh position={[0, 0.24, 0]} material={mats.pedestal}>
              <torusGeometry args={[0.38, 0.05, 10, 24]} />
            </mesh>
          </MechanicalPart>
        </group>
      </group>

      {showVectors && interactive && (
        <group>
          <TorqueRing position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} radius={0.8} color="#f59e0b" />
          <VectorArrow origin={[0.55, -0.5, 0]} direction={[0, 1, 0]} length={0.95} color="#06b6d4" />
        </group>
      )}
    </group>
  );
}
