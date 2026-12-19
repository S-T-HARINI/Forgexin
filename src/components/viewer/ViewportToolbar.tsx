'use client';

import {
  Camera,
  RotateCcw,
  Sun,
  Download,
  Compass,
  Box,
  Grid3X3,
  Eye,
  Scissors,
} from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import type { CameraPreset, LightingPreset, ViewMode } from '@/types/specimen';
import { cn } from '@/lib/utils/engineering';

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: 'ISO' },
  { id: 'front', label: 'Front' },
  { id: 'top', label: 'Top' },
  { id: 'side', label: 'Side' },
  { id: 'closeup', label: 'Close' },
];

const VIEW_MODES: { id: ViewMode; label: string; icon: typeof Box }[] = [
  { id: 'solid', label: 'Solid', icon: Box },
  { id: 'wireframe', label: 'Wire', icon: Grid3X3 },
  { id: 'xray', label: 'X-Ray', icon: Eye },
  { id: 'section', label: 'Cutaway', icon: Scissors },
];

const LIGHTING_PRESETS: { id: LightingPreset; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'foundry', label: 'Foundry' },
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'contrast', label: 'Contrast' },
];

export function ViewportToolbar({
  onOpenExport,
  onStartTour,
}: {
  onOpenExport: () => void;
  onStartTour: () => void;
}) {
  const viewMode = useViewerStore((s) => s.viewMode);
  const setViewMode = useViewerStore((s) => s.setViewMode);
  const cameraPreset = useViewerStore((s) => s.cameraPreset);
  const triggerCameraPreset = useViewerStore((s) => s.triggerCameraPreset);
  const lightingPreset = useViewerStore((s) => s.lightingPreset);
  const setLightingPreset = useViewerStore((s) => s.setLightingPreset);
  const resetViewer = useViewerStore((s) => s.resetViewer);

  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
      {/* Camera Presets */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-steel-border bg-gunmetal/85 p-1 backdrop-blur-md">
        <Camera className="mx-1.5 h-3.5 w-3.5 text-slate-muted" aria-hidden="true" />
        {CAMERA_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => triggerCameraPreset(p.id)}
            className={cn(
              'rounded-lg px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition',
              cameraPreset === p.id
                ? 'bg-amber-accent text-obsidian font-semibold'
                : 'text-slate-muted hover:bg-steel hover:text-silver'
            )}
            aria-label={`Set camera to ${p.label} perspective`}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={resetViewer}
          className="ml-0.5 rounded-lg p-1 text-slate-muted hover:bg-steel hover:text-silver"
          title="Reset camera and view"
          aria-label="Reset camera and view"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* View Modes */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-steel-border bg-gunmetal/85 p-1 backdrop-blur-md">
        {VIEW_MODES.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition',
                viewMode === m.id
                  ? 'bg-cyan-accent text-obsidian font-semibold'
                  : 'text-slate-muted hover:bg-steel hover:text-silver'
              )}
              aria-label={`Switch view mode to ${m.label}`}
            >
              <Icon className="h-3 w-3" />
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Lighting + Tour + Export */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <div className="flex items-center gap-1 rounded-xl border border-steel-border bg-gunmetal/85 px-2 py-1 backdrop-blur-md">
          <Sun className="h-3.5 w-3.5 text-amber-accent" aria-hidden="true" />
          <select
            value={lightingPreset}
            onChange={(e) => setLightingPreset(e.target.value as LightingPreset)}
            className="bg-transparent font-mono text-[10px] uppercase tracking-wider text-silver focus:outline-none"
            aria-label="Select studio lighting preset"
          >
            {LIGHTING_PRESETS.map((lp) => (
              <option key={lp.id} value={lp.id} className="bg-gunmetal text-silver">
                {lp.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onStartTour}
          className="inline-flex items-center gap-1 rounded-xl border border-emerald-accent/40 bg-emerald-accent/15 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-accent backdrop-blur-md transition hover:bg-emerald-accent/25"
          aria-label="Start guided 3D tour"
        >
          <Compass className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tour</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1 rounded-xl border border-steel-border bg-gunmetal/85 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-silver backdrop-blur-md transition hover:border-amber-accent/50 hover:text-amber-accent"
          aria-label="Open 3D export modal"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>
    </div>
  );
}
