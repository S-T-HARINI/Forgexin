'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Compass,
  Keyboard,
  Play,
  RotateCcw,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { DynamicSpecimenViewport } from '@/components/three/DynamicSpecimenViewport';
import { PlanetaryGearboxModel } from '@/components/three/specimens/PlanetaryGearboxModel';
import { ViewportToolbar } from '@/components/viewer/ViewportToolbar';
import { MotionControlBar } from '@/components/viewer/MotionControlBar';
import { ExplodeAndSectionControls } from '@/components/viewer/ExplodeAndSectionControls';
import { KEYBOARD_SHORTCUTS, LEARNING_TRACKS, TUTORIAL_STEPS } from '@/data/tutorial';
import { getSpecimenBySlug } from '@/data/specimens';
import { useViewerStore } from '@/store/useViewerStore';
import { useUserStore } from '@/store/useUserStore';
import { cn } from '@/lib/utils/engineering';

export function TutorialSandboxClient() {
  const sandboxSpecimen = getSpecimenBySlug('planetary-gearbox')!;

  const initForSpecimen = useViewerStore((s) => s.initForSpecimen);
  const resetViewer = useViewerStore((s) => s.resetViewer);
  const openTutorial = useViewerStore((s) => s.openTutorial);

  const selectedPartId = useViewerStore((s) => s.selectedPartId);
  const explodeFactor = useViewerStore((s) => s.explodeFactor);
  const viewMode = useViewerStore((s) => s.viewMode);
  const playing = useViewerStore((s) => s.playing);
  const manualPhaseMode = useViewerStore((s) => s.manualPhaseMode);
  const showVectors = useViewerStore((s) => s.showVectors);

  const completedChapters = useUserStore((s) => s.completedTutorialSteps);
  const resetTutorial = useUserStore((s) => s.resetTutorial);

  useEffect(() => {
    initForSpecimen({ rpm: 36, cameraPreset: 'iso' });
  }, [initForSpecimen]);

  const tasks = [
    {
      id: 'select-part',
      title: 'Click any gear part in the 3D scene',
      hint: 'Try clicking the amber Sun Gear or bronze Planets to highlight and inspect.',
      done: selectedPartId !== null,
    },
    {
      id: 'explode-assembly',
      title: 'Explode the assembly past 35%',
      hint: 'Drag the Explode slider in the bottom HUD to separate coaxial layers.',
      done: explodeFactor >= 0.35,
    },
    {
      id: 'cutaway-view',
      title: 'Activate Cutaway or X-Ray mode',
      hint: 'Click Cutaway or X-Ray in the top toolbar to see inside the ring gear.',
      done: viewMode === 'section' || viewMode === 'xray',
    },
    {
      id: 'motion-control',
      title: 'Pause motion or scrub the Phase angle',
      hint: 'Press Spacebar or drag the cyan Phase slider (0°–360°).',
      done: !playing || manualPhaseMode,
    },
    {
      id: 'force-vectors',
      title: 'Toggle 3D Force & Torque Vectors',
      hint: 'Click the Vectors button in the Motion bar to reveal torque rings.',
      done: showVectors,
    },
  ];

  const completedTaskCount = tasks.filter((t) => t.done).length;
  const allTasksDone = completedTaskCount === tasks.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-accent">
            <span className="h-px w-6 bg-amber-accent" />
            Interactive Onboarding
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-silver sm:text-4xl">
            FORGEXIN Interactive Tutorial
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-muted">
            Learn every 3D camera control, kinematic tool, exploded cutaway, and diagnostic lab
            feature by completing the live sandbox checklist or launching the 8-chapter guide.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openTutorial(0, 'modal')}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-accent px-4 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-amber-deep"
          >
            <Compass className="h-4 w-4" />
            Launch 8-Chapter Walkthrough
          </button>
          <button
            type="button"
            onClick={resetViewer}
            className="inline-flex items-center gap-1.5 rounded-xl border border-steel-border bg-gunmetal px-3.5 py-2.5 text-xs font-medium text-silver hover:border-steel-hover"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Sandbox
          </button>
        </div>
      </div>

      {/* Live Hands-On 3D Mission */}
      <section className="mb-12 grid gap-6 lg:grid-cols-12">
        <div className="relative flex min-h-[440px] flex-col overflow-hidden rounded-2xl border border-steel-border bg-[#080b11] lg:col-span-8">
          <ViewportToolbar
            onOpenExport={() => openTutorial(7, 'modal')}
            onStartTour={() => openTutorial(0, 'docked')}
          />
          <div className="flex-1">
            <DynamicSpecimenViewport distanceScale={1.08} stageY={-2.25}>
              <PlanetaryGearboxModel interactive />
            </DynamicSpecimenViewport>
          </div>
          <div className="space-y-2 border-t border-steel-border/80 bg-gunmetal/70 p-3">
            <MotionControlBar specimen={sandboxSpecimen} />
            <ExplodeAndSectionControls />
          </div>
        </div>

        {/* Real-Time Skills Checklist */}
        <aside className="flex flex-col rounded-2xl border border-steel-border bg-gunmetal/80 p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-accent">
              <Sparkles className="h-3.5 w-3.5" /> Hands-On Practice
            </span>
            <span className="font-mono text-xs text-amber-accent">
              {completedTaskCount} / {tasks.length}
            </span>
          </div>
          <h2 className="mt-2 font-display text-lg font-semibold text-silver">
            Master the 3D Controls
          </h2>
          <p className="mt-1 text-xs text-slate-muted">
            Try each action directly on the live planetary gearbox — tasks auto-complete in real time.
          </p>

          <div className="mt-4 flex-1 space-y-2.5">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={cn(
                  'rounded-xl border p-3 transition',
                  task.done
                    ? 'border-emerald-accent/45 bg-emerald-accent/10'
                    : 'border-steel-border bg-obsidian/70'
                )}
              >
                <div className="flex items-start gap-2.5">
                  {task.done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-accent" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-muted" />
                  )}
                  <div>
                    <div
                      className={cn(
                        'text-xs font-semibold',
                        task.done ? 'text-emerald-accent' : 'text-silver'
                      )}
                    >
                      {task.title}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-muted">
                      {task.hint}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {allTasksDone && (
            <div className="mt-4 rounded-xl border border-emerald-accent/50 bg-emerald-accent/15 p-3 text-center">
              <div className="font-display text-sm font-bold text-emerald-accent">
                All 5 Controls Mastered!
              </div>
              <Link
                href="/specimen/four-stroke-ic-engine"
                className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-silver underline hover:text-amber-accent"
              >
                Inspect 4-Stroke Engine <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </aside>
      </section>

      {/* 8 Tutorial Chapters Grid */}
      <section className="mb-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-accent">
              Step-by-Step Curriculum
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-silver">
              8 Interactive Walkthrough Chapters
            </h2>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-slate-muted">
            <span>
              Completed:{' '}
              <span className="text-emerald-accent">
                {completedChapters.length} / {TUTORIAL_STEPS.length}
              </span>
            </span>
            {completedChapters.length > 0 && (
              <button
                type="button"
                onClick={resetTutorial}
                className="text-[10px] uppercase text-slate-muted hover:text-crimson-accent"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TUTORIAL_STEPS.map((s, idx) => {
            const done = completedChapters.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => openTutorial(idx, 'modal')}
                className="group flex flex-col justify-between rounded-xl border border-steel-border bg-gunmetal/80 p-4 text-left transition hover:border-amber-accent/45 hover:bg-steel/60"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider"
                      style={{
                        borderColor: `${s.accentColor}45`,
                        backgroundColor: `${s.accentColor}14`,
                        color: s.accentColor,
                      }}
                    >
                      Ch. {idx + 1} • {s.category}
                    </span>
                    {done && <CheckCircle2 className="h-4 w-4 text-emerald-accent" />}
                  </div>
                  <h3 className="mt-3 font-display text-sm font-semibold text-silver group-hover:text-amber-accent">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-muted">
                    {s.summary}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-cyan-accent">
                  <Play className="h-3 w-3" /> Launch Guide
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommended Learning Tracks */}
      <section className="mb-12">
        <h2 className="mb-5 font-display text-2xl font-bold text-silver">
          Recommended Learning Tracks
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {LEARNING_TRACKS.map((track) => (
            <div
              key={track.id}
              className="rounded-2xl border border-steel-border bg-gunmetal p-5"
            >
              <span
                className="font-mono text-[10px] uppercase tracking-wider"
                style={{ color: track.color }}
              >
                {track.audience}
              </span>
              <h3 className="mt-1.5 font-display text-lg font-bold text-silver">
                {track.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">
                {track.description}
              </p>
              <ul className="mt-4 space-y-2 border-t border-steel-border pt-3">
                {track.steps.map((st) => (
                  <li key={st.label}>
                    <Link
                      href={st.href}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs text-silver transition hover:bg-steel hover:text-amber-accent"
                    >
                      <span>{st.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Controls & Keyboard Shortcuts Reference */}
      <section className="overflow-hidden rounded-2xl border border-steel-border bg-gunmetal">
        <div className="flex items-center gap-2 border-b border-steel-border bg-obsidian px-5 py-3.5">
          <Keyboard className="h-4 w-4 text-amber-accent" />
          <h2 className="font-display text-base font-semibold text-silver">
            Controls & Keyboard Shortcuts
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-steel-border bg-obsidian/50 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
              <tr>
                <th className="px-5 py-2.5">Input / Shortcut</th>
                <th className="px-5 py-2.5">Action</th>
                <th className="px-5 py-2.5">Where</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-border/60">
              {KEYBOARD_SHORTCUTS.map((sc) => (
                <tr key={sc.keys}>
                  <td className="px-5 py-3">
                    <kbd className="rounded border border-steel-hover bg-obsidian px-2 py-1 font-mono text-[11px] text-amber-accent">
                      {sc.keys}
                    </kbd>
                  </td>
                  <td className="px-5 py-3 text-silver">{sc.action}</td>
                  <td className="px-5 py-3 font-mono text-[10px] text-slate-muted">
                    {sc.context}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
