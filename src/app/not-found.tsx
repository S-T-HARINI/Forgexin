import Link from 'next/link';
import { Compass, AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md rounded-2xl border border-steel-border bg-gunmetal p-8 text-center">
        <AlertCircle className="mx-auto h-9 w-9 text-amber-accent" />
        <h1 className="mt-3 font-display text-2xl font-bold text-silver">Specimen Not Found</h1>
        <p className="mt-2 text-xs text-slate-muted">
          The requested mechanical assembly or engineering module does not exist in this catalogue.
        </p>
        <Link
          href="/explore"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-accent px-5 py-2.5 text-xs font-semibold text-obsidian"
        >
          <Compass className="h-4 w-4" /> Browse All Specimens
        </Link>
      </div>
    </div>
  );
}
