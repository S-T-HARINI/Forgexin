import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/engineering';

export function LabPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-steel-border bg-gunmetal/85 backdrop-blur-md',
        className
      )}
    >
      {children}
    </div>
  );
}

export function TechBadge({
  children,
  color = '#f59e0b',
  className,
}: {
  children: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider',
        className
      )}
      style={{
        borderColor: `${color}45`,
        backgroundColor: `${color}14`,
        color,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {children}
    </span>
  );
}

export function TelemetryReadout({
  label,
  value,
  unit,
  accent = 'silver',
  size = 'md',
}: {
  label: string;
  value: string | number;
  unit?: string;
  accent?: 'silver' | 'amber' | 'cyan' | 'emerald' | 'crimson';
  size?: 'sm' | 'md' | 'lg';
}) {
  const accentColor = {
    silver: 'text-silver',
    amber: 'text-amber-accent',
    cyan: 'text-cyan-accent',
    emerald: 'text-emerald-accent',
    crimson: 'text-crimson-accent',
  }[accent];

  const sizeClass = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
  }[size];

  return (
    <div className="rounded-lg border border-steel-border/80 bg-obsidian/70 px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-wider text-slate-muted">
        {label}
      </div>
      <div className={cn('mt-0.5 font-mono font-semibold tabular-nums', sizeClass, accentColor)}>
        {value}
        {unit && <span className="ml-1 text-[11px] font-normal text-slate-muted">{unit}</span>}
      </div>
    </div>
  );
}

export function PrecisionSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  accent = 'amber',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  accent?: 'amber' | 'cyan';
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-muted">{label}</span>
        <span className="font-mono font-medium tabular-nums text-silver">
          {Number.isInteger(step) ? value : value.toFixed(2)}
          {unit ? <span className="ml-1 text-[10px] text-slate-muted">{unit}</span> : null}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={cn('lab-slider w-full', accent === 'cyan' && 'lab-slider-cyan')}
        aria-label={label}
      />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-accent">
        <span className="h-px w-6 bg-amber-accent" />
        {eyebrow}
      </div>
      <h2 className="font-display text-2xl font-semibold tracking-tight text-silver sm:text-3xl">
        {title}
      </h2>
      {description && <p className="mt-2.5 text-sm leading-relaxed text-slate-muted">{description}</p>}
    </div>
  );
}
