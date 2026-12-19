'use client';

import { useState } from 'react';
import { Network, Bookmark } from 'lucide-react';
import { KnowledgeGraphView } from './KnowledgeGraphView';
import { CollectionsPanel } from './CollectionsPanel';
import { cn } from '@/lib/utils/engineering';

export function DiscoverClient() {
  const [tab, setTab] = useState<'graph' | 'collections'>('graph');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-accent">
          <span className="h-px w-6 bg-amber-accent" />
          Intelligent Discovery
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-silver sm:text-4xl">
          Mechanical Knowledge Graph
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-muted">
          Explore the living web of engineering principles, shared components, and cross-domain
          mechanical relationships — alongside your saved personal collections.
        </p>
      </div>

      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('graph')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition',
            tab === 'graph'
              ? 'border-amber-accent bg-amber-accent text-obsidian font-semibold'
              : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
          )}
        >
          <Network className="h-3.5 w-3.5" /> Knowledge Graph
        </button>
        <button
          type="button"
          onClick={() => setTab('collections')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition',
            tab === 'collections'
              ? 'border-amber-accent bg-amber-accent text-obsidian font-semibold'
              : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
          )}
        >
          <Bookmark className="h-3.5 w-3.5" /> My Collections
        </button>
      </div>

      {tab === 'graph' ? <KnowledgeGraphView /> : <CollectionsPanel />}
    </div>
  );
}
