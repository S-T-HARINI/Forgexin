'use client';

import { Layers, Scissors } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import type { ClipAxis } from '@/types/specimen';
import { cn } from '@/lib/utils/engineering';

export function ExplodeAndSectionControls() {
  const explodeFactor = useViewerStore((s) => s.explodeFactor);
  const setExplodeFactor = useViewerStore((s) => s.setExplodeFactor);
  const viewMode = useViewerStore((s) => s.viewMode);
  const setViewMode = useViewerStore((s) => s.setViewMode);
  const clipAxis = useViewerStore((s) => s.clipAxis);
  const setClipAxis = useViewerStore((s) => s.setClipAxis);
  const clipOffset = useViewerStore((s) => s.clipOffset);
  const setClipOffset = useViewerStore((s) => s.setClipOffset);

  return (
    <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-xl border border-steel-border bg-gunmetal/90 px-3 py-2 backdrop-blur-md">
      {/* Exploded View */}
      <div className="flex min-w-[160px] flex-1 items-center gap-2.5">
        <Layers className="h-3.5 w-3.5 shrink-0 text-amber-accent" />
        <span className="font-mono text-[10px] uppercase text-slate-muted">Explode</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={explodeFactor}
          onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
          className="lab-slider flex-1"
          aria-label="Exploded assembly separation factor"
        />
        <span className="w-9 text-right font-mono text-[10px] tabular-nums text-silver">
          {Math.round(explodeFactor * 100)}%
        </span>
      </div>

      {/* Section Cutaway Controls */}
      {viewMode === 'section' ? (
        <div className="flex flex-1 items-center gap-2">
          <Scissors className="h-3.5 w-3.5 shrink-0 text-cyan-accent" />
          <div className="flex overflow-hidden rounded border border-steel-border">
            {(['x', 'y', 'z'] as ClipAxis[]).map((axis) => (
              <button
                key={axis}
                type="button"
                onClick={() => setClipAxis(axis)}
                className={cn(
                  'px-2 py-0.5 font-mono text-[10px] uppercase',
                  clipAxis === axis
                    ? 'bg-cyan-accent text-obsidian font-semibold'
                    : 'bg-obsidian text-slate-muted hover:text-silver'
                )}
              >
                {axis}
              </button>
            ))}
          </div>
          <input
            type="range"
            min={-2.2}
            max={2.2}
            step={0.05}
            value={clipOffset}
            onChange={(e) => setClipOffset(parseFloat(e.target.value))}
            className="lab-slider lab-slider-cyan flex-1"
            aria-label="Cross-section clipping plane offset"
          />
          <span className="w-10 text-right font-mono text-[10px] tabular-nums text-cyan-accent">
            {clipOffset.toFixed(1)}
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setViewMode('section')}
          className="inline-flex items-center gap-1 rounded-lg border border-steel-border bg-obsidian px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-muted hover:border-cyan-accent/40 hover:text-cyan-accent"
        >
          <Scissors className="h-3 w-3" /> Enable Section Plane
        </button>
      )}
    </div>
  );
}
