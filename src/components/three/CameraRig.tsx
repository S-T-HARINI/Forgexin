'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useViewerStore } from '@/store/useViewerStore';
import type { CameraPreset } from '@/types/specimen';

const PRESET_VIEWS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: { pos: [5.4, 3.8, 6.2], target: [0, 0, 0] },
  front: { pos: [0, 0.4, 7.6], target: [0, 0, 0] },
  top: { pos: [0, 8.2, 0.25], target: [0, 0, 0] },
  side: { pos: [7.8, 0.4, 0], target: [0, 0, 0] },
  closeup: { pos: [2.8, 2.0, 3.3], target: [0, 0, 0] },
  reset: { pos: [5.4, 3.8, 6.2], target: [0, 0, 0] },
};

const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();

export function CameraRig({
  distanceScale = 1,
  autoRotate = false,
  interactive = true,
}: {
  distanceScale?: number;
  autoRotate?: boolean;
  interactive?: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraPreset = useViewerStore((s) => s.cameraPreset);
  const cameraTrigger = useViewerStore((s) => s.cameraTrigger);
  const animatingRef = useRef(false);

  useEffect(() => {
    const view = PRESET_VIEWS[cameraPreset] ?? PRESET_VIEWS.iso;
    _goalPos.set(
      view.pos[0] * distanceScale,
      view.pos[1] * distanceScale,
      view.pos[2] * distanceScale
    );
    _goalTarget.set(...view.target);
    animatingRef.current = true;
  }, [cameraPreset, cameraTrigger, distanceScale]);

  useFrame((_, delta) => {
    if (!animatingRef.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 6.5);
    camera.position.lerp(_goalPos, t);
    controlsRef.current.target.lerp(_goalTarget, t);
    controlsRef.current.update();

    if (camera.position.distanceTo(_goalPos) < 0.04) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={interactive}
      enableZoom={interactive}
      minDistance={1.8}
      maxDistance={22}
      autoRotate={autoRotate}
      autoRotateSpeed={0.85}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}
