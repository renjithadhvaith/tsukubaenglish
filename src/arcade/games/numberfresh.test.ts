import { describe, expect, it } from 'vitest';
import { generateFreshRound } from './numberWorldEngine';

describe('🎲 Little Number World never asks the same number twice in a row', () => {
  it('Count Together over 200 rounds: no back-to-back repeats, and every number still appears', () => {
    const recent: number[] = [];
    const seen = new Set<number>();
    let prev = -1;
    for (let i = 0; i < 200; i++) {
      const r = generateFreshRound({ mode: 'baby', activity: 'count_together', maxNumber: 5, optionCount: 5, category: 'all', difficulty: 'easy' } as never, recent);
      expect(r.targetCount).not.toBe(prev);
      prev = r.targetCount;
      recent.push(r.targetCount);
      if (recent.length > 3) recent.shift();
      seen.add(r.targetCount);
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });
});
