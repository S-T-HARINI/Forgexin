'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FlaskConical, Play, Compass, Sparkles } from 'lucide-react';
import { DynamicSpecimenViewport } from '@/components/three/DynamicSpecimenViewport';
import { SpecimenModelRegistry } from '@/components/three/specimens/SpecimenModelRegistry';
import { ALL_SPECIMENS, TOTAL_COMPONENT_COUNT } from '@/data/specimens';
import { CATEGORIES } from '@/data/categories';
import { cn } from '@/lib/utils/engineering';

const HERO_SPECIMENS = [
  {
    slug: 'planetary-gearbox',
    label: 'Planetary Gearbox',
    ratio: '3.33 : 1 Willis',
    rpm: 38,
    accent: '#f59e0b',
  },
  {
    slug: 'four-stroke-ic-engine',
    label: '4-Stroke Engine',
    ratio: '720° Otto Cycle',
    rpm: 46,
    accent: '#ef4444',
  },
  {
    slug: 'watt-flyball-governor',
    label: 'Watt Governor',
    ratio: 'cos φ = g / ω²L',
    rpm: 78,
    accent: '#eab308',
  },
  {
    slug: 'swiss-escapement',
    label: 'Swiss Escapement',
    ratio: '4 Hz Isochronous',
    rpm: 36,
    accent: '#06b6d4',
  },
];

export function HeroShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = HERO_SPECIMENS[activeIdx];

  return (
    <section className="relative overflow-hidden border-b border-steel-border bg-obsidian blueprint-grid">
      {/* Subtle radial glow behind viewport */}
      <div
        className="pointer-events-none absolute -top-24 right-0 h-[560px] w-[560px] rounded-full opacity-20 blur-[120px]"
        style={{ background: current.accent }}
      />

      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
        {/* Left Copy */}
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-accent/35 bg-amber-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-accent">
            <span className="h-1.5 w-1.5 animate-telemetry-pulse rounded-full bg-amber-accent" />
            Interactive Mechanical Universe
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.06] tracking-tight text-silver sm:text-5xl lg:text-6xl">
            Where Engineering
            <span className="block bg-gradient-to-r from-amber-accent via-amber-300 to-cyan-accent bg-clip-text text-transparent">
              Comes to Life.
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-muted sm:text-base">
            Explore {ALL_SPECIMENS.length} mathematically driven 3D mechanisms across all{' '}
            {CATEGORIES.length} mechanical engineering domains — explode assemblies, scrub
            kinematics frame by frame, run digital twin failure modes, and experiment live in the
            Engineering Lab.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-accent px-5 py-3 text-sm font-semibold text-obsidian transition hover:bg-amber-deep"
            >
              <Compass className="h-4 w-4" />
              Explore Catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/lab"
              className="inline-flex items-center gap-2 rounded-xl border border-steel-hover bg-gunmetal px-5 py-3 text-sm font-medium text-silver transition hover:border-cyan-accent/60 hover:text-cyan-accent"
            >
              <FlaskConical className="h-4 w-4" />
              Open Engineering Lab
            </Link>
          </div>

          {/* Stats Strip */}
          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-steel-border pt-6">
            <div>
              <div className="font-mono text-2xl font-bold text-silver">{ALL_SPECIMENS.length}</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-muted">
                3D Specimens
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-amber-accent">
                {CATEGORIES.length}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-muted">
                Domains
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-cyan-accent">
                {TOTAL_COMPONENT_COUNT}+
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-muted">
                Inspectable Parts
              </div>
            </div>
          </div>
        </div>

        {/* Right Interactive Live 3D Stage */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-steel-border bg-[#080b11] shadow-2xl">
            {/* Top Telemetry Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-steel-border/80 bg-gunmetal/80 px-4 py-2.5 backdrop-blur-md">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-emerald-accent">
                <Sparkles className="h-3.5 w-3.5" />
                Live Procedural 3D • Drag to Rotate
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px] text-slate-muted">
                <span className="text-silver">{current.ratio}</span>
                <span>•</span>
                <span className="text-amber-accent">{current.rpm} RPM</span>
              </div>
            </div>

            <div className="h-[360px] w-full sm:h-[430px]">
              <DynamicSpecimenViewport
                autoRotate={false}
                distanceScale={0.96}
                stageY={-2.1}
                interactive={false}
              >
                <SpecimenModelRegistry
                  slug={current.slug}
                  interactive={false}
                  rpmOverride={current.rpm}
                />
              </DynamicSpecimenViewport>
            </div>

            {/* Bottom Specimen Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-steel-border/80 bg-gunmetal/90 px-3 py-2.5">
              <div className="flex flex-wrap gap-1.5">
                {HERO_SPECIMENS.map((item, idx) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={cn(
                      'rounded-lg px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition',
                      activeIdx === idx
                        ? 'bg-amber-accent text-obsidian font-semibold'
                        : 'border border-steel-border bg-obsidian text-slate-muted hover:text-silver'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <Link
                href={`/specimen/${current.slug}`}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-accent/40 bg-cyan-accent/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan-accent transition hover:bg-cyan-accent/20"
              >
                <Play className="h-3 w-3" />
                Inspect Full
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
