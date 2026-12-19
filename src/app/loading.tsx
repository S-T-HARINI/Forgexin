import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <Loader2 className="h-7 w-7 animate-spin text-amber-accent" />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-slate-muted">
        Loading Engineering Workspace...
      </span>
    </div>
  );
}
