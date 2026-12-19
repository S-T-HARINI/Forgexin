'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sigma, ArrowUpRight } from 'lucide-react';
import { FORMULAS } from '@/data/curriculum';
import { PrecisionSlider } from '@/components/ui/Primitives';
import { formatMetric } from '@/lib/utils/engineering';

export function FormulaExplorer() {
  const [selectedId, setSelectedId] = useState(FORMULAS[0].id);
  const formula = FORMULAS.find((f) => f.id === selectedId) ?? FORMULAS[0];

  const [values, setValues] = useState<Record<string, Record<string, number>>>(() =>
    Object.fromEntries(
      FORMULAS.map((f) => [
        f.id,
        Object.fromEntries(f.inputs.map((inp) => [inp.key, inp.defaultValue])),
      ])
    )
  );

  const curVals = values[formula.id];
  const result = formula.compute(curVals);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-4">
        {FORMULAS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setSelectedId(f.id)}
            className={`w-full rounded-xl border p-4 text-left transition ${
              f.id === selectedId
                ? 'border-amber-accent/60 bg-amber-accent/10'
                : 'border-steel-border bg-gunmetal hover:border-steel-hover'
            }`}
          >
            <div className="font-display text-sm font-semibold text-silver">{f.name}</div>
            <div className="mt-1 font-mono text-[11px] text-cyan-accent">{f.expression}</div>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-steel-border bg-gunmetal p-6 lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-accent">
              <Sigma className="h-3.5 w-3.5" /> Interactive Calculator
            </div>
            <h3 className="mt-1 font-display text-xl font-bold text-silver">{formula.name}</h3>
            <p className="mt-1 text-xs text-slate-muted">{formula.description}</p>
          </div>
          <Link
            href={`/specimen/${formula.relatedSlug}`}
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-accent/40 bg-cyan-accent/10 px-3 py-1.5 font-mono text-[10px] uppercase text-cyan-accent"
          >
            Inspect 3D <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="mt-5 rounded-xl border border-cyan-accent/30 bg-obsidian px-4 py-3 font-mono text-base text-cyan-accent">
          {formula.expression}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {formula.inputs.map((inp) => (
            <PrecisionSlider
              key={inp.key}
              label={inp.label}
              value={curVals[inp.key]}
              min={inp.min}
              max={inp.max}
              step={inp.step}
              unit={inp.unit}
              onChange={(val) =>
                setValues((prev) => ({
                  ...prev,
                  [formula.id]: { ...prev[formula.id], [inp.key]: val },
                }))
              }
            />
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-emerald-accent/35 bg-emerald-accent/10 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-accent">
            Computed Output
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-silver">
            {formatMetric(result.value, result.value > 100 ? 0 : 2)}
            <span className="ml-2 text-base font-normal text-slate-muted">{formula.unitResult}</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-muted">{result.interpretation}</p>
        </div>
      </div>
    </div>
  );
}
