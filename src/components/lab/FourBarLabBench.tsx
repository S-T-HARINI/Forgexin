'use client';

import { useMemo, useState } from 'react';
import { DynamicSpecimenViewport } from '@/components/three/DynamicSpecimenViewport';
import { FourBarLinkageModel } from '@/components/three/specimens/FourBarLinkageModel';
import { PrecisionSlider, TelemetryReadout } from '@/components/ui/Primitives';
import { classifyGrashof, traceCouplerCurve } from '@/lib/kinematics/fourBar';
import { EngineeringChart } from '@/components/ui/EngineeringChart';

export function FourBarLabBench() {
  const [ground, setGround] = useState(3.6);
  const [crank, setCrank] = useState(1.1);
  const [coupler, setCoupler] = useState(3.2);
  const [rocker, setRocker] = useState(2.6);
  const [rpm, setRpm] = useState(40);

  const grashofClass = useMemo(
    () => classifyGrashof(ground, crank, coupler, rocker),
    [ground, crank, coupler, rocker]
  );

  const curvePts = useMemo(
    () => traceCouplerCurve(ground, crank, coupler, rocker, 72, 0.5, 0.35),
    [ground, crank, coupler, rocker]
  );

  const valid = grashofClass !== 'Invalid Geometry';

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <div className="space-y-4 rounded-xl border border-steel-border bg-gunmetal p-4">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-amber-accent">
            Link Lengths (Grashof Synthesis)
          </h3>
          <PrecisionSlider label="Ground (d)" value={ground} min={2.0} max={5.0} step={0.1} onChange={setGround} />
          <PrecisionSlider label="Input Crank (a)" value={crank} min={0.6} max={2.4} step={0.1} onChange={setCrank} />
          <PrecisionSlider label="Coupler (b)" value={coupler} min={1.8} max={4.8} step={0.1} onChange={setCoupler} accent="cyan" />
          <PrecisionSlider label="Rocker (c)" value={rocker} min={1.5} max={4.2} step={0.1} onChange={setRocker} accent="cyan" />
          <PrecisionSlider label="Crank Speed" value={rpm} min={10} max={120} step={5} unit="RPM" onChange={setRpm} />
        </div>

        <div className="grid grid-cols-1 gap-2">
          <TelemetryReadout
            label="Grashof Classification"
            value={grashofClass}
            accent={
              grashofClass === 'Crank-Rocker'
                ? 'emerald'
                : valid
                  ? 'amber'
                  : 'crimson'
            }
            size="sm"
          />
          <TelemetryReadout label="Valid Coupler Points" value={curvePts.length} unit="/ 73" accent="cyan" size="sm" />
        </div>
      </div>

      <div className="space-y-4 lg:col-span-8">
        <div className="h-[360px] overflow-hidden rounded-xl border border-steel-border bg-[#080b11]">
          <DynamicSpecimenViewport distanceScale={1.15} stageY={-2.2} interactive={false}>
            <FourBarLinkageModel
              linkLengths={[ground, crank, coupler, rocker]}
              rpmOverride={rpm}
              interactive={false}
            />
          </DynamicSpecimenViewport>
        </div>

        <EngineeringChart
          title="2D Algebraic Coupler Curve Trace (Y vs X)"
          xLabel="X Position"
          yLabel="Y Height"
          series={[
            {
              id: 'coupler',
              label: 'Tracer Path',
              color: '#06b6d4',
              points: curvePts.map(([x, y]) => ({ x, y })),
            },
          ]}
          height={180}
        />
      </div>
    </div>
  );
}
