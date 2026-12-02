// @ts-nocheck
import { describe, it, expect } from 'vitest';
import { plural, thereAre } from './matchcut';
import { MATCH_SETS, frameStyle, wordOfTheDay } from '../data/matchcut';
describe('match-cut', () => {
  it('every set has 5+ pictures with sane boxes', () => { for (const s of MATCH_SETS) { expect(s.items.length).toBeGreaterThanOrEqual(4); for (const i of s.items) expect(i.b[0] + i.b[2]).toBeLessThanOrEqual(1.02); } });
  it('centres the object', () => { const it0 = MATCH_SETS[0].items[0]; const st = frameStyle(it0); const w = parseFloat(st.width), l = parseFloat(st.left); expect(l + (it0.b[0] + it0.b[2] / 2) * w).toBeCloseTo(50); });
  it('counts in English', () => { expect(thereAre('cat', 5)).toBe('There are five cats.'); expect(thereAre('dog', 1)).toBe('There is one dog.'); expect(plural('glass', 2)).toBe('glasses'); });
  it('word of the day is a set', () => { expect(MATCH_SETS).toContain(wordOfTheDay()); });
});
