// @ts-nocheck -- 🎯 Activities grade fit (8 Dec 2026)
import { describe, it, expect } from 'vitest';
import { ACT_FIT, fitsGrade, recommendActs } from '../actfit';
import { GAME_META } from '../meta';
import { KEY_SENTENCES } from '../../data/keySentences';
import { DATA, unitsOf } from '../../lib/core';

describe('Activities grade fit', () => {
  it('every activity has a grade range', () => {
    const acts = GAME_META.filter(g => g.tab === 'Activities').map(g => g.id);
    expect(acts.filter(id => !ACT_FIT[id])).toEqual([]);
  });
  it('Grade 3 never gets past-tense or 中学 activities', () => {
    for (const id of ['alibi', 'fortunately', 'hotline', 'fsw', 'hotseat', 'opinion']) expect(fitsGrade(id, 3)).toBe(false);
    expect(fitsGrade('alibi', 6)).toBe(true);
  });
  it('every unit of every grade gets 3 fitting ⭐ picks', () => {
    for (const G of DATA) for (const u of unitsOf(G.id)) {
      const p = recommendActs(G.grade, (KEY_SENTENCES[G.id + '/' + u.id] || []).join('\n'));
      expect(p.length).toBe(3);
      p.forEach(id => expect(fitsGrade(id, G.grade)).toBe(true));
    }
  });
  it('picks follow the unit grammar', () => {
    expect(recommendActs(6, 'I went to the zoo.\nI ate ice cream.')[0]).toBe('alibi');
    expect(recommendActs(5, 'Where is the cat?\nIt is on the desk.')).toContain('mewo');
    expect(recommendActs(5, 'What would you like?\nI would like curry.')[0]).toBe('claydiner'); // 9 Dec 2026: the Clay Diner is the G5 restaurant pick; orderup follows
    expect(recommendActs(5, 'What would you like?\nI would like curry.')).toContain('orderup');
    expect(recommendActs(6, 'Save the animals.\nSea turtles eat jellyfish.\nWe can start from the 4Rs.')[0]).toBe('oceanchain');
    expect(recommendActs(4, "What time is it?\nIt's seven o'clock.")[0]).toBe('clocktower');
  });
});
