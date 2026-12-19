'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Cog, Search, Sparkles, HelpCircle, Menu, X } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import { cn } from '@/lib/utils/engineering';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/explore', label: 'Explore' },
  { href: '/lab', label: 'Lab' },
  { href: '/learn', label: 'Learn' },
  { href: '/tutorial', label: 'Tutorial' },
  { href: '/discover', label: 'Discover' },
  { href: '/about', label: 'About' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleCommandPalette = useViewerStore((s) => s.toggleCommandPalette);
  const toggleAssistant = useViewerStore((s) => s.toggleAssistant);
  const openTutorial = useViewerStore((s) => s.openTutorial);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleCommandPalette]);

  return (
    <header className="sticky top-0 z-40 border-b border-steel-border bg-obsidian/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-accent/40 bg-amber-accent/10 text-amber-accent transition group-hover:bg-amber-accent/20">
            <Cog className="h-5 w-5 transition-transform duration-700 group-hover:rotate-90" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-bold tracking-[0.14em] text-silver">
              FORGEXIN
            </span>
            <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-muted">
              Mechanical Universe
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href) ||
                  (item.href === '/explore' && pathname.startsWith('/specimen'));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm font-medium transition',
                  active
                    ? 'bg-steel text-amber-accent'
                    : 'text-slate-muted hover:bg-steel/60 hover:text-silver'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleCommandPalette}
            className="flex items-center gap-2 rounded-lg border border-steel-border bg-gunmetal px-3 py-1.5 text-xs text-slate-muted transition hover:border-steel-hover hover:text-silver"
            aria-label="Open global mechanical search"
          >
            <Search className="h-3.5 w-3.5 text-cyan-accent" />
            <span className="hidden sm:inline">Search mechanisms</span>
            <kbd className="hidden rounded border border-steel-border bg-obsidian px-1.5 py-0.5 font-mono text-[10px] sm:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => openTutorial(undefined, 'modal')}
            className="flex items-center gap-1 rounded-lg border border-steel-border bg-gunmetal px-2.5 py-1.5 text-xs text-slate-muted transition hover:border-cyan-accent/50 hover:text-cyan-accent"
            title="Open interactive tutorial (?)"
            aria-label="Open interactive platform tutorial"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Guide</span>
          </button>

          <button
            type="button"
            onClick={toggleAssistant}
            className="flex items-center gap-1.5 rounded-lg border border-amber-accent/40 bg-amber-accent/10 px-3 py-1.5 text-xs font-medium text-amber-accent transition hover:bg-amber-accent/20"
            aria-label="Open AI Engineering Assistant"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">AI Engineer</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-steel-border p-1.5 text-slate-muted hover:text-silver md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav className="border-t border-steel-border bg-gunmetal px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium',
                  pathname === item.href
                    ? 'bg-steel text-amber-accent'
                    : 'text-slate-muted hover:text-silver'
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
