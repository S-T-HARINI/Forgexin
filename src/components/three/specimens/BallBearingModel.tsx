'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MechanicalPart } from '../MechanicalPart';
import { TorqueRing } from '../VectorOverlay';
import { createEngineeringMaterial } from '@/lib/geometry/materials';
import { useViewerStore } from '@/store/useViewerStore';
import { rpmToRadS } from '@/lib/utils/engineering';

export function BallBearingModel({ interactive = true }: { interactive?: boolean }) {
  const innerRef = useRef<THREE.Group>(null);
  const cageRef = useRef<THREE.Group>(null);
  const ballRefs = useRef<(THREE.Mesh | null)[]>([]);
  const angleRef = useRef(0);

  const playing = useViewerStore((s) => s.playing);
  const rpm = useViewerStore((s) => s.rpm);
  const direction = useViewerStore((s) => s.direction);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const showVectors = useViewerStore((s) => s.showVectors);

  const ballCount = 10;
  const pitchR = 1.32;
  const ballR = 0.285;
  const cageRatio = 0.5 * (1 - (ballR * 2) / (pitchR * 2)); // authentic epicyclic ratio

  const mats = useMemo(
    () => ({
      outer: createEngineeringMaterial('hardenedGearSteel'),
      inner: createEngineeringMaterial('machinedSteel'),
      ball: createEngineeringMaterial('chrome'),
      cage: createEngineeringMaterial('brass'),
      marker: createEngineeringMaterial('amberAccent'),
    }),
    []
  );

  const outerRingGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 1.92, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 1.54, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 48,
    });
    g.center();
    return g;
  }, []);

  const innerRingGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 1.1, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.68, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 48,
    });
    g.center();
    return g;
  }, []);

  useFrame((_, delta) => {
    if (manualPhaseMode && interactive) {
      angleRef.current = phaseAngle;
    } else if (playing || !interactive) {
      angleRef.current += rpmToRadS(rpm) * direction * delta;
    }
    const innerA = angleRef.current;
    const cageA = innerA * cageRatio;
    const spinA = -innerA * (pitchR / ballR) * 0.5;

    if (innerRef.current) innerRef.current.rotation.z = innerA;
    if (cageRef.current) cageRef.current.rotation.z = cageA;
    ballRefs.current.forEach((b) => {
      if (b) b.rotation.z = spinA;
    });
  });

  const balls = useMemo(
    () =>
      Array.from({ length: ballCount }, (_, i) => {
        const a = (i * Math.PI * 2) / ballCount;
        return { x: Math.cos(a) * pitchR, y: Math.sin(a) * pitchR, a };
      }),
    []
  );

  return (
    <group>
      {/* Outer Ring */}
      <MechanicalPart partId="outer-race" explodeOffset={[0, 0, -1.6]} assemblyStep={1} interactive={interactive}>
        <mesh geometry={outerRingGeom} material={mats.outer} castShadow receiveShadow />
      </MechanicalPart>

      {/* Rolling Ball Set */}
      <MechanicalPart partId="steel-balls" explodeOffset={[0, 0, 0.25]} assemblyStep={2} heatSensitive interactive={interactive}>
        <group ref={cageRef}>
          {balls.map((b, i) => (
            <mesh
              key={i}
              ref={(el) => {
                ballRefs.current[i] = el;
              }}
              position={[b.x, b.y, 0]}
              material={mats.ball}
              castShadow
            >
              <sphereGeometry args={[ballR, 24, 24]} />
            </mesh>
          ))}
        </group>
      </MechanicalPart>

      {/* Brass Retainer Cage */}
      <MechanicalPart partId="brass-cage" explodeOffset={[0, 0, 1.35]} assemblyStep={3} interactive={interactive}>
        <group rotation={[0, 0, 0]}>
          <mesh position={[0, 0, 0.2]} material={mats.cage} castShadow>
            <torusGeometry args={[pitchR, 0.068, 12, 48]} />
          </mesh>
          <mesh position={[0, 0, -0.2]} material={mats.cage} castShadow>
            <torusGeometry args={[pitchR, 0.068, 12, 48]} />
          </mesh>
          {balls.map((b, i) => {
            const midA = b.a + Math.PI / ballCount;
            return (
              <mesh
                key={i}
                position={[Math.cos(midA) * pitchR, Math.sin(midA) * pitchR, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.cage}
              >
                <cylinderGeometry args={[0.048, 0.048, 0.4, 8]} />
              </mesh>
            );
          })}
        </group>
      </MechanicalPart>

      {/* Inner Rotating Ring */}
      <MechanicalPart partId="inner-race" explodeOffset={[0, 0, -0.55]} assemblyStep={4} heatSensitive interactive={interactive}>
        <group ref={innerRef}>
          <mesh geometry={innerRingGeom} material={mats.inner} castShadow receiveShadow />
          <mesh position={[0, 0.88, 0.39]} material={mats.marker}>
            <boxGeometry args={[0.14, 0.22, 0.06]} />
          </mesh>
        </group>
      </MechanicalPart>

      {showVectors && interactive && (
        <group>
          <TorqueRing position={[0, 0, 0.6]} radius={0.92} color="#f59e0b" />
          <TorqueRing position={[0, 0, 0.85]} radius={pitchR} color="#06b6d4" />
        </group>
      )}
    </group>
  );
}
