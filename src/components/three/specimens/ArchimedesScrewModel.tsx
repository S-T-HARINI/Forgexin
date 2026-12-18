'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { createHelicalScrewRibbonGeometry } from '@/lib/geometry/helicalSpring';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function ArchimedesScrewModel({ interactive = true }: { interactive?: boolean }) {
  const screwRef = useRef<THREE.Group>(null);
  const waterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const angleRef = useRef(0);
  const liftTimeRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);

  const ribbonGeom = useMemo(
    () =>
      createHelicalScrewRibbonGeometry({
        innerRadius: 0.24,
        outerRadius: 0.92,
        length: 4.5,
        turns: 4.5,
        segments: 180,
      }),
    []
  );

  useEffect(() => () => ribbonGeom.dispose(), [ribbonGeom]);

  const mats = useMemo(() => {
    const blade = createEngineeringMaterial('phosphorBronze');
    blade.side = THREE.DoubleSide;
    return {
      trough: createEngineeringMaterial('glassCutaway'),
      shaft: createEngineeringMaterial('machinedSteel'),
      blade,
      water: createEngineeringMaterial('cyanFluid'),
    };
  }, []);

  const droplets = useMemo(
    () => Array.from({ length: 12 }, (_, i) => ({ offset: i / 12, r: 0.56 })),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
      liftTimeRef.current += (rpm / 65) * direction * delta;
    }
    if (screwRef.current) screwRef.current.rotation.y = angleRef.current;

    waterRefs.current.forEach((m, i) => {
      if (!m) return;
      const d = droplets[i];
      let t = (liftTimeRef.current * 0.42 + d.offset) % 1;
      if (t < 0) t += 1;
      const y = (t - 0.5) * 4.2;
      const ang = t * 4.5 * Math.PI * 2 + angleRef.current * 0.15;
      m.position.set(Math.cos(ang) * d.r * 0.35, y, Math.sin(ang) * 0.25 + 0.55);
    });
  });

  return (
    <group rotation={[0, 0, -Math.PI / 6]}>
      {/* Cutaway Glass U-Trough */}
      <MechanicalPart partId="trough" explodeOffset={[0, -1.1, -0.9]} assemblyStep={1} interactive={interactive}>
        <mesh material={mats.trough}>
          <cylinderGeometry args={[1.02, 1.02, 4.75, 32, 1, true]} />
        </mesh>
      </MechanicalPart>

      {/* Spinning Shaft + Helical Ribbon */}
      <group ref={screwRef}>
        <MechanicalPart partId="center-shaft" explodeOffset={[0, 0, 0.8]} assemblyStep={2} interactive={interactive}>
          <mesh material={mats.shaft} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 5.1, 24]} />
          </mesh>
        </MechanicalPart>

        <MechanicalPart partId="helix-blade" explodeOffset={[0, 1.0, 0.65]} assemblyStep={3} heatSensitive interactive={interactive}>
          <mesh geometry={ribbonGeom} material={mats.blade} castShadow receiveShadow />
        </MechanicalPart>
      </group>

      {/* Ascending Water Spheres */}
      {droplets.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            waterRefs.current[i] = el;
          }}
          material={mats.water}
        >
          <sphereGeometry args={[0.16, 14, 14]} />
        </mesh>
      ))}
    </group>
  );
}
