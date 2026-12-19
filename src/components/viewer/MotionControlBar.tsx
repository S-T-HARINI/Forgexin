'use client';

import { useEffect } from 'react';
import { Play, Pause, ArrowLeftRight, MoveUpRight } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import type { SpecimenRecord } from '@/types/specimen';
import { cn, radToDeg } from '@/lib/utils/engineering';

export function MotionControlBar({ specimen }: { specimen: SpecimenRecord }) {
  const playing = useViewerStore((s) => s.playing);
  const togglePlaying = useViewerStore((s) => s.togglePlaying);
  const rpm = useViewerStore((s) => s.rpm);
  const setRpm = useViewerStore((s) => s.setRpm);
  const direction = useViewerStore((s) => s.direction);
  const toggleDirection = useViewerStore((s) => s.toggleDirection);
  const phaseAngle = useViewerStore((s) => s.phaseAngle);
  const setPhaseAngle = useViewerStore((s) => s.setPhaseAngle);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const showVectors = useViewerStore((s) => s.showVectors);
  const toggleVectors = useViewerStore((s) => s.toggleVectors);

  const deg = Math.round(((radToDeg(phaseAngle) % 360) + 360) % 360);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        tag === 'button' ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      togglePlaying();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlaying]);

  return (
    <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-xl border border-steel-border bg-gunmetal/90 px-3 py-2.5 backdrop-blur-md">
      {/* Play / Pause */}
      <button
        type="button"
        onClick={togglePlaying}
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition',
          playing
            ? 'bg-amber-accent text-obsidian hover:bg-amber-deep'
            : 'border border-amber-accent/50 bg-amber-accent/15 text-amber-accent hover:bg-amber-accent/25'
        )}
        aria-label={playing ? 'Pause mechanism motion' : 'Play mechanism motion'}
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>

      {/* Direction Reverse */}
      {specimen.reversible && (
        <button
          type="button"
          onClick={toggleDirection}
          className={cn(
            'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition',
            direction === -1
              ? 'border-cyan-accent/60 bg-cyan-accent/15 text-cyan-accent'
              : 'border-steel-border bg-obsidian text-slate-muted hover:text-silver'
          )}
          title="Reverse rotation direction"
          aria-label="Reverse rotation direction"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          {direction === 1 ? 'CW' : 'CCW'}
        </button>
      )}

      {/* RPM Slider */}
      <div className="flex min-w-[140px] flex-1 items-center gap-2.5">
        <span className="font-mono text-[10px] uppercase text-slate-muted">Speed</span>
        <input
          type="range"
          min={specimen.minRpm}
          max={specimen.maxRpm}
          step={1}
          value={rpm}
          onChange={(e) => setRpm(parseFloat(e.target.value))}
          className="lab-slider flex-1"
          aria-label="Mechanism operating RPM"
        />
        <span className="w-16 text-right font-mono text-[11px] font-medium tabular-nums text-amber-accent">
          {rpm} RPM
        </span>
      </div>

      {/* Phase Angle Scrubber */}
      <div className="flex min-w-[150px] flex-1 items-center gap-2.5">
        <span className="font-mono text-[10px] uppercase text-slate-muted">Phase</span>
        <input
          type="range"
          min={0}
          max={360}
          step={1}
          value={deg}
          onChange={(e) => setPhaseAngle((parseFloat(e.target.value) * Math.PI) / 180)}
          className="lab-slider lab-slider-cyan flex-1"
          aria-label="Manual mechanism phase angle in degrees"
        />
        <span
          className={cn(
            'w-10 text-right font-mono text-[11px] tabular-nums',
            manualPhaseMode ? 'text-cyan-accent' : 'text-slate-muted'
          )}
        >
          {deg}°
        </span>
      </div>

      {/* Force / Torque Vector Toggle */}
      <button
        type="button"
        onClick={toggleVectors}
        className={cn(
          'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition',
          showVectors
            ? 'border-emerald-accent/60 bg-emerald-accent/15 text-emerald-accent'
            : 'border-steel-border bg-obsidian text-slate-muted hover:text-silver'
        )}
        aria-label="Toggle 3D force and torque vectors"
      >
        <MoveUpRight className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Vectors</span>
      </button>
    </div>
  );
}
