// @ts-nocheck -- test file: array lookups on known sample games (strict index checks skipped like the other game files)
/* 🪞 The Mirror tests (Blunder Radar 2.0, Batch 1). No React, no browser: also runs with `bun test`.
   1. game ids: no collisions, the same game twice = one id, old saved games keep their old id
   2. the factual summary: opening, castling, trades, phases, ending, clocks, broken PGNs; and NO engine words in it
   3. reflections: required answers, save / replace / reload, a full device
   4. prediction versus reality: exact, partial, wrong, "none", blind spots, confidence, engine honesty, unanalysed moves
   5. the trend: no score before 3 games, a direction only from 4 */
import { describe, expect, it } from 'vitest';
import { Board } from './chess';
import { parsePGN, gameTitle } from './pgn';
import { reviewMove, quickEval } from './coach';
import { SAMPLES } from './importers';
import { gameId, legacyGameId, resolveGameId, openingFacts, mirrorSummary, fensOf, pawnFacts, fileFacts, emptyReflection, reflectionMissing, saveReflection, loadReflections, findReflection, moveTruths, needReviews, predictionVsReality, assessmentTrend } from './radarReflect';

const OPERA = '[Event "Opera"]\n[White "Morphy"]\n[Black "Duke"]\n[Date "1858.11.02"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
const TRADES = '[Event "t"]\n[White "A"]\n[Black "B"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nxd4 5. Qxd4 Qf6 6. Qxf6 Nxf6 7. Nc3 Bb4 8. Bd2 O-O 9. O-O-O d6 1/2-1/2';
const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); } }; };
const analysed = (pgn: string, you: 'w' | 'b') => { const g = parsePGN(pgn)[0]; const fens = fensOf(g); const evals = fens.map(f => quickEval(f)); const reviews: Record<number, any> = {}; g.plies.forEach((p, i) => { if (new Board(p.fenBefore).turn === you) reviews[i] = reviewMove(p.fenBefore, p.move); }); return { g, fens, evals, reviews }; };

describe('game ids', () => {
  it('two different games with the same players, date, result and length no longer share an id', () => {
    const head = '[Event "x"]\n[White "me"]\n[Black "kenta"]\n[Date "2026.11.08"]\n[Result "1-0"]\n[TimeControl "300"]\n\n';
    const a = parsePGN(head + '1. e4 e5 2. Nf3 Nc6 1-0')[0], b = parsePGN(head + '1. d4 d5 2. c4 e6 1-0')[0];
    expect(legacyGameId(a, 'w')).toBe(legacyGameId(b, 'w'));           // the old collision
    expect(gameId(a, 'w')).not.toBe(gameId(b, 'w'));
    expect(gameId(a, 'w')).not.toBe(gameId(a, 'b'));
    expect(gameId(a, 'w')).toBe(gameId(parsePGN(head + '1. e4 e5 2. Nf3 Nc6 1-0')[0], 'w')); // same game twice
  });
  it('a game saved under the old id keeps it; a colliding different game gets a new one', () => {
    const head = '[Event "x"]\n[White "me"]\n[Black "kenta"]\n[Result "1-0"]\n\n';
    const pa = head + '1. e4 e5 2. Nf3 Nc6 1-0'; const a = parsePGN(pa)[0], b = parsePGN(head + '1. d4 d5 2. c4 e6 1-0')[0];
    const saved = [{ id: legacyGameId(a, 'w'), pgn: pa }];
    expect(resolveGameId(a, 'w', saved)).toBe(legacyGameId(a, 'w'));
    expect(resolveGameId(b, 'w', saved)).toBe(gameId(b, 'w'));
    expect(resolveGameId(b, 'w', [])).toBe(gameId(b, 'w'));
    expect(resolveGameId(b, 'w', [{ id: gameId(b, 'w') }])).toBe(gameId(b, 'w'));
  });
});

describe('the factual summary', () => {
  it('Opera game: castling, mate, material, and not one engine word', () => {
    const g = parsePGN(OPERA)[0]; const S = mirrorSummary(g, 'w');
    expect(S.moves).toBe(17);
    expect(S.castling[0]).toMatch(/White castled queenside \(move 12\)/); expect(S.opening.name).toBe(''); expect(S.opening.text).toMatch(/No certain opening name. The game began 1. e4 e5 2. Nf3 d6. The game followed the app’s opening book until move 2… d6/); expect(S.castling[1]).toBe('Black did not castle');
    expect(S.ending[0]).toMatch(/White won \(you won\) by checkmate after 17 moves/);
    expect(S.ending[1]).toMatch(/White R \+ B \+ 7 pawns; Black Q \+ R \+ B \+ N \+ 5 pawns/);
    expect(S.clock.has).toBe(false); expect(S.structure!.lines.length).toBeGreaterThan(2);
    const all = JSON.stringify(S).toLowerCase();
    for (const w of ['blunder', 'mistake', 'inaccuracy', 'best move', 'eval', 'better', 'should', 'engine']) expect(all.includes(w)).toBe(false);
  });
  it('finds trades, the endgame and opposite-side castling', () => {
    const S = mirrorSummary(parsePGN(TRADES)[0], 'b'); const t = S.exchanges.map(x => x.text).join(' ');
    expect(t).toMatch(/Knights were traded \(move 4…, on d4\)/); expect(t).toMatch(/Queens were traded \(move 6, on f6\)/);
    expect(S.castling.join(' ')).toMatch(/opposite sides/);
    expect(S.ending[0]).toMatch(/^Draw after 9 moves/);
    expect(S.structure!.lines.join(' ')).toMatch(/Black \(you\)/);
  });
  it('pawn facts: islands, doubled, isolated, passed, open files', () => {
    const B = new Board('4k3/pp3p2/8/8/3P4/2P5/2P3P1/4K3 w - - 0 1'); const w = pawnFacts(B, 'w'), b = pawnFacts(B, 'b');
    expect(w.islands).toBe(2); expect(w.doubled).toEqual(['c']); expect(w.isolated).toEqual(['g']); expect(w.passed).toContain('d4');
    expect(b.islands).toBe(2); expect(b.isolated).toEqual(['f']);
    expect(fileFacts(B).open).toEqual(['e', 'h']);
  });
  it('clock data and a broken PGN are reported, never invented', () => {
    const S = mirrorSummary(parsePGN(SAMPLES[2].pgn)[0], 'w'); expect(S.clock.has).toBe(true); expect(S.opening.name).toBe('Italian Game');
    expect(mirrorSummary(parsePGN('[Opening "Philidor Defense"]\n[ECO "C41"]\n\n1. e4 e5 2. Nf3 d6 *')[0], 'w').opening.text).toMatch(/^Philidor Defense \(C41\): the name comes from the PGN file/);
    const bad = parsePGN('[Event "b"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. Qxh7 Be7 *')[0]; const X = mirrorSummary(bad, 'w');
    expect(X.ending.join(' ')).toMatch(/could not be read to the end/); expect(X.moves).toBe(4);
    const tiny = mirrorSummary(parsePGN('1. e4 *')[0], 'w'); expect(tiny.structure).toBe(null); expect(tiny.moves).toBe(1);
  });
});

describe('reflections', () => {
  it('needs the four short answers and nothing else', () => {
    const r = emptyReflection('g', 't', 'w'); expect(reflectionMissing(r).length).toBe(4);
    r.feel = 'ok'; r.mistakeAns = 'ply'; expect(reflectionMissing(r).length).toBe(3); // "a move" without a move chosen
    r.mistakePly = 6; r.threats = 'unsure'; r.confidence = 2; expect(reflectionMissing(r)).toEqual([]);
  });
  it('saves, replaces and reloads per game; reports a device that refuses to store', () => {
    const S = mem(); const a = { ...emptyReflection('g1', 'a', 'w'), feel: 'ok' }, b = { ...emptyReflection('g2', 'b', 'b'), feel: 'bad' };
    expect(saveReflection(S, 'radar.mirror', a)).toBe(true); expect(saveReflection(S, 'radar.mirror', b)).toBe(true);
    expect(saveReflection(S, 'radar.mirror', { ...a, feel: 'great', at: a.at + 5 })).toBe(true);
    const L = loadReflections(S, 'radar.mirror'); expect(L.length).toBe(2); expect(findReflection(S, 'radar.mirror', 'g1')!.feel).toBe('great'); expect(findReflection(S, 'radar.mirror', 'nope')).toBe(null);
    const full = { get: (k, d) => d, set: () => { /* quota exceeded, nothing stored */ } }; expect(saveReflection(full, 'k', a)).toBe(false);
    S.m['radar.mirror'] = '{"not":"a list"}'; expect(loadReflections(S, 'radar.mirror')).toEqual([]);
  });
});

describe('prediction versus reality', () => {
  const A = analysed(SAMPLES[0].pgn, 'w'); // Blackburne Shilling trap, White falls for it
  const base = () => ({ ...emptyReflection('g', 't', 'w'), feel: 'bad', threats: 'yes', confidence: 3 });
  const real = predictionVsReality({ ...base(), mistakeAns: 'unknown' }, A.g, 'w', A.evals, A.reviews);
  it('finds a real biggest mistake with evidence and a certainty', () => {
    expect(real.actual).not.toBe(null); expect(['mistake', 'blunder']).toContain(real.actual!.label); expect(real.actual!.certainty).toBe('clear');
    expect(real.verdicts[0].evidence[0]).toMatch(/Biggest drop/); expect(real.verdicts[0].score).toBe(null); // "I don't know" is not scored
    expect(real.covered).toBe(real.mine);
  });
  it('exact hit, partial hit, wrong move, and "no mistake" against a lost game', () => {
    const exact = predictionVsReality({ ...base(), mistakeAns: 'ply', mistakePly: real.actual!.ply }, A.g, 'w', A.evals, A.reviews);
    expect(exact.verdicts[0].ok).toBe(true); expect(exact.verdicts[0].score).toBe(1);
    const other = real.truths.find(t => t.ply !== real.actual!.ply && t.drop >= 0.2 && t.certainty !== 'preference');
    if (other) { const part = predictionVsReality({ ...base(), mistakeAns: 'ply', mistakePly: other.ply }, A.g, 'w', A.evals, A.reviews); expect(part.verdicts[0].score).toBe(0.6); }
    const asSf = (rv: Record<number, any>) => Object.fromEntries(Object.entries(rv).map(([k, r]) => [k, { ...r, source: 'sf' }]));
    const wrong = predictionVsReality({ ...base(), mistakeAns: 'ply', mistakePly: 0 }, A.g, 'w', A.evals, asSf(A.reviews)); // 1.e4, as if Stockfish had reviewed it
    expect(wrong.verdicts[0].ok).toBe(false); expect(wrong.verdicts[0].score).toBe(0); expect(wrong.verdicts[0].text).toMatch(/really cost you/);
    /* the same answer against the small engine: it cannot prove that a move was fine, so the answer is NOT marked wrong */
    const weak = predictionVsReality({ ...base(), mistakeAns: 'ply', mistakePly: 0 }, A.g, 'w', A.evals, A.reviews);
    expect(weak.verdicts[0].ok).toBe(null); expect(weak.verdicts[0].score).toBe(null); expect(weak.verdicts[0].text).toMatch(/Not confirmed, and not disproved/);
    const none = predictionVsReality({ ...base(), mistakeAns: 'none' }, A.g, 'w', A.evals, A.reviews);
    expect(none.verdicts[0].ok).toBe(false); expect(none.verdicts[0].text).toMatch(/You did not see this one/);
  });
  it('threat blind spot, proud move, confidence', () => {
    const blind = predictionVsReality({ ...base(), mistakeAns: 'none', threats: 'no', proudPly: real.actual!.ply, confidence: 5 }, A.g, 'w', A.evals, A.reviews);
    const th = blind.verdicts.find(v => v.id === 'threats')!; expect(th.ok).toBe(false); expect(th.text).toMatch(/blind spot/);
    const pr = blind.verdicts.find(v => v.id === 'proud')!; expect(pr.ok).toBe(false); expect(pr.score).toBe(0);
    expect(blind.calibration.id).toBe('over'); expect(blind.score).toBe(0); expect(blind.snap.calibration).toBe('over');
    const good = predictionVsReality({ ...base(), mistakeAns: 'ply', mistakePly: real.actual!.ply, proudPly: 0, threats: 'yes', confidence: 1 }, A.g, 'w', A.evals, A.reviews);
    expect(good.verdicts.find(v => v.id === 'proud')!.ok).toBe(true); expect(good.calibration.id).toBe('under'); expect(good.score).toBeGreaterThan(0.9);
  });
  it('says which engine spoke and never treats a small difference as a mistake', () => {
    expect(real.engine.id).toBe('radar'); expect(real.engine.text).toMatch(/Do NOT treat its positional opinions as fact/);
    const fake = { 0: { label: 'inaccuracy', playedSan: 'e4', bestSan: 'd4', bestScore: 40, playedScore: -20, types: ['candidates'], lesson: '', source: 'sf' } };
    const g = parsePGN('1. e4 e5 *')[0]; const T = moveTruths(g, 'w', [], fake); expect(T[0].certainty).toBe('preference');
    const R = predictionVsReality({ ...emptyReflection('g', 't', 'w'), mistakeAns: 'none', threats: 'no', confidence: 4, feel: 'ok' }, g, 'w', [], fake);
    expect(R.actual).toBe(null); expect(R.verdicts[0].ok).toBe(true); expect(R.engine.id).toBe('sf');
  });
  it('a shallow engine never scores "nothing found"; a strong one does', () => {
    const quiet = parsePGN('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 *')[0]; const rv: Record<number, any> = {}; quiet.plies.forEach((p, i) => { if (i % 2 === 0) rv[i] = reviewMove(p.fenBefore, p.move); });
    const ans = { ...emptyReflection('g', 't', 'w'), feel: 'ok', mistakeAns: 'none', threats: 'no', confidence: 5 };
    const w = predictionVsReality(ans, quiet, 'w', [], rv); expect(w.actual).toBe(null); expect(w.score).toBe(null); expect(w.verdicts[0].text).toMatch(/not proof/); expect(w.calibration.id).toBe('unknown');
    const sfRv = Object.fromEntries(Object.entries(rv).map(([k, r]) => [k, { ...r, source: 'sf' }]));
    const st = predictionVsReality(ans, quiet, 'w', [], sfRv);
    expect(predictionVsReality(ans, quiet, 'w', [], rv, { strong: true }).score).toBe(null); // moves reviewed by the small engine stay unproven even if Stockfish is on now expect(st.score).toBe(1); expect(st.verdicts.find(v => v.id === 'threats')!.ok).toBe(true); expect(st.calibration.id).toBe('good');
  });
  it('moves without a full review are listed for review and are not judged as threats', () => {
    const need = needReviews(A.g, 'w', { ...base(), mistakeAns: 'ply', mistakePly: 2, proudPly: 4 }, A.evals, {});
    expect(need).toContain(2); expect(need).toContain(4); expect(need.every(i => new Board(A.g.plies[i].fenBefore).turn === 'w')).toBe(true);
    const part = predictionVsReality({ ...base(), mistakeAns: 'unknown', threats: 'no' }, A.g, 'w', A.evals, {});
    const th = part.verdicts.find(v => v.id === 'threats')!; expect(th.evidence.join(' ')).toMatch(/no full review yet|^$/);
    expect(part.engine.id).toBe('graph');
    const empty = predictionVsReality({ ...base(), mistakeAns: 'ply', mistakePly: 2 }, A.g, 'w', [], {});
    expect(empty.verdicts[0].text).toMatch(/not been analysed yet/); expect(empty.score === null || empty.scored <= 1).toBe(true);
  });
});

describe('is the self-assessment improving?', () => {
  const mk = (i: number, score: number, cal = 'good') => ({ ...emptyReflection('g' + i, 'game ' + i, 'w'), at: 1000 + i, reality: { at: 0, engine: 'radar', mistake: 'ok', proud: 'n/a', threats: 'ok', score, scored: 2, calibration: cal, actualPly: 1, covered: 9, mine: 9 } });
  it('no score before three games', () => {
    expect(assessmentTrend([]).enough).toBe(false);
    const t = assessmentTrend([mk(1, 1), mk(2, 0)]); expect(t.enough).toBe(false); expect(t.recent).toBe(null); expect(t.text).toMatch(/needs at least 3/);
  });
  it('an average at three, a direction from four, skipped and unscored games ignored', () => {
    const three = assessmentTrend([mk(1, 0.5), mk(2, 0.5), mk(3, 0.8)]); expect(three.enough).toBe(true); expect(three.recent).toBe(60); expect(three.delta).toBe(null);
    const up = assessmentTrend([mk(4, 1), mk(1, 0.2), mk(3, 0.9), mk(2, 0.3), { ...mk(9, 0), skipped: true }, { ...emptyReflection('x', 'x', 'w') }]);
    expect(up.n).toBe(4); expect(up.earlier).toBe(25); expect(up.recent).toBe(95); expect(up.delta).toBe(70); expect(up.text).toMatch(/better than/);
    const flat = assessmentTrend([mk(1, 0.5), mk(2, 0.6), mk(3, 0.55), mk(4, 0.6)]); expect(flat.text).toMatch(/noise/);
    const over = assessmentTrend([mk(1, 0.2, 'over'), mk(2, 0.2, 'over'), mk(3, 0.3, 'over'), mk(4, 0.2, 'good')]); expect(over.text).toMatch(/over-confident in 3 of 4/);
  });
});
