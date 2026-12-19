'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Sigma, Target, Trophy, CheckCircle2, ArrowUpRight, BookMarked } from 'lucide-react';
import { GLOSSARY, LESSONS } from '@/data/curriculum';
import { FormulaExplorer } from './FormulaExplorer';
import { ComponentIdChallenge } from './ComponentIdChallenge';
import { KnowledgeQuiz } from './KnowledgeQuiz';
import { useUserStore } from '@/store/useUserStore';
import { cn } from '@/lib/utils/engineering';

type LearnTab = 'lessons' | 'formulas' | 'identify' | 'quiz' | 'glossary';

export function LearnHubClient() {
  const [tab, setTab] = useState<LearnTab>('lessons');
  const completedLessons = useUserStore((s) => s.completedLessons);
  const markLessonCompleted = useUserStore((s) => s.markLessonCompleted);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-accent">
            <span className="h-px w-6 bg-amber-accent" />
            Advanced Learning Mode
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-silver sm:text-4xl">
            Master Mechanical Principles
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-muted">
            Progress from fundamentals to precision kinematics through guided 3D lessons, live
            formula calculators, component identification drills, and graded assessments.
          </p>
        </div>
        <div className="rounded-xl border border-steel-border bg-gunmetal px-4 py-2 font-mono text-xs text-slate-muted">
          Lessons Completed:{' '}
          <span className="text-emerald-accent">
            {completedLessons.length} / {LESSONS.length}
          </span>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'lessons', label: 'Interactive Lessons', icon: BookOpen },
          { id: 'formulas', label: 'Formula Lab', icon: Sigma },
          { id: 'identify', label: 'ID Challenge', icon: Target },
          { id: 'quiz', label: 'Assessment Quiz', icon: Trophy },
          { id: 'glossary', label: 'Glossary', icon: BookMarked },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as LearnTab)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition',
                tab === item.id
                  ? 'border-amber-accent bg-amber-accent text-obsidian font-semibold'
                  : 'border-steel-border bg-gunmetal text-slate-muted hover:text-silver'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'lessons' && (
        <div className="grid gap-5 md:grid-cols-2">
          {LESSONS.map((lesson) => {
            const done = completedLessons.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className="flex flex-col justify-between rounded-2xl border border-steel-border bg-gunmetal p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
                    <span className="text-cyan-accent">{lesson.difficulty} • {lesson.durationMin} min</span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-emerald-accent">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-silver">{lesson.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">{lesson.summary}</p>
                  <div className="mt-3 rounded-lg border border-cyan-accent/25 bg-obsidian px-3 py-2 font-mono text-xs text-cyan-accent">
                    {lesson.keyFormula}
                  </div>
                  <div className="mt-4 space-y-3">
                    {lesson.contentSections.map((sec) => (
                      <div key={sec.heading}>
                        <h3 className="text-xs font-semibold text-silver">{sec.heading}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-muted">{sec.body}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-steel-border pt-4">
                  <button
                    type="button"
                    onClick={() => markLessonCompleted(lesson.id)}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider',
                      done
                        ? 'border-emerald-accent/40 bg-emerald-accent/10 text-emerald-accent'
                        : 'border-amber-accent/40 bg-amber-accent/10 text-amber-accent hover:bg-amber-accent/20'
                    )}
                  >
                    {done ? 'Mastered' : 'Mark Complete'}
                  </button>
                  <Link
                    href={`/specimen/${lesson.linkedSpecimenSlug}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-steel px-3 py-1.5 font-mono text-[10px] uppercase text-silver hover:text-amber-accent"
                  >
                    Open 3D Specimen <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'formulas' && <FormulaExplorer />}
      {tab === 'identify' && <ComponentIdChallenge />}
      {tab === 'quiz' && <KnowledgeQuiz />}
      {tab === 'glossary' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="rounded-xl border border-steel-border bg-gunmetal p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-silver">{g.term}</h3>
                {g.symbol && <span className="font-mono text-xs text-cyan-accent">{g.symbol}</span>}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">{g.definition}</p>
              {g.relatedSlug && (
                <Link
                  href={`/specimen/${g.relatedSlug}`}
                  className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] text-amber-accent hover:underline"
                >
                  See in 3D <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
