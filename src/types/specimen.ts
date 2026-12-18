export type CategoryId =
  | 'mechanical-components'
  | 'transmission-systems'
  | 'engines'
  | 'industrial-machinery'
  | 'fluid-systems'
  | 'robotics'
  | 'structural-mechanisms'
  | 'historical-engineering'
  | 'advanced-systems';

export type MotionType =
  | 'rotational'
  | 'linear'
  | 'reciprocating'
  | 'oscillating'
  | 'epicyclic'
  | 'coupled-fluid'
  | 'articulated';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type MaterialKey =
  | 'machinedSteel'
  | 'hardenedGearSteel'
  | 'castIron'
  | 'phosphorBronze'
  | 'brass'
  | 'anodizedAluminum'
  | 'darkAnodized'
  | 'copper'
  | 'chrome'
  | 'rubber'
  | 'glassCutaway'
  | 'amberAccent'
  | 'cyanFluid'
  | 'crimsonFluid'
  | 'ceramicWhite';

export type CameraPreset = 'iso' | 'front' | 'top' | 'side' | 'closeup' | 'reset';

export type ViewMode = 'solid' | 'wireframe' | 'xray' | 'section';

export type ClipAxis = 'x' | 'y' | 'z';

export type LightingPreset = 'studio' | 'foundry' | 'blueprint' | 'contrast';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  iconName: string;
  specimenCountTarget: number;
  keyPrinciples: string[];
}

export interface ComponentPart {
  id: string;
  name: string;
  role: string;
  material: string;
  materialKey: MaterialKey;
  functionDescription: string;
  whyItExists: string;
  interactions: string;
  assemblyStep: number;
  explodeOffset: [number, number, number];
  parentId?: string;
  dimensions?: string;
  massKg?: number;
}

export interface EquationSpec {
  id: string;
  label: string;
  formula: string;
  description: string;
  variables: { symbol: string; meaning: string; unit: string }[];
}

export interface SpecEntry {
  label: string;
  value: string;
  unit?: string;
}

export interface GuidedStep {
  title: string;
  description: string;
  focusPartId?: string;
  cameraPreset?: CameraPreset;
  explodeFactor?: number;
  viewMode?: ViewMode;
  recommendedRpm?: number;
}

export interface TwinDefaults {
  nominalRpm: number;
  maxSafeRpm: number;
  nominalTorqueNm: number;
  nominalTempC: number;
  nominalEfficiencyPct: number;
  nominalVibrationMmS: number;
  ratedPowerKw: number;
  safetyFactorNominal: number;
}

export interface SpecimenRecord {
  slug: string;
  code: string;
  name: string;
  subtitle: string;
  category: CategoryId;
  motionTypes: MotionType[];
  difficulty: DifficultyLevel;
  yearOriginated: string;
  historicalNote: string;
  summary: string;
  functionAndPurpose: string;
  operatingPrinciple: string;
  engineeringPrinciples: string[];
  applications: string[];
  advantages: string[];
  limitations: string[];
  sharedKeywords: string[];
  relatedSlugs: string[];
  defaultCameraPreset: CameraPreset;
  defaultRpm: number;
  minRpm: number;
  maxRpm: number;
  reversible: boolean;
  hasLabBench: boolean;
  labBenchId?: 'gear' | 'slider-crank' | 'four-bar' | 'spring' | 'governor';
  specs: SpecEntry[];
  equations: EquationSpec[];
  components: ComponentPart[];
  guidedSteps: GuidedStep[];
  twinDefaults: TwinDefaults;
  featured?: boolean;
}
