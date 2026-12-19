'use client';

import { useMemo, useState } from 'react';
import { Award, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { ALL_SPECIMENS } from '@/data/specimens';
import { useUserStore } from '@/store/useUserStore';

const CHALLENGE_POOL = ALL_SPECIMENS.flatMap((s) =>
  s.components.map((c) => ({
    specimenName: s.name,
    partName: c.name,
    role: c.role,
    material: c.material,
    functionDescription: c.functionDescription,
    slug: s.slug,
  }))
);

export function ComponentIdChallenge() {
  const highScore = useUserStore((s) => s.componentIdHighScore);
  const updateHighScore = useUserStore((s) => s.updateComponentIdHighScore);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [seed, setSeed] = useState(0);

  const totalRounds = 6;
  const finished = round >= totalRounds;

  const current = useMemo(() => {
    const idx = (round * 11 + seed * 7) % CHALLENGE_POOL.length;
    const target = CHALLENGE_POOL[idx];
    const distractors = CHALLENGE_POOL.filter((item) => item.partName !== target.partName)
      .slice((idx * 3) % 15, ((idx * 3) % 15) + 3)
      .map((d) => d.partName);
    const options = [target.partName, ...distractors].sort((a, b) => a.localeCompare(b));
    return { target, options };
  }, [round, seed]);

  const handleAnswer = (choice: string) => {
    if (selected) return;
    setSelected(choice);
    if (choice === current.target.partName) {
      const nextScore = score + 1;
      setScore(nextScore);
      updateHighScore(nextScore);
    }
  };

  const handleNext = () => {
    setSelected(null);
    setRound((r) => r + 1);
  };

  const restart = () => {
    setRound(0);
    setScore(0);
    setSelected(null);
    setSeed((s) => s + 1);
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-emerald-accent/40 bg-gunmetal p-8 text-center">
        <Award className="mx-auto h-10 w-10 text-amber-accent" />
        <h3 className="mt-3 font-display text-2xl font-bold text-silver">Challenge Complete</h3>
        <p className="mt-2 font-mono text-lg text-emerald-accent">
          Score: {score} / {totalRounds}
        </p>
        <p className="mt-1 font-mono text-xs text-slate-muted">Best Record: {highScore} / {totalRounds}</p>
        <button
          type="button"
          onClick={restart}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-accent px-5 py-2.5 text-sm font-semibold text-obsidian"
        >
          <RotateCcw className="h-4 w-4" /> Play Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-steel-border bg-gunmetal p-6">
      <div className="flex items-center justify-between font-mono text-xs text-slate-muted">
        <span>Component Identification • Round {round + 1}/{totalRounds}</span>
        <span className="text-amber-accent">Score: {score} (Best: {highScore})</span>
      </div>

      <div className="mt-4 rounded-xl border border-cyan-accent/30 bg-obsidian p-4">
        <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-accent">
          Inside: {current.target.specimenName}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-silver">
          &ldquo;{current.target.functionDescription}&rdquo;
        </p>
        <div className="mt-2 font-mono text-[10px] text-slate-muted">
          Role hint: {current.target.role} • Material: {current.target.material}
        </div>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {current.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = opt === current.target.partName;
          let cls = 'border-steel-border bg-obsidian text-silver hover:border-amber-accent/50';
          if (selected) {
            if (isCorrect) cls = 'border-emerald-accent bg-emerald-accent/15 text-emerald-accent';
            else if (isPicked) cls = 'border-crimson-accent bg-crimson-accent/15 text-crimson-accent';
            else cls = 'border-steel-border bg-obsidian/40 text-slate-muted opacity-50';
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleAnswer(opt)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium transition ${cls}`}
            >
              <span>{opt}</span>
              {selected && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {selected && isPicked && !isCorrect && <XCircle className="h-4 w-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="rounded-xl bg-amber-accent px-5 py-2 font-mono text-xs font-semibold uppercase text-obsidian"
          >
            {round === totalRounds - 1 ? 'See Results' : 'Next Component →'}
          </button>
        </div>
      )}
    </div>
  );
}
