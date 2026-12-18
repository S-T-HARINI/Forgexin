'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { VectorArrow } from '../VectorOverlay';
import { createPlateCamGeometry } from '@/lib/geometry/camAndBlade';
import { createHelicalSpringGeometry } from '@/lib/geometry/helicalSpring';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { solveCamFollower } from '@/lib/kinematics/camKinematics';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function PlateCamModel({ interactive = true }: { interactive?: boolean }) {
  const camRef = useRef<THREE.Group>(null);
  const followerRef = useRef<THREE.Group>(null);
  const rollerRef = useRef<THREE.Mesh>(null);
  const springMeshRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const baseR = 0.92;
  const maxLift = 0.62;
  const rollerR = 0.24;

  const camGeom = useMemo(
    () => createPlateCamGeometry({ baseRadius: baseR, maxLift, thickness: 0.44, boreRadius: 0.22, law: 'shm' }),
    []
  );
  const springGeom = useMemo(
    () => createHelicalSpringGeometry({ meanRadius: 0.28, wireRadius: 0.042, coils: 6, height: 1.1 }),
    []
  );

  useEffect(() => {
    return () => {
      camGeom.dispose();
      springGeom.dispose();
    };
  }, [camGeom, springGeom]);

  const mats = useMemo(
    () => ({
      frame: createEngineeringMaterial('castIron'),
      cam: createEngineeringMaterial('brass'),
      roller: createEngineeringMaterial('chrome'),
      stem: createEngineeringMaterial('machinedSteel'),
      spring: createEngineeringMaterial('amberAccent'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const theta = angleRef.current;
    const state = solveCamFollower({ camAngleRad: theta, baseRadius: baseR, maxLift, law: 'shm' });

    if (camRef.current) camRef.current.rotation.z = theta;
    const followerY = baseR + rollerR + state.lift - 0.55;
    if (followerRef.current) followerRef.current.position.y = followerY;
    if (rollerRef.current) rollerRef.current.rotation.z = -theta * 3.4;
    if (springMeshRef.current) {
      const springTop = 2.02;
      const springBottom = followerY + 0.35;
      const len = Math.max(0.32, springTop - springBottom);
      springMeshRef.current.scale.y = len / 1.1;
      springMeshRef.current.position.y = springBottom + len / 2;
    }
  });

  return (
    <group position={[0, -0.15, 0]}>
      {/* Guide Frame */}
      <MechanicalPart partId="cam-guide-frame" explodeOffset={[0, 1.4, -1.1]} assemblyStep={1} interactive={interactive}>
        <mesh position={[0, 1.38, -0.12]} material={mats.frame} castShadow>
          <boxGeometry args={[1.35, 0.32, 0.85]} />
        </mesh>
        <mesh position={[0, 2.05, -0.12]} material={mats.frame} castShadow>
          <boxGeometry args={[1.1, 0.18, 0.72]} />
        </mesh>
        <mesh position={[-0.6, 0.4, -0.45]} material={mats.frame} castShadow>
          <boxGeometry args={[0.24, 3.1, 0.28]} />
        </mesh>
        <mesh position={[0.6, 0.4, -0.45]} material={mats.frame} castShadow>
          <boxGeometry args={[0.24, 3.1, 0.28]} />
        </mesh>
        <mesh position={[0, -1.25, -0.2]} material={mats.frame} receiveShadow>
          <boxGeometry args={[2.6, 0.24, 1.4]} />
        </mesh>
      </MechanicalPart>

      {/* Plate Cam */}
      <MechanicalPart partId="plate-cam" explodeOffset={[0, -0.7, 1.15]} assemblyStep={2} heatSensitive interactive={interactive}>
        <group ref={camRef} position={[0, -0.55, 0]}>
          <mesh geometry={camGeom} material={mats.cam} castShadow receiveShadow />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.roller}>
            <cylinderGeometry args={[0.21, 0.21, 0.82, 24]} />
          </mesh>
        </group>
      </MechanicalPart>

      {/* Roller Follower + Stem */}
      <group ref={followerRef} position={[0, baseR + rollerR - 0.55, 0]}>
        <MechanicalPart partId="follower-roller" explodeOffset={[0, 0.35, 1.1]} assemblyStep={3} heatSensitive interactive={interactive}>
          <mesh ref={rollerRef} rotation={[Math.PI / 2, 0, 0]} material={mats.roller} castShadow>
            <cylinderGeometry args={[rollerR, rollerR, 0.36, 28]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.frame}>
            <cylinderGeometry args={[0.08, 0.08, 0.52, 16]} />
          </mesh>
        </MechanicalPart>
        <MechanicalPart partId="follower-stem" explodeOffset={[0, 1.1, 0.75]} assemblyStep={4} interactive={interactive}>
          <mesh position={[0, 0.92, 0]} material={mats.stem} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 1.78, 20]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} material={mats.stem}>
            <cylinderGeometry args={[0.34, 0.34, 0.08, 24]} />
          </mesh>
        </MechanicalPart>
      </group>

      {/* Return Compression Spring */}
      <MechanicalPart partId="return-spring" explodeOffset={[0, 1.85, 0.5]} assemblyStep={5} interactive={interactive}>
        <mesh ref={springMeshRef} geometry={springGeom} material={mats.spring} castShadow position={[0, 1.4, 0]} />
      </MechanicalPart>

      {showVectors && interactive && (
        <VectorArrow origin={[0.6, 1.2, 0.5]} direction={[0, 1, 0]} length={1.25} color="#06b6d4" />
      )}
    </group>
  );
}
