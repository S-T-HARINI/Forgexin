'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { TorqueRing } from '../VectorOverlay';
import { createBevelGearGeometry } from '@/lib/geometry/bevelAndRingGear';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function BevelDifferentialModel({ interactive = true }: { interactive?: boolean }) {
  const pinionRef = useRef<THREE.Group>(null);
  const cageRef = useRef<THREE.Group>(null);
  const spider1Ref = useRef<THREE.Mesh>(null);
  const spider2Ref = useRef<THREE.Mesh>(null);
  const leftAxleRef = useRef<THREE.Group>(null);
  const rightAxleRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const { pinionGeom, crownGeom, sideGeom, spiderGeom } = useMemo(
    () => ({
      pinionGeom: createBevelGearGeometry({ teeth: 10, outerRadius: 0.56, innerRadius: 0.34, height: 0.42 }),
      crownGeom: createBevelGearGeometry({ teeth: 24, outerRadius: 1.56, innerRadius: 1.15, height: 0.36, boreRadius: 0.92 }),
      sideGeom: createBevelGearGeometry({ teeth: 14, outerRadius: 0.58, innerRadius: 0.32, height: 0.3 }),
      spiderGeom: createBevelGearGeometry({ teeth: 12, outerRadius: 0.46, innerRadius: 0.25, height: 0.28 }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      pinionGeom.dispose();
      crownGeom.dispose();
      sideGeom.dispose();
      spiderGeom.dispose();
    };
  }, [pinionGeom, crownGeom, sideGeom, spiderGeom]);

  const mats = useMemo(
    () => ({
      pinion: createEngineeringMaterial('amberAccent'),
      crown: createEngineeringMaterial('hardenedGearSteel'),
      cage: createEngineeringMaterial('castIron'),
      spider: createEngineeringMaterial('brass'),
      axle: createEngineeringMaterial('machinedSteel'),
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
    const inputA = angleRef.current;
    const carrierA = inputA * 0.42;
    // Simulate cornering speed split: left turns 30% slower, right 30% faster
    const leftA = carrierA * 0.7;
    const rightA = carrierA * 1.3;
    const spiderSpin = (rightA - leftA) * 0.58;

    if (pinionRef.current) pinionRef.current.rotation.z = inputA;
    if (cageRef.current) cageRef.current.rotation.x = carrierA;
    if (spider1Ref.current) spider1Ref.current.rotation.y = spiderSpin;
    if (spider2Ref.current) spider2Ref.current.rotation.y = -spiderSpin;
    if (leftAxleRef.current) leftAxleRef.current.rotation.x = leftA;
    if (rightAxleRef.current) rightAxleRef.current.rotation.x = rightA;
  });

  return (
    <group>
      {/* Input Bevel Drive Pinion */}
      <MechanicalPart partId="input-pinion" explodeOffset={[0, 0, 1.85]} assemblyStep={1} heatSensitive interactive={interactive}>
        <group ref={pinionRef} position={[0, 0, 1.48]}>
          <mesh geometry={pinionGeom} material={mats.pinion} castShadow />
          <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 1.25, 20]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Rotating Carrier + Crown Ring + Spider Gears */}
      <group ref={cageRef}>
        <MechanicalPart partId="crown-ring" explodeOffset={[-1.15, 0, 0]} assemblyStep={2} interactive={interactive}>
          <mesh
            position={[-0.78, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            geometry={crownGeom}
            material={mats.crown}
            castShadow
            receiveShadow
          />
        </MechanicalPart>

        <MechanicalPart partId="diff-carrier" explodeOffset={[0, 1.35, 0]} assemblyStep={3} interactive={interactive}>
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.cage} castShadow>
            <torusGeometry args={[0.92, 0.1, 12, 32]} />
          </mesh>
          <mesh material={mats.chrome}>
            <cylinderGeometry args={[0.08, 0.08, 1.78, 16]} />
          </mesh>
        </MechanicalPart>

        <MechanicalPart partId="spider-gears" explodeOffset={[0, -1.25, 0]} assemblyStep={4} heatSensitive interactive={interactive}>
          <mesh
            ref={spider1Ref}
            position={[0, 0.56, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            geometry={spiderGeom}
            material={mats.spider}
            castShadow
          />
          <mesh
            ref={spider2Ref}
            position={[0, -0.56, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            geometry={spiderGeom}
            material={mats.spider}
            castShadow
          />
        </MechanicalPart>
      </group>

      {/* Left & Right Side Gears + Output Axles */}
      <MechanicalPart partId="axle-shafts" explodeOffset={[1.55, 0, 0]} assemblyStep={5} interactive={interactive}>
        <group ref={leftAxleRef}>
          <mesh position={[-0.56, 0, 0]} rotation={[0, Math.PI / 2, 0]} geometry={sideGeom} material={mats.axle} castShadow />
          <mesh position={[-1.65, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.chrome} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 2.0, 20]} />
          </mesh>
          <mesh position={[-2.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.pinion}>
            <cylinderGeometry args={[0.42, 0.42, 0.14, 24]} />
          </mesh>
        </group>
        <group ref={rightAxleRef}>
          <mesh position={[0.56, 0, 0]} rotation={[0, -Math.PI / 2, 0]} geometry={sideGeom} material={mats.axle} castShadow />
          <mesh position={[1.65, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.chrome} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 2.0, 20]} />
          </mesh>
          <mesh position={[2.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.spider}>
            <cylinderGeometry args={[0.42, 0.42, 0.14, 24]} />
          </mesh>
        </group>
      </MechanicalPart>

      {showVectors && interactive && (
        <group>
          <TorqueRing position={[0, 0, 2.15]} radius={0.55} color="#f59e0b" />
          <TorqueRing position={[2.25, 0, 0]} rotation={[0, Math.PI / 2, 0]} radius={0.55} color="#06b6d4" />
          <TorqueRing position={[-2.25, 0, 0]} rotation={[0, Math.PI / 2, 0]} radius={0.55} color="#10b981" />
        </group>
      )}
    </group>
  );
}
