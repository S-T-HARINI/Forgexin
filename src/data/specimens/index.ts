import { COMPONENT_SPECIMENS } from './components';
import { TRANSMISSION_SPECIMENS } from './transmissions';
import { ENGINE_SPECIMENS } from './engines';
import { INDUSTRIAL_SPECIMENS } from './industrial';
import { FLUID_SPECIMENS } from './fluid';
import { ROBOTICS_SPECIMENS } from './robotics';
import { STRUCTURAL_SPECIMENS } from './structural';
import { HISTORICAL_SPECIMENS } from './historical';
import { ADVANCED_SPECIMENS } from './advanced';
import type { CategoryId, DifficultyLevel, MotionType, SpecimenRecord } from '@/types/specimen';

export const ALL_SPECIMENS: SpecimenRecord[] = [
  ...COMPONENT_SPECIMENS,
  ...TRANSMISSION_SPECIMENS,
  ...ENGINE_SPECIMENS,
  ...INDUSTRIAL_SPECIMENS,
  ...FLUID_SPECIMENS,
  ...ROBOTICS_SPECIMENS,
  ...STRUCTURAL_SPECIMENS,
  ...HISTORICAL_SPECIMENS,
  ...ADVANCED_SPECIMENS,
];

export const SPECIMEN_MAP: Record<string, SpecimenRecord> = Object.fromEntries(
  ALL_SPECIMENS.map((s) => [s.slug, s])
);

export function getSpecimenBySlug(slug: string): SpecimenRecord | undefined {
  return SPECIMEN_MAP[slug];
}

export function getFeaturedSpecimens(): SpecimenRecord[] {
  return ALL_SPECIMENS.filter((s) => s.featured);
}

export function getSpecimensByCategory(category: CategoryId): SpecimenRecord[] {
  return ALL_SPECIMENS.filter((s) => s.category === category);
}

export function getRelatedSpecimens(slug: string): SpecimenRecord[] {
  const target = SPECIMEN_MAP[slug];
  if (!target) return [];
  return target.relatedSlugs
    .map((rel) => SPECIMEN_MAP[rel])
    .filter((item): item is SpecimenRecord => Boolean(item));
}

export interface SpecimenFilterOptions {
  query?: string;
  category?: CategoryId | 'all';
  motion?: MotionType | 'all';
  difficulty?: DifficultyLevel | 'all';
  labOnly?: boolean;
}

export function filterSpecimens(options: SpecimenFilterOptions): SpecimenRecord[] {
  const q = options.query?.trim().toLowerCase() ?? '';
  return ALL_SPECIMENS.filter((s) => {
    if (options.category && options.category !== 'all' && s.category !== options.category) {
      return false;
    }
    if (options.motion && options.motion !== 'all' && !s.motionTypes.includes(options.motion)) {
      return false;
    }
    if (options.difficulty && options.difficulty !== 'all' && s.difficulty !== options.difficulty) {
      return false;
    }
    if (options.labOnly && !s.hasLabBench) {
      return false;
    }
    if (!q) return true;

    const haystack = [
      s.name,
      s.subtitle,
      s.code,
      s.summary,
      s.operatingPrinciple,
      ...s.engineeringPrinciples,
      ...s.sharedKeywords,
      ...s.applications,
      ...s.components.map((c) => c.name),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

export const TOTAL_COMPONENT_COUNT = ALL_SPECIMENS.reduce(
  (sum, s) => sum + s.components.length,
  0
);
