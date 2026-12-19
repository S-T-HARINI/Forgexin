'use client';

import { useEffect } from 'react';
import { CheckCircle2, RotateCcw, Wrench, X } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import { useUserStore } from '@/store/useUserStore';
import type { SpecimenRecord } from '@/types/specimen';
import { cn } from '@/lib/utils/engineering';

export function VirtualAssemblyWorkshop({
  specimen,
  onClose,
}: {
  specimen: SpecimenRecord;
  onClose: () => void;
}) {
  const assembledParts = useViewerStore((s) => s.assembledParts);
  const markPartAssembled = useViewerStore((s) => s.markPartAssembled);
  const resetAssemblyWorkshop = useViewerStore((s) => s.resetAssemblyWorkshop);
  const markAssemblyCompleted = useUserStore((s) => s.markAssemblyCompleted);

  const sortedParts = [...specimen.components].sort((a, b) => a.assemblyStep - b.assemblyStep);
  const nextPart = sortedParts.find((p) => !assembledParts.includes(p.id));
  const done = assembledParts.length === sortedParts.length;
  const pct = Math.round((assembledParts.length / Math.max(1, sortedParts.length)) * 100);

  useEffect(() => {
    if (done) {
      markAssemblyCompleted(specimen.slug);
    }
  }, [done, markAssemblyCompleted, specimen.slug]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-amber-accent">
          <Wrench className="h-4 w-4" />
          Virtual Assembly Workshop
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-muted hover:bg-steel hover:text-silver"
          aria-label="Exit virtual assembly workshop"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-xs leading-relaxed text-slate-muted">
        Click parts directly in the exploded 3D viewport — or snap them in order below — to
        rebuild the <strong className="text-silver">{specimen.name}</strong> from its base datum
        upward.
      </p>

      {/* Progress Bar */}
      <div>
        <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-muted">
          <span>Progress: {assembledParts.length} / {sortedParts.length} parts</span>
          <span className="text-amber-accent">{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-steel">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-accent to-emerald-accent transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {done ? (
        <div className="rounded-xl border border-emerald-accent/40 bg-emerald-accent/10 p-4 text-center">
          <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-accent" />
          <div className="mt-2 font-display text-sm font-semibold text-silver">
            Assembly Complete!
          </div>
          <p className="mt-1 text-xs text-slate-muted">
            You successfully assembled all {sortedParts.length} components and recorded completion.
          </p>
          <button
            type="button"
            onClick={resetAssemblyWorkshop}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-accent/50 bg-emerald-accent/15 px-3 py-1.5 font-mono text-[10px] uppercase text-emerald-accent"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Disassemble & Retry
          </button>
        </div>
      ) : (
        nextPart && (
          <div className="rounded-xl border border-cyan-accent/35 bg-cyan-accent/10 p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-accent">
              Next Recommended Step #{nextPart.assemblyStep}
            </div>
            <div className="mt-1 text-xs font-semibold text-silver">{nextPart.name}</div>
            <p className="mt-0.5 text-[11px] text-slate-muted">{nextPart.role}</p>
            <button
              type="button"
              onClick={() => markPartAssembled(nextPart.id)}
              className="mt-2.5 w-full rounded-lg bg-cyan-accent px-3 py-1.5 font-mono text-[11px] font-semibold text-obsidian transition hover:opacity-90"
            >
              Snap Component Into Place
            </button>
          </div>
        )
      )}

      {/* Checklist */}
      <div className="space-y-1.5">
        {sortedParts.map((p) => {
          const isAssembled = assembledParts.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => markPartAssembled(p.id)}
              className={cn(
                'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition',
                isAssembled
                  ? 'border-emerald-accent/40 bg-emerald-accent/10 text-emerald-accent'
                  : 'border-steel-border bg-obsidian/70 text-silver hover:border-amber-accent/40'
              )}
            >
              <span>
                <span className="mr-2 font-mono text-[10px] text-slate-muted">
                  #{p.assemblyStep}
                </span>
                {p.name}
              </span>
              {isAssembled ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <span className="font-mono text-[10px] text-amber-accent">Install</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
