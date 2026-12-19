import { describe, expect, it } from 'vitest';
import { KEYBOARD_SHORTCUTS, LEARNING_TRACKS, TUTORIAL_STEPS } from '@/data/tutorial';
import { getSpecimenBySlug } from '@/data/specimens';

const VALID_STATIC_ROUTES = new Set([
  '/',
  '/explore',
  '/lab',
  '/learn',
  '/discover',
  '/about',
  '/tutorial',
]);

function isValidHref(href: string): boolean {
  const path = href.split('?')[0];
  if (VALID_STATIC_ROUTES.has(path)) return true;
  if (path.startsWith('/specimen/')) {
    const slug = path.replace('/specimen/', '');
    return Boolean(getSpecimenBySlug(slug));
  }
  return false;
}

describe('FORGEXIN Tutorial System', () => {
  it('defines 8 unique interactive tutorial chapters with valid internal routes', () => {
    expect(TUTORIAL_STEPS.length).toBe(8);
    const ids = new Set(TUTORIAL_STEPS.map((s) => s.id));
    expect(ids.size).toBe(8);

    for (const step of TUTORIAL_STEPS) {
      expect(step.instructions.length).toBeGreaterThanOrEqual(3);
      expect(step.keycaps.length).toBeGreaterThanOrEqual(2);
      expect(isValidHref(step.liveHref)).toBe(true);
    }
  });

  it('provides keyboard shortcuts and valid learning tracks', () => {
    expect(KEYBOARD_SHORTCUTS.length).toBeGreaterThanOrEqual(6);
    expect(LEARNING_TRACKS.length).toBe(3);

    for (const track of LEARNING_TRACKS) {
      expect(track.steps.length).toBeGreaterThanOrEqual(3);
      for (const st of track.steps) {
        expect(isValidHref(st.href)).toBe(true);
      }
    }
  });
});
