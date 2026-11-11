// @ts-nocheck -- test file: array lookups on known games (strict index checks skipped like the other game files)
/* 🧠 Batch 2 tests: Honest-Coach kinds and explanations, records, recurring patterns, verdict, storage, backup,
   batch analysis and the report across games. No React, no browser: also runs with `bun test`. */
import { describe, expect, it } from 'vitest';
import { Board } from './chess';
import { parsePGN } from './pgn';
import { reviewMove } from './coach';
import { SAMPLES, splitRefs } from './importers';
import { honestKind, honestExplain, buildRecords, kindOf, serious, recurring, patternStatuses, gameOrder, honestVerdict, safeSet, saveRecords, logGame, compactGame, pgnOf, archiveAdd, trainingOf, exportBackup, planImport, applyImport, KINDS, MAX_RECS } from './radarMemory';
import { analyseGame, coachReport, reportText, sideAccuracy } from './radarBatch';
import { makePool } from './radarPool';

const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const rv = (pgn: string, ply: number) => { const g = parsePGN(pgn)[0]; const p = g.plies[ply]; return { g, p, r: reviewMove(p.fenBefore, p.move) }; };

describe('Honest-Coach kinds', () => {
  it('a bishop left where the queen takes it: hanging piece, clear', () => {
    const { p, r } = rv('1. d4 e6 2. Bg5 Qxg5 *', 2); const H = honestKind(r, p.fenBefore);
    expect(H.kind).toBe('hanging'); expect(H.conf).toBe('clear'); expect(H.evidence.length).toBeGreaterThan(0);
  });
  it('a capture into a defended square is a hanging piece, not a miscalculation', () => {
    const { p, r } = rv('1. e4 e5 2. Qh5 Nc6 3. Qxe5+ Nxe5 *', 4); expect(['mistake', 'blunder']).toContain(r.label);
    expect(honestKind(r, p.fenBefore).kind).toBe('hanging');
  });
  it('walking into mate is a missed threat; time is named only with clock data', () => {
    const g = parsePGN(SAMPLES[0].pgn)[0]; const i = g.plies.findIndex(p => p.san === 'Be2'); const r = reviewMove(g.plies[i].fenBefore, g.plies[i].move);
    const H = honestKind(r, g.plies[i].fenBefore, { phase: 'opening' }); expect(H.kind === 'threats' || H.kind === 'king').toBe(true); expect(H.conf).toBe('clear');
    expect(H.ctx).not.toContain('time'); expect(honestKind(r, g.plies[i].fenBefore, { timeTrouble: true }).ctx).toContain('time');
  });
  it('the eight points are all filled and talk about chess, not feelings', () => {
    const { p, r } = rv('1. d4 e6 2. Bg5 Qxg5 *', 2); const X = honestExplain(r, p.fenBefore);
    for (const k of ['played', 'demanded', 'overlooked', 'why', 'opp', 'alt', 'rule']) expect(String(X[k]).length).toBeGreaterThan(3);
    expect(X.played).toBe('2. Bg5'); expect(X.think.length).toBe(3);
    const all = JSON.stringify(X).toLowerCase(); for (const w of ['nervous', 'lazy', 'panic', 'felt', 'tired', 'careless']) expect(all.includes(w)).toBe(false);
  });
  it('an old record without a kind still gets one (marked possible)', () => {
    expect(kindOf({ cat: 'tactic' })).toBe('blind'); expect(kindOf({ cat: 'tunnel' })).toBe('threats'); expect(kindOf({ cat: 'strategic', phase: 'endgame' })).toBe('endgame');
    expect(serious({ cat: 'strategic', label: 'inaccuracy' })).toBe(false); expect(serious({ cat: 'loose', label: 'mistake' })).toBe(true);
  });
});

describe('records', () => {
  it('keep the old fields and add game date, position after, source, depth, clock and kind', () => {
    const g = parsePGN('[Date "2026.10.30"]\n[TimeControl "300"]\n\n1. d4 {[%clk 0:04:58]} e6 {[%clk 0:04:57]} 2. Bg5 {[%clk 0:04:50]} Qxg5 {[%clk 0:04:40]} *')[0];
    const reviews = { 0: reviewMove(g.plies[0].fenBefore, g.plies[0].move), 2: reviewMove(g.plies[2].fenBefore, g.plies[2].move) };
    const R = buildRecords(g, 'w', reviews, 'gx', 'Other', '2026.11.11'); expect(R.length).toBe(1); const r = R[0];
    expect(r.id).toBe('gx:2'); expect(r.gameDate).toBe('2026.10.30'); expect(r.date).toBe('2026.11.11'); expect(r.fenAfter).toMatch(/B/); expect(r.src).toBe('radar'); expect(r.depth).toBeGreaterThan(0);
    expect(r.hasClock).toBe(true); expect(r.clkLeft).toBe(298); expect(r.hk).toBe('hanging'); expect(r.hconf).toBe('clear'); expect(r.cat).toBeTruthy();
    const noClock = buildRecords(parsePGN('1. d4 e6 2. Bg5 Qxg5 *')[0], 'w', reviews, 'gy', 'Other'); expect(noClock[0].hasClock).toBe(false); expect(noClock[0].clkLeft).toBe(undefined);
  });
});

const R = (gid: string, d: string, o: any = {}) => ({ id: gid + ':' + (o.ply || 10), gid, gameDate: d, date: d, ply: 10, moveNo: 6, san: 'Nc3', label: 'mistake', cat: 'tactic', motif: 'knight fork', shape: 'double', hk: 'blind', hconf: 'clear', phase: 'middlegame', ...o });
describe('recurring mistakes', () => {
  const hist = [R('g1', '2026.10.01'), R('g2', '2026.10.05'), R('g3', '2026.10.07', { hk: 'miscalc' })];
  it('two earlier games with the same shape and cause → repeated; one → only "seen once"', () => {
    const now = R('g9', '2026.11.01'); expect(recurring(now, hist).status).toBe('repeated'); expect(recurring(now, hist).games).toBe(2);
    expect(recurring(now, hist.slice(0, 1)).status).toBe('once');
  });
  it('same shape, different cause → look-alike, not the same weakness; nothing before → new', () => {
    expect(recurring(R('g9', '2026.11.01', { hk: 'miscalc' }), [hist[0]]).status).toBe('lookalike');
    expect(recurring(R('g9', '2026.11.01'), []).status).toBe('new');
    expect(recurring(R('g9', '2026.11.01'), [R('g9', '2026.11.01', { ply: 30, id: 'g9:30' })]).status).toBe('new'); // same game never counts
  });
  it('statuses: active, improving, corrected, single', () => {
    const order = Array.from({ length: 12 }, (_, i) => 'G' + i);
    const recs = [R('G0', ''), R('G1', ''), R('G2', ''), R('G3', ''), R('G10', '')]; const st = patternStatuses(recs, order);
    expect(st[0].status).toBe('improving');
    const corr = patternStatuses([R('G0', ''), R('G1', ''), R('G2', '')], order); expect(corr[0].status).toBe('corrected');
    expect(patternStatuses([R('G0', '')], order)[0].status).toBe('single');
    expect(patternStatuses([R('G9', ''), R('G10', ''), R('G11', '')], order)[0].status).toBe('active');
  });
  it('game order: game date first, then analysis time; records fill gaps', () => {
    expect(gameOrder([{ gid: 'b', d: '2026.10.02', at: 1 }, { gid: 'a', d: '2026.10.01', at: 9 }], [{ gid: 'c', gameDate: '2026.09.01' }])).toEqual(['c', 'a', 'b']);
  });
});

describe('the frank sentence', () => {
  const order = ['a', 'b', 'c', 'd', 'e'];
  it('three of five games → a priority, with the count', () => {
    const V = honestVerdict([R('a', '', { hk: 'threats', shape: 'check' }), R('c', '', { hk: 'threats', shape: 'mate' }), R('e', '', { hk: 'threats', label: 'blunder' })], order);
    expect(V.tone).toBe('warn'); expect(V.text).toMatch(/third time in your last 5 games/); expect(V.text).toMatch(/threat recognition, not learning another opening/); expect(V.evidence.length).toBe(3);
  });
  it('twice is a warning, never a pattern; too few games → no verdict; improvement is named with numbers', () => {
    expect(honestVerdict([R('a', ''), R('b', '')], order).text).toMatch(/not yet a pattern/);
    expect(honestVerdict([R('a', '')], ['a', 'b']).tone).toBe('none');
    const ten = 'abcdefghij'.split(''); const V = honestVerdict([R('a', ''), R('b', ''), R('c', ''), R('j', '', { hk: 'hanging', shape: 'loose' })], ten);
    expect(V.text).toMatch(/Real progress: “missed a tactic” was in 3 of the 5 games before, and in 0 of the last 5/);
  });
  it('engine preferences are never counted', () => {
    expect(honestVerdict(['a', 'b', 'c'].map(g => R(g, '', { label: 'inaccuracy', cat: 'strategic', hk: 'positional', hconf: 'preference' })), ['a', 'b', 'c']).text).toMatch(/No serious mistake/);
  });
});

describe('storage and backup', () => {
  it('safeSet notices a full device and trims; saveRecords replaces one game and keeps the cap', () => {
    const S = mem(); expect(safeSet(S, 'k', [1, 2, 3]).ok).toBe(true);
    let n = 0; const tight = { get: (k, d) => (k in S.m ? JSON.parse(S.m[k]) : d), set: (k, v) => { n++; if (JSON.stringify(v).length < 12) S.m[k] = JSON.stringify(v); } };
    const r = safeSet(tight, 'big', [1, 2, 3, 4, 5, 6, 7, 8], v => v.slice(0, v.length - 2)); expect(r.ok).toBe(true); expect(r.trimmed).toBeGreaterThan(0);
    const T = mem(); saveRecords(T, 'm', 'g1', [R('g1', ''), R('g1', '', { ply: 12, id: 'g1:12' })]); saveRecords(T, 'm', 'g2', [R('g2', '')]); saveRecords(T, 'm', 'g1', [R('g1', '', { ply: 14, id: 'g1:14' })]);
    expect(T.get('m', []).map(x => x.id)).toEqual(['g1:14', 'g2:10']);
    saveRecords(T, 'm', 'big', Array.from({ length: MAX_RECS + 50 }, (_, i) => R('big', '', { id: 'big:' + i }))); expect(T.get('m', []).length).toBe(MAX_RECS);
    logGame(T, 'log', 'g1', '2026.10.01'); logGame(T, 'log', 'g1', '2026.10.01'); expect(T.get('log', []).length).toBe(1);
  });
  it('archive keeps clocks and headers: the PGN rebuilds the same game', () => {
    const g = parsePGN(SAMPLES[2].pgn)[0]; const e = compactGame(g, 'w', 'id1', { evals: g.plies.map(() => 0).concat([0]), labels: g.plies.map(() => 'good'), phases: 'o'.repeat(g.plies.length), eng: 'radar', opening: 'Italian Game', acc: 80 });
    const back = parsePGN(pgnOf(e))[0]; expect(back.plies.map(p => p.san)).toEqual(g.plies.map(p => p.san)); expect(back.plies.map(p => p.clk)).toEqual(g.plies.map(p => p.clk)); expect(back.plies.map(p => p.spent)).toEqual(g.plies.map(p => p.spent));
    expect(back.headers.TimeControl).toBe('300+0'); expect(JSON.stringify(e).length).toBeLessThan(2500);
    const S = mem(); archiveAdd(S, 'a', e); archiveAdd(S, 'a', { ...e, acc: 90 }); expect(S.get('a', []).length).toBe(1); expect(S.get('a', [])[0].acc).toBe(90);
  });
  it('training status comes from the deck', () => {
    const fen = 'rnbqkbnr/pppp1ppp/4p3/6B1/3P4/8/PPP1PPPP/RN1QKBNR b KQkq - 1 2';
    expect(trainingOf({ fen }, []).status).toBe('not in deck');
    expect(trainingOf({ fen }, [{ id: fen.split(' ').slice(0, 4).join(' '), box: 5, reps: 7, last: 5, due: 9 }])).toEqual({ status: 'mastered', reps: 7, last: 5, due: 9 });
  });
  it('backup: export, then merge — the device always wins and nothing is removed', () => {
    const A = mem(); const K = (k: string) => 'radar.t.' + k;
    A.set(K('mistakes'), [R('g1', ''), R('g2', '')]); A.set(K('stats'), { games: 3 }); A.set(K('mirror'), [{ gid: 'g1', feel: 'ok' }]);
    const file = JSON.stringify(exportBackup(A, K, 'teacher'));
    const B = mem(); B.set(K('mistakes'), [R('g2', '', { san: 'MINE' }), R('g3', '')]); B.set(K('stats'), { games: 9 });
    const P = planImport(B, K, file); expect(P.ok).toBe(true);
    expect(P.changes.find(c => c.key === 'mistakes')).toMatchObject({ add: 1, keep: 2 }); expect(P.changes.find(c => c.key === 'stats')!.note).toMatch(/kept/);
    expect(applyImport(B, K, P).ok).toBe(true);
    const M = B.get(K('mistakes'), []); expect(M.map(x => x.gid).sort()).toEqual(['g1', 'g2', 'g3']); expect(M.find(x => x.gid === 'g2').san).toBe('MINE');
    expect(B.get(K('stats'), {}).games).toBe(9); expect(B.get(K('mirror'), []).length).toBe(1);
    expect(planImport(B, K, 'not json').ok).toBe(false); expect(planImport(B, K, '{"app":"other"}').ok).toBe(false);
  });
});

/* four games where "you" leave a piece where it is simply taken, plus a clean game and a sample with clocks */
const HANG = [
  { pgn: '[White "me"]\n[Black "a"]\n[Date "2026.10.01"]\n[Result "0-1"]\n\n1. d4 e6 2. Bg5 Qxg5 3. Nf3 Qg6 0-1', you: 'w' },
  { pgn: '[White "me"]\n[Black "b"]\n[Date "2026.10.02"]\n[Result "0-1"]\n\n1. e4 d5 2. Bb5+ c6 3. Bc4 dxc4 0-1', you: 'w' },
  { pgn: '[White "c"]\n[Black "me"]\n[Date "2026.10.03"]\n[Result "1-0"]\n\n1. d4 e5 2. Nf3 Bb4+ 3. c3 Ba5 4. b4 Bb6 5. Nxe5 Qh4 6. g3 Qxd4 7. cxd4 1-0', you: 'b' },
  { pgn: '[White "me"]\n[Black "d"]\n[Date "2026.10.04"]\n[Result "0-1"]\n\n1. Nf3 e5 2. Ng5 Qxg5 0-1', you: 'w' },
  { pgn: '[White "me"]\n[Black "e"]\n[Date "2026.10.05"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 1-0', you: 'w' },
];
describe('batch analysis and the Honest-Coach report', () => {
  let arch: any[] = []; let recs: any[] = [];
  it('analyses each game: evaluations for every position, labels for both sides, records, a compact archive', async () => {
    for (let i = 0; i < HANG.length; i++) { const d = await analyseGame(HANG[i].pgn, HANG[i].you, { gid: 'h' + i }); arch.push(d.arch); recs.push(...d.recs);
      const n = parsePGN(HANG[i].pgn)[0].plies.length; expect(d.arch.ev.length).toBe(n + 1); expect(d.arch.lab.length).toBe(n); expect(d.arch.ph.length).toBe(n); expect(d.arch.eng).toBe('radar'); }
    expect(arch[0].lab[2]).toMatch(/[MX]/); expect(arch[0].lab[3]).toMatch(/[BG]/);
    expect(recs.filter(r => r.hk === 'hanging').length).toBeGreaterThanOrEqual(3);
    await expect(analyseGame('1. e4 e5 2. Qxh7', 'w', { gid: 'bad' })).resolves.toBeTruthy(); // stops at the illegal move, analyses the legal part
    await expect(analyseGame('[Event "x"]', 'w', { gid: 'empty' })).rejects.toThrow();
  }, 120000); // the engine reviews about 20 moves here
  it('the report: a priority from real counts, insights with evidence, honest limits', () => {
    const C = coachReport(arch, recs, 25)!; expect(C.n).toBe(5); expect(C.wins + C.draws + C.losses).toBe(5);
    expect(C.priorities[0].kind).toBe('hanging'); expect(C.priorities[0].games).toBeGreaterThanOrEqual(3); expect(C.priorities.length).toBeLessThanOrEqual(2);
    expect(C.verdict.text).toMatch(/most costly habit is “left a piece loose”/); expect(C.priorities[0].tips.length).toBeGreaterThanOrEqual(3);
    expect(C.limits.join(' ')).toMatch(/No clock data/); expect(C.limits.join(' ')).toMatch(/small Radar engine/); expect(C.trend.enough).toBe(false);
    const txt = reportText(C); expect(txt).toMatch(/Priority 1/); expect(txt.length).toBeGreaterThan(300);
    expect(coachReport([], [], 25)).toBe(null);
    expect(coachReport(arch, recs, 2)!.n).toBe(2); // only the newest games by game date
  });
  it('no priority from fewer than 3 cases in 2 games', () => {
    const C = coachReport(arch.slice(0, 1), recs.filter(r => r.gid === 'h0'), 25)!; expect(C.priorities.length).toBe(0);
  });
  it('accuracy is computed only from evaluated moves', () => {
    expect(sideAccuracy([0, 0, 0], [0], 'w')).toBe(100); expect(sideAccuracy([0], [0], 'w')).toBe(null);
  });
  it('the worker pool falls back to the main thread when workers cannot start', async () => {
    const P = makePool(2, () => { throw new Error('no workers here'); }); expect(P.mode).toBe('main');
    const d = await P.run({ pgn: HANG[3].pgn, you: 'w', gid: 'p1' }); expect(d.recs.length).toBeGreaterThan(0);
  });
});

describe('pasting many games', () => {
  it('splits games with or without [Event] headers and finds your colour by name', () => {
    const t = '[White "me"]\n[Black "a"]\n\n1. e4 e5 *\n\n[White "b"]\n[Black "Me"]\n\n1. d4 d5 *\n\n\n[Event "x"]\n[White "me"]\n\n1. c4 *';
    const R = splitRefs(t, 'paste', 'me'); expect(R.length).toBe(3); expect(R.map(r => r.you)).toEqual(['w', 'b', 'w']);
    expect(splitRefs('[Event "a"]\n[White "me"]\n\n[Black "x"]\n\n1. e4 *', 'paste', 'me').length).toBe(1);
  });
});
