'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function BallValveModel({ interactive = true }: { interactive?: boolean }) {
  const ballRef = useRef<THREE.Group>(null);
  const handleRef = useRef<THREE.Group>(null);
  const flowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const angleRef = useRef(0);
  const flowTimeRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const mats = useMemo(
    () => ({
      body: createEngineeringMaterial('glassCutaway'),
      flange: createEngineeringMaterial('castIron'),
      seat: createEngineeringMaterial('ceramicWhite'),
      ball: createEngineeringMaterial('chrome'),
      handle: createEngineeringMaterial('amberAccent'),
      fluid: createEngineeringMaterial('cyanFluid'),
    }),
    []
  );

  const flowSeeds = useMemo(
    () => Array.from({ length: 10 }, (_, i) => ({ phase: i / 10, y: ((i % 3) - 1) * 0.16 })),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    // Oscillate cleanly between 0° (open) and 90° (closed)
    const valveAngle = ((Math.sin(angleRef.current * 0.45) + 1) / 2) * (Math.PI / 2);
    const openness = Math.max(0, 1 - valveAngle / (Math.PI / 2));

    if (ballRef.current) ballRef.current.rotation.y = valveAngle;
    if (handleRef.current) handleRef.current.rotation.y = valveAngle;

    flowTimeRef.current += delta * (0.3 + openness * 1.45);
    flowRefs.current.forEach((m, i) => {
      if (!m) return;
      const s = flowSeeds[i];
      const u = (flowTimeRef.current + s.phase) % 1;
      const x = -2.2 + u * 4.4;
      const blocked = openness < 0.15 && x > -0.65 && x < 0.65;
      m.visible = !blocked;
      m.position.set(x, s.y, 0);
      m.scale.setScalar(0.55 + openness * 0.55);
    });
  });

  return (
    <group>
      {/* Flanged Cutaway Valve Body */}
      <MechanicalPart partId="valve-body" explodeOffset={[0, -1.1, -1.1]} assemblyStep={1} interactive={interactive}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={mats.body}>
          <cylinderGeometry args={[0.78, 0.78, 3.3, 32]} />
        </mesh>
        <mesh material={mats.body}>
          <sphereGeometry args={[1.18, 28, 28]} />
        </mesh>
        <mesh position={[-1.68, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.flange} castShadow>
          <cylinderGeometry args={[1.22, 1.22, 0.22, 32]} />
        </mesh>
        <mesh position={[1.68, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.flange} castShadow>
          <cylinderGeometry args={[1.22, 1.22, 0.22, 32]} />
        </mesh>
      </MechanicalPart>

      {/* Dual PTFE Seat Rings */}
      <MechanicalPart partId="valve-seats" explodeOffset={[1.35, 0, 0]} assemblyStep={2} interactive={interactive}>
        <mesh position={[-0.76, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.seat}>
          <torusGeometry args={[0.62, 0.11, 14, 32]} />
        </mesh>
        <mesh position={[0.76, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.seat}>
          <torusGeometry args={[0.62, 0.11, 14, 32]} />
        </mesh>
      </MechanicalPart>

      {/* Full-Bore Perforated Sphere */}
      <MechanicalPart partId="valve-ball" explodeOffset={[0, 0, 1.1]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={ballRef}>
          <mesh material={mats.ball} castShadow>
            <sphereGeometry args={[0.88, 32, 32]} />
          </mesh>
          {/* Visual bore indicator channel */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.fluid}>
            <cylinderGeometry args={[0.52, 0.52, 1.82, 24]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Stem & Quarter-Turn Lever */}
      <MechanicalPart partId="valve-handle" explodeOffset={[0, 1.45, 0]} assemblyStep={4} interactive={interactive}>
        <group ref={handleRef}>
          <mesh position={[0, 1.25, 0]} material={mats.ball} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 1.25, 20]} />
          </mesh>
          <mesh position={[0.92, 1.88, 0]} material={mats.handle} castShadow>
            <boxGeometry args={[2.1, 0.14, 0.24]} />
          </mesh>
          <mesh position={[0, 1.88, 0]} material={mats.flange}>
            <cylinderGeometry args={[0.28, 0.28, 0.2, 20]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Throttled Fluid Stream Particles */}
      {flowSeeds.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            flowRefs.current[i] = el;
          }}
          material={mats.fluid}
        >
          <sphereGeometry args={[0.11, 12, 12]} />
        </mesh>
      ))}
    </group>
  );
}
