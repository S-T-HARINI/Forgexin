'use client';

import Link from 'next/link';
import { Bookmark, History, Wrench, Trash2, ArrowUpRight } from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { getSpecimenBySlug } from '@/data/specimens';
import { SpecimenCard } from '@/components/catalog/SpecimenCard';

export function CollectionsPanel() {
  const favorites = useUserStore((s) => s.favorites);
  const recentlyViewed = useUserStore((s) => s.recentlyViewed);
  const completedAssemblies = useUserStore((s) => s.completedAssemblies);
  const clearHistory = useUserStore((s) => s.clearHistory);

  const favItems = favorites.map(getSpecimenBySlug).filter((s) => Boolean(s));
  const recentItems = recentlyViewed.map(getSpecimenBySlug).filter((s) => Boolean(s));

  return (
    <div className="space-y-8">
      {/* Favorites */}
      <section>
        <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-accent">
          <Bookmark className="h-4 w-4" /> Saved Personal Collection ({favItems.length})
        </div>
        {favItems.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favItems.map((s) => s && <SpecimenCard key={s.slug} specimen={s} compact />)}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-steel-border p-8 text-center text-xs text-slate-muted">
            Bookmark any specimen across FORGEXIN to build your personal engineering reference shelf.
          </div>
        )}
      </section>

      {/* Completed Virtual Assemblies */}
      <section>
        <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-accent">
          <Wrench className="h-4 w-4" /> Completed Virtual Assemblies ({completedAssemblies.length})
        </div>
        <div className="flex flex-wrap gap-2">
          {completedAssemblies.length > 0 ? (
            completedAssemblies.map((slug) => {
              const s = getSpecimenBySlug(slug);
              return s ? (
                <Link
                  key={slug}
                  href={`/specimen/${slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-accent/40 bg-emerald-accent/10 px-3 py-1.5 font-mono text-xs text-emerald-accent"
                >
                  {s.name} <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              ) : null;
            })
          ) : (
            <p className="text-xs text-slate-muted">
              Open any specimen and switch to the <strong>Build</strong> tab to complete your first Virtual Assembly Workshop.
            </p>
          )}
        </div>
      </section>

      {/* Recent History */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-accent">
            <History className="h-4 w-4" /> Recently Explored ({recentItems.length})
          </span>
          {recentItems.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-slate-muted hover:text-crimson-accent"
            >
              <Trash2 className="h-3 w-3" /> Clear History
            </button>
          )}
        </div>
        {recentItems.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {recentItems.map(
              (s) =>
                s && (
                  <Link
                    key={s.slug}
                    href={`/specimen/${s.slug}`}
                    className="rounded-lg border border-steel-border bg-gunmetal px-3 py-2 text-xs text-silver hover:border-cyan-accent/50"
                  >
                    {s.name}
                  </Link>
                )
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-muted">Your recently inspected 3D specimens will appear here automatically.</p>
        )}
      </section>
    </div>
  );
}
