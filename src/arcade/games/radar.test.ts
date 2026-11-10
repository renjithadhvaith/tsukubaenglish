// @ts-nocheck -- test file: array lookups on known sample games (strict index checks skipped like the other game files)
/* 🛡️ Blunder Radar tests (Nov 2026). No React, no browser: also runs with `bun test`.
   1. chess rules: standard perft counts (start, Kiwipete, en passant / promotion / castling positions)
   2. PGN: headers, comments, variations, NAGs, %clk → seconds spent, %eval, illegal move message, several games
   3. coach: the classic trap games get the right labels and lessons; CCT-L facts find checks, forks and loose pieces
   4. importers: names and pasted text; 5. the Fix-my-blunders deck (spaced repetition) */
import { describe, expect, it } from 'vitest';
import { Board } from './chess';
import { parsePGN } from './pgn';
import { reviewMove, cctl, addCards, dueCards, gradeCard, patternLines, addGame, emptyStats } from './coach';
import { cleanName, splitRefs, SAMPLES } from './importers';

function perft(b: Board, d: number): number { if (d === 0) return 1; let n = 0; for (const m of b.moves()) { b.make(m); n += perft(b, d - 1); b.unmake(); } return n; }

describe('chess rules', () => {
  it('perft counts are exact', () => {
    expect(perft(new Board(), 3)).toBe(8902);
    expect(perft(new Board('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'), 2)).toBe(2039);
    expect(perft(new Board('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1'), 4)).toBe(43238);
    expect(perft(new Board('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'), 3)).toBe(9467);
    expect(perft(new Board('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'), 3)).toBe(62379);
  });
  it('SAN with check, mate, castling and disambiguation', () => {
    const b = new Board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(b.san(b.parse('O-O')!)).toBe('O-O'); expect(b.san(b.parse('0-0-0')!)).toBe('O-O-O');
    const c = new Board('7k/8/8/8/8/8/8/R5RK w - - 0 1'); expect(c.san(c.parse('g1g7')!)).toBe('Rg7');
    expect(c.san(c.parse('a1a8')!)).toBe('Ra8+'); const d = new Board('7k/8/8/R7/8/8/8/R6K w - - 0 1'); expect(d.san(d.parse('a5a3')!)).toBe('R5a3'); const e = new Board('7k/8/8/8/8/8/8/R4R1K w - - 0 1'); expect(e.san(e.parse('a1c1')!)).toBe('Rac1');
    const m = new Board('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'); expect(m.san(m.parse('Ra8')!)).toBe('Ra8#');
  });
});

describe('PGN', () => {
  it('reads chess.com clocks, Lichess evals, variations and several games', () => {
    const gs = parsePGN('[Event "a"]\n[White "w"]\n[Black "b"]\n[TimeControl "180+2"]\n\n1. e4 {[%clk 0:03:01]} 1... e5 {[%clk 0:02:59]} (1... c5 2. Nf3 $1) 2. Nf3 {[%clk 0:02:55] [%eval 0.25]} 1-0\n\n[Event "b"]\n1. d4 d5 2. Bf4 *');
    expect(gs.length).toBe(2);
    expect(gs[0].plies.map(p => p.san)).toEqual(['e4', 'e5', 'Nf3']);
    expect(gs[0].plies[2].spent).toBe(8); expect(gs[0].plies[2].eval).toBe(25); expect(gs[0].result).toBe('1-0');
    expect(gs[1].plies.length).toBe(3);
  });
  it('explains an illegal move', () => { expect(parsePGN('1. e4 e5 2. Ke3')[0].error).toContain('Ke3'); });
  it('all sample games load', () => { for (const s of SAMPLES) { const g = parsePGN(s.pgn)[0]; expect(g.error).toBeUndefined(); expect(g.plies.length).toBeGreaterThan(10); } });
});

describe('coach', () => {
  const g = parsePGN(SAMPLES[0].pgn)[0];
  it('Blackburne Shilling trap: Be2 walks into mate, Rf1 misses the check', () => {
    const be2 = reviewMove(g.plies[12].fenBefore, g.plies[12].move);
    expect(be2.label).toBe('blunder'); expect(be2.types).toContain('mate'); expect(be2.replySan).toBe('Nf3#'); expect(be2.lesson).toContain('CHECKMATE');
    const rf1 = reviewMove(g.plies[10].fenBefore, g.plies[10].move);
    expect(rf1.label).toBe('blunder'); expect(rf1.types).toContain('check');
    const e4 = reviewMove(g.plies[0].fenBefore, g.plies[0].move); expect(['best', 'good']).toContain(e4.label);
  }, 20000);
  it('Legall: Bxd1 is a blunder (mate follows)', () => {
    const L = parsePGN(SAMPLES[1].pgn)[0]; const r = reviewMove(L.plies[9].fenBefore, L.plies[9].move);
    expect(r.playedSan).toBe('Bxd1'); expect(r.label).toBe('blunder'); expect(r.types).toContain('mate');
  }, 20000);
  it('a 2-second blunder gets "played too quickly"', () => {
    const G = parsePGN(SAMPLES[2].pgn)[0]; const p = G.plies[12]; expect(p.san).toBe('Bxf7+');
    const r = reviewMove(p.fenBefore, p.move, { spent: p.spent }); expect(r.types).toContain('fast'); expect(r.types).toContain('loose');
  }, 20000);
  it('CCT-L facts: a knight fork threat and loose pieces are found', () => {
    // black to move; white Nd5 could go to c7 (check + fork of king and rook a8)
    const F = cctl('r3k3/8/8/3N4/8/8/8/4K3 b - - 0 1');
    expect(F.checks.some(c => c.san.startsWith('Nc7') || c.san.startsWith('Nf6'))).toBe(true);
    expect(F.threats.some(t => t.kind === 'fork')).toBe(true);
    expect(F.loose.length).toBe(1);
  });
  it('patterns appear after repeats', () => {
    const fake = (t: any) => ({ label: 'blunder', types: [t] } as any);
    let S = addGame(emptyStats(), [fake('fork'), fake('loose')], 0); S = addGame(S, [fake('fork')], 1);
    expect(patternLines(S)[0].text).toContain('forks'); expect(S.saves).toBe(1);
  });
});

describe('importers + deck', () => {
  it('cleans names and splits pasted games', () => {
    expect(cleanName('https://www.chess.com/member/Renji_K')).toBe('renji_k'); expect(cleanName('@kenta')).toBe('kenta');
    const refs = splitRefs('[Event "a"]\n[White "renji"]\n[Black "x"]\n\n1. e4 *\n\n[Event "b"]\n[White "y"]\n[Black "Renji"]\n\n1. d4 *', 'paste', 'renji');
    expect(refs.map(r => r.you)).toEqual(['w', 'b']);
  });
  it('blunders become cards that come back later', () => {
    const r: any = { label: 'blunder', best: { from: 26, to: 53, piece: 'B', captured: 'p', promo: '', flag: '' }, played: { from: 36, to: 53, piece: 'N', captured: 'p', promo: '', flag: '' }, lesson: 'x' };
    let d = addCards([], ['r1b1kbnr/pppp1ppp/8/4N1q1/2BnP3/8/PPPP1PPP/RNBQK2R w KQkq - 2 5'], [r], 'g', 0);
    expect(d.length).toBe(1); expect(dueCards(d, 0).length).toBe(0); expect(dueCards(d, 11 * 60000).length).toBe(1);
    d = gradeCard(d, d[0].id, true, 0); expect(d[0].box).toBe(1); expect(dueCards(d, 23 * 3600000).length).toBe(0);
  });
});

import { sanWords } from './chess';
import { gameSummary, setSides, rankOf, quickEval } from './coach';
describe('v4: spoken moves, accuracy, ranks', () => {
  it('says moves in English', () => {
    expect(sanWords('Nxf7+')).toBe('Knight takes f7, check'); expect(sanWords('O-O')).toBe('Castles kingside'); expect(sanWords('e8=Q#')).toBe('Pawn to e8, becomes a queen, checkmate!');
  });
  it('accuracy: the side with blunders scores lower; the turning point is the big swing', () => {
    const g = parsePGN(SAMPLES[0].pgn)[0]; const fens = g.plies.map(p => p.fenBefore); const B = new Board(fens[fens.length - 1]); B.make(g.plies[g.plies.length - 1].move); fens.push(B.fen());
    const ev = fens.map(f => quickEval(f)); setSides(g.plies.map(p => new Board(p.fenBefore).turn));
    const S = gameSummary(ev.map(e => e.cp), ev.map(e => e.best), g.plies.map(p => p.uci));
    expect(S.w.acc).toBeLessThan(S.b.acc); expect(S.w.counts.blunder).toBeGreaterThan(0); expect(['Rf1', 'Be2', 'Nxf7']).toContain(g.plies[S.turn].san);
  }, 30000);
  it('ranks need games AND good checks', () => {
    expect(rankOf({ games: 1, moves: 5, types: {}, saves: 0, labels: {}, stepsOk: 9, stepsAll: 10 }).rank.id).toBe('cadet');
    expect(rankOf({ games: 9, moves: 5, types: {}, saves: 0, labels: {}, stepsOk: 7, stepsAll: 10 }).rank.id).toBe('captain');
    expect(rankOf({ games: 4, moves: 5, types: {}, saves: 0, labels: {}, stepsOk: 6, stepsAll: 10 }).rank.id).toBe('scout');
    expect(rankOf({ games: 4, moves: 5, types: {}, saves: 0, labels: {}, stepsOk: 6, stepsAll: 10 }).next!.need).toContain('8 games');
  });
});

import { OPENINGS, leftBook, bookMove } from './openings';
import { cctl as cctl2 } from './coach';
describe('v5: openings + threat fix', () => {
  it('every opening line and trap is legal', () => {
    for (const o of OPENINGS) {
      for (const L of o.lines) { const B = new Board(); for (const [san] of L.moves) { const m = B.parse(san); expect(m, `${o.id} ${L.name} ${san}`).toBeTruthy(); B.make(m!); } }
      for (const t of o.traps) expect(parsePGN(t.moves)[0].error, `${o.id} trap`).toBeUndefined();
    }
    expect(OPENINGS.length).toBe(12);
  });
  it('finds where a game leaves the book', () => {
    const g = parsePGN('1. e4 c6 2. Nf3 d5')[0]; const L = leftBook(g.plies.map(p => p.fenBefore), g.plies.map(p => p.uci));
    expect(L.opening!.id).toBe('caro'); expect(L.ply).toBe(2); expect(bookMove(new Board().fen(), 'e2e4')).toBeTruthy();
  });
  it('book moves are never called inaccuracies (2.c4 in the Queen’s Gambit)', () => {
    const B = new Board(); B.make(B.parse('d4')!); B.make(B.parse('d5')!); const r = reviewMove(B.fen(), B.parse('c4')!);
    expect(['best', 'good']).toContain(r.label); expect(r.lesson).toContain('book');
  }, 20000);
  it('no fake threat when the attacking piece would just be taken (…Bb4?? axb4)', () => {
    const g = parsePGN('1. e4 c6 2. Nf3 d5 3. exd5 cxd5 4. a3 Nc6 5. d4 e6 6. Nc3 Nf6 7. Bg5 Be7 8. Bb5 Bd7')[0];
    const B = new Board(g.plies[15].fenBefore); B.make(g.plies[15].move);
    const F = cctl2(B.fen()); expect(F.threats.some(t => t.text.startsWith('Bb4'))).toBe(false);
  });
});
