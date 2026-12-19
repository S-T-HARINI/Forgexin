'use client';

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { StudioEnvironment } from './StudioEnvironment';
import { CameraRig } from './CameraRig';
import { WorkshopStage } from './WorkshopStage';
import { ClippingPlaneContext } from './MechanicalPart';
import { useViewerStore } from '@/store/useViewerStore';
import type { LightingPreset } from '@/types/specimen';

export interface SpecimenCanvasProps {
  children: ReactNode;
  className?: string;
  distanceScale?: number;
  autoRotate?: boolean;
  showGrid?: boolean;
  stageY?: number;
  lightingOverride?: LightingPreset;
  exportGroupRef?: RefObject<THREE.Group | null>;
  interactive?: boolean;
}

function ClippingHelper({ plane }: { plane: THREE.Plane }) {
  const viewMode = useViewerStore((s) => s.viewMode);
  const clipAxis = useViewerStore((s) => s.clipAxis);
  const clipOffset = useViewerStore((s) => s.clipOffset);

  useEffect(() => {
    if (clipAxis === 'x') plane.normal.set(-1, 0, 0);
    else if (clipAxis === 'y') plane.normal.set(0, -1, 0);
    else plane.normal.set(0, 0, -1);
    plane.constant = clipOffset;
  }, [plane, clipAxis, clipOffset]);

  if (viewMode !== 'section') return null;

  const rot: [number, number, number] =
    clipAxis === 'x'
      ? [0, Math.PI / 2, 0]
      : clipAxis === 'y'
        ? [-Math.PI / 2, 0, 0]
        : [0, 0, 0];

  const pos: [number, number, number] =
    clipAxis === 'x'
      ? [clipOffset, 0, 0]
      : clipAxis === 'y'
        ? [0, clipOffset, 0]
        : [0, 0, clipOffset];

  return (
    <mesh position={pos} rotation={rot}>
      <planeGeometry args={[6.4, 6.4]} />
      <meshBasicMaterial
        color="#06b6d4"
        transparent
        opacity={0.07}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function SpecimenCanvas({
  children,
  className = 'w-full h-full',
  distanceScale = 1,
  autoRotate = false,
  showGrid = true,
  stageY = -2.2,
  lightingOverride,
  exportGroupRef,
  interactive = true,
}: SpecimenCanvasProps) {
  const localRef = useRef<THREE.Group | null>(null);
  const activeRef = exportGroupRef ?? localRef;
  const setSelectedPartId = useViewerStore((s) => s.setSelectedPartId);

  const clippingPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.2), []);

  return (
    <div className={className} role="img" aria-label="Interactive 3D Mechanical Specimen Viewport">
      <Canvas
        shadows
        dpr={[1, 2]}
        performance={{ min: 0.5 }}
        camera={{ position: [5.4 * distanceScale, 3.8 * distanceScale, 6.2 * distanceScale], fov: 40, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          localClippingEnabled: true,
          preserveDrawingBuffer: false,
        }}
        onPointerMissed={() => {
          if (interactive) setSelectedPartId(null);
        }}
      >
        <AdaptiveDpr pixelated />
        <StudioEnvironment overridePreset={lightingOverride} />
        <CameraRig
          distanceScale={distanceScale}
          autoRotate={autoRotate}
          interactive={interactive}
        />
        <ClippingPlaneContext.Provider value={clippingPlane}>
          <group ref={activeRef}>{children}</group>
          <ClippingHelper plane={clippingPlane} />
        </ClippingPlaneContext.Provider>
        <WorkshopStage y={stageY} showGrid={showGrid} />
      </Canvas>
    </div>
  );
}
