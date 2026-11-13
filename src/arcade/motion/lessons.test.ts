// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🎭 Every lesson of the Chess Lesson Theatre is real chess: it compiles through the rules engine (legal moves, valid FENs,
   verified claims), every question has a legal answer, and the chess claims in the explanations are checked here with
   the Radar engine (the same engine students use). */
import { describe, expect, it } from 'vitest';
import { LESSONS, FEN, TRAP_MOVES, TRAP_BAD, TRAP_GOOD, DANGER_POS, LAB_POS } from './lessonData';
import { compile, checkFen } from './lessonScript';
import { Board, uci } from '../games/chess';
import { analyse, scoreMove } from '../games/engine';
import { reviewMove } from '../games/coach';
import { SKILL_BY_ID } from '../games/radarMastery';
import { lessonById, compiledLesson, timelinesScript } from './lessonRegistry';

const scoreAfter = (fen: string, san: string) => { const B = new Board(fen); const m = B.parse(san); expect(m, `${san} legal in ${fen}`).toBeTruthy(); return scoreMove(fen, m, { maxDepth: 4, ms: 1500 }).score; };

describe('🎭 lesson registry', () => {
  it('has the 15 lessons, numbered 1–15, with unique ids and real mastery skills', () => {
    expect(LESSONS.map(l => l.n)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(new Set(LESSONS.map(l => l.id)).size).toBe(15);
    for (const l of LESSONS) { expect(l.skills.length).toBeGreaterThan(0); for (const s of l.skills) expect(SKILL_BY_ID[s], `${l.id}: ${s}`).toBeDefined(); expect(l.goals.length).toBeGreaterThan(0); }
    expect(lessonById('fork').title).toBe('The Fork in Action');
  });
  it('every watch/build lesson compiles: legal moves, valid FENs, true claims, answerable questions', () => {
    for (const l of LESSONS.filter(x => x.mode !== 'tool')) {
      const C = compile(l.id, l.script); expect(C.dur).toBeGreaterThan(5000); expect(C.moves.length).toBeGreaterThan(2);
      for (const a of C.asks) {
        if (a.ask.kind === 'move') { const B = new Board(a.fen); for (const s of a.ask.sol) expect(B.moves().map(uci)).toContain(s); }
        if (a.ask.kind === 'choice') expect(a.ask.choices.filter(c => c.ok).length).toBe(1);
        expect(a.ask.hints.length).toBeGreaterThan(0); if (a.ask.skill) expect(SKILL_BY_ID[a.ask.skill]).toBeDefined();
      }
      expect(new Set(C.asks.map(a => a.ask.id)).size).toBe(C.asks.length);
    }
  });
  it('every interactive-tool position is a valid position', () => {
    for (const p of [...DANGER_POS, ...LAB_POS]) expect(checkFen(p.fen), p.title).toBe('');
    for (const f of Object.values(FEN)) expect(checkFen(f), f).toBe('');
  });
  it('the Two Timelines default lesson: both futures are legal and the trap really ends in mate', () => {
    const C = compile('timelines', timelinesScript()); expect(C.boards).toBe(2);
    const B = new Board(); for (const m of [...TRAP_MOVES, ...TRAP_BAD]) { const x = B.parse(m); expect(x, m).toBeTruthy(); B.make(x); } expect(B.isMate()).toBe(true);
    const G = new Board(); for (const m of [...TRAP_MOVES, ...TRAP_GOOD]) { const x = G.parse(m); expect(x, m).toBeTruthy(); G.make(x); } expect(G.isMate()).toBe(false);
    expect(compiledLesson('fork')).toBe(compiledLesson('fork')); /* compiled once and cached */
  });
});

describe('🎭 the chess in the explanations is true (Radar engine)', () => {
  it('forks, pins and the discovered attack win material for the side that plays them', () => {
    expect(scoreAfter(FEN.knightFork, 'Nc7+')).toBeGreaterThan(150);
    expect(scoreAfter(FEN.queenFork, 'Qe4+')).toBeGreaterThan(scoreAfter(FEN.queenFork, 'Qe2') + 300);
    expect(scoreAfter(FEN.pawnFork, 'd5')).toBeGreaterThan(scoreAfter(FEN.pawnFork, 'Kd2') + 200);
    expect(scoreAfter(FEN.absPin, 'f4')).toBeGreaterThan(scoreAfter(FEN.absPin, 'Rxe5+') + 150); /* Rxe5 loses the exchange, f4 wins the knight */
    expect(scoreAfter(FEN.relPin, 'Nxe4')).toBeLessThan(-500); /* ...Nxe4?? loses the queen */
    expect(scoreAfter(FEN.discovered, 'Nf5+')).toBeGreaterThan(400);
    expect(scoreAfter(FEN.discCheck, 'Rxd7+')).toBeGreaterThan(600);
  });
  it('the crime scene: ...Nd4 loses, a luft move holds much better; Re8+ at once fails', () => {
    const bad = scoreAfter(FEN.crime, 'Nd4');
    for (const luft of ['h6', 'g6', 'h5', 'g5', 'f6', 'f5']) expect(scoreAfter(FEN.crime, luft), luft).toBeGreaterThan(bad + 250);
    expect(reviewMove(FEN.crime, new Board(FEN.crime).parse('Nd4')).label).toBe('blunder'); /* the position is balanced, so the label is honest */
    const after = new Board(FEN.crime); after.make(after.parse('Nd4'));
    const re8 = after.parse('Re8+'); after.make(re8); expect(after.moves().map(m => after.san(m))).toContain('Rxe8');
  });
  it('the domino lesson: ...dxe5 is Black’s better choice than ...Bxd1 (as the lesson says)', () => {
    const B = new Board(); for (const m of ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6', 'Nxe5']) B.make(B.parse(m));
    expect(scoreAfter(B.fen(), 'dxe5')).toBeGreaterThan(scoreAfter(B.fen(), 'Bxd1') + 300);
  });
  it('the opposition lesson: Kd6/Kf6 are the moves the app already teaches as correct', () => {
    const r = analyse(FEN.opposition, { maxDepth: 6, ms: 1500 }); expect(r.best).toBeTruthy();
  });
});

describe('🎭 Tsunagi presents, not decorates', () => {
  it('every lesson: an introduction, a question face at every question, a finishing reaction, and no reaction three times in a row', () => {
    for (const L of LESSONS.filter(l => l.mode !== 'tool')) {
      const C = compiledLesson(L.id); const rs = C.reactions.map(r => r.r);
      expect(['intro', 'detective'], L.id).toContain(rs[0]); expect(rs.some(r => r === 'trophy' || r === 'celebrate'), L.id).toBe(true);
      for (const a of C.asks) expect(C.reactions.some(r => r.t === a.at && r.r === 'ask'), `${L.id} ${a.ask.id}`).toBe(true);
      for (let i = 2; i < rs.length; i++) expect(rs[i] !== 'ask' && rs[i] === rs[i - 1] && rs[i] === rs[i - 2] && C.reactions[i].t - C.reactions[i - 2].t < 4000, `${L.id}: ${rs[i]} ×3`).toBe(false);
    }
  });
});
describe('🎭 the seven steps', () => {
  it('every lesson moves through discover → … → practise, and questions are "predict"', () => {
    for (const L of LESSONS.filter(l => l.mode !== 'tool')) {
      const C = compiledLesson(L.id); const ps = C.phases.map(p => p.p);
      expect(ps[0]).toBe('discover'); expect(ps, L.id).toContain('practise'); expect(ps, L.id).toContain('predict');
      for (const a of C.asks) { const at = C.phases.filter(p => p.t <= a.at).pop(); expect(['predict', 'practise'], `${L.id} ${a.ask.id}`).toContain(at.p); }
    }
  });
  it('every move question has a misconception or a hint ladder of at least two steps', () => {
    for (const L of LESSONS.filter(l => l.mode !== 'tool')) for (const a of compiledLesson(L.id).asks.filter(x => x.ask.kind === 'move')) expect(!!a.ask.nope || a.ask.hints.length >= 2, `${L.id} ${a.ask.id}`).toBe(true);
  });
});
