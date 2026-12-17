import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  rng, makeFlip, flipPress, flipSolved, makeSlide, slideTap, slideSolved, slideTarget, makePop, popGroup, popRemove, popHasMove, popLeft,
  makeMines, minesOpen, minesWon, makeFlood, floodFill, floodDone, floodPar, floodBest, makeTangle, crossings, makeNet, netWon, rot,
  PEG_BOARDS, pegsFrom, pegHint, pegCount, pegJump, makeCode, codeScore, PICTURES, picClues, picWon, makeTents, tentsWon, makeAkari, akariWon,
} from './logic';

describe('🥷 Puzzle Dojo logic', () => {
  it('Lantern Flip: pressing the stored lanterns lights everything', () => {
    for (let s = 1; s < 30; s++) { const p = makeFlip(4, 5, rng(s)); expect(flipSolved(p.on)).toBe(false); let on = p.on; p.sol.forEach((v, i) => { if (v) on = flipPress(on, 4, i); }); expect(flipSolved(on)).toBe(true); }
  });
  it('Word Slide: the target spells the word, a scramble differs, and tapping works in a line', () => {
    expect(slideTarget('cat', 3)).toEqual(['C', 'A', 'T', '⭐', '⭐', '⭐', '⭐', '⭐', '']);
    const p = makeSlide('baseball', 3, 80, rng(3)); expect(slideSolved(p.tiles, p.target)).toBe(false);
    expect(slideTap(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', ''], 3, 6)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', '', 'G', 'H']); // a whole row slides
    expect(slideTap(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', ''], 3, 0)).toBeNull();
  });
  it('Candy Pop: groups pop, columns fall and close up', () => {
    const g = [[0, 0, 1], [1, 2, 2], [0, 1, 1]]; const grp = popGroup(g, 0, 0); expect(grp.length).toBe(2);
    const g2 = popRemove(g, grp); expect(g2[0]).toEqual([1, -1, -1]); expect(popLeft(g2)).toBe(7);
    const big = makePop(10, 8, 4, rng(9)); expect(popHasMove(big)).toBe(true);
  });
  it('Ninja Mines: the first tap is always safe and opens an area', () => {
    for (let s = 1; s < 20; s++) { const m = makeMines(9, 9, 12, 40, rng(s)); expect(m.mine.filter(Boolean).length).toBe(12); expect(m.mine[40]).toBe(false); expect(m.num[40]).toBe(0); const o = minesOpen(m, new Array(81).fill(false), 40); expect(o.filter(Boolean).length).toBeGreaterThan(1); expect(minesWon(m, m.mine.map(v => !v))).toBe(true); }
  });
  it('Paint Flood: the par solver finishes and the hint is a real color', () => {
    for (let s = 1; s < 10; s++) { const g = makeFlood(10, 5, rng(s)); const par = floodPar(g, 10, 5); expect(par).toBeGreaterThan(3); expect(par).toBeLessThan(40); const b = floodBest(g, 10, 5); expect(b).not.toBe(g[0]); expect(floodDone(floodFill(new Array(4).fill(1), 2, 1))).toBe(true); }
  });
  it('Yarn Untangle: the home picture has no crossings and the start has some', () => {
    for (let s = 1; s < 12; s++) { const t = makeTangle(10, rng(s)); expect(crossings(t.home, t.edges).size).toBe(0); expect(crossings(t.pts, t.edges).size).toBeGreaterThan(0); }
  });
  it('Power Town: the stored rotation wins, the scramble does not', () => {
    for (let s = 1; s < 12; s++) { const p = makeNet(5, rng(s)); expect(netWon(5, p.sol)).toBe(true); expect(netWon(5, p.tiles)).toBe(false); }
    expect(rot(1)).toBe(2); expect(rot(8)).toBe(1);
  });
  it('Peg Jump: every board can be solved to one peg', () => {
    for (const b of PEG_BOARDS.filter(x => x.id !== 'full')) { const p = pegsFrom(b.rows); expect(p.length, b.id).toBe(49); expect(pegHint(p, 400000), b.id).not.toBeNull(); }
    expect(pegCount(pegsFrom(PEG_BOARDS[4]!.rows))).toBe(32);
    expect(pegJump(pegsFrom(PEG_BOARDS[4]!.rows), 3 * 7 + 1, 3 * 7 + 3)).not.toBeNull();
  });
  it('Color Code: black and white pegs are counted like Mastermind', () => {
    expect(codeScore([0, 1, 2, 3], [0, 1, 2, 3])).toEqual([4, 0]); expect(codeScore([0, 1, 2, 3], [3, 2, 1, 0])).toEqual([0, 4]); expect(codeScore([0, 0, 1, 1], [0, 1, 0, 2])).toEqual([1, 2]);
    expect(new Set(makeCode(4, 6, false, rng(2))).size).toBe(4);
  });
  it('Picture Logic: every picture word already has an American voice clip', () => {
    const ks = new Set(Object.keys(JSON.parse(readFileSync(resolve(__dirname, '../../../../public/voice/index.json'), 'utf8')).lines));
    for (const p of PICTURES) expect(ks.has(p.word), p.word).toBe(true);
    for (const c of ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'brown']) expect(ks.has(c), c).toBe(true);
  });
  it('Picture Logic: every picture is square and solves itself', () => {
    for (const p of PICTURES) { const h = p.rows.length, w = p.rows[0]!.length; expect(w, p.word).toBe(h); expect(p.rows.every(r => r.length === w), p.word).toBe(true); const fill = p.rows.join('').split('').map(c => c === '#'); expect(picWon(fill, w, h, picClues(p.rows)), p.word).toBe(true); }
  });
  it('Camp Tsukuba: the made tents follow every rule', () => {
    for (let s = 1; s < 20; s++) { const p = makeTents(8, rng(s)); expect(tentsWon(p, p.sol)).toBe(true); expect(tentsWon(p, new Array(64).fill(false))).toBe(false); }
  });
  it('Lantern House: the made bulbs light every floor square with no clashes', () => {
    for (let s = 1; s < 20; s++) { const p = makeAkari(7, rng(s)); expect(akariWon(p, p.sol)).toBe(true); }
  });
});

import { explainClue } from './rules';
describe('🖼️ Picture Logic clue explainer', () => {
  it('explains 1 then 2 down a column, a full row and an empty line', () => {
    const a = explainClue([1, 2], 'col', 5); expect(a.en).toContain('1, then 2'); expect(a.en).toContain('top to bottom'); expect(a.pic).toBe('⬛⬜⬛⬛'); expect(a.ja).toContain('上から');
    expect(explainClue([5], 'row', 5).en).toContain('whole row');
    expect(explainClue([0], 'row', 5).en).toContain('nothing');
    expect(explainClue([3], 'row', 5).pic).toBe('⬛⬛⬛');
  });
});

/* 17 Dec 2026: the four new puzzles always have exactly one answer, and the answer is accepted */
import * as L2 from './logic2';
describe('🥷 new puzzles: one fair answer each', () => {
  for (const d of [0, 1, 2]) it(`level ${d + 1}`, () => {
    for (let s = 1; s <= 12; s++) {
      const de = L2.makeDetective(d, rng(s));
      expect(L2.detectiveCount(de.n, de.cats.length, de.clues)).toBe(1);
      expect(de.clues.every(k => /^[A-Z][^.]*\.$/.test(k.text))).toBe(true);
      expect(L2.detectiveWon(de, de.cats.map((_, c) => [...Array(de.n)].map((_, q) => [...Array(de.n)].map((_, a) => (de.sol[c]![q] === a ? 2 : 1)))))).toBe(true);
      const se = L2.makeSea(d, rng(s));
      expect(L2.seaCount(se.n, se.fleet, se.rowN, se.colN, se.given)).toBe(1);
      expect(L2.seaWon(se, se.ship.map(v => (v ? 1 : 2)))).toBe(true);
      expect(se.ship.filter(Boolean).length).toBe(se.fleet.reduce((a, b) => a + b, 0));
      const h = L2.makeHashi(d, rng(s));
      expect(L2.hashiCount(h.isl, h.edges)).toBe(1);
      expect(L2.hashiWon(h, h.sol)).toBe(true);
      const su = L2.makeSudoku(d, rng(s));
      expect(L2.sudokuCount(su, su.sol.map((v, i) => (su.given[i] ? v : -1)))).toBe(1);
      expect(L2.sudokuWon(su, su.sol)).toBe(true);
      expect(L2.sudokuClash(su, su.sol).size).toBe(0);
    }
  });
  it('says Sea Battle squares as letter + number', () => {
    expect(L2.coord(6, 0)).toBe('A1');
    expect(L2.coord(6, 9)).toBe('D2');
  });
});

