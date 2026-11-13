// @ts-nocheck -- test file
/* ⚔️ Criss Cross Attack rules: the deck, the fair draw, the seats each card reaches, stand / sit / reverse. */
import { describe, expect, it } from 'vitest';
import { CARD_TYPES, PEOPLE, DEFAULTS, cleanSettings, buildDeck, draw, targets, apply, standingCount, allStanding, toggleSeat, needsSeat } from './crisscross';

const seq = (xs: number[]) => { let i = 0; return () => xs[i++ % xs.length]; };
const key = (S: { r: number; c: number }[]) => S.map(s => `${s.r},${s.c}`).sort();

describe('the deck', () => {
  it('has every card of the RED SET: row, line, cross (stand AND sit), reverse, janken, pick 3 and the people cards', () => {
    const D = buildDeck(DEFAULTS);
    for (const sh of ['row', 'line', 'cross']) { expect(D.some(c => c.shape === sh && c.act === 'sit')).toBe(true); expect(D.some(c => c.shape === sh && c.act === 'stand')).toBe(true); }
    for (const sh of ['reverse', 'janken', 'pick3']) expect(D.some(c => c.shape === sh)).toBe(true);
    expect(D.filter(c => c.shape === 'people').length).toBe(PEOPLE.length);
    expect(D.find(c => c.shape === 'row').ja).toBe('横'); expect(D.find(c => c.shape === 'line').ja).toBe('縦'); expect(D.find(c => c.shape === 'cross').ja).toBe('十字');
    const sit = D.filter(c => c.act === 'sit' && c.shape !== 'people').length, stand = D.filter(c => c.act === 'stand' && c.shape !== 'people').length;
    expect(sit).toBeGreaterThan(stand); /* the class can win */
    expect(new Set(D.map(c => c.id)).size).toBe(D.length);
  });
  it('turned-off types and people are left out; teachers’ own cards are added (cleaned)', () => {
    const S = cleanSettings({ off: ['row', 'janken', 'nonsense'], people: ['clip'], custom: [{ en: '  Birthday this month ', ja: '今月が誕生日' }, { en: '' }] });
    expect(S.off).toEqual(['row', 'janken']);
    const D = buildDeck(S); expect(D.some(c => c.shape === 'row' || c.shape === 'janken')).toBe(false);
    expect(D.filter(c => c.shape === 'people').map(c => c.en)).toEqual(['Hairstyle: hair clip', 'Birthday this month']);
    expect(buildDeck(cleanSettings({ off: ['people'] })).some(c => c.shape === 'people')).toBe(false);
  });
  it('settings are clamped (2–8 rows and lines, 0–30 minutes)', () => {
    expect(cleanSettings({ rows: 99, cols: 0, minutes: -3 })).toMatchObject({ rows: 8, cols: 2, minutes: 0 });
    expect(cleanSettings(null)).toMatchObject({ rows: 5, cols: 6, minutes: 5, map: true });
  });
  it('the draw is a shuffle-bag: every card once before any card twice, never the same card twice in a row', () => {
    const D = buildDeck(DEFAULTS); let bag: string[] = []; let last = ''; const seen: string[] = [];
    for (let i = 0; i < D.length; i++) { const r = draw(D, bag, Math.random, last); bag = r.bag; seen.push(r.card.id); last = r.card.id; }
    expect(new Set(seen).size).toBe(D.length);
    for (let k = 0; k < 50; k++) { const r = draw(D, bag, Math.random, last); expect(r.card.id).not.toBe(last); bag = r.bag; last = r.card.id; }
    expect(() => draw([], [])).toThrow();
  });
});

describe('the seat map', () => {
  const at = { r: 2, c: 1 };
  it('ROW = the answerer’s row, LINE = their line, CROSS = both', () => {
    expect(key(targets('row', at, 4, 5))).toEqual(key([0, 1, 2, 3, 4].map(c => ({ r: 2, c }))));
    expect(key(targets('line', at, 4, 5))).toEqual(key([0, 1, 2, 3].map(r => ({ r, c: 1 }))));
    expect(targets('cross', at, 4, 5).length).toBe(5 + 4 - 1);
  });
  it('DIAGONAL, STAR, NEIGHBOURS and CORNERS stay inside the classroom', () => {
    expect(key(targets('diag', { r: 0, c: 0 }, 3, 3))).toEqual(key([{ r: 0, c: 0 }, { r: 1, c: 1 }, { r: 2, c: 2 }]));
    expect(key(targets('near', { r: 0, c: 0 }, 3, 3))).toEqual(key([{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 0, c: 1 }]));
    expect(targets('star', { r: 1, c: 1 }, 3, 3).length).toBe(9);
    expect(key(targets('corners', null, 3, 4))).toEqual(key([{ r: 0, c: 0 }, { r: 0, c: 3 }, { r: 2, c: 0 }, { r: 2, c: 3 }]));
    expect(targets('row', null, 3, 3)).toEqual([]); /* no seat chosen: nobody moves */
  });
  it('sit down / stand up / reverse change exactly the right seats; people cards change nothing by themselves', () => {
    const D = buildDeck(DEFAULTS); const S0 = allStanding(4, 5);
    const sitRow = D.find(c => c.shape === 'row' && c.act === 'sit'); const S1 = apply(S0, sitRow, at);
    expect(standingCount(S1)).toBe(15); expect(S1[2].every(x => !x)).toBe(true); expect(S0[2].every(Boolean)).toBe(true); /* never mutates */
    const standLine = D.find(c => c.shape === 'line' && c.act === 'stand'); const S2 = apply(S1, standLine, at);
    expect(S2[2][1]).toBe(true); expect(standingCount(S2)).toBe(16);
    const S3 = apply(S2, D.find(c => c.shape === 'reverse'), null); expect(standingCount(S3)).toBe(20 - 16);
    expect(apply(S3, D.find(c => c.shape === 'people'), at)).toEqual(S3);
    expect(toggleSeat(S3, { r: 0, c: 0 })[0][0]).toBe(!S3[0][0]);
    expect(needsSeat(sitRow)).toBe(true); expect(needsSeat(D.find(c => c.shape === 'reverse'))).toBe(false);
  });
  it('a whole class can be seated with the deck (the game is winnable)', () => {
    const D = buildDeck(DEFAULTS).filter(c => c.act === 'sit' && needsSeat(c)); let S = allStanding(5, 6); let guard = 0;
    while (standingCount(S) && guard++ < 200) { const r = guard % 5, c = (guard * 7) % 6; S = apply(S, D[guard % D.length], { r, c }); }
    expect(standingCount(S)).toBe(0);
  });
  it('card types match the brief: every type has English, Japanese and an icon', () => {
    for (const t of CARD_TYPES) { expect(t.en.length).toBeGreaterThan(2); expect(t.ja.length).toBeGreaterThan(0); expect(t.icon.length).toBeGreaterThan(0); }
  });
});
