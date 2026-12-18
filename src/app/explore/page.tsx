import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ExploreClient } from '@/components/catalog/ExploreClient';

export const metadata: Metadata = {
  title: 'Explore Mechanical Specimens — FORGEXIN',
  description:
    'Browse 20 interactive 3D mechanical engineering specimens across 9 domains with search, motion filters, and engineering intelligence.',
};

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 font-mono text-xs text-slate-muted">
          Loading mechanical catalogue...
        </div>
      }
    >
      <ExploreClient />
    </Suspense>
  );
}
