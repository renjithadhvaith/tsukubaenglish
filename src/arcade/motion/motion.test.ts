// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🎭 The motion engine: chess truth (legal moves only, castling, en passant, promotion, check, mate), the deterministic
   timeline (frameAt), the one clock (MotionPlayer: play, pause, questions, seek, step, restart, speed, reduced motion)
   and the motion quality checks on every lesson. */
import { describe, expect, it } from 'vitest';
import { compile, frameAt, fenAt, piecesAt, checkFen } from './lessonScript';
import { MotionPlayer } from './motionEngine';
import { motionReport } from './motionChecks';
import { glide, spring, readMs, MOTION } from './motionConfig';
import { LESSONS } from './lessonData';
import { compiledLesson } from './lessonRegistry';
import { Board } from '../games/chess';

const S = (fen: string, moves: string[], extra: any[] = []) => compile('t', [{ t: 'scene', fen }, ...moves.map(m => ({ t: 'move', m })), ...extra]);
const at = (C, sq: string, t: number) => { const s = (sq.charCodeAt(1) - 49) * 8 + sq.charCodeAt(0) - 97; return piecesAt(C, 0, t).find(p => p.o > 0.5 && Math.round(p.f) === (s & 7) && Math.round(p.r) === (s >> 3) && Math.abs(p.f - Math.round(p.f)) < 1e-6 && Math.abs(p.r - Math.round(p.r)) < 1e-6); };

describe('🎭 chess truth in the compiler', () => {
  it('refuses illegal moves, bad FENs and untrue claims', () => {
    expect(() => S('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ['e5'])).toThrow(/not a legal move/);
    expect(() => S('8/8/8/8/8/8/8/8 w - - 0 1', [])).toThrow(/exactly one king/);
    expect(() => S('4k3/8/8/8/8/8/8/P3K3 w - - 0 1', [])).toThrow(/first or last rank/);
    expect(() => S('4k3/8/8/8/8/8/8/4K2r w - - 0 1', [])).not.toThrow(); /* White to move and in check: a legal position */
  });
  it('a position where the side NOT to move is in check is rejected', () => {
    expect(checkFen('4k3/8/8/8/8/8/8/4K2R b - - 0 1')).toBe(''); /* black king e8 not attacked */
    expect(checkFen('4k3/8/8/8/8/8/8/4R1K1 w - - 0 1')).toMatch(/NOT to move/);
  });
  it('rejects a false claim (a "checkmate" that is not mate)', () => {
    expect(() => compile('t', [{ t: 'scene', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' }, { t: 'move', m: 'Rd7', expect: { mate: true } }])).toThrow(/expected checkmate/);
    expect(() => compile('t', [{ t: 'scene', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' }, { t: 'move', m: 'Rd8', expect: { mate: true } }])).not.toThrow();
  });
  it('castling moves the rook with the king (both glide, same clock)', () => {
    const C = S('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', ['O-O', 'O-O-O']); const m = C.keys[0][1];
    expect(m.mv.rook).toEqual({ id: expect.any(String), from: 7, to: 5 });
    const mid = (m.t0 + m.t1) / 2; const k = piecesAt(C, 0, mid).find(p => p.id === m.mv.id), r = piecesAt(C, 0, mid).find(p => p.id === m.mv.rook.id);
    expect(k.f).toBeGreaterThan(4); expect(k.f).toBeLessThan(6); expect(r.f).toBeGreaterThan(5); expect(r.f).toBeLessThan(7);
    expect(fenAt(C, 0, C.dur)).toBe('2kr3r/8/8/8/8/8/8/R4RK1 w - - 2 2');
    expect(at(C, 'g1', C.dur).letter).toBe('K'); expect(at(C, 'f1', C.dur).letter).toBe('R'); expect(at(C, 'c8', C.dur).letter).toBe('k'); expect(at(C, 'd8', C.dur).letter).toBe('r');
  });
  it('en passant removes the pawn that is NOT on the target square', () => {
    const C = S('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', ['exd6'], []); const m = C.keys[0][1];
    expect(m.mv.capSq).toBe(35); /* d5 */ expect(C.keys[0][1].after.fen).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 1');
    expect(piecesAt(C, 0, m.t1 - 1).find(p => p.id === m.mv.capId).o).toBeLessThan(0.2); expect(piecesAt(C, 0, m.t1).some(p => p.id === m.mv.capId)).toBe(false);
  });
  it('promotion: the pawn becomes the new piece at the end of the move, and keeps its identity', () => {
    const C = compile('t', [{ t: 'scene', fen: '8/P6k/8/8/8/8/8/K7 w - - 0 1' }, { t: 'move', m: 'a8=Q', expect: { promo: true } }]); const m = C.keys[0][1];
    expect(piecesAt(C, 0, m.t0 + 5).find(p => p.id === m.mv.id).letter).toBe('P'); expect(piecesAt(C, 0, m.t1).find(p => p.id === m.mv.id).letter).toBe('Q');
    expect(C.pieces.find(p => p.id === m.mv.id).letters).toEqual(['P', 'Q']);
  });
  it('check and checkmate are marked by the position itself, never by the script', () => {
    const C = S('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', ['Rd8#']); expect(C.overlays.filter(o => o.kind === 'mate').length).toBe(1);
    const D = S('6k1/6pp/8/8/8/8/5PPP/3R2K1 w - - 0 1', ['Rd8+']); expect(D.overlays.filter(o => o.kind === 'mate').length).toBe(0); expect(D.overlays.filter(o => o.kind === 'check').length).toBe(1);
  });
  it('captures: the captured piece fades out during the move and is gone after it', () => {
    const C = S('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', ['exd5']); const m = C.keys[0][1];
    expect(piecesAt(C, 0, m.t0).find(p => p.id === m.mv.capId).o).toBe(1); expect(piecesAt(C, 0, m.t1 + 1).some(p => p.id === m.mv.capId)).toBe(false);
    expect(at(C, 'd5', C.dur).letter).toBe('P');
  });
  it('branching variations: two boards play two legal lines from one position', () => {
    const C = compile('t', [{ t: 'scene', fen: new Board().fen(), board: 0 }, { t: 'scene', fen: new Board().fen(), board: 1, par: true }, { t: 'move', m: 'e4', board: 0 }, { t: 'move', m: 'd4', board: 1, par: true }]);
    expect(C.boards).toBe(2); expect(C.keys[0][1].t0).toBe(C.keys[1][1].t0); expect(fenAt(C, 0, C.dur)).toMatch(/4P3/); expect(fenAt(C, 1, C.dur)).toMatch(/3P4/);
    expect(() => compile('t', [{ t: 'scene', fen: new Board().fen() }, { t: 'move', m: 'e4' }, { t: 'move', m: 'e5', par: true }])).toThrow(/before the previous move/);
  });
});

describe('🎭 the deterministic timeline', () => {
  it('glide is a no-overshoot curve from 0 to 1; Tsunagi’s spring overshoots a little (ζ = 0.8)', () => {
    expect(glide(0)).toBe(0); expect(glide(1)).toBeCloseTo(1, 10); let prev = -1; for (let u = 0; u <= 1; u += 0.01) { const g = glide(u); expect(g).toBeGreaterThanOrEqual(prev); expect(g).toBeLessThanOrEqual(1 + 1e-9); prev = g; }
    let max = 0; for (let t = 0; t < 1; t += 0.005) max = Math.max(max, spring(t, 0.8, 14)); expect(max).toBeGreaterThan(1.005); expect(max).toBeLessThan(1.05);
    let maxC = 0; for (let t = 0; t < 1; t += 0.005) maxC = Math.max(maxC, spring(t, 1, 14)); expect(maxC).toBeLessThanOrEqual(1);
    expect(readMs('')).toBe(MOTION.readMin); expect(readMs('one two three')).toBe(MOTION.readBase + 3 * MOTION.readPerWord);
  });
  it('a move lasts exactly its duration and the piece is on its start square at t0 and its target at t1', () => {
    const C = S('4k3/8/8/8/8/8/8/4K1N1 w - - 0 1', ['Nf3']); const m = C.keys[0][1];
    expect(m.t1 - m.t0).toBe(MOTION.move);
    const p0 = piecesAt(C, 0, m.t0).find(p => p.id === m.mv.id), p1 = piecesAt(C, 0, m.t1).find(p => p.id === m.mv.id);
    expect([p0.f, p0.r]).toEqual([6, 0]); expect([p1.f, p1.r]).toEqual([5, 2]);
  });
  it('reduced motion: pieces snap, the schedule stays the same', () => {
    const C = S('4k3/8/8/8/8/8/8/4K1N1 w - - 0 1', ['Nf3']); const m = C.keys[0][1];
    const p = piecesAt(C, 0, m.t0 + 10, true).find(x => x.id === m.mv.id); expect([p.f, p.r]).toEqual([5, 2]);
  });
  it('every lesson passes the motion quality checks (no duplicates, no vanishing pieces, exact final and rewound positions)', () => {
    for (const L of LESSONS.filter(l => l.mode !== 'tool' || l.id === 'timelines')) { const R = motionReport(compiledLesson(L.id), 25); expect(R.problems.join('\n'), L.id).toBe(''); expect(R.frames).toBeGreaterThan(100); }
  });
});

describe('🎭 the one clock (MotionPlayer)', () => {
  const C = () => compile('t', [{ t: 'scene', fen: '4k3/8/8/8/8/8/8/4K1N1 w - - 0 1' }, { t: 'say', text: 'Watch the knight.' }, { t: 'move', m: 'Nf3' }, { t: 'move', m: 'Kd7' },
    { t: 'ask', ask: { id: 'q1', kind: 'move', q: 'Move the king', sol: ['Kd2'], hints: ['Up one.'] } }, { t: 'move', m: 'Kd2' }, { t: 'say', text: 'Done.' }]);
  it('plays, stops by itself at the question, continues only after the answer, and ends', () => {
    const P = new MotionPlayer(C(), { reduced: false }); const beats: any[] = []; P.onBeat(b => beats.push(b));
    P.play(); for (let i = 0; i < 400; i++) P.advance(16);
    expect(P.playing).toBe(false); expect(P.waiting()?.ask.id).toBe('q1'); expect(P.t).toBe(P.C.asks[0].at);
    P.play(); P.advance(1000); expect(P.t).toBe(P.C.asks[0].at); /* still waiting */
    P.answer('q1'); for (let i = 0; i < 600; i++) P.advance(16); expect(P.ended()).toBe(true); expect(beats.some(b => b.ended)).toBe(true);
    P.destroy();
  });
  it('pause and resume keep the exact time; speed scales the clock', () => {
    const P = new MotionPlayer(C(), { reduced: false }); P.play(); P.advance(500); const t = P.t; P.pause(); P.advance(500); expect(P.t).toBe(t);
    P.setSpeed(2); P.play(); P.advance(100); expect(P.t).toBeCloseTo(t + 200, 5); P.destroy();
  });
  it('seek, next, prev and restart are exact and never pass an unanswered question', () => {
    const P = new MotionPlayer(C()); P.seek(1e9); expect(P.t).toBe(P.C.asks[0].at);
    P.prev(); const back = P.t; expect(back).toBeLessThan(P.C.asks[0].at); P.next(); expect(P.t).toBeGreaterThan(back);
    const f1 = JSON.stringify(P.frame()); P.seek(0); P.seek(back); P.next(); expect(JSON.stringify(P.frame())).toBe(f1);
    P.answer('q1', false); P.seek(1e9); expect(P.ended()).toBe(true);
    P.restart(); expect(P.t).toBe(0); expect(P.isAnswered('q1')).toBe(true); P.restart(true); expect(P.isAnswered('q1')).toBe(false); P.destroy();
  });
  it('a seek in the middle of a move (an interrupted animation) shows a consistent board, and the final board is the true position', () => {
    const c = C(); const P = new MotionPlayer(c); const k = c.keys[0][1]; P.seek((k.t0 + k.t1) / 2);
    const fr = P.frame().boards[0]; expect(fr.filter(p => p.o > 0.01).length).toBe(3); P.answer('q1', false); P.seek(1e9);
    expect(fenAt(c, 0, P.t)).toBe('8/3k4/8/8/8/5N2/3K4/8 b - - 3 2'); P.destroy();
  });
  it('destroy stops everything (no listeners, no clock)', () => {
    const P = new MotionPlayer(C()); let n = 0; P.onFrame(() => n++); const n0 = n; P.destroy(); P.play(); P.advance(100); expect(n).toBe(n0); expect(P.t).toBe(0);
  });
});

describe('🎭 every lesson can be played to the end', () => {
  it('play → stop at each question → answer → … → end, with the final boards equal to the true final positions', () => {
    for (const L of LESSONS.filter(l => l.mode !== 'tool' || l.id === 'timelines')) {
      const C = compiledLesson(L.id); const P = new MotionPlayer(C, { reduced: true }); let stops = 0;
      P.play(); for (let i = 0; i < 20000 && !P.ended(); i++) { P.advance(50); const w = P.waiting(); if (w) { stops++; P.answer(w.ask.id); } }
      expect(P.ended(), L.id).toBe(true); expect(stops, L.id).toBe(C.asks.length);
      for (let b = 0; b < C.boards; b++) expect(fenAt(C, b, P.t), `${L.id} board ${b}`).toBe(C.keys[b][C.keys[b].length - 1].after.fen);
      P.destroy();
    }
  });
});
