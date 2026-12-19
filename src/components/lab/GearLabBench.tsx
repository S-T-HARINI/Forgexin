'use client';

import { useMemo, useState } from 'react';
import { DynamicSpecimenViewport } from '@/components/three/DynamicSpecimenViewport';
import { SpurGearPairModel } from '@/components/three/specimens/SpurGearPairModel';
import { PrecisionSlider, TelemetryReadout } from '@/components/ui/Primitives';
import { EngineeringChart } from '@/components/ui/EngineeringChart';
import { solveSpurGearMesh } from '@/lib/kinematics/gearKinematics';
import { formatMetric } from '@/lib/utils/engineering';

export function GearLabBench() {
  const [z1, setZ1] = useState(14);
  const [z2, setZ2] = useState(28);
  const [moduleMm, setModuleMm] = useState(3.0);
  const [inputRpm, setInputRpm] = useState(60);
  const [inputTorqueNm, setInputTorqueNm] = useState(45);
  const [faceWidthMm, setFaceWidthMm] = useState(22);

  const result = useMemo(
    () =>
      solveSpurGearMesh({
        z1,
        z2,
        moduleMm,
        inputRpm,
        inputTorqueNm,
        pressureAngleDeg: 20,
        faceWidthMm,
      }),
    [z1, z2, moduleMm, inputRpm, inputTorqueNm, faceWidthMm]
  );

  // Torque vs Ratio sweep curve
  const torqueSeries = useMemo(() => {
    const pts = [];
    for (let z = 12; z <= 48; z += 3) {
      const r = solveSpurGearMesh({
        z1,
        z2: z,
        moduleMm,
        inputRpm,
        inputTorqueNm,
        pressureAngleDeg: 20,
        faceWidthMm,
      });
      pts.push({ x: r.ratio, y: r.outputTorqueNm });
    }
    return [{ id: 't-out', label: 'Output Torque', color: '#f59e0b', unit: 'N·m', points: pts }];
  }, [z1, moduleMm, inputRpm, inputTorqueNm, faceWidthMm]);

  const visualModule = Math.min(0.105, Math.max(0.055, 2.5 / (z1 + z2) * 1.45));

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <div className="space-y-4 rounded-xl border border-steel-border bg-gunmetal p-4">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-amber-accent">
            Gear Parameters (Live 3D)
          </h3>
          <PrecisionSlider label="Pinion Teeth (z₁)" value={z1} min={10} max={24} step={1} onChange={setZ1} />
          <PrecisionSlider label="Wheel Teeth (z₂)" value={z2} min={16} max={44} step={1} onChange={setZ2} />
          <PrecisionSlider label="Module (m)" value={moduleMm} min={1.5} max={6} step={0.5} unit="mm" onChange={setModuleMm} />
          <PrecisionSlider label="Input Speed" value={inputRpm} min={10} max={180} step={5} unit="RPM" onChange={setInputRpm} />
          <PrecisionSlider label="Input Torque" value={inputTorqueNm} min={10} max={180} step={5} unit="N·m" onChange={setInputTorqueNm} accent="cyan" />
          <PrecisionSlider label="Face Width (b)" value={faceWidthMm} min={10} max={50} step={2} unit="mm" onChange={setFaceWidthMm} accent="cyan" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <TelemetryReadout label="Gear Ratio" value={formatMetric(result.ratio, 2)} unit=": 1" accent="amber" size="sm" />
          <TelemetryReadout label="Output RPM" value={formatMetric(result.outputRpm, 1)} unit="RPM" accent="cyan" size="sm" />
          <TelemetryReadout label="Output Torque" value={formatMetric(result.outputTorqueNm, 1)} unit="N·m" accent="emerald" size="sm" />
          <TelemetryReadout label="Center Dist." value={formatMetric(result.centerDistanceMm, 1)} unit="mm" size="sm" />
          <TelemetryReadout label="Tangential Wt" value={formatMetric(result.tangentialForceN, 0)} unit="N" size="sm" />
          <TelemetryReadout label="Lewis Stress" value={formatMetric(result.lewisBendingStressMpa, 1)} unit="MPa" accent={result.lewisBendingStressMpa > 160 ? 'crimson' : 'silver'} size="sm" />
        </div>
      </div>

      <div className="space-y-4 lg:col-span-8">
        <div className="h-[360px] overflow-hidden rounded-xl border border-steel-border bg-[#080b11]">
          <DynamicSpecimenViewport distanceScale={1.08} stageY={-2.2} interactive={false}>
            <SpurGearPairModel z1={z1} z2={z2} gearModule={visualModule} rpmOverride={inputRpm} interactive={false} />
          </DynamicSpecimenViewport>
        </div>

        <EngineeringChart
          title="Output Torque vs Gear Ratio (i = z₂ / z₁)"
          xLabel="Gear Ratio"
          yLabel="Torque (N·m)"
          series={torqueSeries}
          cursorX={result.ratio}
          height={180}
        />
      </div>
    </div>
  );
}
