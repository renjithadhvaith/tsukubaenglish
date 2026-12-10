import { describe, expect, it } from 'vitest';
import { MATCH_SETS, sameObject, uniqueObjects, yearOf } from './matchcut';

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
  it('no object shows twice (other angles, matching pairs)', () => {
    for (const s of MATCH_SETS.map(uniqueObjects)) s.items.forEach((a, i) => s.items.slice(i + 1).forEach((b) => expect(sameObject(a, b), s.w + ': ' + a.f + ' / ' + b.f).toBe(false)));
    const cs = uniqueObjects(MATCH_SETS.find((s) => s.w === 'candlestick')!);
    expect(cs.items.filter((i) => /Pricket MET sf41-190/.test(i.f))).toHaveLength(1);
    expect(MATCH_SETS.map(uniqueObjects).every((s) => s.items.length >= 2)).toBe(true);
  });
});
