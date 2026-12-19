import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Cog, Cpu, Layers, Sigma, ShieldCheck } from 'lucide-react';
import { ALL_SPECIMENS, TOTAL_COMPONENT_COUNT } from '@/data/specimens';
import { CATEGORIES } from '@/data/categories';

export const metadata: Metadata = {
  title: 'About — FORGEXIN',
  description:
    'Learn about the FORGEXIN mission, core engineering philosophy, procedural 3D architecture, and mathematical kinematic solvers.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-accent">
        <span className="h-px w-6 bg-amber-accent" />
        Mission & Architecture
      </div>
      <h1 className="font-display text-4xl font-bold tracking-tight text-silver sm:text-5xl">
        About FORGEXIN
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-muted">
        FORGEXIN was built on a single guiding conviction:{' '}
        <strong className="text-silver">
          every component should be explorable, every mechanism should be understandable, and every
          movement should have an explanation.
        </strong>
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-steel-border bg-gunmetal p-5">
          <div className="font-mono text-3xl font-bold text-amber-accent">{ALL_SPECIMENS.length}</div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
            Procedural 3D Specimens
          </div>
        </div>
        <div className="rounded-xl border border-steel-border bg-gunmetal p-5">
          <div className="font-mono text-3xl font-bold text-cyan-accent">{CATEGORIES.length}</div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
            Engineering Domains
          </div>
        </div>
        <div className="rounded-xl border border-steel-border bg-gunmetal p-5">
          <div className="font-mono text-3xl font-bold text-emerald-accent">{TOTAL_COMPONENT_COUNT}</div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
            Inspectable Sub-Components
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {[
          {
            icon: Cog,
            title: 'Procedural Engineering Geometry',
            body: 'Zero opaque static downloads. Every involute gear tooth, internal ring gear, bevel cone, helical spring coil, plate cam contour, and twisted airfoil blade is synthesized mathematically using Three.js BufferGeometry.',
          },
          {
            icon: Sigma,
            title: 'Physics-Backed Kinematic Solvers',
            body: 'Motion is never decorative. Every rotation and stroke evaluates real analytical equations: Willis planetary trains, exact slider-crank obliquity, Grashof four-bar loop closure, SHM cams, Wahl spring stress, and Watt equilibrium.',
          },
          {
            icon: Layers,
            title: 'Universal MechanicalPart Abstraction',
            body: 'Every sub-component natively supports smooth exploded separation, click-to-select inspection, isolation ghosting, wireframe, x-ray, live cross-sectional clipping planes, and Virtual Assembly Workshop snapping.',
          },
          {
            icon: Cpu,
            title: 'Zero-External-Dependency 3D Lighting',
            body: 'All four studio lighting presets (Studio, Foundry, Blueprint, Contrast) use procedural Lightformer environment maps rendered locally in WebGL for fast, resilient offline-capable performance.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-xl border border-steel-border bg-gunmetal p-6">
              <Icon className="h-6 w-6 text-amber-accent" />
              <h2 className="mt-3 font-display text-lg font-semibold text-silver">{card.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-muted">{card.body}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 rounded-2xl border border-emerald-accent/35 bg-emerald-accent/8 p-6">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-accent">
          <ShieldCheck className="h-4 w-4" /> Technology Stack
        </div>
        <p className="mt-2 text-xs leading-relaxed text-silver/90">
          Next.js 16 (App Router) • React 19 • TypeScript • Tailwind CSS v4 • Three.js • React Three
          Fiber • Drei • Zustand • Vitest • GLTFExporter
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-accent px-4 py-2 text-xs font-semibold text-obsidian"
          >
            Explore the Universe <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/lab"
            className="inline-flex items-center gap-1.5 rounded-xl border border-steel-hover bg-gunmetal px-4 py-2 text-xs font-medium text-silver"
          >
            Open Engineering Lab
          </Link>
        </div>
      </div>
    </div>
  );
}
