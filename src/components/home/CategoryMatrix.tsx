import Link from 'next/link';
import {
  Cog,
  Network,
  Flame,
  Factory,
  Droplets,
  Bot,
  GitBranch,
  Landmark,
  Orbit,
  ArrowUpRight,
} from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { getSpecimensByCategory } from '@/data/specimens';
import { SectionHeading } from '@/components/ui/Primitives';

const ICON_MAP = {
  Cog,
  Network,
  Flame,
  Factory,
  Droplets,
  Bot,
  GitBranch,
  Landmark,
  Orbit,
} as const;

export function CategoryMatrix() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Domain Taxonomy"
          title="Nine Pillars of Mechanical Engineering"
          description="From a single involute gear tooth to an aerospace helicopter swashplate — every domain is indexed with real geometry, kinematics, and verified engineering intelligence."
        />
        <Link
          href="/explore"
          className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-amber-accent hover:underline"
        >
          View All Specimens <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const Icon = ICON_MAP[cat.iconName as keyof typeof ICON_MAP] ?? Cog;
          const count = getSpecimensByCategory(cat.id).length;
          return (
            <Link
              key={cat.id}
              href={`/explore?category=${cat.id}`}
              className="group rounded-xl border border-steel-border bg-gunmetal/75 p-5 transition hover:border-steel-hover hover:bg-steel/70"
            >
              <div className="flex items-start justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg border"
                  style={{
                    borderColor: `${cat.accentColor}45`,
                    backgroundColor: `${cat.accentColor}14`,
                    color: cat.accentColor,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-muted">
                  {count} specimens
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-silver transition group-hover:text-amber-accent">
                {cat.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">{cat.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cat.keyPrinciples.slice(0, 3).map((p) => (
                  <span
                    key={p}
                    className="rounded border border-steel-border bg-obsidian px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-slate-muted"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
