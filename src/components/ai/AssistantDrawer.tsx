'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, X, Send, ArrowUpRight, Sigma } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import { askEngineeringAssistant } from '@/lib/ai/engineeringAssistant';
import type { AssistantMessage } from '@/types/learning';

const SUGGESTIONS = [
  'Show me how a planetary gearbox works',
  'Explain the 4-stroke Otto cycle',
  'What is Grashof’s criterion?',
  'How does a Watt flyball governor regulate speed?',
];

export function AssistantDrawer() {
  const router = useRouter();
  const open = useViewerStore((s) => s.assistantOpen);
  const setOpen = useViewerStore((s) => s.setAssistantOpen);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      timestamp: 'Ready',
      content:
        'Welcome to the FORGEXIN Engineering Assistant. Ask me about any mechanism, formula, or principle — or tell me which 3D assembly you want to inspect.',
      actions: [
        { label: 'Inspect Planetary Gearbox', href: '/specimen/planetary-gearbox', type: 'specimen' },
        { label: 'Open Engineering Lab', href: '/lab', type: 'lab' },
      ],
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (!open) return null;

  const sendQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const reply = askEngineeringAssistant(trimmed);

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: trimmed, timestamp: now },
      {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        content: reply.content,
        referencedFormula: reply.referencedFormula,
        actions: reply.actions,
        timestamp: now,
      },
    ]);
    setInput('');
  };

  return (
    <aside
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-steel-border bg-obsidian/96 shadow-2xl backdrop-blur-xl"
      aria-label="FORGEXIN AI Engineering Assistant"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-steel-border px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-accent/40 bg-amber-accent/10 text-amber-accent">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold text-silver">
              AI Engineering Assistant
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-accent">
              Verified Specimen Knowledge
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-slate-muted hover:bg-steel hover:text-silver"
          aria-label="Close assistant"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className={
                m.role === 'user'
                  ? 'max-w-[85%] rounded-2xl rounded-br-sm border border-amber-accent/30 bg-amber-accent/12 px-3.5 py-2.5 text-xs text-silver'
                  : 'max-w-[92%] rounded-2xl rounded-bl-sm border border-steel-border bg-gunmetal px-3.5 py-3 text-xs leading-relaxed text-silver/90'
              }
            >
              <p className="whitespace-pre-wrap">{m.content.replaceAll('**', '')}</p>
              {m.referencedFormula && (
                <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-cyan-accent/25 bg-cyan-accent/8 px-2.5 py-1.5 font-mono text-[11px] text-cyan-accent">
                  <Sigma className="h-3.5 w-3.5 shrink-0" />
                  <span>{m.referencedFormula}</span>
                </div>
              )}
              {m.actions && m.actions.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {m.actions.map((a) => (
                    <button
                      key={a.href + a.label}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        router.push(a.href);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-steel-hover bg-steel px-2.5 py-1 font-mono text-[10px] text-amber-accent transition hover:border-amber-accent/50"
                    >
                      {a.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-1.5 font-mono text-[9px] text-slate-muted">{m.timestamp}</div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Suggestions */}
      <div className="border-t border-steel-border/70 px-4 py-2">
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => sendQuery(s)}
              className="rounded-full border border-steel-border bg-gunmetal px-2.5 py-1 text-[10px] text-slate-muted transition hover:border-cyan-accent/40 hover:text-cyan-accent"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuery(input);
        }}
        className="flex items-center gap-2 border-t border-steel-border bg-gunmetal px-3 py-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about any mechanism or formula..."
          className="flex-1 rounded-lg border border-steel-border bg-obsidian px-3 py-2 text-xs text-silver placeholder:text-slate-muted focus:border-amber-accent/60 focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-accent text-obsidian transition hover:bg-amber-deep"
          aria-label="Send message"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </aside>
  );
}
