// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🎭 Chess-truth audit for everything the theatre shows or sends students to (Phase 2):
   - king + pawn endgame claims are PROVEN with an exact solver (kpk.ts), not a shallow search;
   - every Chess Mastery concept exercise and Discover lesson (the "Have I really learned it?" pool) is legal, its
     check/mate symbols are true, and the engine does not find its answer clearly worse than the best move;
   - every theatre practice position is new (not a demonstration board), legal, and its answer is right. */
import { describe, expect, it } from 'vitest';
import { Board, uci } from '../games/chess';
import { analyse, scoreMove, MATE } from '../games/engine';
import { PUZZLES } from '../games/radarTrain';
import { CONCEPT_EX, SKILLS } from '../games/radarMastery';
import { kpk } from './kpk';
import { LESSONS, FEN } from './lessonData';
import { compiledLesson } from './lessonRegistry';
import { compile } from './lessonScript';

const isKPK = (fen: string) => /^[1-8kKpP/]+$/.test(fen.split(' ')[0]) && (fen.split(' ')[0].match(/[pP]/g) || []).length === 1;
const winning = (fen: string) => { const B = new Board(fen); return B.moves().filter(m => { B.make(m); const v = kpk(B.fen()); B.unmake(); return v === 'win'; }).map(uci); };

describe('🎭 exact endgame truth (king + pawn v king)', () => {
  it('the solver agrees with textbook positions', () => {
    expect(kpk(FEN.opposition)).toBe('win'); expect(winning(FEN.opposition).sort()).toEqual(['e6d6', 'e6f6']); /* only the sideways steps keep the win */
    expect(kpk(FEN.squareOut)).toBe('win'); const B = new Board(FEN.squareIn); B.make(B.parse('b6')); expect(kpk(B.fen())).toBe('draw'); /* inside the square: caught */
    expect(kpk('8/8/8/8/8/8/8/k1K1P3 w - - 0 1')).toBe('win'); expect(kpk('4k3/4P3/4K3/8/8/8/8/8 b - - 0 1')).toBe('draw'); /* stalemate */
  });
  it('every K+P exercise in Chess Mastery has only winning answers (and at least one)', () => {
    for (const c of CONCEPT_EX.filter(c => isKPK(c.fen))) { const W = winning(c.fen); expect(W.length, c.title).toBeGreaterThan(0); for (const s of c.sol) expect(W, `${c.title}: ${s}`).toContain(s); }
  }, 20000); /* exact K+P search: ~5 s alone, slower while other engine tests run in parallel (the 5 s default made it flaky) */
  it('the endgame lesson’s claims are proven', () => {
    const C = compiledLesson('endgame'); const opp = C.asks.find(a => a.ask.id === 'end-opp'); expect(opp.ask.sol.sort()).toEqual(winning(opp.fen).sort());
    const catchQ = C.asks.find(a => a.ask.id === 'end-catch'); expect(kpk(catchQ.fen)).toBe('draw'); /* Black to move inside the square: it is a draw */
  });
});

describe('🎭 the exercises students are tested on are true', () => {
  it('every Mastery concept exercise and puzzle: legal answer, no clearly better move, true + and # marks', () => {
    for (const p of [...PUZZLES.map(x => ({ id: x.id, fen: x.fen, sol: x.sol })), ...CONCEPT_EX.map(x => ({ id: x.title, fen: x.fen, sol: x.sol }))]) {
      const B = new Board(p.fen); const m = B.moves().find(x => uci(x) === p.sol[0]); expect(m, p.id).toBeTruthy();
      if (isKPK(p.fen)) continue;
      const best = analyse(p.fen, { maxDepth: 5, ms: 1500 }); const s = scoreMove(p.fen, m, { maxDepth: 4, ms: 1500 }).score;
      expect(s, `${p.id}: ${p.sol[0]} scores ${s}, best ${best.score}`).toBeGreaterThanOrEqual(best.score - 120);
    }
  }, 120000);
  it('every Discover lesson in the skill map: legal, and its + / # symbols are true', () => {
    for (const s of SKILLS.filter(x => x.lesson)) {
      const B = new Board(s.lesson.fen); const m = B.parse(s.lesson.san); expect(m, s.id).toBeTruthy(); B.make(m);
      if (/#$/.test(s.lesson.san)) expect(B.isMate(), `${s.id} ${s.lesson.san}`).toBe(true);
      else if (/\+$/.test(s.lesson.san)) expect(B.inCheck(), `${s.id} ${s.lesson.san}`).toBe(true);
    }
  });
});

describe('🎭 practice positions (PRACTISE step)', () => {
  it('every watch/build lesson has a practice position that is NOT one of the demonstration boards', () => {
    const demo = new Set(LESSONS.filter(l => l.mode !== 'tool').flatMap(l => compile(l.id, l.script).fens.map(f => f.split(' ')[0])));
    for (const L of LESSONS.filter(l => l.mode !== 'tool')) { expect(L.practice && L.practice.length, L.id).toBeGreaterThan(0); for (const p of L.practice) expect(demo.has(p.fen.split(' ')[0]), `${L.id} practice`).toBe(false); }
    expect(compiledLesson('fork').phases.map(p => p.p)).toEqual(expect.arrayContaining(['discover', 'observe', 'predict', 'reveal', 'understand', 'practise']));
  });
  it('every practice answer is right: proven for K+P, mate when it says mate, otherwise not worse than the engine’s best', () => {
    for (const L of LESSONS.filter(l => l.practice)) for (const p of L.practice) {
      const B = new Board(p.fen); for (const s of p.sol) expect(B.parse(s), `${L.id}: ${s}`).toBeTruthy();
      if (isKPK(p.fen)) { const W = winning(p.fen); for (const s of p.sol) expect(W).toContain(uci(B.parse(s))); continue; }
      const m = B.parse(p.sol[0]); const best = analyse(p.fen, { maxDepth: 5, ms: 1500 }); const sc = scoreMove(p.fen, m, { maxDepth: 4, ms: 1500 }).score;
      expect(sc, `${L.id} practice ${p.sol[0]}: ${sc} vs best ${best.score}`).toBeGreaterThanOrEqual(Math.min(best.score, MATE - 1000) - 120);
    }
  }, 120000);
});
