// @ts-nocheck -- test file: array lookups on known sample games (strict index checks skipped like the other game files)
/* 🛡️ Blunder Radar tests (Nov 2026). No React, no browser: also runs with `bun test`.
   1. chess rules: standard perft counts (start, Kiwipete, en passant / promotion / castling positions)
   2. PGN: headers, comments, variations, NAGs, %clk → seconds spent, %eval, illegal move message, several games
   3. coach: the classic trap games get the right labels and lessons; CCT-L facts find checks, forks and loose pieces
   4. importers: names and pasted text; 5. the Fix-my-blunders deck (spaced repetition) */
import { describe, expect, it } from 'vitest';
import { Board, sqIndex, uci } from './chess';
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
    expect(OPENINGS.length).toBe(22); expect(new Set(OPENINGS.map(o => o.id)).size).toBe(22);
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

/* ---------------- v6 (Nov 2026): Batch A (think), Batch B (stats), teacher Stockfish ---------------- */
import { whatChanged, oppIdea, givesResource, complexMove, deepTriggers, weaknesses, analyseCandidate } from './radarThink';
import { categorize, keyMoments, coachMessage, summarySentence, dashboard, applyFilters, openClass, phaseOf, tcBucket, resultFor, CATS, gameRecords } from './radarStats';
import { sfEnable, sfSetTeacher, sfActive, sfPair, sfReset, sfAnalyse } from './sfEngine';
/* quickEval is already imported at the top of the v4 section above: importing it twice stops the whole
   file from compiling (vite's oxc transformer refuses a redeclared import). */
const after = (pgn: string) => { const g = parsePGN(pgn)[0]; const l = g.plies[g.plies.length - 1]; const B = new Board(l.fenBefore); B.make(l.move); return { g, prev: l.fenBefore, fen: B.fen(), last: l.move }; };
describe('v6 Batch A: what changed, their idea, safety', () => {
  it('sees the defender that left (…Nd4 leaves e5 loose)', () => {
    const { prev, fen, last } = after('1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4');
    const C = whatChanged(prev, fen, last, cctl(fen, prev, last));
    expect(C.truth).toContain('defender'); expect(C.truth).toContain('loose'); expect(C.truth).not.toContain('nothing');
  });
  it('reads a check as an attack on the king', () => {
    const { prev, fen, last } = after('1. e4 e5 2. f4 Bc5 3. fxe5 Qh4+');
    expect(oppIdea(prev, fen, last).truth).toContain('kingatk');
  });
  it('names the free piece in the confirm warning and flags complicated moves', () => {
    const B = new Board(); B.make(B.parse('e4')!); B.make(B.parse('e5')!); B.make(B.parse('Nf3')!);
    const r = reviewMove(B.fen(), B.parse('Qh4')!); /* the queen walks into Nxh4 */
    const R = givesResource(r); expect(R.yes).toBe(true); expect(R.what).toBe('a free queen');
    expect(complexMove(B.fen(), B.parse('Qh4')!)).toContain('sacrifice'); expect(complexMove(B.fen(), B.parse('Qf6')!)).toBe('a queen move'); expect(complexMove(B.fen(), B.parse('Nc6')!)).toBeNull();
  }, 20000);
  it('Deep Think triggers when you are in check, and finds weaknesses', () => {
    const { fen } = after('1. e4 e5 2. f4 Bc5 3. fxe5 Qh4+');
    expect(deepTriggers(fen, cctl(fen)).some(t => /check/i.test(t.text))).toBe(true);
    const W = weaknesses(fen, 'me'); expect(Array.isArray(W.all)).toBe(true);
    const c = analyseCandidate(fen, new Board(fen).parse('g3')!); expect(c.san).toBe('g3'); expect(c.rev.replySan).toBeTruthy();
  }, 30000);
});
describe('v6 Batch B: categories, key moments, coach, dashboard', () => {
  it('helpers: phase, time control, result', () => {
    expect(phaseOf(new Board().fen())).toBe('opening'); expect(phaseOf('8/5k2/8/8/8/8/2K5/4R3 w - - 0 50')).toBe('endgame');
    expect(tcBucket('60+0')).toBe('bullet'); expect(tcBucket('180+2')).toBe('blitz'); expect(tcBucket('600+0')).toBe('rapid'); expect(tcBucket('')).toBe('unknown');
    expect(resultFor('1-0', 'w')).toBe('win'); expect(resultFor('1-0', 'b')).toBe('loss'); expect(resultFor('1/2-1/2', 'b')).toBe('draw');
  });
  it('a mistake with 10 seconds left is a time-pressure error', () => {
    const { prev } = after('1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4'); const B = new Board(prev);
    const fen = (() => { const X = new Board(prev); X.make(X.parse('Nd4')!); return X.fen(); })();
    const r = reviewMove(fen, new Board(fen).parse('Nxe5')!);
    const bad = { ...r, label: 'mistake' as const };
    expect(categorize(bad, { fen, ply: 6, clkLeft: 10, base: 180 }).cat).toBe('time');
    expect(categorize(bad, { fen, ply: 6, clkLeft: 170, base: 180, spent: 1 }).cat).toBe('attention');
    expect(B.turn).toBe('b');
  }, 20000);
  it('finds the collapse plus the move before and after, and one coach message', () => {
    const g = parsePGN(SAMPLES[0].pgn)[0]; const fens = g.plies.map(p => p.fenBefore); const L = g.plies[g.plies.length - 1]; const E = new Board(L.fenBefore); E.make(L.move); fens.push(E.fen());
    const reviews: any = {}; g.plies.forEach((p, i) => { if (new Board(p.fenBefore).turn === 'w') reviews[i] = reviewMove(p.fenBefore, p.move, { spent: p.spent }); });
    const K = keyMoments(g.plies, 'w', reviews, fens.map(f => quickEval(f)))!;
    expect(K).toBeTruthy(); expect(['mistake', 'blunder']).toContain(reviews[K.collapse].label); expect(K.before).toBeLessThan(K.collapse); expect(K.after).toBeGreaterThan(K.collapse);
    const recs = gameRecords(g, 'w', reviews, 'g0', 'Italian Game', '2026.11.10'); expect(recs.length).toBeGreaterThan(0);
    const c = coachMessage(recs); expect(c.cat).toBeTruthy(); expect(c.en).toBe(CATS[c.cat!].coach);
    expect(coachMessage([]).cat).toBeNull();
    const D = dashboard(recs); expect(D.n).toBe(recs.length); expect(applyFilters(recs, { color: 'b' }).length).toBe(0);
  }, 60000);
  it('summary sentence for repeated forks and loose pieces after captures', () => {
    const base: any = { gid: 'a', date: '', color: 'w', opening: 'x', tc: 'blitz', result: 'loss', ply: 10, moveNo: 6, san: 'Nxe5', label: 'blunder', piece: 'knight', square: 'e5', area: '', phase: 'middlegame', situation: 'balanced', timeTrouble: false, kind: 'missed', lesson: '' };
    const recs = [{ ...base, id: '1', cat: 'tactic', motif: 'knight fork', capture: false }, { ...base, id: '2', gid: 'b', cat: 'tactic', motif: 'knight fork', capture: false }, { ...base, id: '3', cat: 'loose', motif: 'hanging piece', capture: true }, { ...base, id: '4', gid: 'b', cat: 'loose', motif: 'hanging piece', capture: true }];
    const s = summarySentence(recs); expect(s).toContain('knight forks'); expect(s).toContain('undefended after captures'); expect(s).toContain('recapture');
  });
  it('opening practice: knowledge / blunder / attention / strategic', () => {
    const r = (label: string, types: string[] = []) => ({ label, types } as any);
    expect(openClass(r('good'), { wasBook: true, usedCct: false })).toBeNull();
    expect(openClass(r('inaccuracy'), { wasBook: true, usedCct: false })).toBe('knowledge');
    expect(openClass(r('blunder', ['fork']), { wasBook: false, usedCct: true })).toBe('blunder');
    expect(openClass(r('blunder', ['fork']), { wasBook: false, usedCct: false })).toBe('attention');
    expect(openClass(r('mistake'), { wasBook: false, usedCct: true })).toBe('strategic');
  });
});
describe('v6 teacher-only Stockfish (fake UCI worker)', () => {
  const fake = () => { const w: any = { onmessage: null, onerror: null, terminate() {}, postMessage(m: string) {
    const send = (d: string) => setTimeout(() => w.onmessage && w.onmessage({ data: d }), 1);
    if (m === 'uci') send('uciok'); else if (m.startsWith('position fen')) w.fen = m.slice(13);
    else if (m.startsWith('go')) { const white = w.fen.split(' ')[1] === 'w'; send(`info depth 12 score cp ${white ? 35 : -20} pv e2e4 e7e5`); send('bestmove e2e4 ponder e7e5'); } } }; return w; };
  it('students never use it; the teacher gets white-view evaluations', async () => {
    sfReset(); sfSetTeacher(false); await sfEnable(true, fake);
    expect(sfActive()).toBe(false); expect(await sfAnalyse(new Board().fen(), 10)).toBeNull();
    sfSetTeacher(true); expect(sfActive()).toBe(true);
    const B = new Board(); const f0 = B.fen(); B.make(B.parse('e4')!);
    const P = await sfPair(f0, B.fen()); expect(P).toEqual({ before: 35, after: 20, best: 'e2e4', from: 'sf' });
    await sfEnable(false); expect(sfActive()).toBe(false); sfReset();
  }, 20000);
});

/* ---------------- v7 (Nov 2026): Danger Map, shapes, holes, x-ray, King · Lines · Loose ---------------- */
import { dangerMap, xrayLines, holes, usefulHoles, circleTruth, shapesOfTypes, motifShape, SHAPES } from './dangerMap';
describe('v7 Danger Map', () => {
  const has = (D: any, layer: string, shape: string, sqs: string[]) => D.items.some((i: any) => i.layer === layer && i.shape === shape && sqs.every(q => i.squares.includes(sqIndex(q))));
  it('a quiet start: no danger, the "improve your worst piece" question', () => {
    const D = dangerMap(new Board().fen()); expect(D.rating).toBe('low'); expect(D.items.length).toBe(0); expect(D.question).toMatch(/worst piece/);
  });
  it('🧷 a pin that exists now is a stuck piece (yellow when it is safe), and x-ray sees through it', () => {
    const f = 'r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 1 4';
    const D = dangerMap(f); expect(has(D, 'yellow', 'stuck', ['c6', 'e8'])).toBe(true);
    const X = xrayLines(f); expect(X.through).toContain(sqIndex('c6')); expect(X.text.join(' ')).toMatch(/bishop on b5 looks through your knight on c6 at your king/);
  });
  it('🍴 a knight double hit is red and critical', () => {
    const D = dangerMap('r3k3/8/8/8/1n6/8/8/R3K3 w - - 0 1'); expect(has(D, 'red', 'double', ['e1', 'a1'])).toBe(true); expect(D.rating).toBe('critical'); expect(D.question).toMatch(/Nc2/);
  });
  it('🏠 back door mate threat', () => {
    const D = dangerMap('r5k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1'); expect(D.top!.shape).toBe('backdoor'); expect(D.question).toMatch(/Ra1#/);
  });
  it('🕳️ holes: d4 after c4 + e4 is a hole a knight can use', () => {
    const B = new Board('4k3/8/8/1n6/2P1P3/8/PP3PPP/4K3 w - - 0 1'); expect(holes(B, 'w')).toContain(sqIndex('d4'));
    expect(usefulHoles(B, 'w').map(h => h.sq)).toContain(sqIndex('d4')); expect(holes(new Board(), 'w').length).toBe(0);
    expect(has(dangerMap(B.fen()), 'yellow', 'hole', ['d4'])).toBe(true);
  });
  it('🎯 lined up: king and queen on a diagonal that their bishop can reach safely', () => {
    const D = dangerMap('6k1/4bppp/1p6/8/3Q4/8/6PP/6K1 w - - 0 1');
    expect(D.items.some((i: any) => (i.shape === 'stuck' || i.shape === 'lined') && i.squares.includes(sqIndex('d4')))).toBe(true);
  });
  it('⚡ King · Lines · Loose answers', () => {
    const f = 'r3k3/8/8/8/1n6/8/8/R3K3 w - - 0 1'; const D = dangerMap(f); const F = cctl(f);
    expect(circleTruth(D, F, 'king').yes).toBe(true); expect(circleTruth(D, F, 'loose').yes).toBe(true);
    const f0 = new Board().fen(); const D0 = dangerMap(f0); const F0 = cctl(f0);
    expect(['king', 'lines', 'loose'].map(c => circleTruth(D0, F0, c as any).yes)).toEqual([false, false, false]);
  });
  it('shapes for the why card and dashboard', () => {
    expect(shapesOfTypes(['fork', 'capture'])).toEqual(['double', 'free']); expect(shapesOfTypes(['mate'], 'back-rank mate')).toEqual(['backdoor']);
    expect(motifShape('knight fork')).toMatch(/Double hit/); expect(SHAPES.stuck.real).toBe('pin');
  });
  it('fast enough for a phone (every position of the samples < 150 ms)', () => {
    for (const S of SAMPLES) { const g = parsePGN(S.pgn)[0]; for (const p of g.plies) { const t0 = performance.now(); dangerMap(p.fenBefore); expect(performance.now() - t0).toBeLessThan(150); } }
  }, 30000);
});

/* ---------------- v8 (Nov 2026): why-missed, shape drills, sparring bots, blink ---------------- */
import { PUZZLES, drillOk, drillPool, topShape, whyMissed, botMove, sparPGN, gameOver, scanCheck, blinkQuestion, blinkGrade, blinkRank } from './radarTrain';
import { analyse, scoreMove } from './engine';
describe('v8 training', () => {
  it('every built-in puzzle: legal solution that the engine also finds (or a mate)', () => {
    for (const p of PUZZLES) {
      const B = new Board(p.fen); const m = B.moves().find(x => p.sol.includes(uci(x))); expect(m, p.id).toBeTruthy();
      const best = analyse(p.fen, { maxDepth: 4, ms: 800 }); const s = scoreMove(p.fen, m!, { maxDepth: 3, ms: 400 }).score;
      expect(s, p.id).toBeGreaterThanOrEqual(best.score - 60); expect(drillOk({ ...p, own: false } as any, m!).ok, p.id).toBe(true);
    }
  }, 120000);
  it('why did I miss it: tunnel vision, mate, miscount', () => {
    const g = parsePGN(SAMPLES[0].pgn)[0]; const reviews: any = {}; g.plies.forEach((p, i) => { if (new Board(p.fenBefore).turn === 'w') reviews[i] = reviewMove(p.fenBefore, p.move, { spent: p.spent }); });
    const recs = gameRecords(g, 'w', reviews, 'g0', 'Italian', 'd'); const byS = (s: string) => recs.find(r => r.san === s)!;
    expect(byS('Nxf7').why).toBe('tunnel'); expect(byS('Nxf7').whyText).toMatch(/g2/);
    expect(byS('Be2').why).toBe('king'); expect(byS('Be2').whyText).toMatch(/Nf3#/);
    expect(byS('Nxf7').fen).toBeTruthy(); expect(byS('Nxf7').best).toMatch(/^[a-h][1-8][a-h][1-8]/);
    const g2 = parsePGN(SAMPLES[2].pgn)[0]; const r2: any = {}; g2.plies.forEach((p, i) => { if (new Board(p.fenBefore).turn === 'w') r2[i] = reviewMove(p.fenBefore, p.move, { spent: p.spent }); });
    expect(gameRecords(g2, 'w', r2, 'g2', 'x', 'd').some(r => r.why === 'miscount')).toBe(true);
    const nope = reviewMove(new Board().fen(), new Board().parse('e4')!); expect(whyMissed(nope, new Board().fen(), 'strategic')).toBeNull();
  }, 60000);
  it('drill pool: your own positions first, then puzzles; topShape', () => {
    const recs = [{ shape: 'double', fen: PUZZLES[0].fen, best: 'd5e7', moveNo: 9, lesson: 'x', opening: 'Italian' }, { motif: 'knight fork', fen: '', best: '' }, { motif: 'pin/skewer' }];
    expect(topShape(recs)).toBe('double');
    const P = drillPool(recs, 'double', 4); expect(P[0].own).toBe(true); expect(P.length).toBe(4); expect(P.slice(1).every(x => !x.own)).toBe(true);
  });
  it('bots play legal moves; Nemesis aims at your weak shape', () => {
    const f = new Board().fen(); for (const b of ['chick', 'fox', 'nemesis'] as const) { const r = botMove(f, b, 'double'); expect(new Board(f).moves().some(m => uci(m) === uci(r.m!))).toBe(true); }
    expect(botMove('r3k3/8/8/8/1n6/8/8/R3K3 w - - 0 1', 'fox').m).toBeTruthy();
  }, 60000);
  it('sparring PGN opens in the report parser; game over rules', () => {
    const pgn = sparPGN(['f3', 'e5', 'g4', 'Qh4#'], 'w', 'nemesis', '0-1'); const g = parsePGN(pgn)[0];
    expect(g.plies.length).toBe(4); expect(g.headers.White).toBe('You'); expect(g.result).toBe('0-1');
    const B = new Board(); ['f3', 'e5', 'g4', 'Qh4'].forEach(s => B.make(B.parse(s)!)); expect(gameOver(B.fen(), 4)).toMatchObject({ over: true, result: '0-1' });
    expect(gameOver(new Board().fen(), 0).over).toBe(false); expect(gameOver('8/8/8/4k3/8/8/8/4K3 w - - 0 1', 10).over).toBe(true);
  });
  it('scan: one danger and one chance', () => {
    const f = 'r3k3/8/8/8/1n6/8/8/R3K3 w - - 0 1'; const R = scanCheck(f, sqIndex('a1'), sqIndex('a8'));
    expect(R.dangerOk).toBe(true); expect(R.chanceOk).toBe(true);
    expect(scanCheck(new Board().fen(), 'none', 'none')).toMatchObject({ dangerOk: true, chanceOk: true });
  });
  it('blink questions are answerable and graded', () => {
    let n = 0; const seed = () => 0.3;
    for (const S of SAMPLES) for (const p of parsePGN(S.pgn)[0].plies) { const q = blinkQuestion(p.fenBefore, 'normal', seed); if (!q) continue; n++;
      if (q.num !== undefined) { expect(blinkGrade(q, [], q.num).ok).toBe(true); expect(q.options).toContain(q.num); }
      else { expect(q.answer.length).toBeGreaterThan(0); expect(blinkGrade(q, q.answer).ok).toBe(true); expect(blinkGrade(q, []).ok).toBe(false); } }
    expect(n).toBeGreaterThan(10); expect(blinkRank(0).name).toBe('Sleepy Owl'); expect(blinkRank(2000).name).toBe('Radar Ninja');
  }, 60000);
});
