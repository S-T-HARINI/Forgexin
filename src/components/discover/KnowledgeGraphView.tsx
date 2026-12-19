'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { buildKnowledgeGraph, getConnectedNodeIds } from '@/lib/discovery/knowledgeGraph';

export function KnowledgeGraphView() {
  const { nodes, edges } = useMemo(() => buildKnowledgeGraph(), []);
  const [selectedId, setSelectedId] = useState<string>('prin-torque');

  const connectedIds = useMemo(
    () => getConnectedNodeIds(selectedId, edges),
    [selectedId, edges]
  );

  const selectedNode = nodes.find((n) => n.id === selectedId);
  const nodeMap = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);

  const connectedNodes = useMemo(
    () =>
      nodes.filter((n) => n.id !== selectedId && connectedIds.has(n.id)),
    [nodes, selectedId, connectedIds]
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="overflow-hidden rounded-2xl border border-steel-border bg-[#080b11] p-3 lg:col-span-8">
        <div className="mb-2 flex items-center justify-between px-2 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
          <span className="inline-flex items-center gap-1.5 text-cyan-accent">
            <Sparkles className="h-3.5 w-3.5" /> Interactive Mechanical Knowledge Graph
          </span>
          <span>Click any node to inspect connections</span>
        </div>

        <svg viewBox="0 0 1000 640" className="h-auto w-full select-none">
          {/* Edges */}
          {edges.map((e) => {
            const s = nodeMap[e.source];
            const t = nodeMap[e.target];
            if (!s || !t) return null;
            const active = e.source === selectedId || e.target === selectedId;
            return (
              <line
                key={e.id}
                x1={s.x}
                y1={s.y}
                x2={t.x}
                y2={t.y}
                stroke={active ? '#f59e0b' : '#1e2736'}
                strokeWidth={active ? 2 : 0.8}
                strokeOpacity={active ? 0.9 : 0.45}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((n) => {
            const isSelected = n.id === selectedId;
            const isNeighbor = connectedIds.has(n.id);
            const r = n.type === 'principle' ? 22 : isSelected ? 14 : 10;

            return (
              <g
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className="cursor-pointer"
                opacity={isNeighbor ? 1 : 0.28}
              >
                {isSelected && (
                  <circle cx={n.x} cy={n.y} r={r + 7} fill="none" stroke={n.color} strokeWidth={2} strokeDasharray="3 3" />
                )}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={r}
                  fill={n.type === 'principle' ? `${n.color}28` : n.color}
                  stroke={n.color}
                  strokeWidth={2}
                />
                <text
                  x={n.x}
                  y={n.y + (n.type === 'principle' ? 4 : -16)}
                  textAnchor="middle"
                  className={`pointer-events-none font-mono ${
                    n.type === 'principle'
                      ? 'fill-silver text-[9px] font-bold uppercase'
                      : isSelected || isNeighbor
                        ? 'fill-silver text-[10px]'
                        : 'fill-slate-muted text-[9px]'
                  }`}
                >
                  {n.type === 'principle' ? n.label.split(' ')[0] : n.label.length > 18 ? n.label.slice(0, 16) + '…' : n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Node Inspector */}
      <div className="space-y-4 lg:col-span-4">
        {selectedNode && (
          <div className="rounded-2xl border border-steel-border bg-gunmetal p-5">
            <span
              className="inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
              style={{
                borderColor: `${selectedNode.color}45`,
                backgroundColor: `${selectedNode.color}14`,
                color: selectedNode.color,
              }}
            >
              {selectedNode.type}
            </span>
            <h3 className="mt-3 font-display text-xl font-bold text-silver">{selectedNode.label}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">
              {selectedNode.description}
            </p>

            {selectedNode.slug && (
              <Link
                href={`/specimen/${selectedNode.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-accent px-4 py-2 font-mono text-xs font-semibold text-obsidian"
              >
                Launch 3D Specimen <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}

            <div className="mt-5 border-t border-steel-border pt-4">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
                Connected Nodes ({connectedNodes.length})
              </div>
              <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {connectedNodes.map((cnNode) => (
                  <button
                    key={cnNode.id}
                    type="button"
                    onClick={() => setSelectedId(cnNode.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-steel-border bg-obsidian px-3 py-2 text-left text-xs text-silver transition hover:border-amber-accent/45"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: cnNode.color }}
                      />
                      {cnNode.label}
                    </span>
                    <span className="font-mono text-[9px] uppercase text-slate-muted">
                      {cnNode.type}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
