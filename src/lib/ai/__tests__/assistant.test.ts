import { describe, expect, it } from 'vitest';
import { askEngineeringAssistant } from '../engineeringAssistant';

describe('AI Engineering Assistant Engine', () => {
  it('resolves natural-language planetary gearbox query with direct 3D navigation and Willis formula', () => {
    const reply = askEngineeringAssistant('Show me how a planetary gearbox works');
    expect(reply.actions.some((a) => a.href === '/specimen/planetary-gearbox')).toBe(true);
    expect(reply.referencedFormula).toContain('ω_');
  });

  it('explains Grashof criterion and links to the four-bar lab bench', () => {
    const reply = askEngineeringAssistant('What is Grashof criterion?');
    expect(reply.content.toLowerCase()).toContain('grashof');
    expect(reply.actions.some((a) => a.href.includes('bench=four-bar'))).toBe(true);
  });

  it('falls back gracefully on unknown prompts with helpful navigation links', () => {
    const reply = askEngineeringAssistant('zzzz unknown widget');
    expect(reply.actions.length).toBeGreaterThan(0);
  });
});
