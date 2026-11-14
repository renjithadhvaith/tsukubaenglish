/* 🚗 Colour Car Wash: the round plan and the colour list. */
import { describe, it, expect } from 'vitest';
import { CW_COLOURS, CW_ROUNDS, cwPlan } from './carwash';
import { VEHICLES } from './carwashArt';

describe('Colour Car Wash', () => {
  it('has exactly the 10 brief colours', () => {
    expect(CW_COLOURS.map(c => c.w).sort()).toEqual(['black', 'blue', 'brown', 'green', 'orange', 'pink', 'purple', 'red', 'white', 'yellow']);
    CW_COLOURS.forEach(c => { expect(c.hex).toMatch(/^#[0-9A-Fa-f]{6}$/); expect(c.ja.length).toBeGreaterThan(0); });
  });
  it('plans 10 rounds: every colour exactly once, every vehicle a real one', () => {
    for (let k = 0; k < 20; k++) {
      const plan = cwPlan();
      expect(plan.length).toBe(CW_ROUNDS);
      expect(plan.map(r => r.colour.w).sort()).toEqual(CW_COLOURS.map(c => c.w).sort());
      plan.forEach(r => expect(VEHICLES.some(v => v.id === r.vehicle)).toBe(true));
    }
  });
  it('shuffles with the given random source', () => {
    let i = 0; const fixed = () => [0.9, 0.1, 0.5, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6, 0.05, 0.95][i++ % 11]!;
    const a = cwPlan(fixed); const b = cwPlan(() => 0);
    expect(a.map(r => r.colour.w)).not.toEqual(b.map(r => r.colour.w));
  });
});
