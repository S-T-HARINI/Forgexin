'use client';

import { useMemo, useState } from 'react';
import { DynamicSpecimenViewport } from '@/components/three/DynamicSpecimenViewport';
import { FourStrokeEngineModel } from '@/components/three/specimens/FourStrokeEngineModel';
import { PrecisionSlider, TelemetryReadout } from '@/components/ui/Primitives';
import { EngineeringChart } from '@/components/ui/EngineeringChart';
import { sampleSliderCrankCycle } from '@/lib/kinematics/sliderCrank';
import { formatMetric } from '@/lib/utils/engineering';

export function SliderCrankLabBench() {
  const [crankMm, setCrankMm] = useState(40);
  const [rodMm, setRodMm] = useState(140);
  const [rpm, setRpm] = useState(60);
  const [peakPressureBar, setPeakPressureBar] = useState(65);

  const cycle = useMemo(
    () =>
      sampleSliderCrankCycle({
        crankRadiusM: crankMm / 1000,
        rodLengthM: rodMm / 1000,
        rpm,
        peakPressureBar,
        samples: 72,
      }),
    [crankMm, rodMm, rpm, peakPressureBar]
  );

  const peakVel = Math.max(...cycle.map((c) => Math.abs(c.velocityMs)));
  const peakTorque = Math.max(...cycle.map((c) => Math.abs(c.torqueNm)));
  const lambda = crankMm / rodMm;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <div className="space-y-4 rounded-xl border border-steel-border bg-gunmetal p-4">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-amber-accent">
            Slider-Crank Dimensions
          </h3>
          <PrecisionSlider label="Crank Radius (r)" value={crankMm} min={26} max={60} step={2} unit="mm" onChange={setCrankMm} />
          <PrecisionSlider label="Con-Rod Length (l)" value={rodMm} min={100} max={200} step={5} unit="mm" onChange={setRodMm} />
          <PrecisionSlider label="Engine Speed" value={rpm} min={15} max={180} step={5} unit="RPM" onChange={setRpm} />
          <PrecisionSlider label="Peak Combustion P" value={peakPressureBar} min={30} max={110} step={5} unit="bar" onChange={setPeakPressureBar} accent="cyan" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <TelemetryReadout label="Total Stroke" value={crankMm * 2} unit="mm" accent="amber" size="sm" />
          <TelemetryReadout label="Rod Ratio (r/l)" value={formatMetric(lambda, 3)} accent={lambda > 0.36 ? 'crimson' : 'emerald'} size="sm" />
          <TelemetryReadout label="Peak Speed" value={formatMetric(peakVel, 2)} unit="m/s" accent="cyan" size="sm" />
          <TelemetryReadout label="Peak Torque" value={formatMetric(peakTorque, 0)} unit="N·m" accent="amber" size="sm" />
        </div>
      </div>

      <div className="space-y-4 lg:col-span-8">
        <div className="h-[340px] overflow-hidden rounded-xl border border-steel-border bg-[#080b11]">
          <DynamicSpecimenViewport distanceScale={1.15} stageY={-2.3} interactive={false}>
            <FourStrokeEngineModel
              crankRadius={0.42 + (crankMm - 26) * 0.008}
              rodLength={1.45 + (rodMm - 100) * 0.006}
              rpmOverride={rpm}
              interactive={false}
            />
          </DynamicSpecimenViewport>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <EngineeringChart
            title="Piston Displacement (720° Otto)"
            xLabel="Crank Angle (°)"
            series={[
              {
                id: 'disp',
                label: 'Displacement',
                color: '#06b6d4',
                unit: 'mm',
                points: cycle.map((c) => ({ x: c.angleDeg, y: c.displacementMm })),
              },
            ]}
            height={170}
          />
          <EngineeringChart
            title="Cylinder Pressure (720° Otto)"
            xLabel="Crank Angle (°)"
            series={[
              {
                id: 'press',
                label: 'Pressure',
                color: '#ef4444',
                unit: 'bar',
                points: cycle.map((c) => ({ x: c.angleDeg, y: c.pressureBar })),
              },
            ]}
            height={170}
          />
        </div>
      </div>
    </div>
  );
}
