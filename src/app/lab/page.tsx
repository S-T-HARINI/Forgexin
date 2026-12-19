import { Suspense } from 'react';
import type { Metadata } from 'next';
import { EngineeringLabClient } from '@/components/lab/EngineeringLabClient';

export const metadata: Metadata = {
  title: 'Engineering Lab — FORGEXIN',
  description:
    'Parametric 3D mechanical experimentation benches for gears, engines, four-bar linkages, springs, governors, and A/B comparisons.',
};

export default function LabPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 font-mono text-xs text-slate-muted">
          Initializing engineering simulation benches...
        </div>
      }
    >
      <EngineeringLabClient />
    </Suspense>
  );
}
