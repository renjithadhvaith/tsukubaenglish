import { describe, expect, it } from 'vitest';
import { UNITS, unitsOf, wordsFor, wordInfo, linePieces, lineText, isDone, article, accepts } from './ecData';

describe('🪐 Enjoy Communication data', () => {
  it('has all 8 units for grade 5 and grade 6, in order', () => {
    expect(unitsOf(5).map((u) => u.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(unitsOf(6).map((u) => u.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(new Set(UNITS.map((u) => u.id)).size).toBe(16);
  });
  it('every comic has 4 panels, each with 1–3 lines in English and Japanese', () => {
    for (const u of UNITS) {
      expect(u.comic.panels.length, u.id).toBe(4);
      for (const p of u.comic.panels) {
        expect(p.lines.length).toBeGreaterThan(0);
        expect(p.lines.length).toBeLessThanOrEqual(3);
        for (const l of p.lines) { expect(l.en.trim().length).toBeGreaterThan(1); expect(l.ja.trim().length).toBeGreaterThan(0); }
        for (const c of p.cast) { expect(c.x).toBeGreaterThanOrEqual(40); expect(c.x).toBeLessThanOrEqual(360); }
        /* every speaker (except the narrator / an off-panel voice already on stage earlier) is drawn in the panel or speaks from off-panel on purpose */
      }
      /* the last panel always shows the card */
      expect(u.comic.panels[3]!.cast.some((c) => c.hold === 'card'), u.id).toBe(true);
    }
  });
  it("Tsunagi's sample card fills every slot with a word the slot really takes", () => {
    for (const u of UNITS) {
      const c = u.card;
      for (const s of c.slots) {
        const v = c.sample.fill[s.id];
        expect(v, u.id + ' ' + s.id).toBeTruthy();
        expect(wordsFor(c, s.id), u.id + ' ' + s.id).toContain(v);
        if (!s.pick) expect(s.accept && s.accept.length, u.id + ' ' + s.id).toBeTruthy();
      }
      expect(isDone(c, c.sample.fill)).toBe(true);
      expect(wordInfo(c, c.sample.fill[c.pic]) || c.slots.find((s) => s.id === c.pic)?.pick, u.id + ' picture').toBeTruthy();
    }
  });
  it('every slot used on a line exists, and every slot is on a line; every accepted group exists', () => {
    for (const u of UNITS) {
      const c = u.card; const ids = c.slots.map((s) => s.id); const used = new Set<string>();
      for (const l of c.lines) for (const t of l) if (typeof t !== 'string') { if ('s' in t) { expect(ids, u.id).toContain(t.s); used.add(t.s); } if ('a' in t) expect(ids).toContain(t.a); }
      for (const id of ids) expect(used.has(id), u.id + ' ' + id).toBe(true);
      const groups = c.chips.map((g) => g.id);
      for (const s of c.slots) for (const a of s.accept || []) expect(groups, u.id + ' ' + a).toContain(a);
      for (const g of c.chips) expect(c.slots.some((s) => accepts(c, s.id, g.id)), u.id + ' unused group ' + g.id).toBe(true);
    }
  });
  it("builds the sample sentences exactly like the textbook models", () => {
    const g = (id: string) => UNITS.find((u) => u.id === id)!.card;
    const text = (id: string) => { const c = g(id); return c.lines.map((l) => lineText(l, c.sample.fill, c.sample.name)); };
    expect(text('g5u2')).toEqual(['Happy birthday, Zib!', 'Your birthday is July 7th.', 'This is a cool cap for you.']);
    expect(text('g5u5')[0]).toBe('We have a nice park.');
    expect(text('g5u8')[1]).toBe('He is a great teacher.');
    expect(text('g6u4')[3]).toBe('France is a nice country.');
    expect(text('g6u6').slice(0, 3)).toEqual(['Let’s save the sea turtles.', 'Sea turtles live in the sea.', 'Plastic is a big problem.']);
    expect(text('g6u8')[2]).toBe('I want to be a teacher.');
  });
  it('a / an follows the next word, and empty slots show as blanks', () => {
    expect(article('old')).toBe('an'); expect(article('astronaut')).toBe('an'); expect(article('umbrella')).toBe('an');
    expect(article('new')).toBe('a'); expect(article('unicycle')).toBe('a'); expect(article(undefined)).toBe('a');
    const c = UNITS.find((u) => u.id === 'g5u2')!.card;
    expect(lineText(c.lines[2]!, { adj: 'old' }, '')).toBe('This is an old ___ for you.');
    expect(linePieces(c.lines[0]!, {}, '').some((p) => p.name && p.empty)).toBe(true);
    const f = UNITS.find((u) => u.id === 'g6u5')!.card;
    expect(lineText(f.lines[3]!, { country: 'the Philippines', adj: 'interesting' }, '')).toBe('The Philippines is an interesting country.');
  });
});

import { FACES, faceById, planetVoiceLines } from './ecData';
import { f3dFor } from '../data/fluent3d';
describe('🙂 faces and 🎙️ voice lines', () => {
  it('every face has its clay 3D picture and a unique id', () => {
    expect(new Set(FACES.map((f) => f.id)).size).toBe(FACES.length);
    for (const f of FACES) expect(f3dFor(f.e), f.id).toBeTruthy();
    expect(faceById('ninja')?.e).toBe('🥷');
  });
  it('lists every comic line once, plus Tsunagi’s sample sentences', () => {
    const v = planetVoiceLines();
    expect(new Set(v).size).toBe(v.length);
    expect(v).toContain('T-S-U-N-A-G-I. Tsunagi.');
    expect(v).toContain('This is a cool cap for you.');
    expect(v).toContain('Good luck!');
    expect(v).not.toContain('pizza');
    expect(planetVoiceLines(true)).toContain('pizza');
  });
});

import { coverWord } from './ecData';
describe('📒 album photos (21 Nov 2026)', () => {
  it('no two units of an album show the same picture', () => {
    for (const g of [5, 6] as const) {
      const ws = unitsOf(g).map(u => { const w = coverWord(u.card); const i = wordInfo(u.card, w); expect(i, u.id + ' cover ' + w).toBeTruthy(); return i!.w + '|' + i!.e; });
      const words = ws.map(x => x.split('|')[0]); const pics = ws.map(x => x.split('|')[1]);
      expect(new Set(words).size, 'grade ' + g + ' words ' + words.join(', ')).toBe(words.length);
      expect(new Set(pics).size, 'grade ' + g + ' pictures ' + pics.join(' ')).toBe(pics.length);
    }
  });
});
