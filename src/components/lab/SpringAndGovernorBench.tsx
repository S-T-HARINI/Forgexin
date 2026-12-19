'use client';

import { useMemo, useState } from 'react';
import { DynamicSpecimenViewport } from '@/components/three/DynamicSpecimenViewport';
import { HelicalSpringModel } from '@/components/three/specimens/HelicalSpringModel';
import { WattGovernorModel } from '@/components/three/specimens/WattGovernorModel';
import { PrecisionSlider, TelemetryReadout } from '@/components/ui/Primitives';
import { EngineeringChart } from '@/components/ui/EngineeringChart';
import { solveHelicalSpring } from '@/lib/kinematics/springFluidPhysics';
import { solveWattGovernor } from '@/lib/kinematics/governorPhysics';
import { formatMetric } from '@/lib/utils/engineering';

export function SpringLabBench() {
  const [wireMm, setWireMm] = useState(6);
  const [meanMm, setMeanMm] = useState(42);
  const [coils, setCoils] = useState(8);
  const [loadN, setLoadN] = useState(450);

  const res = useMemo(
    () =>
      solveHelicalSpring({
        wireDiameterMm: wireMm,
        meanDiameterMm: meanMm,
        activeCoils: coils,
        shearModulusGpa: 79,
        appliedLoadN: loadN,
      }),
    [wireMm, meanMm, coils, loadN]
  );

  const forceCurve = useMemo(() => {
    const pts = [];
    for (let f = 0; f <= 1200; f += 100) {
      const r = solveHelicalSpring({
        wireDiameterMm: wireMm,
        meanDiameterMm: meanMm,
        activeCoils: coils,
        shearModulusGpa: 79,
        appliedLoadN: f,
      });
      pts.push({ x: r.deflectionMm, y: f });
    }
    return [{ id: 'hooke', label: 'Force vs Deflection', color: '#f59e0b', unit: 'N', points: pts }];
  }, [wireMm, meanMm, coils]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <div className="space-y-4 rounded-xl border border-steel-border bg-gunmetal p-4">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-amber-accent">
            Spring Design Parameters
          </h3>
          <PrecisionSlider label="Wire Diameter (d)" value={wireMm} min={3} max={12} step={0.5} unit="mm" onChange={setWireMm} />
          <PrecisionSlider label="Mean Coil Dia (D)" value={meanMm} min={24} max={72} step={2} unit="mm" onChange={setMeanMm} />
          <PrecisionSlider label="Active Coils (Nₐ)" value={coils} min={4} max={14} step={1} onChange={setCoils} accent="cyan" />
          <PrecisionSlider label="Applied Load (F)" value={loadN} min={50} max={1200} step={25} unit="N" onChange={setLoadN} accent="cyan" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <TelemetryReadout label="Stiffness (k)" value={formatMetric(res.stiffnessNPerMm, 1)} unit="N/mm" accent="amber" size="sm" />
          <TelemetryReadout label="Deflection (δ)" value={formatMetric(res.deflectionMm, 1)} unit="mm" accent="cyan" size="sm" />
          <TelemetryReadout label="Shear Stress (τ)" value={formatMetric(res.maxShearStressMpa, 0)} unit="MPa" accent={res.maxShearStressMpa > 650 ? 'crimson' : 'emerald'} size="sm" />
          <TelemetryReadout label="Wahl Factor" value={formatMetric(res.wahlFactor, 2)} size="sm" />
        </div>
      </div>

      <div className="space-y-4 lg:col-span-8">
        <div className="h-[340px] overflow-hidden rounded-xl border border-steel-border bg-[#080b11]">
          <DynamicSpecimenViewport distanceScale={1.08} stageY={-2.2} interactive={false}>
            <HelicalSpringModel
              coils={coils}
              wireRadius={0.045 + wireMm * 0.007}
              compressionRatio={Math.min(0.58, res.deflectionMm / 95)}
              interactive={false}
            />
          </DynamicSpecimenViewport>
        </div>
        <EngineeringChart title="Hooke's Law Linear Stiffness Curve" xLabel="Deflection (mm)" series={forceCurve} cursorX={res.deflectionMm} height={175} />
      </div>
    </div>
  );
}

export function GovernorLabBench() {
  const [rpm, setRpm] = useState(78);
  const [armMm, setArmMm] = useState(350);
  const [massKg, setMassKg] = useState(1.8);

  const gov = useMemo(
    () => solveWattGovernor({ rpm, armLengthM: armMm / 1000, ballMassKg: massKg }),
    [rpm, armMm, massKg]
  );

  const angleSeries = useMemo(() => {
    const pts = [];
    for (let r = 20; r <= 180; r += 8) {
      const g = solveWattGovernor({ rpm: r, armLengthM: armMm / 1000, ballMassKg: massKg });
      pts.push({ x: r, y: g.coneAngleDeg });
    }
    return [{ id: 'phi', label: 'Cone Angle φ', color: '#eab308', unit: 'deg', points: pts }];
  }, [armMm, massKg]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <div className="space-y-4 rounded-xl border border-steel-border bg-gunmetal p-4">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-amber-accent">
            Governor Parameters
          </h3>
          <PrecisionSlider label="Spindle Speed" value={rpm} min={20} max={180} step={2} unit="RPM" onChange={setRpm} />
          <PrecisionSlider label="Arm Length (L)" value={armMm} min={200} max={500} step={10} unit="mm" onChange={setArmMm} accent="cyan" />
          <PrecisionSlider label="Flyball Mass" value={massKg} min={0.6} max={4.0} step={0.2} unit="kg" onChange={setMassKg} accent="cyan" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <TelemetryReadout label="Cone Angle (φ)" value={formatMetric(gov.coneAngleDeg, 1)} unit="°" accent="amber" size="sm" />
          <TelemetryReadout label="Critical Speed" value={formatMetric(gov.criticalRpm, 1)} unit="RPM" accent="cyan" size="sm" />
          <TelemetryReadout label="Sleeve Lift" value={formatMetric(gov.sleeveLiftM * 1000, 1)} unit="mm" accent="emerald" size="sm" />
          <TelemetryReadout label="Centrifugal F" value={formatMetric(gov.centrifugalForceN, 1)} unit="N" size="sm" />
        </div>
      </div>

      <div className="space-y-4 lg:col-span-8">
        <div className="h-[340px] overflow-hidden rounded-xl border border-steel-border bg-[#080b11]">
          <DynamicSpecimenViewport distanceScale={1.08} stageY={-2.25} interactive={false}>
            <WattGovernorModel armLengthM={armMm / 1000} rpmOverride={rpm} interactive={false} />
          </DynamicSpecimenViewport>
        </div>
        <EngineeringChart title="Equilibrium Cone Angle vs Spindle RPM" xLabel="Spindle RPM" series={angleSeries} cursorX={rpm} height={175} />
      </div>
    </div>
  );
}
