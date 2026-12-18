'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { TorqueRing } from '../VectorOverlay';
import { createSpurGearGeometry } from '@/lib/geometry/involuteGear';
import { createInternalRingGearGeometry } from '@/lib/geometry/bevelAndRingGear';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function PlanetaryGearboxModel({
  interactive = true,
  rpmOverride,
}: {
  interactive?: boolean;
  rpmOverride?: number;
}) {
  const sunRef = useRef<THREE.Group>(null);
  const carrierRef = useRef<THREE.Group>(null);
  const planetRefs = useRef<(THREE.Group | null)[]>([]);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const storeRpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const rpm = rpmOverride ?? storeRpm;
  const zS = 18;
  const zP = 12;
  const zR = 42; // zS + 2 * zP = 42; (18+42)%3 == 0
  const m = 0.088;
  const orbitR = ((zS + zP) * m) / 2;

  const { sunGeom, planetGeom, ringGeom } = useMemo(() => {
    return {
      sunGeom: createSpurGearGeometry({
        teeth: zS,
        module: m,
        thickness: 0.56,
        boreRadius: 0.24,
        keywayWidth: 0.08,
        keywayDepth: 0.04,
      }),
      planetGeom: createSpurGearGeometry({
        teeth: zP,
        module: m,
        thickness: 0.54,
        boreRadius: 0.14,
      }),
      ringGeom: createInternalRingGearGeometry({
        teeth: zR,
        module: m,
        thickness: 0.62,
        rimThickness: 0.34,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      sunGeom.dispose();
      planetGeom.dispose();
      ringGeom.dispose();
    };
  }, [sunGeom, planetGeom, ringGeom]);

  const mats = useMemo(
    () => ({
      sun: createEngineeringMaterial('amberAccent'),
      planet: createEngineeringMaterial('phosphorBronze'),
      ring: createEngineeringMaterial('castIron'),
      carrier: createEngineeringMaterial('machinedSteel'),
      shaft: createEngineeringMaterial('chrome'),
    }),
    []
  );

  // Willis ring-fixed: omega_C = omega_S / (1 + zR/zS)
  const carrierRatio = 1 / (1 + zR / zS);
  const planetSpinRelRatio = -((1 - carrierRatio) * zS) / zP;

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const sunA = angleRef.current;
    const carrierA = sunA * carrierRatio;
    const planetSpinA = sunA * planetSpinRelRatio;

    if (sunRef.current) sunRef.current.rotation.z = sunA;
    if (carrierRef.current) carrierRef.current.rotation.z = carrierA;
    planetRefs.current.forEach((p, idx) => {
      if (p) {
        const base = (idx * Math.PI * 2) / 3;
        p.rotation.z = planetSpinA + base * (zS / zP) + Math.PI / zP;
      }
    });
  });

  const planetAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group>
      {/* Stationary Internal Ring Gear */}
      <MechanicalPart partId="ring-gear" explodeOffset={[0, 0, -1.65]} assemblyStep={1} interactive={interactive}>
        <mesh geometry={ringGeom} material={mats.ring} castShadow receiveShadow />
      </MechanicalPart>

      {/* Output Carrier + Shaft */}
      <group ref={carrierRef}>
        <MechanicalPart partId="planet-carrier" explodeOffset={[0, 0, -0.95]} assemblyStep={2} interactive={interactive}>
          <mesh position={[0, 0, -0.44]} material={mats.carrier} castShadow receiveShadow>
            <cylinderGeometry args={[orbitR + 0.24, orbitR + 0.24, 0.16, 3]} />
          </mesh>
          <mesh position={[0, 0, -0.95]} rotation={[Math.PI / 2, 0, 0]} material={mats.shaft} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.95, 24]} />
          </mesh>
          {planetAngles.map((a, idx) => (
            <mesh
              key={idx}
              position={[Math.cos(a) * orbitR, Math.sin(a) * orbitR, -0.05]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.shaft}
            >
              <cylinderGeometry args={[0.13, 0.13, 0.85, 16]} />
            </mesh>
          ))}
        </MechanicalPart>

        {/* Orbiting Planet Gears */}
        <MechanicalPart partId="planet-gears" explodeOffset={[0, 0, 0.85]} assemblyStep={3} heatSensitive interactive={interactive}>
          {planetAngles.map((a, idx) => (
            <group
              key={idx}
              position={[Math.cos(a) * orbitR, Math.sin(a) * orbitR, 0]}
              ref={(el) => {
                planetRefs.current[idx] = el;
              }}
            >
              <mesh geometry={planetGeom} material={mats.planet} castShadow receiveShadow />
              <mesh position={[0, 0.28, 0.29]} material={mats.shaft}>
                <sphereGeometry args={[0.045, 10, 10]} />
              </mesh>
            </group>
          ))}
        </MechanicalPart>
      </group>

      {/* Central Sun Gear + Input Shaft */}
      <MechanicalPart partId="sun-gear" explodeOffset={[0, 0, 1.85]} assemblyStep={4} heatSensitive interactive={interactive}>
        <group ref={sunRef}>
          <mesh geometry={sunGeom} material={mats.sun} castShadow receiveShadow />
          <mesh position={[0, 0, 0.65]} rotation={[Math.PI / 2, 0, 0]} material={mats.shaft} castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.95, 24]} />
          </mesh>
          <mesh position={[0, 0.42, 0.31]} material={mats.shaft}>
            <sphereGeometry args={[0.05, 10, 10]} />
          </mesh>
        </group>
      </MechanicalPart>

      {showVectors && interactive && (
        <group>
          <TorqueRing position={[0, 0, 0.95]} radius={0.62} color="#f59e0b" />
          <TorqueRing position={[0, 0, -0.7]} radius={orbitR + 0.15} color="#06b6d4" />
        </group>
      )}
    </group>
  );
}
