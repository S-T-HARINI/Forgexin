'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { VectorArrow } from '../VectorOverlay';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function HydraulicCylinderModel({ interactive = true }: { interactive?: boolean }) {
  const pistonGroupRef = useRef<THREE.Group>(null);
  const capFluidRef = useRef<THREE.Mesh>(null);
  const rodFluidRef = useRef<THREE.Mesh>(null);
  const capMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rodMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const mats = useMemo(
    () => ({
      barrel: createEngineeringMaterial('glassCutaway'),
      cap: createEngineeringMaterial('castIron'),
      chrome: createEngineeringMaterial('chrome'),
      piston: createEngineeringMaterial('amberAccent'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const wave = Math.sin(angleRef.current * 0.6);
    const vel = Math.cos(angleRef.current * 0.6);
    const strokePos = -0.35 + wave * 0.92; // piston X inside [-1.85..1.55]

    if (pistonGroupRef.current) pistonGroupRef.current.position.x = strokePos;

    const leftWall = -1.78;
    const rightWall = 1.62;
    const capLen = Math.max(0.1, strokePos - 0.22 - leftWall);
    const rodLen = Math.max(0.1, rightWall - (strokePos + 0.22));

    if (capFluidRef.current) {
      capFluidRef.current.scale.y = capLen;
      capFluidRef.current.position.x = leftWall + capLen / 2;
    }
    if (rodFluidRef.current) {
      rodFluidRef.current.scale.y = rodLen;
      rodFluidRef.current.position.x = rightWall - rodLen / 2;
    }

    const extending = vel * direction >= 0;
    if (capMatRef.current && rodMatRef.current) {
      capMatRef.current.color.set(extending ? '#ef4444' : '#06b6d4');
      capMatRef.current.emissive.set(extending ? '#ef4444' : '#06b6d4');
      rodMatRef.current.color.set(extending ? '#06b6d4' : '#ef4444');
      rodMatRef.current.emissive.set(extending ? '#06b6d4' : '#ef4444');
    }
  });

  return (
    <group>
      {/* Cutaway Barrel Tube */}
      <MechanicalPart partId="barrel" explodeOffset={[0, 1.0, -1.25]} assemblyStep={1} interactive={interactive}>
        <mesh position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.barrel}>
          <cylinderGeometry args={[0.88, 0.88, 3.45, 36, 1, true]} />
        </mesh>
        {/* Ports */}
        <mesh position={[-1.45, 0.96, 0]} material={mats.cap}>
          <cylinderGeometry args={[0.14, 0.14, 0.36, 16]} />
        </mesh>
        <mesh position={[1.32, 0.96, 0]} material={mats.cap}>
          <cylinderGeometry args={[0.14, 0.14, 0.36, 16]} />
        </mesh>
      </MechanicalPart>

      {/* Cap & Gland End Heads + Tie Rods */}
      <MechanicalPart partId="end-caps" explodeOffset={[-1.4, 0, 0]} assemblyStep={2} interactive={interactive}>
        <mesh position={[-1.92, 0, 0]} material={mats.cap} castShadow>
          <boxGeometry args={[0.32, 2.02, 2.02]} />
        </mesh>
        <mesh position={[1.76, 0, 0]} material={mats.cap} castShadow>
          <boxGeometry args={[0.32, 2.02, 2.02]} />
        </mesh>
        {[
          [0.82, 0.82],
          [-0.82, 0.82],
          [0.82, -0.82],
          [-0.82, -0.82],
        ].map(([y, z], idx) => (
          <mesh key={idx} position={[-0.08, y, z]} rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[0.06, 0.06, 4.15, 12]} />
          </mesh>
        ))}
      </MechanicalPart>

      {/* Pressurized Fluid Chambers */}
      <MechanicalPart partId="fluid-chambers" explodeOffset={[0, -1.0, 0]} assemblyStep={3} interactive={interactive}>
        <mesh ref={capFluidRef} rotation={[0, 0, Math.PI / 2]} position={[-1.0, 0, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 1, 28]} />
          <meshStandardMaterial
            ref={capMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.55}
            transparent
            opacity={0.52}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={rodFluidRef} rotation={[0, 0, Math.PI / 2]} position={[0.9, 0, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 1, 28]} />
          <meshStandardMaterial
            ref={rodMatRef}
            color="#06b6d4"
            emissive="#06b6d4"
            emissiveIntensity={0.48}
            transparent
            opacity={0.44}
            depthWrite={false}
          />
        </mesh>
      </MechanicalPart>

      {/* Piston & Hard Chrome Rod */}
      <MechanicalPart partId="piston-rod" explodeOffset={[1.55, 0, 0]} assemblyStep={4} heatSensitive interactive={interactive}>
        <group ref={pistonGroupRef} position={[-0.35, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.piston} castShadow>
            <cylinderGeometry args={[0.82, 0.82, 0.44, 32]} />
          </mesh>
          <mesh position={[1.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.chrome} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 3.1, 24]} />
          </mesh>
          <mesh position={[3.18, 0, 0]} material={mats.cap} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.32, 24]} />
          </mesh>
        </group>
      </MechanicalPart>

      {showVectors && interactive && (
        <VectorArrow origin={[3.1, 0.85, 0]} direction={[1, 0, 0]} length={1.2} color="#f59e0b" />
      )}
    </group>
  );
}
