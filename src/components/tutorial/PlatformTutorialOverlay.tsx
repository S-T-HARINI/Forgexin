'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Compass,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { TUTORIAL_STEPS } from '@/data/tutorial';
import { useViewerStore } from '@/store/useViewerStore';
import { useUserStore } from '@/store/useUserStore';
import { cn } from '@/lib/utils/engineering';

export function PlatformTutorialOverlay() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);

  const tutorialOpen = useViewerStore((s) => s.tutorialOpen);
  const tutorialMode = useViewerStore((s) => s.tutorialMode);
  const stepIndex = useViewerStore((s) => s.tutorialStepIndex);
  const openTutorial = useViewerStore((s) => s.openTutorial);
  const closeTutorial = useViewerStore((s) => s.closeTutorial);
  const setTutorialMode = useViewerStore((s) => s.setTutorialMode);
  const setTutorialStepIndex = useViewerStore((s) => s.setTutorialStepIndex);

  const completedSteps = useUserStore((s) => s.completedTutorialSteps);
  const tutorialCompleted = useUserStore((s) => s.tutorialCompleted);
  const tutorialBannerDismissed = useUserStore((s) => s.tutorialBannerDismissed);
  const markTutorialStepDone = useUserStore((s) => s.markTutorialStepDone);
  const completeTutorial = useUserStore((s) => s.completeTutorial);
  const dismissTutorialBanner = useUserStore((s) => s.dismissTutorialBanner);
  const resetTutorial = useUserStore((s) => s.resetTutorial);

  useEffect(() => {
    setHydrated(true);
  }, []);

  // Keyboard shortcuts: '?' toggles tutorial, 'Escape' closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const typing =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable;

      if (e.key === 'Escape' && tutorialOpen) {
        closeTutorial();
        return;
      }

      if (!typing && e.key === '?') {
        e.preventDefault();
        if (tutorialOpen) closeTutorial();
        else openTutorial(stepIndex, 'modal');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tutorialOpen, stepIndex, openTutorial, closeTutorial]);

  if (!hydrated) return null;

  const step = TUTORIAL_STEPS[stepIndex] ?? TUTORIAL_STEPS[0];
  const isDone = completedSteps.includes(step.id);
  const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
  const pct = Math.round((completedSteps.length / TUTORIAL_STEPS.length) * 100);

  const handleNext = () => {
    markTutorialStepDone(step.id);
    if (isLast) {
      completeTutorial();
      closeTutorial();
    } else {
      setTutorialStepIndex(stepIndex + 1);
    }
  };

  const handlePrev = () => {
    setTutorialStepIndex(Math.max(0, stepIndex - 1));
  };

  const handleTryLive = () => {
    markTutorialStepDone(step.id);
    setTutorialMode('docked');
    router.push(step.liveHref);
  };

  // Subtle first-visit welcome pill (bottom-left)
  if (!tutorialOpen) {
    if (tutorialCompleted || tutorialBannerDismissed) return null;
    return (
      <div className="fixed bottom-4 left-4 z-40 flex max-w-sm items-center gap-3 rounded-2xl border border-amber-accent/45 bg-gunmetal/95 p-3.5 shadow-2xl backdrop-blur-xl">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-accent/40 bg-amber-accent/15 text-amber-accent">
          <Compass className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-display text-xs font-semibold text-silver">
            New to FORGEXIN?
          </div>
          <p className="mt-0.5 text-[11px] text-slate-muted">
            Take the 2-minute interactive 3D walkthrough or try the sandbox.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => openTutorial(0, 'modal')}
              className="rounded-lg bg-amber-accent px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-obsidian transition hover:bg-amber-deep"
            >
              Start Tutorial
            </button>
            <Link
              href="/tutorial"
              onClick={dismissTutorialBanner}
              className="rounded-lg border border-steel-border bg-obsidian px-2.5 py-1 font-mono text-[10px] uppercase text-cyan-accent hover:border-cyan-accent/50"
            >
              3D Sandbox
            </Link>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissTutorialBanner}
          className="self-start rounded p-1 text-slate-muted hover:text-silver"
          aria-label="Dismiss tutorial welcome banner"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  // Docked Live Guide Mode (stays out of the way while interacting with 3D!)
  if (tutorialMode === 'docked') {
    return (
      <div
        className="fixed right-4 bottom-4 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-steel-hover bg-gunmetal/95 p-4 shadow-2xl backdrop-blur-xl"
        role="region"
        aria-label="Docked interactive tutorial guide"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-amber-accent">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: step.accentColor }}
            />
            Live Guide • {stepIndex + 1} / {TUTORIAL_STEPS.length}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTutorialMode('modal')}
              className="rounded p-1 text-slate-muted hover:bg-steel hover:text-silver"
              title="Expand tutorial"
              aria-label="Expand tutorial modal"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={closeTutorial}
              className="rounded p-1 text-slate-muted hover:bg-steel hover:text-silver"
              aria-label="Close tutorial"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <h3 className="mt-2 font-display text-sm font-semibold text-silver">{step.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-muted">{step.dockPrompt}</p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-steel-border pt-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-steel-border bg-obsidian px-2.5 py-1.5 font-mono text-[10px] text-silver disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>

          <button
            type="button"
            onClick={() => router.push(step.liveHref)}
            className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-accent hover:underline"
          >
            Open Page <ArrowUpRight className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-accent px-3 py-1.5 font-mono text-[10px] font-semibold text-obsidian hover:bg-amber-deep"
          >
            {isLast ? 'Finish' : 'Next'}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Full Interactive Modal Walkthrough Mode
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={closeTutorial}
      role="dialog"
      aria-modal="true"
      aria-label="FORGEXIN interactive platform tutorial"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-steel-border bg-obsidian shadow-2xl md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Chapter Sidebar */}
        <aside className="flex flex-col border-b border-steel-border bg-gunmetal/90 md:w-64 md:border-r md:border-b-0">
          <div className="border-b border-steel-border p-4">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-accent">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Guide
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-muted">
              <span>Progress</span>
              <span className="text-emerald-accent">{pct}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-steel">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-accent to-emerald-accent transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex gap-1 overflow-x-auto p-2 md:flex-1 md:flex-col md:overflow-y-auto">
            {TUTORIAL_STEPS.map((s, idx) => {
              const active = idx === stepIndex;
              const done = completedSteps.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTutorialStepIndex(idx)}
                  className={cn(
                    'flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition md:w-full',
                    active
                      ? 'bg-steel text-amber-accent font-medium'
                      : 'text-slate-muted hover:bg-steel/50 hover:text-silver'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: s.accentColor }}
                    />
                    <span>{idx + 1}. {s.shortTitle}</span>
                  </span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-accent" />}
                </button>
              );
            })}
          </div>

          <div className="hidden items-center justify-between border-t border-steel-border p-3 md:flex">
            <Link
              href="/tutorial"
              onClick={closeTutorial}
              className="font-mono text-[10px] uppercase tracking-wider text-cyan-accent hover:underline"
            >
              Open 3D Sandbox →
            </Link>
            <button
              type="button"
              onClick={() => {
                resetTutorial();
                setTutorialStepIndex(0);
              }}
              className="rounded p-1 text-slate-muted hover:text-silver"
              title="Reset tutorial progress"
              aria-label="Reset tutorial progress"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>

        {/* Right Step Detail */}
        <div className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex items-center justify-between border-b border-steel-border px-6 py-4">
            <span
              className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
              style={{
                borderColor: `${step.accentColor}45`,
                backgroundColor: `${step.accentColor}14`,
                color: step.accentColor,
              }}
            >
              Chapter {stepIndex + 1} of {TUTORIAL_STEPS.length} • {step.category}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTutorialMode('docked')}
                className="inline-flex items-center gap-1 rounded-lg border border-steel-border bg-gunmetal px-2.5 py-1 font-mono text-[10px] uppercase text-slate-muted hover:text-silver"
                title="Dock guide to corner"
              >
                <Minimize2 className="h-3 w-3" /> Dock
              </button>
              <button
                type="button"
                onClick={closeTutorial}
                className="rounded-lg p-1.5 text-slate-muted hover:bg-steel hover:text-silver"
                aria-label="Close tutorial modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-5 p-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-silver">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-muted">{step.summary}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {step.keycaps.map((k) => (
                <kbd
                  key={k}
                  className="rounded-md border border-steel-hover bg-gunmetal px-2.5 py-1 font-mono text-[11px] text-silver"
                >
                  {k}
                </kbd>
              ))}
            </div>

            <div className="rounded-xl border border-steel-border bg-gunmetal/75 p-4">
              <div className="mb-2.5 font-mono text-[10px] uppercase tracking-widest text-cyan-accent">
                How to Use It
              </div>
              <ol className="space-y-2.5 text-xs leading-relaxed text-silver/90">
                {step.instructions.map((line, i) => (
                  <li key={line} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-steel font-mono text-[10px] text-amber-accent">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{line}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-emerald-accent/30 bg-emerald-accent/8 px-4 py-3 text-xs leading-relaxed text-emerald-accent">
              <strong className="font-mono text-[10px] uppercase tracking-wider">Pro Tip:</strong>{' '}
              <span className="text-silver/90">{step.proTip}</span>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-steel-border bg-gunmetal/80 px-6 py-4">
            <button
              type="button"
              onClick={handlePrev}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-steel-border bg-obsidian px-4 py-2 text-xs font-medium text-silver transition hover:border-steel-hover disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTryLive}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-accent/45 bg-cyan-accent/12 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-cyan-accent transition hover:bg-cyan-accent/20"
              >
                <Play className="h-3.5 w-3.5" /> {step.liveLabel}
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-accent px-5 py-2 text-xs font-semibold text-obsidian transition hover:bg-amber-deep"
              >
                {isLast ? 'Complete Tutorial' : isDone ? 'Next Chapter' : 'Mark Done & Next'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
