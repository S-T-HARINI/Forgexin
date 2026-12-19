'use client';

import { Eye, EyeOff, Layers, Wrench } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import type { SpecimenRecord } from '@/types/specimen';
import { cn } from '@/lib/utils/engineering';

export function AssemblyTreePanel({
  specimen,
  onStartWorkshop,
}: {
  specimen: SpecimenRecord;
  onStartWorkshop: () => void;
}) {
  const selectedPartId = useViewerStore((s) => s.selectedPartId);
  const setSelectedPartId = useViewerStore((s) => s.setSelectedPartId);
  const isolatedPartId = useViewerStore((s) => s.isolatedPartId);
  const setIsolatedPartId = useViewerStore((s) => s.setIsolatedPartId);
  const assemblyStep = useViewerStore((s) => s.assemblyStep);
  const setAssemblyStep = useViewerStore((s) => s.setAssemblyStep);

  const maxStep = Math.max(...specimen.components.map((c) => c.assemblyStep));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-muted">
          {specimen.components.length} Sub-Components
        </span>
        <button
          type="button"
          onClick={onStartWorkshop}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-accent/40 bg-amber-accent/12 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-amber-accent hover:bg-amber-accent/20"
        >
          <Wrench className="h-3 w-3" /> Virtual Assembly
        </button>
      </div>

      {/* Assembly Sequence Stepper */}
      <div className="rounded-lg border border-steel-border bg-obsidian/75 p-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-silver">
            <Layers className="h-3.5 w-3.5 text-cyan-accent" /> Sequence Step
          </span>
          <button
            type="button"
            onClick={() => setAssemblyStep(null)}
            className="font-mono text-[10px] text-amber-accent hover:underline"
          >
            {assemblyStep === null ? 'All Shown' : 'Show All'}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: maxStep }, (_, i) => i + 1).map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => setAssemblyStep(assemblyStep === step ? null : step)}
              className={cn(
                'h-7 min-w-[28px] rounded border px-2 font-mono text-[11px] transition',
                assemblyStep === step
                  ? 'border-cyan-accent bg-cyan-accent text-obsidian font-bold'
                  : assemblyStep !== null && step <= assemblyStep
                    ? 'border-cyan-accent/40 bg-cyan-accent/15 text-cyan-accent'
                    : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
              )}
            >
              {step}
            </button>
          ))}
        </div>
      </div>

      {/* Part List */}
      <div className="space-y-2">
        {specimen.components.map((part) => {
          const isSelected = selectedPartId === part.id;
          const isIsolated = isolatedPartId === part.id;
          return (
            <div
              key={part.id}
              className={cn(
                'rounded-lg border p-3 transition',
                isSelected
                  ? 'border-amber-accent/65 bg-amber-accent/10'
                  : 'border-steel-border bg-obsidian/65 hover:border-steel-hover'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPartId(isSelected ? null : part.id)}
                  className="flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-steel font-mono text-[10px] text-amber-accent">
                      {part.assemblyStep}
                    </span>
                    <span className="text-xs font-semibold text-silver">{part.name}</span>
                  </div>
                  <div className="mt-1 pl-7 font-mono text-[10px] text-cyan-accent/85">
                    {part.role} • {part.material}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setIsolatedPartId(isIsolated ? null : part.id)}
                  className={cn(
                    'rounded-md p-1.5 transition',
                    isIsolated
                      ? 'bg-cyan-accent/20 text-cyan-accent'
                      : 'text-slate-muted hover:bg-steel hover:text-silver'
                  )}
                  title={isIsolated ? 'Show all parts' : 'Isolate component'}
                  aria-label={isIsolated ? `Un-isolate ${part.name}` : `Isolate ${part.name}`}
                >
                  {isIsolated ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
              </div>
              {isSelected && (
                <div className="mt-2.5 space-y-1.5 border-t border-steel-border/80 pt-2 pl-7 text-[11px] leading-relaxed text-slate-muted">
                  <p>
                    <strong className="text-silver">Function:</strong> {part.functionDescription}
                  </p>
                  <p>
                    <strong className="text-silver">Why it exists:</strong> {part.whyItExists}
                  </p>
                  <p>
                    <strong className="text-silver">Interaction:</strong> {part.interactions}
                  </p>
                  {(part.dimensions || part.massKg) && (
                    <p className="font-mono text-[10px] text-amber-accent">
                      {part.dimensions ? `${part.dimensions}` : ''}
                      {part.dimensions && part.massKg ? ' • ' : ''}
                      {part.massKg ? `${part.massKg} kg` : ''}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
