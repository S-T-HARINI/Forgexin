'use client';

import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md rounded-2xl border border-crimson-accent/40 bg-gunmetal p-8 text-center">
        <AlertTriangle className="mx-auto h-9 w-9 text-crimson-accent" />
        <h2 className="mt-3 font-display text-xl font-bold text-silver">
          Simulation Workspace Error
        </h2>
        <p className="mt-2 text-xs text-slate-muted">
          {error.message || 'An unexpected error occurred while rendering this module.'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-accent px-4 py-2 text-xs font-semibold text-obsidian"
        >
          <RotateCcw className="h-4 w-4" /> Retry Workspace
        </button>
      </div>
    </div>
  );
}
