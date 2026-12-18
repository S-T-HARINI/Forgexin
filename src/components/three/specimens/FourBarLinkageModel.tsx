'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { MechanicalPart } from '../MechanicalPart';
import { createLinkBarGeometry } from '@/lib/geometry/structuralParts';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { solveFourBar, traceCouplerCurve } from '@/lib/kinematics/fourBar';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export interface FourBarLinkageModelProps {
  linkLengths?: [number, number, number, number]; // [ground, crank, coupler, rocker]
  rpmOverride?: number;
  interactive?: boolean;
}

export function FourBarLinkageModel({
  linkLengths = [3.6, 1.1, 3.2, 2.6],
  rpmOverride,
  interactive = true,
}: FourBarLinkageModelProps) {
  const [ground, crank, coupler, rocker] = linkLengths;
  const crankRef = useRef<THREE.Group>(null);
  const couplerRef = useRef<THREE.Group>(null);
  const rockerRef = useRef<THREE.Group>(null);
  const tracerRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0.6);

  const playing = useViewerStore((s) => s.playing);
  const storeRpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const rpm = rpmOverride ?? storeRpm;
  const xOffset = -ground / 2;

  const { crankGeom, couplerGeom, rockerGeom, curvePoints } = useMemo(() => {
    const curve2d = traceCouplerCurve(ground, crank, coupler, rocker, 96, 0.5, 0.35);
    const pts = curve2d.map(([x, y]) => [x + xOffset, y - 0.65, 0.42] as [number, number, number]);
    return {
      crankGeom: createLinkBarGeometry({ length: crank, width: 0.28, thickness: 0.16 }),
      couplerGeom: createLinkBarGeometry({ length: coupler, width: 0.26, thickness: 0.16 }),
      rockerGeom: createLinkBarGeometry({ length: rocker, width: 0.26, thickness: 0.16 }),
      curvePoints: pts.length > 2 ? pts : ([[0, 0, 0], [0.1, 0, 0]] as [number, number, number][]),
    };
  }, [ground, crank, coupler, rocker, xOffset]);

  useEffect(() => {
    return () => {
      crankGeom.dispose();
      couplerGeom.dispose();
      rockerGeom.dispose();
    };
  }, [crankGeom, couplerGeom, rockerGeom]);

  const mats = useMemo(
    () => ({
      ground: createEngineeringMaterial('castIron'),
      crank: createEngineeringMaterial('amberAccent'),
      coupler: createEngineeringMaterial('machinedSteel'),
      rocker: createEngineeringMaterial('phosphorBronze'),
      pin: createEngineeringMaterial('chrome'),
      tracer: createEngineeringMaterial('cyanFluid'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const pose = solveFourBar(ground, crank, coupler, rocker, angleRef.current, 0.5, 0.35);
    if (!pose.valid) return;

    const baseY = -0.65;
    if (crankRef.current) {
      crankRef.current.position.set(xOffset, baseY, 0.12);
      crankRef.current.rotation.z = pose.theta2;
    }
    if (couplerRef.current) {
      couplerRef.current.position.set(xOffset + pose.pA[0], baseY + pose.pA[1], 0.3);
      couplerRef.current.rotation.z = pose.theta3;
    }
    if (rockerRef.current) {
      rockerRef.current.position.set(xOffset + pose.pO4[0], baseY + pose.pO4[1], 0.12);
      rockerRef.current.rotation.z = pose.theta4;
    }
    if (tracerRef.current) {
      tracerRef.current.position.set(xOffset + pose.pCoupler[0], baseY + pose.pCoupler[1], 0.42);
    }
  });

  return (
    <group>
      {/* Glowing Coupler Trajectory */}
      <Line points={curvePoints} color="#06b6d4" lineWidth={2.2} transparent opacity={0.85} />

      {/* Ground Base */}
      <MechanicalPart partId="ground-frame" explodeOffset={[0, -1.2, -0.7]} assemblyStep={1} interactive={interactive}>
        <mesh position={[0, -0.95, -0.1]} material={mats.ground} castShadow receiveShadow>
          <boxGeometry args={[ground + 1.1, 0.32, 0.72]} />
        </mesh>
        <mesh position={[xOffset, -0.65, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={mats.pin}>
          <cylinderGeometry args={[0.12, 0.12, 0.55, 20]} />
        </mesh>
        <mesh position={[xOffset + ground, -0.65, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={mats.pin}>
          <cylinderGeometry args={[0.12, 0.12, 0.55, 20]} />
        </mesh>
      </MechanicalPart>

      {/* Crank Link */}
      <MechanicalPart partId="crank-link" explodeOffset={[0, 0, 0.95]} assemblyStep={2} heatSensitive interactive={interactive}>
        <group ref={crankRef}>
          <mesh geometry={crankGeom} material={mats.crank} castShadow />
        </group>
      </MechanicalPart>

      {/* Coupler Link */}
      <MechanicalPart partId="coupler-link" explodeOffset={[0, 0.75, 1.45]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={couplerRef}>
          <mesh geometry={couplerGeom} material={mats.coupler} castShadow />
          <mesh position={[coupler * 0.5, coupler * 0.35, 0.06]} material={mats.pin}>
            <sphereGeometry args={[0.09, 12, 12]} />
          </mesh>
        </group>
        <mesh ref={tracerRef} material={mats.tracer}>
          <sphereGeometry args={[0.11, 14, 14]} />
        </mesh>
      </MechanicalPart>

      {/* Rocker Link */}
      <MechanicalPart partId="rocker-link" explodeOffset={[0.95, 0, 0.6]} assemblyStep={4} interactive={interactive}>
        <group ref={rockerRef}>
          <mesh geometry={rockerGeom} material={mats.rocker} castShadow />
        </group>
      </MechanicalPart>
    </group>
  );
}
