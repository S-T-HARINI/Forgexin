'use client';

import type { LabPlotSeries } from '@/types/simulation';

export function EngineeringChart({
  title,
  xLabel,
  yLabel,
  series,
  cursorX,
  height = 200,
}: {
  title: string;
  xLabel?: string;
  yLabel?: string;
  series: LabPlotSeries[];
  cursorX?: number;
  height?: number;
}) {
  const width = 560;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const allPts = series.flatMap((s) => s.points);
  const minX = allPts.length ? Math.min(...allPts.map((p) => p.x)) : 0;
  const maxX = allPts.length ? Math.max(...allPts.map((p) => p.x)) : 1;
  const rawMinY = allPts.length ? Math.min(...allPts.map((p) => p.y)) : 0;
  const rawMaxY = allPts.length ? Math.max(...allPts.map((p) => p.y)) : 1;
  const ySpan = Math.max(1e-4, rawMaxY - rawMinY);
  const minY = rawMinY - ySpan * 0.08;
  const maxY = rawMaxY + ySpan * 0.08;

  const sx = (x: number) => padL + ((x - minX) / Math.max(1e-4, maxX - minX)) * innerW;
  const sy = (y: number) => padT + innerH - ((y - minY) / Math.max(1e-4, maxY - minY)) * innerH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minY + t * (maxY - minY));

  return (
    <div className="rounded-xl border border-steel-border bg-obsidian/80 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-silver">
          {title}
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5 font-mono text-[10px] text-slate-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
              {s.unit ? ` (${s.unit})` : ''}
            </span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full overflow-visible">
        {/* Grid lines */}
        {yTicks.map((val, idx) => {
          const y = sy(val);
          return (
            <g key={idx}>
              <line x1={padL} x2={width - padR} y1={y} y2={y} stroke="#1e2736" strokeDasharray="3 3" />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-muted font-mono text-[9px]"
              >
                {Math.abs(val) >= 100 ? val.toFixed(0) : val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padL} x2={padL} y1={padT} y2={height - padB} stroke="#2a364a" />
        <line x1={padL} x2={width - padR} y1={height - padB} y2={height - padB} stroke="#2a364a" />

        {/* Zero line if inside range */}
        {minY < 0 && maxY > 0 && (
          <line x1={padL} x2={width - padR} y1={sy(0)} y2={sy(0)} stroke="#475569" strokeWidth={1} />
        )}

        {/* Series paths */}
        {series.map((s) => {
          if (s.points.length < 2) return null;
          const d = s.points
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
            .join(' ');
          return (
            <path
              key={s.id}
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          );
        })}

        {/* Live phase cursor */}
        {cursorX !== undefined && (
          <line
            x1={sx(cursorX)}
            x2={sx(cursorX)}
            y1={padT}
            y2={height - padB}
            stroke="#f59e0b"
            strokeWidth={1.5}
            strokeDasharray="4 2"
          />
        )}

        {/* Labels */}
        {xLabel && (
          <text
            x={padL + innerW / 2}
            y={height - 6}
            textAnchor="middle"
            className="fill-slate-muted font-mono text-[9px] uppercase"
          >
            {xLabel}
          </text>
        )}
        {yLabel && (
          <text
            x={10}
            y={padT + innerH / 2}
            textAnchor="middle"
            transform={`rotate(-90 10 ${padT + innerH / 2})`}
            className="fill-slate-muted font-mono text-[9px] uppercase"
          >
            {yLabel}
          </text>
        )}
      </svg>
    </div>
  );
}
