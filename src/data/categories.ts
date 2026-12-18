import type { CategoryId, CategoryMeta } from '@/types/specimen';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'mechanical-components',
    name: 'Mechanical Components',
    shortName: 'Components',
    description:
      'Foundational machine elements — involute gears, rolling-element bearings, cams, and helical springs that transmit force and store mechanical energy.',
    accentColor: '#f59e0b',
    iconName: 'Cog',
    specimenCountTarget: 4,
    keyPrinciples: ['Involute Gearing', 'Rolling Friction', 'Harmonic Motion', 'Elasticity'],
  },
  {
    id: 'transmission-systems',
    name: 'Transmission Systems',
    shortName: 'Transmissions',
    description:
      'Multi-shaft torque multiplication and speed-splitting assemblies including epicyclic planetary gearboxes and automotive bevel differentials.',
    accentColor: '#06b6d4',
    iconName: 'Network',
    specimenCountTarget: 2,
    keyPrinciples: ['Willis Equation', 'Torque Splitting', 'Coaxial Reduction'],
  },
  {
    id: 'engines',
    name: 'Engines & Prime Movers',
    shortName: 'Engines',
    description:
      'Thermal and thermodynamic machines converting chemical or fluid enthalpy into continuous rotary mechanical shaft work.',
    accentColor: '#ef4444',
    iconName: 'Flame',
    specimenCountTarget: 2,
    keyPrinciples: ['Otto Cycle', 'Brayton Cycle', 'Slider-Crank Kinematics', 'Turbomachinery'],
  },
  {
    id: 'industrial-machinery',
    name: 'Industrial Machinery',
    shortName: 'Industrial',
    description:
      'High-duty manufacturing and process machines engineered for continuous pumping, positioning, and precision material transformation.',
    accentColor: '#10b981',
    iconName: 'Factory',
    specimenCountTarget: 2,
    keyPrinciples: ['Centrifugal Head', 'Rolling Leadscrews', 'Axial Stiffness'],
  },
  {
    id: 'fluid-systems',
    name: 'Fluid Power & Control',
    shortName: 'Fluid Systems',
    description:
      'Hydraulic actuators and precision flow-control valves governed by Pascal pressure multiplication and Bernoulli throttling dynamics.',
    accentColor: '#38bdf8',
    iconName: 'Droplets',
    specimenCountTarget: 2,
    keyPrinciples: ["Pascal's Law", 'Flow Throttling', 'Differential Force'],
  },
  {
    id: 'robotics',
    name: 'Robotics & Actuation',
    shortName: 'Robotics',
    description:
      'Multi-DOF articulated manipulators and zero-backlash strain-wave transmissions powering modern automated precision systems.',
    accentColor: '#a78bfa',
    iconName: 'Bot',
    specimenCountTarget: 2,
    keyPrinciples: ['Forward Kinematics', 'Strain-Wave Flexure', 'Zero-Backlash'],
  },
  {
    id: 'structural-mechanisms',
    name: 'Structural Mechanisms',
    shortName: 'Structural',
    description:
      'Planar and spatial multi-bar linkages, suspension kinematics, and load-bearing articulated assemblies shaped by Grashof criteria.',
    accentColor: '#fb923c',
    iconName: 'GitBranch',
    specimenCountTarget: 2,
    keyPrinciples: ['Grashof Criterion', 'Coupler Curves', 'Camber Geometry'],
  },
  {
    id: 'historical-engineering',
    name: 'Historical Engineering',
    shortName: 'Historical',
    description:
      'Landmark inventions from antiquity and the Industrial Revolution that established feedback control and fluid elevation mechanics.',
    accentColor: '#eab308',
    iconName: 'Landmark',
    specimenCountTarget: 2,
    keyPrinciples: ['Centrifugal Feedback', 'Helical Displacement'],
  },
  {
    id: 'advanced-systems',
    name: 'Advanced & Precision Systems',
    shortName: 'Advanced',
    description:
      'High-precision horological escapements and aerospace rotorcraft flight-control mechanisms demanding micron-scale synchronization.',
    accentColor: '#f43f5e',
    iconName: 'Orbit',
    specimenCountTarget: 2,
    keyPrinciples: ['Isochronism', 'Cyclic Pitch', 'Impulse Locking'],
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORY_MAP[id];
}
