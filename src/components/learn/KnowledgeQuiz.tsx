'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';
import { QUIZ_QUESTIONS } from '@/data/curriculum';
import { useUserStore } from '@/store/useUserStore';

export function KnowledgeQuiz() {
  const quizScores = useUserStore((s) => s.quizScores);
  const recordQuizScore = useUserStore((s) => s.recordQuizScore);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const pct = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
  const bestPct = quizScores['core-mechanics'] ?? 0;

  const submit = () => {
    setSubmitted(true);
    recordQuizScore('core-mechanics', pct);
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-steel-border bg-gunmetal px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-xs text-silver">
          <Trophy className="h-4 w-4 text-amber-accent" />
          Core Mechanical Engineering Assessment
        </div>
        <div className="font-mono text-xs text-slate-muted">
          Best Mastery: <span className="text-emerald-accent">{bestPct}%</span>
        </div>
      </div>

      {QUIZ_QUESTIONS.map((q, idx) => {
        const picked = answers[q.id];
        return (
          <div key={q.id} className="rounded-xl border border-steel-border bg-gunmetal p-5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-silver">
                <span className="mr-2 font-mono text-amber-accent">Q{idx + 1}.</span>
                {q.question}
              </h3>
              <span className="rounded border border-steel-border px-2 py-0.5 font-mono text-[9px] uppercase text-slate-muted">
                {q.difficulty}
              </span>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, oIdx) => {
                const isSelected = picked === oIdx;
                const isRight = oIdx === q.correctIndex;
                let cls = 'border-steel-border bg-obsidian text-silver hover:border-steel-hover';
                if (submitted) {
                  if (isRight) cls = 'border-emerald-accent bg-emerald-accent/15 text-emerald-accent';
                  else if (isSelected) cls = 'border-crimson-accent bg-crimson-accent/15 text-crimson-accent';
                } else if (isSelected) {
                  cls = 'border-amber-accent bg-amber-accent/15 text-amber-accent';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs transition ${cls}`}
                  >
                    <span>{opt}</span>
                    {submitted && isRight && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                    {submitted && isSelected && !isRight && <XCircle className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <p className="mt-3 rounded-lg border border-steel-border/80 bg-obsidian/70 p-2.5 text-xs text-slate-muted">
                <strong className="text-cyan-accent">Explanation:</strong> {q.explanation}
              </p>
            )}
          </div>
        );
      })}

      <div className="flex items-center justify-between rounded-xl border border-steel-border bg-gunmetal p-4">
        {submitted ? (
          <>
            <div className="font-mono text-sm text-silver">
              Score: <span className="text-emerald-accent">{correctCount} / {QUIZ_QUESTIONS.length}</span> ({pct}%)
            </div>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-accent/50 bg-amber-accent/15 px-4 py-2 font-mono text-xs text-amber-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake Assessment
            </button>
          </>
        ) : (
          <>
            <span className="font-mono text-xs text-slate-muted">
              Answered {Object.keys(answers).length} / {QUIZ_QUESTIONS.length}
            </span>
            <button
              type="button"
              onClick={submit}
              className="rounded-lg bg-amber-accent px-5 py-2 font-mono text-xs font-semibold uppercase text-obsidian"
            >
              Grade Quiz
            </button>
          </>
        )}
      </div>
    </div>
  );
}
