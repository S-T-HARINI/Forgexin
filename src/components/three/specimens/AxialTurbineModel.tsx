'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createAirfoilBladeGeometry } from '@/lib/geometry/camAndBlade';
import { createCutawayCylinderGeometry } from '@/lib/geometry/structuralParts';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function AxialTurbineModel({ interactive = true }: { interactive?: boolean }) {
  const rotorRef = useRef<THREE.Group>(null);
  const coneRef = useRef<THREE.Group>(null);
  const flowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const angleRef = useRef(0);
  const flowTimeRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const rotorBladeGeom = useMemo(
    () => createAirfoilBladeGeometry({ chord: 0.34, length: 0.92, twistDeg: 28 }),
    []
  );
  const statorBladeGeom = useMemo(
    () => createAirfoilBladeGeometry({ chord: 0.28, length: 0.88, twistDeg: -16 }),
    []
  );
  const casingGeom = useMemo(
    () =>
      createCutawayCylinderGeometry({
        outerRadius: 1.98,
        innerRadius: 1.82,
        height: 2.35,
        arcAngle: Math.PI * 1.25,
      }),
    []
  );

  useEffect(() => {
    return () => {
      rotorBladeGeom.dispose();
      statorBladeGeom.dispose();
      casingGeom.dispose();
    };
  }, [rotorBladeGeom, statorBladeGeom, casingGeom]);

  const mats = useMemo(
    () => ({
      casing: createEngineeringMaterial('glassCutaway'),
      stator: createEngineeringMaterial('castIron'),
      rotor: createEngineeringMaterial('amberAccent'),
      hub: createEngineeringMaterial('hardenedGearSteel'),
      chrome: createEngineeringMaterial('chrome'),
      flow: createEngineeringMaterial('cyanFluid'),
    }),
    []
  );

  const rotorAngles = useMemo(() => Array.from({ length: 18 }, (_, i) => (i * Math.PI * 2) / 18), []);
  const statorAngles = useMemo(() => Array.from({ length: 14 }, (_, i) => (i * Math.PI * 2) / 14), []);
  const flowSeeds = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        angle: (i * Math.PI * 2) / 12,
        phase: (i / 12) * 3.6,
        r: 1.25 + (i % 2) * 0.25,
      })),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
      flowTimeRef.current += (rpm / 50) * delta;
    }
    if (rotorRef.current) rotorRef.current.rotation.z = angleRef.current;
    if (coneRef.current) coneRef.current.rotation.z = angleRef.current;

    flowRefs.current.forEach((m, i) => {
      if (!m) return;
      const seed = flowSeeds[i];
      const z = 1.9 - ((flowTimeRef.current * 2.2 + seed.phase) % 3.8);
      const swirl = z < 0.2 ? (0.2 - z) * 0.55 : 0;
      m.position.set(
        Math.cos(seed.angle + swirl) * seed.r,
        Math.sin(seed.angle + swirl) * seed.r,
        z
      );
    });
  });

  return (
    <group>
      {/* Cutaway Outer Shroud */}
      <MechanicalPart partId="casing-shroud" explodeOffset={[0, 1.35, 0]} assemblyStep={1} interactive={interactive}>
        <mesh
          geometry={casingGeom}
          material={mats.casing}
          rotation={[Math.PI / 2, 0.35, 0]}
        />
      </MechanicalPart>

      {/* Stationary Stator Guide Ring */}
      <MechanicalPart partId="stator-ring" explodeOffset={[0, 0, -1.35]} assemblyStep={2} interactive={interactive}>
        <group position={[0, 0, -0.58]}>
          <mesh material={mats.stator} castShadow>
            <torusGeometry args={[1.76, 0.08, 12, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.stator}>
            <cylinderGeometry args={[0.88, 0.88, 0.36, 32]} />
          </mesh>
          {statorAngles.map((a, i) => (
            <group key={i} rotation={[0, 0, a]}>
              <mesh
                geometry={statorBladeGeom}
                material={mats.stator}
                position={[0, 0.86, 0]}
                rotation={[-Math.PI / 2, 0.35, 0]}
                castShadow
              />
            </group>
          ))}
        </group>
      </MechanicalPart>

      {/* Spinning Rotor Stage */}
      <MechanicalPart partId="rotor-disk" explodeOffset={[0, 0, 0.3]} assemblyStep={3} heatSensitive interactive={interactive}>
        <group ref={rotorRef} position={[0, 0, 0.18]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.hub} castShadow>
            <cylinderGeometry args={[0.92, 0.92, 0.44, 36]} />
          </mesh>
          {rotorAngles.map((a, i) => (
            <group key={i} rotation={[0, 0, a]}>
              <mesh
                geometry={rotorBladeGeom}
                material={mats.rotor}
                position={[0, 0.88, 0]}
                rotation={[-Math.PI / 2, -0.42, 0]}
                castShadow
              />
            </group>
          ))}
        </group>
      </MechanicalPart>

      {/* Nose Cone Spinner */}
      <MechanicalPart partId="nose-cone" explodeOffset={[0, 0, 1.75]} assemblyStep={4} interactive={interactive}>
        <group ref={coneRef} position={[0, 0, 0.95]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.chrome} castShadow>
            <coneGeometry args={[0.88, 1.15, 32]} />
          </mesh>
          <mesh position={[0, 0.42, -0.3]} material={mats.rotor}>
            <sphereGeometry args={[0.06, 12, 12]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Flow Streamlines */}
      {flowSeeds.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            flowRefs.current[i] = el;
          }}
          material={mats.flow}
        >
          <sphereGeometry args={[0.07, 10, 10]} />
        </mesh>
      ))}
    </group>
  );
}
