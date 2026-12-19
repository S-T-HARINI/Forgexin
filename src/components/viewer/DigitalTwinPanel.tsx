'use client';

import { useMemo } from 'react';
import { Activity, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useViewerStore } from '@/store/useViewerStore';
import { computeDigitalTwinTelemetry, FAILURE_MODES } from '@/lib/kinematics/digitalTwinEngine';
import { PrecisionSlider, TelemetryReadout } from '@/components/ui/Primitives';
import type { SpecimenRecord } from '@/types/specimen';
import { cn, formatMetric } from '@/lib/utils/engineering';

export function DigitalTwinPanel({ specimen }: { specimen: SpecimenRecord }) {
  const rpm = useViewerStore((s) => s.rpm);
  const setRpm = useViewerStore((s) => s.setRpm);
  const loadTorquePct = useViewerStore((s) => s.twinLoadTorquePct);
  const setLoadTorquePct = useViewerStore((s) => s.setTwinLoadTorquePct);
  const frictionCoeff = useViewerStore((s) => s.twinFrictionCoeff);
  const setFrictionCoeff = useViewerStore((s) => s.setTwinFrictionCoeff);
  const pressureBar = useViewerStore((s) => s.twinPressureBar);
  const setPressureBar = useViewerStore((s) => s.setTwinPressureBar);
  const failureMode = useViewerStore((s) => s.activeFailureMode);
  const setFailureMode = useViewerStore((s) => s.setActiveFailureMode);

  const telemetry = useMemo(
    () =>
      computeDigitalTwinTelemetry(specimen.twinDefaults, {
        rpm,
        loadTorquePct,
        frictionCoeff,
        pressureBar,
        failureMode,
      }),
    [specimen.twinDefaults, rpm, loadTorquePct, frictionCoeff, pressureBar, failureMode]
  );

  const statusStyles = {
    nominal: {
      border: 'border-emerald-accent/40 bg-emerald-accent/10 text-emerald-accent',
      icon: CheckCircle2,
    },
    caution: {
      border: 'border-amber-accent/45 bg-amber-accent/10 text-amber-accent',
      icon: AlertTriangle,
    },
    critical: {
      border: 'border-crimson-accent/55 bg-crimson-accent/12 text-crimson-accent',
      icon: ShieldAlert,
    },
  }[telemetry.healthStatus];

  const StatusIcon = statusStyles.icon;

  return (
    <div className="space-y-4">
      {/* Live Health Banner */}
      <div className={cn('rounded-xl border p-3', statusStyles.border)}>
        <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider">
          <StatusIcon className="h-4 w-4 shrink-0" />
          System Health: {telemetry.healthStatus}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-silver/90">
          {telemetry.statusMessage}
        </p>
        <p className="mt-1 text-[10px] text-slate-muted">{telemetry.recommendedAction}</p>
      </div>

      {/* Live Telemetry Grid */}
      <div className="grid grid-cols-2 gap-2">
        <TelemetryReadout
          label="Shaft Power"
          value={formatMetric(telemetry.powerKw, 2)}
          unit="kW"
          accent="cyan"
          size="sm"
        />
        <TelemetryReadout
          label="Output Torque"
          value={formatMetric(telemetry.torqueNm, 1)}
          unit="N·m"
          accent="amber"
          size="sm"
        />
        <TelemetryReadout
          label="Temperature"
          value={formatMetric(telemetry.temperatureC, 0)}
          unit="°C"
          accent={telemetry.temperatureC > 120 ? 'crimson' : telemetry.temperatureC > 85 ? 'amber' : 'emerald'}
          size="sm"
        />
        <TelemetryReadout
          label="Efficiency"
          value={formatMetric(telemetry.efficiencyPct, 1)}
          unit="%"
          accent="emerald"
          size="sm"
        />
        <TelemetryReadout
          label="Peak Stress"
          value={formatMetric(telemetry.peakStressMpa, 0)}
          unit="MPa"
          accent={telemetry.safetyFactor < 1.2 ? 'crimson' : 'silver'}
          size="sm"
        />
        <TelemetryReadout
          label="Safety Factor"
          value={formatMetric(telemetry.safetyFactor, 2)}
          unit="SF"
          accent={telemetry.safetyFactor < 1.2 ? 'crimson' : telemetry.safetyFactor < 1.8 ? 'amber' : 'emerald'}
          size="sm"
        />
      </div>

      {/* Operating Condition Sliders */}
      <div className="space-y-3 rounded-xl border border-steel-border bg-obsidian/70 p-3.5">
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-silver">
          <Activity className="h-3.5 w-3.5 text-cyan-accent" /> Operating Conditions
        </div>
        <PrecisionSlider
          label="Input Speed"
          value={rpm}
          min={specimen.minRpm}
          max={specimen.maxRpm}
          step={1}
          unit="RPM"
          onChange={setRpm}
        />
        <PrecisionSlider
          label="Applied Load Torque"
          value={loadTorquePct}
          min={15}
          max={190}
          step={5}
          unit="%"
          onChange={setLoadTorquePct}
        />
        <PrecisionSlider
          label="Contact Friction (μ)"
          value={frictionCoeff}
          min={0.01}
          max={0.28}
          step={0.01}
          onChange={setFrictionCoeff}
          accent="cyan"
        />
        <PrecisionSlider
          label="Working Pressure"
          value={pressureBar}
          min={1}
          max={220}
          step={1}
          unit="bar"
          onChange={setPressureBar}
          accent="cyan"
        />
      </div>

      {/* Mechanical Failure Laboratory */}
      <div className="space-y-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-crimson-accent">
          Failure-Condition Simulator
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {FAILURE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setFailureMode(m.id)}
              className={cn(
                'rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition',
                failureMode === m.id
                  ? 'border-silver/50 bg-steel text-silver'
                  : 'border-steel-border bg-obsidian/65 text-slate-muted hover:text-silver'
              )}
              style={
                failureMode === m.id
                  ? { borderColor: `${m.color}88`, color: m.color }
                  : undefined
              }
            >
              {m.shortLabel}
            </button>
          ))}
        </div>
        <p className="text-[10px] leading-relaxed text-slate-muted">
          {FAILURE_MODES.find((f) => f.id === failureMode)?.visualEffect}
        </p>
      </div>
    </div>
  );
}
