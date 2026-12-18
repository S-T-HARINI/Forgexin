'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createCurvedVaneGeometry } from '@/lib/geometry/camAndBlade';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function CentrifugalPumpModel({ interactive = true }: { interactive?: boolean }) {
  const impellerRef = useRef<THREE.Group>(null);
  const shaftRef = useRef<THREE.Mesh>(null);
  const fluidRefs = useRef<(THREE.Mesh | null)[]>([]);
  const angleRef = useRef(0);
  const flowRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const vaneGeom = useMemo(
    () =>
      createCurvedVaneGeometry({
        innerR: 0.34,
        outerR: 1.28,
        height: 0.56,
        sweepRad: -0.78,
        thickness: 0.08,
      }),
    []
  );

  useEffect(() => {
    return () => vaneGeom.dispose();
  }, [vaneGeom]);

  const mats = useMemo(
    () => ({
      volute: createEngineeringMaterial('glassCutaway'),
      backplate: createEngineeringMaterial('castIron'),
      impeller: createEngineeringMaterial('phosphorBronze'),
      shaft: createEngineeringMaterial('chrome'),
      fluid: createEngineeringMaterial('cyanFluid'),
    }),
    []
  );

  const vaneAngles = useMemo(() => Array.from({ length: 6 }, (_, i) => (i * Math.PI * 2) / 6), []);
  const particles = useMemo(
    () => Array.from({ length: 14 }, (_, i) => ({ phase: i / 14, baseAngle: (i * Math.PI * 2) / 7 })),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
      flowRef.current += (rpm / 55) * delta;
    }
    if (impellerRef.current) impellerRef.current.rotation.z = angleRef.current;
    if (shaftRef.current) shaftRef.current.rotation.z = angleRef.current;

    fluidRefs.current.forEach((m, i) => {
      if (!m) return;
      const p = particles[i];
      const t = (flowRef.current * 0.75 + p.phase) % 1;
      if (t < 0.72) {
        const u = t / 0.72;
        const r = 0.28 + u * 1.18;
        const a = p.baseAngle + u * 2.2 + angleRef.current * 0.2;
        m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.1);
      } else {
        const u = (t - 0.72) / 0.28;
        m.position.set(1.42, u * 1.85, 0.1);
      }
    });
  });

  return (
    <group>
      {/* Spiral Volute Cutaway Housing */}
      <MechanicalPart partId="volute-casing" explodeOffset={[0, 0, -1.45]} assemblyStep={1} interactive={interactive}>
        <mesh material={mats.volute}>
          <torusGeometry args={[1.48, 0.44, 18, 48]} />
        </mesh>
        {/* Discharge Nozzle */}
        <mesh position={[1.42, 1.4, 0]} material={mats.volute}>
          <cylinderGeometry args={[0.36, 0.36, 1.55, 24]} />
        </mesh>
        <mesh position={[1.42, 2.15, 0]} material={mats.backplate}>
          <cylinderGeometry args={[0.56, 0.56, 0.14, 24]} />
        </mesh>
      </MechanicalPart>

      {/* Backplate */}
      <MechanicalPart partId="backplate" explodeOffset={[0, 0, -1.0]} assemblyStep={2} interactive={interactive}>
        <mesh position={[0, 0, -0.45]} rotation={[Math.PI / 2, 0, 0]} material={mats.backplate} castShadow>
          <cylinderGeometry args={[1.65, 1.65, 0.22, 40]} />
        </mesh>
      </MechanicalPart>

      {/* Backward-Swept Impeller Rotor */}
      <MechanicalPart partId="impeller" explodeOffset={[0, 0, 0.85]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={impellerRef}>
          <mesh position={[0, 0, -0.22]} rotation={[Math.PI / 2, 0, 0]} material={mats.impeller} castShadow>
            <cylinderGeometry args={[1.32, 1.32, 0.1, 36]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.impeller}>
            <cylinderGeometry args={[0.36, 0.36, 0.62, 24]} />
          </mesh>
          {vaneAngles.map((a, i) => (
            <group key={i} rotation={[0, 0, a]}>
              <mesh geometry={vaneGeom} material={mats.impeller} position={[0, 0, 0.08]} castShadow />
            </group>
          ))}
        </group>
      </MechanicalPart>

      {/* Drive Shaft */}
      <MechanicalPart partId="drive-shaft" explodeOffset={[0, 0, -1.85]} assemblyStep={4} interactive={interactive}>
        <mesh
          ref={shaftRef}
          position={[0, 0, -1.05]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.shaft}
          castShadow
        >
          <cylinderGeometry args={[0.18, 0.18, 1.75, 24]} />
        </mesh>
      </MechanicalPart>

      {/* Fluid Flow Particles */}
      {particles.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            fluidRefs.current[i] = el;
          }}
          material={mats.fluid}
        >
          <sphereGeometry args={[0.085, 10, 10]} />
        </mesh>
      ))}
    </group>
  );
}
