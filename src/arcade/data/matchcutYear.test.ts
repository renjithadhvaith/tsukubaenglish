import { describe, expect, it } from 'vitest';
import { MATCH_SETS, yearOf } from './matchcut';

describe('🕰️ Match Cut pictures go oldest → newest', () => {
  it('reads the labels', () => {
    expect(yearOf('332–30 B.C. (Egypt)')).toBe(-332);
    expect(yearOf('6th century B.C.')).toBe(-550);
    expect(yearOf('4th–7th century')).toBe(350);
    expect(yearOf('1st–2nd century A.D. (Rome)')).toBe(50);
    expect(yearOf('A.D. 60–70 (Egypt)')).toBe(60);
    expect(yearOf('about 400 A.D.')).toBe(400);
    expect(yearOf('late 1400s')).toBe(1480);
    expect(yearOf('mid-1200s')).toBe(1250);
    expect(yearOf('about 1813')).toBe(1813);
    expect(yearOf('very old! (two heads!)')).toBe(-99999);
  });
  it('every word is in time order', () => {
    for (const s of MATCH_SETS) {
      const ys = s.items.map((i) => yearOf(i.d));
      expect(ys).toEqual([...ys].sort((a, b) => a - b));
    }
  });
});
