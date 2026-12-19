import Link from 'next/link';
import { Cog } from 'lucide-react';
import { ALL_SPECIMENS, TOTAL_COMPONENT_COUNT } from '@/data/specimens';
import { CATEGORIES } from '@/data/categories';

export function Footer() {
  return (
    <footer className="border-t border-steel-border bg-obsidian">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <Cog className="h-5 w-5 text-amber-accent" />
            <span className="font-display text-base font-bold tracking-[0.14em] text-silver">
              FORGEXIN
            </span>
          </div>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-muted">
            The Interactive Universe of Mechanical Engineering. Every component is explorable.
            Every mechanism is understandable. Every movement is grounded in engineering
            mathematics.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-accent/30 bg-emerald-accent/10 px-2.5 py-1 text-emerald-accent">
              <span className="h-1.5 w-1.5 animate-telemetry-pulse rounded-full bg-emerald-accent" />
              3D Kernel Online
            </span>
            <span className="rounded-full border border-steel-border px-2.5 py-1">
              {ALL_SPECIMENS.length} Specimens
            </span>
            <span className="rounded-full border border-steel-border px-2.5 py-1">
              {CATEGORIES.length} Domains
            </span>
            <span className="rounded-full border border-steel-border px-2.5 py-1">
              {TOTAL_COMPONENT_COUNT} Parts
            </span>
          </div>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-widest text-silver">Platform</h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-muted">
            <li><Link href="/explore" className="hover:text-amber-accent">Specimen Catalogue</Link></li>
            <li><Link href="/lab" className="hover:text-amber-accent">Engineering Lab</Link></li>
            <li><Link href="/learn" className="hover:text-amber-accent">Advanced Learning</Link></li>
            <li><Link href="/tutorial" className="hover:text-amber-accent">Interactive Tutorial</Link></li>
            <li><Link href="/discover" className="hover:text-amber-accent">Knowledge Graph</Link></li>
            <li><Link href="/about" className="hover:text-amber-accent">Mission & Architecture</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-widest text-silver">Featured</h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-muted">
            <li><Link href="/specimen/planetary-gearbox" className="hover:text-cyan-accent">Planetary Gearbox</Link></li>
            <li><Link href="/specimen/four-stroke-ic-engine" className="hover:text-cyan-accent">4-Stroke IC Engine</Link></li>
            <li><Link href="/specimen/spur-gear-train" className="hover:text-cyan-accent">Involute Spur Gears</Link></li>
            <li><Link href="/specimen/watt-flyball-governor" className="hover:text-cyan-accent">Watt Flyball Governor</Link></li>
            <li><Link href="/specimen/swiss-escapement" className="hover:text-cyan-accent">Swiss Watch Escapement</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-steel-border/60 py-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted">
        FORGEXIN — Where Engineering Comes to Life
      </div>
    </footer>
  );
}
