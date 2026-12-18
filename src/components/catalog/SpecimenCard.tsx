'use client';

import Link from 'next/link';
import { ArrowUpRight, Bookmark, FlaskConical, Layers } from 'lucide-react';
import { CATEGORY_MAP } from '@/data/categories';
import { useUserStore } from '@/store/useUserStore';
import type { SpecimenRecord } from '@/types/specimen';
import { cn } from '@/lib/utils/engineering';

export function SpecimenCard({
  specimen,
  compact = false,
}: {
  specimen: SpecimenRecord;
  compact?: boolean;
}) {
  const cat = CATEGORY_MAP[specimen.category];
  const favorites = useUserStore((s) => s.favorites);
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);
  const isFav = favorites.includes(specimen.slug);

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-steel-border bg-gunmetal/80 p-5 transition duration-200 hover:border-amber-accent/45 hover:bg-steel/70">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
              style={{
                borderColor: `${cat.accentColor}40`,
                backgroundColor: `${cat.accentColor}12`,
                color: cat.accentColor,
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat.accentColor }} />
              {cat.shortName}
            </span>
            <span className="font-mono text-[10px] text-slate-muted">{specimen.code}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(specimen.slug);
            }}
            className={cn(
              'rounded-md p-1 transition',
              isFav ? 'text-amber-accent' : 'text-slate-muted hover:text-silver'
            )}
            aria-label={isFav ? `Remove ${specimen.name} from favorites` : `Save ${specimen.name} to favorites`}
          >
            <Bookmark className={cn('h-4 w-4', isFav && 'fill-amber-accent')} />
          </button>
        </div>

        <Link href={`/specimen/${specimen.slug}`} className="mt-3 block">
          <h3 className="font-display text-lg font-semibold text-silver transition group-hover:text-amber-accent">
            {specimen.name}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-cyan-accent/85">{specimen.subtitle}</p>
          {!compact && (
            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-muted">
              {specimen.summary}
            </p>
          )}
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-steel-border/70 pt-3">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-muted">
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3 w-3 text-slate-muted" />
            {specimen.components.length} parts
          </span>
          <span className="capitalize">• {specimen.difficulty}</span>
          {specimen.hasLabBench && (
            <span className="inline-flex items-center gap-1 text-emerald-accent">
              <FlaskConical className="h-3 w-3" /> Lab
            </span>
          )}
        </div>

        <Link
          href={`/specimen/${specimen.slug}`}
          className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-silver transition group-hover:text-amber-accent"
        >
          Inspect
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
