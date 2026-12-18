'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { VectorArrow } from '../VectorOverlay';
import { createCutawayCylinderGeometry, createLinkBarGeometry } from '@/lib/geometry/structuralParts';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { solveSliderCrank } from '@/lib/kinematics/sliderCrank';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export interface FourStrokeEngineModelProps {
  crankRadius?: number;
  rodLength?: number;
  rpmOverride?: number;
  interactive?: boolean;
}

export function FourStrokeEngineModel({
  crankRadius = 0.56,
  rodLength = 1.72,
  rpmOverride,
  interactive = true,
}: FourStrokeEngineModelProps) {
  const crankRef = useRef<THREE.Group>(null);
  const pistonRef = useRef<THREE.Group>(null);
  const rodRef = useRef<THREE.Group>(null);
  const flywheelRef = useRef<THREE.Group>(null);
  const intakeValveRef = useRef<THREE.Mesh>(null);
  const exhaustValveRef = useRef<THREE.Mesh>(null);
  const chamberMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const storeRpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const rpm = rpmOverride ?? storeRpm;
  const r = crankRadius;
  const l = rodLength;
  const crankY = -1.15;

  const cylGeom = useMemo(
    () =>
      createCutawayCylinderGeometry({
        outerRadius: 0.92,
        innerRadius: 0.78,
        height: 2.05,
        arcAngle: Math.PI * 1.35,
      }),
    []
  );

  const rodGeom = useMemo(
    () => createLinkBarGeometry({ length: l, width: 0.28, thickness: 0.18, pinHoleRadius: 0.08 }),
    [l]
  );

  useEffect(() => {
    return () => {
      cylGeom.dispose();
      rodGeom.dispose();
    };
  }, [cylGeom, rodGeom]);

  const mats = useMemo(
    () => ({
      block: createEngineeringMaterial('glassCutaway'),
      crank: createEngineeringMaterial('hardenedGearSteel'),
      rod: createEngineeringMaterial('machinedSteel'),
      piston: createEngineeringMaterial('anodizedAluminum'),
      valve: createEngineeringMaterial('amberAccent'),
      flywheel: createEngineeringMaterial('castIron'),
      chrome: createEngineeringMaterial('chrome'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle * 2; // full 720-deg scrub
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }

    const theta = angleRef.current;
    const st = solveSliderCrank({ crankAngleRad: theta, crankRadiusM: r, rodLengthM: l, rpm });

    // Crankpin orbits in XY plane
    const pinX = r * Math.sin(theta);
    const pinY = crankY + r * Math.cos(theta);
    const pistonY = crankY + r * Math.cos(theta) + Math.sqrt(Math.max(0.01, l * l - pinX * pinX));

    if (crankRef.current) crankRef.current.rotation.z = -theta;
    if (flywheelRef.current) flywheelRef.current.rotation.z = -theta;
    if (pistonRef.current) pistonRef.current.position.y = pistonY;

    if (rodRef.current) {
      rodRef.current.position.set(pinX, pinY, 0);
      rodRef.current.rotation.z = Math.atan2(pistonY - pinY, -pinX);
    }

    if (intakeValveRef.current) intakeValveRef.current.position.y = 1.98 - st.intakeValveLift * 0.28;
    if (exhaustValveRef.current) exhaustValveRef.current.position.y = 1.98 - st.exhaustValveLift * 0.28;

    // Animated Otto cycle combustion glow
    if (chamberMatRef.current) {
      if (st.strokePhase === 'Intake') {
        chamberMatRef.current.color.set('#06b6d4');
        chamberMatRef.current.emissive.set('#06b6d4');
        chamberMatRef.current.opacity = 0.22 + st.intakeValveLift * 0.2;
      } else if (st.strokePhase === 'Compression') {
        chamberMatRef.current.color.set('#f59e0b');
        chamberMatRef.current.emissive.set('#f59e0b');
        chamberMatRef.current.opacity = 0.25 + (st.cylinderPressureBar / 20) * 0.3;
      } else if (st.strokePhase === 'Power') {
        chamberMatRef.current.color.set(st.sparkActive ? '#fef08a' : '#ef4444');
        chamberMatRef.current.emissive.set(st.sparkActive ? '#f59e0b' : '#ef4444');
        chamberMatRef.current.opacity = Math.min(0.85, 0.25 + st.cylinderPressureBar / 75);
      } else {
        chamberMatRef.current.color.set('#64748b');
        chamberMatRef.current.emissive.set('#334155');
        chamberMatRef.current.opacity = 0.22;
      }
    }
  });

  const chamberTopY = crankY + r + l + 0.56;

  return (
    <group>
      {/* Cutaway Cylinder Sleeve */}
      <MechanicalPart partId="cylinder-block" explodeOffset={[0, 0.7, -1.75]} assemblyStep={1} interactive={interactive}>
        <mesh
          geometry={cylGeom}
          material={mats.block}
          position={[0, crankY + r + l - 0.15, 0]}
          rotation={[0, -Math.PI * 0.68, 0]}
        />
        <mesh position={[0, chamberTopY + 0.14, 0]} material={mats.flywheel} castShadow>
          <cylinderGeometry args={[0.96, 0.96, 0.22, 32]} />
        </mesh>
        {/* Dynamic Combustion Chamber Glow */}
        <mesh position={[0, chamberTopY - 0.28, 0]}>
          <cylinderGeometry args={[0.74, 0.74, 0.58, 28]} />
          <meshStandardMaterial
            ref={chamberMatRef}
            color="#06b6d4"
            emissive="#06b6d4"
            emissiveIntensity={0.85}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      </MechanicalPart>

      {/* Counterweighted Crankshaft */}
      <MechanicalPart partId="crankshaft" explodeOffset={[0, -1.25, 0]} assemblyStep={2} heatSensitive interactive={interactive}>
        <group ref={crankRef} position={[0, crankY, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.chrome} castShadow>
            <cylinderGeometry args={[0.17, 0.17, 1.55, 24]} />
          </mesh>
          <mesh position={[0, r * 0.45, 0.28]} material={mats.crank} castShadow>
            <boxGeometry args={[0.42, r + 0.3, 0.16]} />
          </mesh>
          <mesh position={[0, r * 0.45, -0.28]} material={mats.crank} castShadow>
            <boxGeometry args={[0.42, r + 0.3, 0.16]} />
          </mesh>
          {/* Counterweight */}
          <mesh position={[0, -r * 0.48, 0]} material={mats.flywheel} castShadow>
            <boxGeometry args={[0.78, 0.42, 0.7]} />
          </mesh>
          {/* Crankpin */}
          <mesh position={[0, r, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
            <cylinderGeometry args={[0.12, 0.12, 0.58, 20]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Connecting Rod */}
      <MechanicalPart partId="con-rod" explodeOffset={[-1.15, -0.35, 0.5]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={rodRef}>
          <mesh geometry={rodGeom} material={mats.rod} castShadow />
        </group>
      </MechanicalPart>

      {/* Piston Crown & Rings */}
      <MechanicalPart partId="piston" explodeOffset={[0, 0.9, 1.35]} assemblyStep={4} heatSensitive interactive={interactive}>
        <group ref={pistonRef} position={[0, 1.0, 0]}>
          <mesh material={mats.piston} castShadow receiveShadow>
            <cylinderGeometry args={[0.74, 0.74, 0.72, 32]} />
          </mesh>
          <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
            <torusGeometry args={[0.745, 0.025, 8, 36]} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
            <torusGeometry args={[0.745, 0.025, 8, 36]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Overhead Valvetrain */}
      <MechanicalPart partId="valvetrain" explodeOffset={[0, 1.75, 0]} assemblyStep={5} interactive={interactive}>
        <mesh ref={intakeValveRef} position={[-0.32, 1.98, 0]} material={mats.valve} castShadow>
          <cylinderGeometry args={[0.055, 0.22, 0.75, 18]} />
        </mesh>
        <mesh ref={exhaustValveRef} position={[0.32, 1.98, 0]} material={mats.chrome} castShadow>
          <cylinderGeometry args={[0.055, 0.22, 0.75, 18]} />
        </mesh>
        <mesh position={[0, 2.38, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.valve}>
          <cylinderGeometry args={[0.12, 0.12, 1.4, 20]} />
        </mesh>
      </MechanicalPart>

      {/* Inertia Flywheel */}
      <MechanicalPart partId="flywheel" explodeOffset={[0, -1.25, -1.8]} assemblyStep={6} interactive={interactive}>
        <group ref={flywheelRef} position={[0, crankY, -0.92]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.flywheel} castShadow>
            <cylinderGeometry args={[1.08, 1.08, 0.24, 36]} />
          </mesh>
          <mesh position={[0, 0.65, 0.13]} material={mats.valve}>
            <sphereGeometry args={[0.07, 12, 12]} />
          </mesh>
        </group>
      </MechanicalPart>

      {showVectors && interactive && (
        <VectorArrow origin={[0.95, 0.8, 0.7]} direction={[0, -1, 0]} length={1.1} color="#ef4444" />
      )}
    </group>
  );
}
