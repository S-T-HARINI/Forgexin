import { NextResponse } from 'next/server';
import { filterSpecimens } from '@/data/specimens';
import type { CategoryId, DifficultyLevel, MotionType } from '@/types/specimen';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') ?? undefined;
  const category = (searchParams.get('category') as CategoryId | 'all') ?? 'all';
  const motion = (searchParams.get('motion') as MotionType | 'all') ?? 'all';
  const difficulty = (searchParams.get('difficulty') as DifficultyLevel | 'all') ?? 'all';
  const labOnly = searchParams.get('labOnly') === 'true';

  const items = filterSpecimens({ query, category, motion, difficulty, labOnly });
  return NextResponse.json({
    platform: 'FORGEXIN',
    count: items.length,
    specimens: items.map((s) => ({
      slug: s.slug,
      code: s.code,
      name: s.name,
      subtitle: s.subtitle,
      category: s.category,
      difficulty: s.difficulty,
      motionTypes: s.motionTypes,
      componentCount: s.components.length,
      hasLabBench: s.hasLabBench,
    })),
  });
}
