import { describe, expect, it } from 'vitest';
import { FAMILIES, onsetLen, splitWords, buildRounds, famRounds, levelFor } from './onsetrime';
import { GAME_META } from './meta';
import { HELP } from './help';

describe('🚀 Onset & Rime Rockets', () => {
  it('splits onset and rime by spelling', () => {
    expect(onsetLen('stop')).toBe(2);
    expect(onsetLen('cat')).toBe(1);
    expect(onsetLen('splash')).toBe(3);
    expect(onsetLen('queen')).toBe(2);
    expect(onsetLen('egg')).toBe(0);
    expect(onsetLen('my')).toBe(1);
    expect(onsetLen('ice cream')).toBe(0);
  });
  it('every family word really ends in its rime and has an onset', () => {
    for (const f of FAMILIES) for (const [w] of f.words) {
      expect(w.endsWith(f.rime), w + ' -' + f.rime).toBe(true);
      expect(w.length > f.rime.length, w).toBe(true);
    }
  });
  it('made-up onsets never make one of the family’s real words', () => {
    for (const f of FAMILIES) {
      const real = new Set(f.words.map(x => x[0]));
      for (const on of f.fake) expect(real.has(on + f.rime), on + f.rime).toBe(false);
      expect(f.fake.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('builds full rounds for every grade, unit words first', () => {
    for (const g of [3, 4, 5, 6, 7, 8, 9]) {
      const pool = [{ w: 'stop', p: '🛑' }, { w: 'Monday', p: '📅' }, { w: 'egg', p: '🥚' }, { w: 'cake', p: '🎂' }];
      const s = splitWords(pool, g, 4);
      expect(s.length).toBe(4);
      expect(s.some(x => x.w === 'Monday'.toLowerCase())).toBe(false);
      expect(s.some(x => x.w === 'egg')).toBe(false);
      s.forEach(x => expect(x.cut).toBe(onsetLen(x.w)));
      const b = buildRounds(g, 2);
      expect(b.length).toBe(2);
      b.forEach(r => { expect(r.tiles.filter(t => t.real).length).toBeGreaterThanOrEqual(3); expect(r.fam.lv).toBe(levelFor(g)); });
      const f = famRounds(g, 4);
      expect(f.length).toBe(4);
      expect(new Set(f.map(r => r.fam.rime)).size).toBe(4);
      f.forEach(r => { expect(r.choices.filter(c => c.ok).length).toBe(1); expect(r.choices.length).toBe(3); r.choices.filter(c => !c.ok).forEach(c => expect(c.w.endsWith(r.fam.rime)).toBe(false)); });
    }
  });
  it('is in the Sounds tab with teacher help', () => {
    const m = GAME_META.find(x => x.id === 'onsetrime');
    expect(m?.tab).toBe('Sounds');
    expect((HELP as Record<string, unknown>)['onsetrime']).toBeTruthy();
  });
});
