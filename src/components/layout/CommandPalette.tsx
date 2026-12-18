'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, FlaskConical, BookOpen, Network, X } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import { filterSpecimens } from '@/data/specimens';
import { CATEGORY_MAP } from '@/data/categories';

export function CommandPalette() {
  const router = useRouter();
  const open = useViewerStore((s) => s.commandPaletteOpen);
  const setOpen = useViewerStore((s) => s.setCommandPaletteOpen);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, setOpen]);

  const results = useMemo(() => filterSpecimens({ query }).slice(0, 8), [query]);

  if (!open) return null;

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global mechanical search"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-steel-border bg-gunmetal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-steel-border px-4 py-3">
          <Search className="h-4 w-4 text-cyan-accent" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search specimens, components, principles (e.g. crankshaft, Willis, Pascal)..."
            className="w-full bg-transparent text-sm text-silver placeholder:text-slate-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-slate-muted hover:text-silver"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          <div className="px-2 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
            Mechanical Specimens ({results.length})
          </div>
          {results.map((s) => {
            const cat = CATEGORY_MAP[s.category];
            return (
              <button
                key={s.slug}
                type="button"
                onClick={() => navigate(`/specimen/${s.slug}`)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition hover:bg-steel"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <span className="text-sm font-medium text-silver">{s.name}</span>
                    <span className="font-mono text-[10px] text-slate-muted">{s.code}</span>
                  </div>
                  <div className="mt-0.5 pl-4 text-xs text-slate-muted">{s.subtitle}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-muted" />
              </button>
            );
          })}

          {results.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-slate-muted">
              No mechanisms matched &ldquo;{query}&rdquo;. Try &ldquo;gear&rdquo;, &ldquo;engine&rdquo;, &ldquo;fluid&rdquo;, or &ldquo;bearing&rdquo;.
            </div>
          )}

          <div className="mt-2 border-t border-steel-border pt-2">
            <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
              Quick Jump
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1">
              <button
                type="button"
                onClick={() => navigate('/lab')}
                className="flex items-center gap-2 rounded-lg border border-steel-border px-2.5 py-2 text-xs text-slate-muted hover:border-amber-accent/40 hover:text-amber-accent"
              >
                <FlaskConical className="h-3.5 w-3.5" /> Engineering Lab
              </button>
              <button
                type="button"
                onClick={() => navigate('/learn')}
                className="flex items-center gap-2 rounded-lg border border-steel-border px-2.5 py-2 text-xs text-slate-muted hover:border-cyan-accent/40 hover:text-cyan-accent"
              >
                <BookOpen className="h-3.5 w-3.5" /> Learn Mode
              </button>
              <button
                type="button"
                onClick={() => navigate('/discover')}
                className="flex items-center gap-2 rounded-lg border border-steel-border px-2.5 py-2 text-xs text-slate-muted hover:border-emerald-accent/40 hover:text-emerald-accent"
              >
                <Network className="h-3.5 w-3.5" /> Knowledge Graph
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
