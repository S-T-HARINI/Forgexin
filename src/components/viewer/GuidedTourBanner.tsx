'use client';

import { ChevronLeft, ChevronRight, X, Compass } from 'lucide-react';
import type { GuidedStep } from '@/types/specimen';

export function GuidedTourBanner({
  steps,
  activeIndex,
  onPrev,
  onNext,
  onClose,
}: {
  steps: GuidedStep[];
  activeIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const step = steps[activeIndex];
  if (!step) return null;

  return (
    <div className="pointer-events-auto mx-auto max-w-xl rounded-xl border border-emerald-accent/45 bg-gunmetal/95 p-3.5 shadow-2xl backdrop-blur-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-emerald-accent">
          <Compass className="h-3.5 w-3.5" />
          Guided 3D Tour • Step {activeIndex + 1} of {steps.length}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 text-slate-muted hover:text-silver"
          aria-label="Close guided tour"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <h4 className="mt-1.5 font-display text-sm font-semibold text-silver">{step.title}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-muted">{step.description}</p>

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onPrev}
          disabled={activeIndex === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-steel-border bg-obsidian px-2.5 py-1 font-mono text-[10px] text-silver disabled:opacity-35"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </button>
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === activeIndex ? 'w-5 bg-emerald-accent' : 'w-1.5 bg-steel-hover'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={activeIndex === steps.length - 1 ? onClose : onNext}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-accent px-2.5 py-1 font-mono text-[10px] font-semibold text-obsidian"
        >
          {activeIndex === steps.length - 1 ? 'Finish' : 'Next'}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
