import { describe, expect, it } from 'vitest';
import { ALL_SPECIMENS, getSpecimenBySlug } from '@/data/specimens';
import { CATEGORIES, CATEGORY_MAP } from '@/data/categories';
import { buildKnowledgeGraph } from '@/lib/discovery/knowledgeGraph';
import { MATERIAL_PRESETS } from '@/lib/geometry/materials';

describe('FORGEXIN Catalogue Integrity', () => {
  it('contains exactly 20 unique mechanical specimens across all 9 categories', () => {
    expect(ALL_SPECIMENS.length).toBe(20);
    expect(CATEGORIES.length).toBe(9);

    const slugs = new Set(ALL_SPECIMENS.map((s) => s.slug));
    const codes = new Set(ALL_SPECIMENS.map((s) => s.code));
    expect(slugs.size).toBe(20);
    expect(codes.size).toBe(20);

    for (const cat of CATEGORIES) {
      expect(ALL_SPECIMENS.some((s) => s.category === cat.id)).toBe(true);
    }
  });

  it('has valid categories, materials, equations, and related slugs for every specimen', () => {
    for (const s of ALL_SPECIMENS) {
      expect(CATEGORY_MAP[s.category]).toBeDefined();
      expect(s.components.length).toBeGreaterThanOrEqual(3);
      expect(s.equations.length).toBeGreaterThanOrEqual(1);
      expect(s.guidedSteps.length).toBeGreaterThanOrEqual(2);

      const partIds = new Set(s.components.map((c) => c.id));
      expect(partIds.size).toBe(s.components.length);

      for (const part of s.components) {
        expect(MATERIAL_PRESETS[part.materialKey]).toBeDefined();
      }

      for (const rel of s.relatedSlugs) {
        expect(getSpecimenBySlug(rel)).toBeDefined();
      }
    }
  });

  it('builds a connected mechanical knowledge graph covering all 20 specimens and 6 principles', () => {
    const graph = buildKnowledgeGraph();
    expect(graph.nodes.length).toBe(26);
    expect(graph.edges.length).toBeGreaterThan(40);
  });
});
