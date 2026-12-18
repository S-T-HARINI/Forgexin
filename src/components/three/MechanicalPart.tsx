'use client';

import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useViewerStore } from '@/store/useViewerStore';

export const ClippingPlaneContext = createContext<THREE.Plane | null>(null);

interface MechanicalPartProps {
  partId: string;
  explodeOffset?: [number, number, number];
  assemblyStep?: number;
  basePosition?: [number, number, number];
  baseRotation?: [number, number, number];
  heatSensitive?: boolean;
  interactive?: boolean;
  children: ReactNode;
}

const _targetPos = new THREE.Vector3();

/**
 * Universal FORGEXIN mechanical component wrapper.
 * Handles: exploded view lerping, click selection, hover highlight,
 * component isolation, wireframe/x-ray/cross-section modes,
 * assembly stepper, virtual assembly workshop, and failure-mode visuals.
 */
export function MechanicalPart({
  partId,
  explodeOffset = [0, 0, 0],
  assemblyStep = 1,
  basePosition = [0, 0, 0],
  baseRotation = [0, 0, 0],
  heatSensitive = false,
  interactive = true,
  children,
}: MechanicalPartProps) {
  const groupRef = useRef<THREE.Group>(null);
  const clippingPlane = useContext(ClippingPlaneContext);
  const baseOpacityMap = useRef<WeakMap<THREE.Material, number>>(new WeakMap());
  const baseEmissiveMap = useRef<WeakMap<THREE.Material, THREE.Color>>(new WeakMap());
  const baseEmissiveIntMap = useRef<WeakMap<THREE.Material, number>>(new WeakMap());

  const selectedPartId = useViewerStore((s) => s.selectedPartId);
  const hoveredPartId = useViewerStore((s) => s.hoveredPartId);
  const isolatedPartId = useViewerStore((s) => s.isolatedPartId);
  const viewMode = useViewerStore((s) => s.viewMode);
  const explodeFactor = useViewerStore((s) => s.explodeFactor);
  const storeAssemblyStep = useViewerStore((s) => s.assemblyStep);
  const assemblyWorkshopMode = useViewerStore((s) => s.assemblyWorkshopMode);
  const assembledParts = useViewerStore((s) => s.assembledParts);
  const activeFailureMode = useViewerStore((s) => s.activeFailureMode);

  const setSelectedPartId = useViewerStore((s) => s.setSelectedPartId);
  const setHoveredPartId = useViewerStore((s) => s.setHoveredPartId);
  const markPartAssembled = useViewerStore((s) => s.markPartAssembled);

  const isSelected = interactive && selectedPartId === partId;
  const isHovered = interactive && hoveredPartId === partId;
  const isIsolated = isolatedPartId === partId;
  const isOtherIsolated = isolatedPartId !== null && !isIsolated;
  const isAssembled = assembledParts.includes(partId);
  const isHiddenByStep =
    !assemblyWorkshopMode && storeAssemblyStep !== null && assemblyStep > storeAssemblyStep;

  // Apply material overrides cleanly whenever visual state changes
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    group.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

      materials.forEach((mat) => {
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;

        // Snapshot original values once
        if (!baseOpacityMap.current.has(mat)) {
          baseOpacityMap.current.set(mat, mat.opacity);
        }
        if (!baseEmissiveMap.current.has(mat)) {
          baseEmissiveMap.current.set(mat, mat.emissive.clone());
        }
        if (!baseEmissiveIntMap.current.has(mat)) {
          baseEmissiveIntMap.current.set(mat, mat.emissiveIntensity);
        }

        const origOpacity = baseOpacityMap.current.get(mat) ?? 1;
        const origEmissive = baseEmissiveMap.current.get(mat) ?? new THREE.Color('#000000');
        const origEmissiveInt = baseEmissiveIntMap.current.get(mat) ?? 0;

        // Wireframe / X-Ray / Section modes
        mat.wireframe = viewMode === 'wireframe';

        if (viewMode === 'section' && clippingPlane) {
          mat.clippingPlanes = [clippingPlane];
          mat.clipShadows = true;
          mat.side = THREE.DoubleSide;
        } else {
          mat.clippingPlanes = [];
          mat.side = THREE.FrontSide;
        }

        let targetOpacity = origOpacity;
        if (viewMode === 'xray') targetOpacity = Math.min(origOpacity, 0.24);
        if (isOtherIsolated) targetOpacity = Math.min(origOpacity, 0.11);
        if (assemblyWorkshopMode && !isAssembled) targetOpacity = Math.min(origOpacity, 0.55);

        mat.opacity = targetOpacity;
        mat.transparent = targetOpacity < 0.99;

        // Selection / hover / failure mode emissive tint
        if (isSelected) {
          mat.emissive.set('#f59e0b');
          mat.emissiveIntensity = 0.45;
        } else if (isHovered) {
          mat.emissive.set('#06b6d4');
          mat.emissiveIntensity = 0.28;
        } else if (activeFailureMode === 'overheat' && heatSensitive) {
          mat.emissive.set('#ef4444');
          mat.emissiveIntensity = 0.62;
        } else if (activeFailureMode === 'overload' && heatSensitive) {
          mat.emissive.set('#dc2626');
          mat.emissiveIntensity = 0.35;
        } else if (activeFailureMode === 'wear' && heatSensitive) {
          mat.emissive.set('#d97706');
          mat.emissiveIntensity = 0.22;
        } else {
          mat.emissive.copy(origEmissive);
          mat.emissiveIntensity = origEmissiveInt;
        }

        mat.needsUpdate = true;
      });
    });
  }, [
    viewMode,
    clippingPlane,
    isSelected,
    isHovered,
    isOtherIsolated,
    assemblyWorkshopMode,
    isAssembled,
    activeFailureMode,
    heatSensitive,
  ]);

  // Smoothly interpolate exploded view position + subtle failure jitter
  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const factor = assemblyWorkshopMode ? (isAssembled ? 0 : 1) : explodeFactor;
    const tx = basePosition[0] + explodeOffset[0] * factor;
    const ty = basePosition[1] + explodeOffset[1] * factor;
    const tz = basePosition[2] + explodeOffset[2] * factor;

    let jx = 0;
    let jy = 0;
    if (interactive && activeFailureMode === 'resonance') {
      const t = state.clock.elapsedTime;
      jx = Math.sin(t * 28 + assemblyStep) * 0.025;
      jy = Math.cos(t * 31 + assemblyStep) * 0.022;
    } else if (interactive && activeFailureMode === 'wear' && heatSensitive) {
      const t = state.clock.elapsedTime;
      jx = Math.sin(t * 42) * 0.008;
    }

    _targetPos.set(tx + jx, ty + jy, tz);
    group.position.lerp(_targetPos, Math.min(1, delta * 9));
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    if (assemblyWorkshopMode && !isAssembled) {
      markPartAssembled(partId);
    }
    setSelectedPartId(partId);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    setHoveredPartId(partId);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    if (!interactive) return;
    setHoveredPartId(null);
    document.body.style.cursor = 'auto';
  };

  if (isHiddenByStep) return null;

  return (
    <group
      ref={groupRef}
      name={`part-${partId}`}
      position={basePosition}
      rotation={baseRotation}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {children}
    </group>
  );
}
