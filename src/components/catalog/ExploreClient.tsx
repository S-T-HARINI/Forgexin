'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, Bookmark, History } from 'lucide-react';
import { ALL_SPECIMENS, filterSpecimens, getSpecimenBySlug } from '@/data/specimens';
import { CATEGORY_MAP } from '@/data/categories';
import { ExploreFilters } from './ExploreFilters';
import { SpecimenCard } from './SpecimenCard';
import { useUserStore } from '@/store/useUserStore';
import type { CategoryId, DifficultyLevel, MotionType } from '@/types/specimen';

export function ExploreClient() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get('category') as CategoryId | null) ?? 'all';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>(initialCategory);
  const [motion, setMotion] = useState<MotionType | 'all'>('all');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [labOnly, setLabOnly] = useState(false);
  const [viewLayout, setViewLayout] = useState<'grid' | 'list'>('grid');

  const favorites = useUserStore((s) => s.favorites);
  const recentlyViewed = useUserStore((s) => s.recentlyViewed);

  const filtered = useMemo(
    () => filterSpecimens({ query, category, motion, difficulty, labOnly }),
    [query, category, motion, difficulty, labOnly]
  );

  const recentSpecimens = useMemo(
    () => recentlyViewed.slice(0, 4).map(getSpecimenBySlug).filter(Boolean),
    [recentlyViewed]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-accent">
            <span className="h-px w-6 bg-amber-accent" />
            Specimen Catalogue
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-silver sm:text-4xl">
            Explore Mechanical Systems
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-muted">
            Every specimen launches a dedicated interactive 3D environment with synchronized
            kinematics, exploded views, cross-sectional clipping, and digital twin telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-slate-muted">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-steel-border bg-gunmetal px-3 py-1.5">
            <Bookmark className="h-3.5 w-3.5 text-amber-accent" />
            {favorites.length} saved
          </span>
          <span className="rounded-lg border border-steel-border bg-gunmetal px-3 py-1.5">
            {filtered.length} / {ALL_SPECIMENS.length} shown
          </span>
        </div>
      </div>

      <ExploreFilters
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        motion={motion}
        onMotionChange={setMotion}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        labOnly={labOnly}
        onLabOnlyChange={setLabOnly}
        viewLayout={viewLayout}
        onViewLayoutChange={setViewLayout}
        resultCount={ALL_SPECIMENS.length}
      />

      {/* Recently Explored Strip */}
      {recentSpecimens.length > 0 && !query && category === 'all' && (
        <div className="mt-8 rounded-xl border border-steel-border bg-gunmetal/45 p-4">
          <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-slate-muted">
            <History className="h-3.5 w-3.5 text-cyan-accent" /> Recently Explored
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSpecimens.map(
              (s) =>
                s && (
                  <Link
                    key={s.slug}
                    href={`/specimen/${s.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-steel-border bg-obsidian px-3 py-1.5 text-xs text-silver transition hover:border-cyan-accent/50 hover:text-cyan-accent"
                  >
                    {s.name} <ArrowUpRight className="h-3 w-3" />
                  </Link>
                )
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {viewLayout === 'grid' ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <SpecimenCard key={s.slug} specimen={s} />
          ))}
        </div>
      ) : (
        <div className="mt-8 divide-y divide-steel-border overflow-hidden rounded-xl border border-steel-border bg-gunmetal/75">
          {filtered.map((s) => {
            const cat = CATEGORY_MAP[s.category];
            return (
              <Link
                key={s.slug}
                href={`/specimen/${s.slug}`}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-steel/70"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <span className="font-display text-base font-semibold text-silver">{s.name}</span>
                    <span className="font-mono text-[10px] text-slate-muted">{s.code}</span>
                  </div>
                  <p className="mt-0.5 pl-4 text-xs text-slate-muted">{s.subtitle}</p>
                </div>
                <div className="flex items-center gap-4 font-mono text-[11px] text-slate-muted">
                  <span className="capitalize">{s.difficulty}</span>
                  <span>{s.components.length} parts</span>
                  <span className="text-amber-accent">Launch 3D →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="mt-12 rounded-2xl border border-dashed border-steel-border p-12 text-center">
          <p className="text-sm text-silver">No specimens match your current filter selection.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setMotion('all');
              setDifficulty('all');
              setLabOnly(false);
            }}
            className="mt-3 rounded-lg border border-amber-accent/40 bg-amber-accent/10 px-4 py-2 font-mono text-xs text-amber-accent hover:bg-amber-accent/20"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
