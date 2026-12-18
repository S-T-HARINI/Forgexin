'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { useViewerStore } from '@/store/useViewerStore';
import type { LightingPreset } from '@/types/specimen';

interface LightingConfig {
  bg: string;
  fog: string;
  ambient: number;
  keyColor: string;
  keyIntensity: number;
  keyPos: [number, number, number];
  rimColor: string;
  rimIntensity: number;
  rimPos: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  envIntensity: number;
}

const PRESET_MAP: Record<LightingPreset, LightingConfig> = {
  studio: {
    bg: '#080b11',
    fog: '#080b11',
    ambient: 0.35,
    keyColor: '#f8fafc',
    keyIntensity: 2.2,
    keyPos: [7, 9, 6],
    rimColor: '#38bdf8',
    rimIntensity: 1.15,
    rimPos: [-7, 4, -6],
    fillColor: '#f59e0b',
    fillIntensity: 0.48,
    envIntensity: 0.88,
  },
  foundry: {
    bg: '#0d0907',
    fog: '#0d0907',
    ambient: 0.28,
    keyColor: '#ffedd5',
    keyIntensity: 2.5,
    keyPos: [6, 8, 5],
    rimColor: '#f97316',
    rimIntensity: 1.4,
    rimPos: [-6, 3, -5],
    fillColor: '#94a3b8',
    fillIntensity: 0.4,
    envIntensity: 0.8,
  },
  blueprint: {
    bg: '#051020',
    fog: '#051020',
    ambient: 0.48,
    keyColor: '#bae6fd',
    keyIntensity: 1.9,
    keyPos: [6, 10, 6],
    rimColor: '#06b6d4',
    rimIntensity: 1.6,
    rimPos: [-7, 4, -6],
    fillColor: '#38bdf8',
    fillIntensity: 0.65,
    envIntensity: 0.72,
  },
  contrast: {
    bg: '#030406',
    fog: '#030406',
    ambient: 0.18,
    keyColor: '#ffffff',
    keyIntensity: 3.1,
    keyPos: [8, 7, 4],
    rimColor: '#06b6d4',
    rimIntensity: 1.3,
    rimPos: [-8, 5, -7],
    fillColor: '#f59e0b',
    fillIntensity: 0.3,
    envIntensity: 0.65,
  },
};

export function StudioEnvironment({ overridePreset }: { overridePreset?: LightingPreset }) {
  const storePreset = useViewerStore((s) => s.lightingPreset);
  const preset = overridePreset ?? storePreset;
  const cfg = PRESET_MAP[preset];

  return (
    <>
      <color attach="background" args={[cfg.bg]} />
      <fog attach="fog" args={[cfg.fog, 14, 34]} />

      <ambientLight intensity={cfg.ambient} />
      <directionalLight
        position={cfg.keyPos}
        intensity={cfg.keyIntensity}
        color={cfg.keyColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={cfg.rimPos}
        intensity={cfg.rimIntensity}
        color={cfg.rimColor}
      />
      <pointLight position={[0, -4, 4]} intensity={cfg.fillIntensity} color={cfg.fillColor} />

      {/* 100% Procedural Studio Reflections (zero external HDRI fetches) */}
      <Environment resolution={256} frames={1} environmentIntensity={cfg.envIntensity}>
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 18, 1]}
          color="#f8fafc"
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          position={[10, 3, 6]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[10, 6, 1]}
          color={cfg.keyColor}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[-10, 2, -6]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[10, 6, 1]}
          color={cfg.rimColor}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={14}
          color={cfg.fillColor}
        />
      </Environment>
    </>
  );
}
