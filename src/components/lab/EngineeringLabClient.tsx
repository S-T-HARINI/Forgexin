'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Cog, Flame, GitBranch, Activity, Gauge, Scale } from 'lucide-react';
import { GearLabBench } from './GearLabBench';
import { SliderCrankLabBench } from './SliderCrankLabBench';
import { FourBarLabBench } from './FourBarLabBench';
import { SpringLabBench, GovernorLabBench } from './SpringAndGovernorBench';
import { ComparisonWorkbench } from './ComparisonWorkbench';
import { cn } from '@/lib/utils/engineering';

type BenchKey = 'gear' | 'slider-crank' | 'four-bar' | 'spring' | 'governor' | 'compare';

const BENCHES: { id: BenchKey; label: string; icon: typeof Cog }[] = [
  { id: 'gear', label: 'Spur Gear Mesh', icon: Cog },
  { id: 'slider-crank', label: 'Slider-Crank / Otto', icon: Flame },
  { id: 'four-bar', label: 'Four-Bar Grashof', icon: GitBranch },
  { id: 'spring', label: 'Helical Spring', icon: Activity },
  { id: 'governor', label: 'Watt Governor', icon: Gauge },
  { id: 'compare', label: 'A/B Compare', icon: Scale },
];

export function EngineeringLabClient() {
  const params = useSearchParams();
  const initial = (params.get('bench') as BenchKey | null) ?? 'gear';
  const [bench, setBench] = useState<BenchKey>(
    BENCHES.some((b) => b.id === initial) ? initial : 'gear'
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-accent">
          <span className="h-px w-6 bg-amber-accent" />
          Interactive Experimentation
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-silver sm:text-4xl">
          FORGEXIN Engineering Lab
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-muted">
          Modify tooth counts, linkage lengths, wire diameters, and operating speeds. Watch 3D
          assemblies regenerate parametrically alongside real-time analytical equations and curves.
        </p>
      </div>

      {/* Bench Switcher */}
      <div className="mb-6 flex flex-wrap gap-2">
        {BENCHES.map((b) => {
          const Icon = b.icon;
          const active = bench === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setBench(b.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition',
                active
                  ? 'border-amber-accent bg-amber-accent text-obsidian font-semibold'
                  : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {b.label}
            </button>
          );
        })}
      </div>

      {bench === 'gear' && <GearLabBench />}
      {bench === 'slider-crank' && <SliderCrankLabBench />}
      {bench === 'four-bar' && <FourBarLabBench />}
      {bench === 'spring' && <SpringLabBench />}
      {bench === 'governor' && <GovernorLabBench />}
      {bench === 'compare' && <ComparisonWorkbench />}
    </div>
  );
}
