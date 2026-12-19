'use client';

import { useMemo, useState } from 'react';
import { solveSpurGearMesh } from '@/lib/kinematics/gearKinematics';
import { PrecisionSlider } from '@/components/ui/Primitives';
import { formatMetric } from '@/lib/utils/engineering';

export function ComparisonWorkbench() {
  const [z2A, setZ2A] = useState(24);
  const [mA, setMA] = useState(2.5);
  const [z2B, setZ2B] = useState(40);
  const [mB, setMB] = useState(4.0);

  const a = useMemo(
    () =>
      solveSpurGearMesh({
        z1: 14,
        z2: z2A,
        moduleMm: mA,
        inputRpm: 1200,
        inputTorqueNm: 50,
        pressureAngleDeg: 20,
        faceWidthMm: 22,
      }),
    [z2A, mA]
  );

  const b = useMemo(
    () =>
      solveSpurGearMesh({
        z1: 14,
        z2: z2B,
        moduleMm: mB,
        inputRpm: 1200,
        inputTorqueNm: 50,
        pressureAngleDeg: 20,
        faceWidthMm: 22,
      }),
    [z2B, mB]
  );

  const rows = [
    { label: 'Gear Ratio', unit: ': 1', valA: a.ratio, valB: b.ratio, higherGood: true },
    { label: 'Output Torque', unit: 'N·m', valA: a.outputTorqueNm, valB: b.outputTorqueNm, higherGood: true },
    { label: 'Output Speed', unit: 'RPM', valA: Math.abs(a.outputRpm), valB: Math.abs(b.outputRpm), higherGood: true },
    { label: 'Center Distance', unit: 'mm', valA: a.centerDistanceMm, valB: b.centerDistanceMm, higherGood: false },
    { label: 'Lewis Bending Stress', unit: 'MPa', valA: a.lewisBendingStressMpa, valB: b.lewisBendingStressMpa, higherGood: false },
    { label: 'Contact Ratio', unit: '—', valA: a.contactRatio, valB: b.contactRatio, higherGood: true },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-amber-accent/40 bg-gunmetal p-4">
          <div className="font-mono text-xs uppercase tracking-wider text-amber-accent">
            Configuration A — Compact High-Speed
          </div>
          <PrecisionSlider label="Driven Teeth (z₂)" value={z2A} min={16} max={48} step={2} onChange={setZ2A} />
          <PrecisionSlider label="Module (m)" value={mA} min={1.5} max={6} step={0.5} unit="mm" onChange={setMA} />
        </div>
        <div className="space-y-3 rounded-xl border border-cyan-accent/40 bg-gunmetal p-4">
          <div className="font-mono text-xs uppercase tracking-wider text-cyan-accent">
            Configuration B — Heavy-Duty Torque
          </div>
          <PrecisionSlider label="Driven Teeth (z₂)" value={z2B} min={16} max={48} step={2} onChange={setZ2B} accent="cyan" />
          <PrecisionSlider label="Module (m)" value={mB} min={1.5} max={6} step={0.5} unit="mm" onChange={setMB} accent="cyan" />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-steel-border bg-gunmetal">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-steel-border bg-obsidian font-mono text-[10px] uppercase tracking-wider text-slate-muted">
            <tr>
              <th className="px-4 py-3">Metric (z₁=14, 1200 RPM, 50 N·m in)</th>
              <th className="px-4 py-3 text-amber-accent">Config A</th>
              <th className="px-4 py-3 text-cyan-accent">Config B</th>
              <th className="px-4 py-3">Delta (B vs A)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-border/60 font-mono">
            {rows.map((r) => {
              const deltaPct = r.valA > 0 ? ((r.valB - r.valA) / r.valA) * 100 : 0;
              const bWins = r.higherGood ? r.valB > r.valA : r.valB < r.valA;
              return (
                <tr key={r.label}>
                  <td className="px-4 py-3 font-sans text-silver">{r.label}</td>
                  <td className="px-4 py-3 text-silver">{formatMetric(r.valA, 2)} {r.unit}</td>
                  <td className="px-4 py-3 text-silver">{formatMetric(r.valB, 2)} {r.unit}</td>
                  <td className={`px-4 py-3 ${bWins ? 'text-emerald-accent' : 'text-amber-accent'}`}>
                    {deltaPct >= 0 ? '+' : ''}
                    {deltaPct.toFixed(1)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
