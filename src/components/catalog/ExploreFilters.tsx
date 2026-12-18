'use client';

import { Search, SlidersHorizontal, FlaskConical, LayoutGrid, List } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import type { CategoryId, DifficultyLevel, MotionType } from '@/types/specimen';
import { cn } from '@/lib/utils/engineering';

export interface ExploreFiltersProps {
  query: string;
  onQueryChange: (q: string) => void;
  category: CategoryId | 'all';
  onCategoryChange: (c: CategoryId | 'all') => void;
  motion: MotionType | 'all';
  onMotionChange: (m: MotionType | 'all') => void;
  difficulty: DifficultyLevel | 'all';
  onDifficultyChange: (d: DifficultyLevel | 'all') => void;
  labOnly: boolean;
  onLabOnlyChange: (v: boolean) => void;
  viewLayout: 'grid' | 'list';
  onViewLayoutChange: (v: 'grid' | 'list') => void;
  resultCount: number;
}

export function ExploreFilters({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  motion,
  onMotionChange,
  difficulty,
  onDifficultyChange,
  labOnly,
  onLabOnlyChange,
  viewLayout,
  onViewLayoutChange,
  resultCount,
}: ExploreFiltersProps) {
  return (
    <div className="space-y-4">
      {/* Top Search & Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-cyan-accent" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Filter by name, component (piston, gear, cam), or engineering principle..."
            className="w-full rounded-xl border border-steel-border bg-gunmetal py-2.5 pr-4 pl-10 text-xs text-silver placeholder:text-slate-muted focus:border-amber-accent/60 focus:outline-none"
          />
        </div>

        <select
          value={motion}
          onChange={(e) => onMotionChange(e.target.value as MotionType | 'all')}
          className="rounded-xl border border-steel-border bg-gunmetal px-3 py-2.5 text-xs text-silver focus:border-amber-accent/60 focus:outline-none"
          aria-label="Filter by motion type"
        >
          <option value="all">All Motions</option>
          <option value="rotational">Rotational</option>
          <option value="linear">Linear</option>
          <option value="reciprocating">Reciprocating</option>
          <option value="oscillating">Oscillating</option>
          <option value="epicyclic">Epicyclic</option>
          <option value="coupled-fluid">Fluid-Coupled</option>
          <option value="articulated">Articulated</option>
        </select>

        <select
          value={difficulty}
          onChange={(e) => onDifficultyChange(e.target.value as DifficultyLevel | 'all')}
          className="rounded-xl border border-steel-border bg-gunmetal px-3 py-2.5 text-xs text-silver focus:border-amber-accent/60 focus:outline-none"
          aria-label="Filter by difficulty"
        >
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        <button
          type="button"
          onClick={() => onLabOnlyChange(!labOnly)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition',
            labOnly
              ? 'border-emerald-accent/60 bg-emerald-accent/15 text-emerald-accent'
              : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
          )}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Lab Enabled
        </button>

        <div className="flex overflow-hidden rounded-xl border border-steel-border bg-gunmetal">
          <button
            type="button"
            onClick={() => onViewLayoutChange('grid')}
            className={cn(
              'p-2.5 transition',
              viewLayout === 'grid' ? 'bg-steel text-amber-accent' : 'text-slate-muted hover:text-silver'
            )}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewLayoutChange('list')}
            className={cn(
              'p-2.5 transition',
              viewLayout === 'list' ? 'bg-steel text-amber-accent' : 'text-slate-muted hover:text-silver'
            )}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
          <SlidersHorizontal className="h-3 w-3" /> Domains:
        </span>
        <button
          type="button"
          onClick={() => onCategoryChange('all')}
          className={cn(
            'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition',
            category === 'all'
              ? 'border-amber-accent bg-amber-accent text-obsidian font-semibold'
              : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
          )}
        >
          All ({resultCount})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onCategoryChange(cat.id)}
            className={cn(
              'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition',
              category === cat.id
                ? 'font-semibold text-obsidian'
                : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
            )}
            style={
              category === cat.id
                ? { borderColor: cat.accentColor, backgroundColor: cat.accentColor }
                : undefined
            }
          >
            {cat.shortName}
          </button>
        ))}
      </div>
    </div>
  );
}
