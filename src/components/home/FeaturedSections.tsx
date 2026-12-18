import Link from 'next/link';
import {
  Layers,
  Activity,
  FlaskConical,
  Gauge,
  GraduationCap,
  Network,
  ArrowRight,
} from 'lucide-react';
import { getFeaturedSpecimens } from '@/data/specimens';
import { SpecimenCard } from '@/components/catalog/SpecimenCard';
import { SectionHeading } from '@/components/ui/Primitives';

const CAPABILITIES = [
  {
    icon: Layers,
    title: 'Exploded & Assembly Workshop',
    desc: 'Separate any assembly smoothly, inspect part dependencies, cut live cross-sections, or rebuild machines step-by-step.',
    href: '/specimen/planetary-gearbox',
    color: '#f59e0b',
  },
  {
    icon: Activity,
    title: 'Real Kinematic Motion Engine',
    desc: 'Every gear mesh, piston stroke, cam lobe, and four-bar link obeys true mathematical constraints — pause, reverse, or scrub 0°–360°.',
    href: '/specimen/four-stroke-ic-engine',
    color: '#06b6d4',
  },
  {
    icon: Gauge,
    title: 'Digital Twin & Failure Lab',
    desc: 'Tune load torque, friction, and pressure in real time, then inject Wear, Overheat, Resonance, or Overload failure conditions.',
    href: '/specimen/spur-gear-train',
    color: '#ef4444',
  },
  {
    icon: FlaskConical,
    title: 'Interactive Engineering Lab',
    desc: 'Regenerate 3D mechanisms from parametric dimensions, plot live stress & motion curves, and compare Config A vs Config B.',
    href: '/lab',
    color: '#10b981',
  },
  {
    icon: GraduationCap,
    title: 'Guided Learning Mode',
    desc: 'Step-by-step interactive 3D tours, structured lessons, live formula calculators, component ID challenges, and quizzes.',
    href: '/learn',
    color: '#a78bfa',
  },
  {
    icon: Network,
    title: 'Mechanical Knowledge Graph',
    desc: 'Discover how gears, bearings, shafts, linkages, and thermodynamic machines interconnect across engineering principles.',
    href: '/discover',
    color: '#38bdf8',
  },
];

export function FeaturedSections() {
  const featured = getFeaturedSpecimens();

  return (
    <>
      {/* Featured Specimens */}
      <section className="border-y border-steel-border bg-gunmetal/35">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Flagship Specimens"
              title="Signature Interactive Assemblies"
              description="Dive straight into our flagship procedurally generated mechanisms with full exploded views, digital twin dashboards, and guided 3D walkthroughs."
            />
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-lg border border-steel-hover px-3.5 py-2 text-xs font-medium text-silver hover:border-amber-accent/50 hover:text-amber-accent"
            >
              Browse All 20 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((s) => (
              <SpecimenCard key={s.slug} specimen={s} />
            ))}
          </div>
        </div>
      </section>

      {/* Platform Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Laboratory Architecture"
          title="Beyond a 3D Model Library"
          description="FORGEXIN fuses procedural CAD-grade geometry, analytical kinematic solvers, digital twin diagnostics, and structured education into one cohesive ecosystem."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.title}
                href={c.href}
                className="group rounded-xl border border-steel-border bg-gunmetal/70 p-5 transition hover:border-steel-hover"
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border"
                  style={{
                    borderColor: `${c.color}40`,
                    backgroundColor: `${c.color}14`,
                    color: c.color,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-silver group-hover:text-amber-accent">
                  {c.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">{c.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
