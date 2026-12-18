import * as THREE from 'three';
import type { MaterialKey } from '@/types/specimen';

export interface MaterialPresetConfig {
  color: string;
  metalness: number;
  roughness: number;
  opacity?: number;
  transparent?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
}

export const MATERIAL_PRESETS: Record<MaterialKey, MaterialPresetConfig> = {
  machinedSteel: {
    color: '#9aa7b8',
    metalness: 0.9,
    roughness: 0.24,
  },
  hardenedGearSteel: {
    color: '#6f7e91',
    metalness: 0.92,
    roughness: 0.3,
  },
  castIron: {
    color: '#313946',
    metalness: 0.72,
    roughness: 0.62,
  },
  phosphorBronze: {
    color: '#c28345',
    metalness: 0.88,
    roughness: 0.28,
  },
  brass: {
    color: '#d4a84f',
    metalness: 0.92,
    roughness: 0.22,
  },
  anodizedAluminum: {
    color: '#c2cedb',
    metalness: 0.85,
    roughness: 0.34,
  },
  darkAnodized: {
    color: '#1b222e',
    metalness: 0.78,
    roughness: 0.42,
  },
  copper: {
    color: '#cc744f',
    metalness: 0.94,
    roughness: 0.22,
  },
  chrome: {
    color: '#e5ebf2',
    metalness: 0.98,
    roughness: 0.08,
  },
  rubber: {
    color: '#1a1d22',
    metalness: 0.05,
    roughness: 0.86,
  },
  glassCutaway: {
    color: '#94c9e8',
    metalness: 0.1,
    roughness: 0.12,
    opacity: 0.22,
    transparent: true,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  },
  amberAccent: {
    color: '#f59e0b',
    metalness: 0.75,
    roughness: 0.26,
    emissive: '#f59e0b',
    emissiveIntensity: 0.14,
  },
  cyanFluid: {
    color: '#06b6d4',
    metalness: 0.15,
    roughness: 0.18,
    opacity: 0.62,
    transparent: true,
    emissive: '#06b6d4',
    emissiveIntensity: 0.35,
  },
  crimsonFluid: {
    color: '#ef4444',
    metalness: 0.12,
    roughness: 0.22,
    opacity: 0.72,
    transparent: true,
    emissive: '#ef4444',
    emissiveIntensity: 0.42,
  },
  ceramicWhite: {
    color: '#d8dee6',
    metalness: 0.06,
    roughness: 0.36,
  },
};

export function createEngineeringMaterial(
  key: MaterialKey,
  options?: {
    clippingPlanes?: THREE.Plane[];
    wireframe?: boolean;
    opacity?: number;
    transparent?: boolean;
    emissiveOverride?: string;
    emissiveIntensityOverride?: number;
  }
): THREE.MeshStandardMaterial {
  const cfg = MATERIAL_PRESETS[key];
  const isTransparent = options?.transparent ?? cfg.transparent ?? false;
  const opacity = options?.opacity ?? cfg.opacity ?? 1;

  return new THREE.MeshStandardMaterial({
    color: cfg.color,
    metalness: cfg.metalness,
    roughness: cfg.roughness,
    transparent: isTransparent || opacity < 1,
    opacity,
    emissive: options?.emissiveOverride ?? cfg.emissive ?? '#000000',
    emissiveIntensity: options?.emissiveIntensityOverride ?? cfg.emissiveIntensity ?? 0,
    wireframe: options?.wireframe ?? false,
    clippingPlanes: options?.clippingPlanes ?? [],
    clipShadows: true,
    side: options?.clippingPlanes?.length ? THREE.DoubleSide : THREE.FrontSide,
  });
}
