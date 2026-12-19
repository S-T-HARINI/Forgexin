'use client';

import Link from 'next/link';
import { Sigma, History, CheckCircle2, AlertCircle, ArrowUpRight, FlaskConical } from 'lucide-react';
import type { SpecimenRecord } from '@/types/specimen';
import { getRelatedSpecimens } from '@/data/specimens';
import { useViewerStore } from '@/store/useViewerStore';

export function EngineeringIntelPanel({ specimen }: { specimen: SpecimenRecord }) {
  const selectedPartId = useViewerStore((s) => s.selectedPartId);
  const selectedPart = specimen.components.find((c) => c.id === selectedPartId);
  const related = getRelatedSpecimens(specimen.slug);

  return (
    <div className="space-y-5 text-xs">
      {/* Selected Component Focus Banner */}
      {selectedPart && (
        <div className="rounded-xl border border-amber-accent/50 bg-amber-accent/10 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-amber-accent">
            Selected Component
          </div>
          <div className="mt-1 font-display text-sm font-semibold text-silver">
            {selectedPart.name}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-cyan-accent">
            {selectedPart.material}
          </div>
          <p className="mt-2 leading-relaxed text-silver/90">{selectedPart.functionDescription}</p>
          <p className="mt-1.5 text-[11px] text-slate-muted">
            <strong className="text-silver">Why it exists:</strong> {selectedPart.whyItExists}
          </p>
        </div>
      )}

      {/* Operating Principle */}
      <section>
        <h3 className="font-mono text-[10px] uppercase tracking-widest text-amber-accent">
          Operating Principle
        </h3>
        <p className="mt-1.5 leading-relaxed text-silver/90">{specimen.operatingPrinciple}</p>
        <p className="mt-2 leading-relaxed text-slate-muted">{specimen.functionAndPurpose}</p>
      </section>

      {/* Specs Grid */}
      <section>
        <h3 className="font-mono text-[10px] uppercase tracking-widest text-cyan-accent">
          Verified Specifications
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {specimen.specs.map((spec) => (
            <div
              key={spec.label}
              className="rounded-lg border border-steel-border bg-obsidian/70 px-2.5 py-2"
            >
              <div className="font-mono text-[9px] uppercase text-slate-muted">{spec.label}</div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-silver">
                {spec.value}
                {spec.unit && <span className="ml-1 text-[10px] text-slate-muted">{spec.unit}</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Engineering Equations */}
      <section>
        <h3 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-accent">
          <Sigma className="h-3.5 w-3.5" /> Governing Equations
        </h3>
        <div className="mt-2 space-y-2.5">
          {specimen.equations.map((eq) => (
            <div key={eq.id} className="rounded-lg border border-steel-border bg-obsidian/85 p-3">
              <div className="text-[11px] font-semibold text-silver">{eq.label}</div>
              <div className="mt-1.5 rounded bg-gunmetal px-2.5 py-1.5 font-mono text-xs text-cyan-accent">
                {eq.formula}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-muted">
                {eq.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Lab CTA */}
      {specimen.hasLabBench && specimen.labBenchId && (
        <Link
          href={`/lab?bench=${specimen.labBenchId}`}
          className="flex items-center justify-between rounded-xl border border-emerald-accent/40 bg-emerald-accent/10 px-3.5 py-3 text-emerald-accent transition hover:bg-emerald-accent/20"
        >
          <span className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider">
            <FlaskConical className="h-4 w-4" /> Experiment in Engineering Lab
          </span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      )}

      {/* Advantages & Limitations */}
      <section className="grid gap-3">
        <div className="rounded-lg border border-steel-border bg-obsidian/60 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase text-emerald-accent">
            <CheckCircle2 className="h-3.5 w-3.5" /> Advantages
          </div>
          <ul className="space-y-1 text-[11px] text-slate-muted">
            {specimen.advantages.map((a) => (
              <li key={a}>• {a}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-steel-border bg-obsidian/60 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase text-crimson-accent">
            <AlertCircle className="h-3.5 w-3.5" /> Limitations
          </div>
          <ul className="space-y-1 text-[11px] text-slate-muted">
            {specimen.limitations.map((l) => (
              <li key={l}>• {l}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Historical Context */}
      <section className="rounded-lg border border-steel-border bg-obsidian/60 p-3">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase text-amber-accent">
          <History className="h-3.5 w-3.5" /> Historical Origin • {specimen.yearOriginated}
        </div>
        <p className="text-[11px] leading-relaxed text-slate-muted">{specimen.historicalNote}</p>
      </section>

      {/* Related Mechanisms */}
      <section>
        <h3 className="font-mono text-[10px] uppercase tracking-widest text-slate-muted">
          Related Mechanisms
        </h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {related.map((rel) => (
            <Link
              key={rel.slug}
              href={`/specimen/${rel.slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-steel-border bg-obsidian px-2.5 py-1.5 text-[11px] text-silver transition hover:border-cyan-accent/50 hover:text-cyan-accent"
            >
              {rel.name} <ArrowUpRight className="h-3 w-3" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
